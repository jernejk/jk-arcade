import { spawn } from 'node:child_process';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { startStaticServer } from './static-server.mjs';

export const evidenceDir = '/tmp/jk-arcade-verify-evidence';

function waitForMatch(stream, pattern, timeoutMs) {
  return new Promise((resolve, reject) => {
    let buf = '';
    const timer = setTimeout(() => {
      stream.off('data', onData);
      reject(new Error('Timed out waiting for Chrome DevTools. Output: ' + buf.slice(-500)));
    }, timeoutMs);
    function onData(chunk) {
      buf += chunk.toString();
      const match = buf.match(pattern);
      if (!match) return;
      clearTimeout(timer);
      stream.off('data', onData);
      resolve(match);
    }
    stream.on('data', onData);
  });
}

export async function openArcade(repoRoot) {
  const server = await startStaticServer(repoRoot);
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const profile = await mkdtemp(path.join(tmpdir(), 'jk-arcade-chrome-'));
  const chrome = spawn(
    'google-chrome',
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--remote-debugging-port=0',
      '--remote-debugging-address=127.0.0.1',
      '--remote-allow-origins=*',
      '--user-data-dir=' + profile,
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  );
  const match = await waitForMatch(chrome.stderr, /DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)\//, 20000);
  const list = await fetch('http://127.0.0.1:' + match[1] + '/json/list').then((response) => response.json());
  const page = list.find((target) => target.type === 'page');
  if (!page) throw new Error('Chrome opened no page target');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', () => reject(new Error('Chrome DevTools socket failed')), { once: true });
  });
  let next = 0;
  const pending = new Map();
  ws.addEventListener('message', (event) => {
    const msg = JSON.parse(event.data);
    if (!msg.id || !pending.has(msg.id)) return;
    const waiter = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) waiter.reject(new Error(msg.error.message || JSON.stringify(msg.error)));
    else waiter.resolve(msg.result);
  });
  function send(method, params = {}) {
    const id = ++next;
    ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error('Chrome timed out on ' + method));
      }, 15000);
      pending.set(id, {
        resolve(value) {
          clearTimeout(timer);
          resolve(value);
        },
        reject(error) {
          clearTimeout(timer);
          reject(error);
        },
      });
    });
  }
  const session = {
    server,
    chrome,
    profile,
    base,
    send,
    async close() {
      ws.close();
      chrome.kill();
      await new Promise((resolve) => {
        if (chrome.exitCode !== null) resolve();
        else chrome.once('exit', resolve);
      });
      server.close();
      await rm(profile, { recursive: true, force: true });
    },
  };
  await send('Page.enable');
  await send('Runtime.enable');
  return session;
}

export async function doctor(session) {
  const response = await fetch(session.base);
  return {
    base: session.base,
    chromePid: session.chrome.pid,
    chromeRunning: session.chrome.exitCode === null,
    httpStatus: response.status,
  };
}

export async function goto(session, urlPath) {
  const url = new URL(urlPath, session.base).href;
  await session.send('Page.navigate', { url });
  const start = Date.now();
  while (Date.now() - start < 8000) {
    try {
      const state = await evaluate(session, 'document.readyState');
      const href = await evaluate(session, 'location.href');
      if (state === 'complete' && href === url) return;
    } catch {
      // Runtime.evaluate throws while Chrome swaps documents. Keep polling.
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw new Error('Navigation did not finish: ' + url);
}

export async function evaluate(session, expression) {
  const result = await session.send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (result.exceptionDetails) {
    const text = result.exceptionDetails.exception?.description || result.exceptionDetails.text;
    throw new Error(text);
  }
  return result.result.value;
}

export async function click(session, selector) {
  const found = await evaluate(
    session,
    `(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return false; el.click(); return true; })()`,
  );
  if (!found) throw new Error('No element matches ' + selector);
}

export async function screenshot(session, file) {
  const shot = await session.send('Page.captureScreenshot', { format: 'png' });
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, Buffer.from(shot.data, 'base64'));
  return file;
}
