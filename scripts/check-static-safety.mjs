import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ORIGIN = 'https://jernejk.github.io';
const SITE_PREFIX = '/jk-arcade/';

function parseRootArg(argv) {
  const idx = argv.indexOf('--root');
  if (idx !== -1 && argv[idx + 1]) return path.resolve(argv[idx + 1]);
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
}

function listServiceWorkers(root) {
  const workers = [];
  if (existsSync(path.join(root, 'sw.js'))) workers.push('sw.js');
  for (const entry of readdirSync(root, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!entry.isDirectory() || entry.name.startsWith('.') || entry.name === 'node_modules') continue;
    for (const candidate of ['sw.js', 'offline.js']) {
      const rel = `${entry.name}/${candidate}`;
      if (existsSync(path.join(root, rel))) workers.push(rel);
    }
  }
  return workers;
}

function resolveSiteUrlToDisk(root, urlHref) {
  const parsed = new URL(urlHref);
  if (parsed.origin !== ORIGIN || !parsed.pathname.startsWith(SITE_PREFIX)) return null;
  const relPath = decodeURIComponent(parsed.pathname.slice(SITE_PREFIX.length));
  const disk = path.resolve(root, relPath || '.');
  if (!disk.startsWith(root + path.sep) && disk !== root) return null;
  if (!existsSync(disk)) return null;
  const target = statSync(disk).isDirectory() ? path.join(disk, 'index.html') : disk;
  return existsSync(target) ? target : null;
}

function checkWorkboxWorker(root, relSwPath, source) {
  const errors = [];
  const swDir = path.dirname(relSwPath);
  const precacheMatch = source.match(/precacheAndRoute\(\s*\[([\s\S]*?)\]/);
  if (precacheMatch) {
    for (const match of precacheMatch[1].matchAll(/url\s*:\s*['"]([^'"]+)['"]/g)) {
      const target = path.resolve(root, swDir, match[1]);
      if (!existsSync(target)) {
        errors.push(`${relSwPath}: Workbox precache entry "${match[1]}" does not exist on disk`);
      }
    }
  }
  return errors;
}

async function checkCustomWorker(root, relSwPath, source) {
  const errors = [];
  const isRootSw = relSwPath === 'sw.js';
  const swUrl = new URL(SITE_PREFIX + relSwPath, ORIGIN);
  const scopeUrl = new URL('./', swUrl);

  const foreignKeys = isRootSw
    ? ['foreign-game-v1', 'jewel-swap-abc123', 'workbox-precache-v2-https://jernejk.github.io/jk-arcade/shiftworks/']
    : ['jk-arcade-v9', 'foreign-game-v1', 'workbox-precache-v2-https://jernejk.github.io/jk-arcade/shiftworks/'];

  const store = new Map();
  for (const key of foreignKeys) store.set(key, new Map());

  const deletedKeys = [];
  const missingAssets = [];

  function openCache(name) {
    if (!store.has(name)) store.set(name, new Map());
    const entries = store.get(name);
    return {
      async addAll(urls) {
        for (const raw of urls) {
          const resolved = new URL(raw, scopeUrl).href;
          const disk = resolveSiteUrlToDisk(root, resolved);
          if (!disk) {
            missingAssets.push(raw);
            throw new Error(`Missing precache asset: ${raw}`);
          }
          entries.set(resolved, new Response(readFileSync(disk)));
        }
      },
      async put(req, res) {
        const href = new URL(typeof req === 'string' ? req : req.url, scopeUrl).href;
        entries.set(href, res);
      },
      async match(req) {
        const href = new URL(typeof req === 'string' ? req : req.url, scopeUrl).href;
        return entries.get(href);
      },
    };
  }

  const cachesMock = {
    async open(name) {
      return openCache(name);
    },
    async keys() {
      return [...store.keys()];
    },
    async delete(name) {
      deletedKeys.push(name);
      return store.delete(name);
    },
    async match(req) {
      const href = new URL(typeof req === 'string' ? req : req.url, scopeUrl).href;
      for (const entries of store.values()) {
        if (entries.has(href)) return entries.get(href);
      }
      return undefined;
    },
  };

  const listeners = new Map();
  const selfMock = {
    location: swUrl,
    registration: { scope: scopeUrl.href },
    caches: cachesMock,
    URL,
    Response,
    Request,
    Headers,
    Promise,
    Set,
    Map,
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    async skipWaiting() {},
    clients: { async claim() {} },
    async fetch(input) {
      const resolved = new URL(typeof input === 'string' ? input : input.url, scopeUrl).href;
      const disk = resolveSiteUrlToDisk(root, resolved);
      if (!disk) throw new Error(`Missing fetch asset: ${resolved}`);
      return new Response(readFileSync(disk));
    },
  };
  selfMock.self = selfMock;

  const context = vm.createContext(selfMock);
  vm.runInContext(source, context, { filename: relSwPath });

  async function dispatch(type) {
    const waitPromises = [];
    for (const fn of listeners.get(type) || []) {
      fn({
        waitUntil(promise) {
          waitPromises.push(Promise.resolve(promise));
        },
      });
    }
    await Promise.all(waitPromises);
  }

  try {
    await dispatch('install');
  } catch (error) {
    if (missingAssets.length) {
      for (const asset of missingAssets) {
        errors.push(`${relSwPath}: install precaches missing file "${asset}"`);
      }
    } else {
      errors.push(`${relSwPath}: install handler threw (${error.message})`);
    }
  }

  try {
    await dispatch('activate');
  } catch (error) {
    errors.push(`${relSwPath}: activate handler threw (${error.message})`);
  }

  const deletedForeign = deletedKeys.filter((key) => foreignKeys.includes(key));
  if (deletedForeign.length) {
    const prefix = isRootSw ? 'jk-arcade-' : `${path.dirname(relSwPath)}-`;
    errors.push(
      `${relSwPath}: activate deleted foreign shared-origin caches (${deletedForeign.join(', ')}); filter caches.keys() with k.startsWith('${prefix}') && k !== CACHE`,
    );
  }

  return errors;
}

function walkHtmlFiles(dir, root, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtmlFiles(full, root, out);
    else if (entry.name.endsWith('.html')) out.push(path.relative(root, full));
  }
  return out;
}

function checkHtmlSubpathSafety(root) {
  const errors = [];
  const rootAttr = /\b(href|src)\s*=\s*(['"])\/(?!\/)([^'"]*)\2/gi;
  for (const rel of walkHtmlFiles(root, root)) {
    const lines = readFileSync(path.join(root, rel), 'utf8').split(/\r?\n/);
    lines.forEach((line, index) => {
      rootAttr.lastIndex = 0;
      let match;
      while ((match = rootAttr.exec(line)) !== null) {
        errors.push(
          `${rel}:${index + 1}: root-relative ${match[1]}="/${match[3]}" breaks under GitHub Pages subpath /jk-arcade/; use a relative path (e.g. "./" or "../")`,
        );
      }
    });
  }
  return errors;
}

export async function checkStaticSafety(root) {
  const errors = [];
  for (const relSwPath of listServiceWorkers(root)) {
    const source = readFileSync(path.join(root, relSwPath), 'utf8');
    if (source.includes('workbox-') && source.includes('precacheAndRoute')) {
      errors.push(...checkWorkboxWorker(root, relSwPath, source));
    } else {
      errors.push(...(await checkCustomWorker(root, relSwPath, source)));
    }
  }
  errors.push(...checkHtmlSubpathSafety(root));
  return errors;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = parseRootArg(process.argv.slice(2));
  const errors = await checkStaticSafety(root);
  if (errors.length) {
    for (const error of errors) console.error(`ERROR: ${error}`);
    process.exit(1);
  }
  console.log('static safety check passed');
}
