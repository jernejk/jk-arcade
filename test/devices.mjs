// The phones JK's Arcade is built for, in CSS pixels as a web page sees them.
//
// Safari keeps its own controls outside the page, so its insets are zero. A game on the
// Home Screen gets the whole display and has to stay clear of the safe-area insets. On an
// iPhone Duo they are lopsided: the status area is a column down one side.
//
// `estimate` marks numbers nobody has measured yet. Replace them once someone has.
import {readFile} from 'node:fs/promises';

const pose = (name, width, height, [top, right, bottom, left] = [0, 0, 0, 0], estimate = false) =>
  ({name, width, height, inset: {top, right, bottom, left}, estimate});

// Safari 27.1 sizes: https://webkit.org/blog/18486/webkit-features-for-safari-27-1/
// Home Screen sizes and insets: a web view on the iPhone Duo simulator, November 2026.
export const DUO = [
  pose('duo-folded', 382, 580),
  pose('duo-folded-landscape', 594, 368),
  pose('duo-open', 951, 585),
  pose('duo-open-portrait', 669, 867),
  pose('duo-side-by-side', 385, 571),
  pose('duo-app-folded', 466, 678, [0, 84, 34, 0]),
  pose('duo-app-folded-landscape', 678, 466, [0, 0, 34, 84], true),
  pose('duo-app-open', 951, 669, [0, 84, 20, 0]),
  pose('duo-app-open-turned', 951, 669, [0, 0, 20, 84], true),
  // After a turn or an app switch: https://bugs.webkit.org/show_bug.cgi?id=313800
  pose('duo-app-open-short', 951, 587, [0, 84, 20, 0]),
  pose('duo-app-open-portrait', 669, 951, [82, 0, 34, 0]),
];
// The display is 402 × 874 points. Safari sizes come from Playwright's iPhone 17 Pro, which has the same display.
export const PRO = [
  pose('pro', 402, 681),
  pose('pro-landscape', 756, 352),
  pose('pro-app', 402, 874, [62, 0, 34, 0], true),
  pose('pro-app-landscape', 874, 402, [0, 62, 21, 62], true),
];
export const TARGETS = [...DUO, ...PRO];

// Desktop browsers always report zero insets. Serve the page with variables in their place, then set those.
const inset = /env\(\s*safe-area-inset-(\w+)\s*(?:,[^()]*)?\)/g;
export const withInsets = text => text.replace(inset, 'var(--test-$1, 0px)');
export async function serveInsets(page, base) {
  await page.route(url => url.href.startsWith(base) && /(\/|\.(?:html|css|m?js))$/.test(url.pathname), async route => {
    if (process.env.ARCADE_SITE) {
      const response = await route.fetch();
      return route.fulfill({response, body: withInsets(await response.text())});
    }
    const path = new URL(route.request().url()).pathname, file = path.slice(new URL(base).pathname.length) + (path.endsWith('/') ? 'index.html' : '');
    const type = {html: 'text/html', css: 'text/css'}[file.split('.').pop()] ?? 'text/javascript';
    try { await route.fulfill({contentType: type, body: withInsets(await readFile(new URL('../' + file, import.meta.url), 'utf8'))}); }
    catch { await route.fulfill({status: 404}); }
  });
}
// Fold, unfold or turn the phone while the page runs. Returns the insets left for the page to
// handle. Without viewport-fit=cover that is none, because iOS keeps the page inside the safe area.
export async function setPose(page, {width, height, inset}) {
  const cover = await page.evaluate(() => /viewport-fit\s*=\s*cover/.test(document.querySelector('meta[name=viewport]')?.content));
  if (!cover) {
    width -= inset.left + inset.right;
    height -= inset.top + inset.bottom;
    inset = {top: 0, right: 0, bottom: 0, left: 0};
  }
  await page.evaluate(inset => { for (const [edge, n] of Object.entries(inset)) document.documentElement.style.setProperty('--test-' + edge, n + 'px'); }, inset);
  await page.setViewportSize({width, height});
  await page.waitForFunction(([w, h]) => innerWidth === w && innerHeight === h, [width, height]);
  return inset;
}
