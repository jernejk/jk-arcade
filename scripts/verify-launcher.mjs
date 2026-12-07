import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { click, doctor, evaluate, evidenceDir, goto, openArcade, screenshot } from './drive-chrome.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : 'all';
const session = await openArcade(root);

async function waitFor(expression, label) {
  const start = Date.now();
  let last = '';
  while (Date.now() - start < 8000) {
    try {
      const value = await evaluate(session, expression);
      if (value) return value;
      last = String(value);
    } catch (error) {
      last = error.message;
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(label + ' (' + last + ')');
}

try {
  const health = await doctor(session);
  if (!health.chromeRunning || health.httpStatus !== 200) {
    throw new Error('Doctor failed: ' + JSON.stringify(health));
  }
  const report = { health };

  if (only === 'all' || only === 'launcher') {
    await goto(session, '/');
    await waitFor(
      `(() => {
        const ready = document.querySelector('#ready');
        const status = document.querySelector('#status')?.textContent || '';
        if (status.startsWith("Couldn't")) throw new Error(status);
        return !!(ready && !ready.hidden);
      })()`,
      'Launcher did not show the game list',
    );
    report.titles = await evaluate(session, `[...document.querySelectorAll('#ready-list .marquee')].map((node) => node.textContent)`);
    report.playHref = await evaluate(session, `document.querySelector('#ready-list a.play')?.getAttribute('href')`);
    if (!report.titles.includes('Clinkwell') || !report.titles.includes('Craterwake')) {
      throw new Error('Launcher titles: ' + report.titles.join(', '));
    }
    if (report.playHref !== 'clinkwell/') throw new Error('First Play link is ' + report.playHref);
    await screenshot(session, path.join(evidenceDir, 'launcher.png'));
  }

  if (only === 'all' || only === 'clinkwell') {
    if (only === 'clinkwell') await goto(session, '/clinkwell/');
    else await click(session, '#ready-list a.play');
    await waitFor(
      `document.querySelector('h1')?.textContent?.includes('How should the coins live') ? true : null`,
      'Clinkwell picker missing',
    );
    report.heading = await evaluate(session, `document.querySelector('h1').textContent`);
    report.classic = await evaluate(session, `document.querySelector('#pick-classic')?.textContent`);
    report.continuous = await evaluate(session, `document.querySelector('#pick-continuous')?.textContent`);
    if (report.classic !== 'Classic' || report.continuous !== 'Continuous') {
      throw new Error('Mode buttons: ' + report.classic + ', ' + report.continuous);
    }
    await screenshot(session, path.join(evidenceDir, 'clinkwell-picker.png'));
  }

  await mkdir(evidenceDir, { recursive: true });
  await writeFile(path.join(evidenceDir, 'launcher.txt'), JSON.stringify(report, null, 2));
  console.log('verified ' + (report.titles?.length ?? 0) + ' games; clinkwell heading: ' + (report.heading || '(not opened)'));
} finally {
  await session.close();
}
