importScripts('../offline-game.js');
// A returning player opens the first edition from its own cache once more. It is a
// different game now, so swap it for the new one while the page is still fresh.
self.addEventListener('activate', event => event.waitUntil((async () => {
  if (!(await caches.keys()).some(name => name.endsWith('coinworks:1'))) return;
  await self.clients.claim();
  // Not awaited, because the new page waits for this worker to finish activating.
  for (const page of await self.clients.matchAll({type: 'window'})) page.navigate(page.url).catch(() => {});
})()));
installGame('coinworks', '2', [
  'style.css','game.mjs','mill.mjs','economy.mjs','panels.mjs','art.mjs','room.mjs','view.mjs','sound.mjs',
  'manifest.webmanifest','art/icon-192.png','art/icon-512.png','art/sky.webp','art/title.webp','art/icons.webp',
  'art/auto.webp','art/value.webp','art/glove.webp',
  '../kitebell/fonts/lilita-one.woff2','../kitebell/fonts/rubik-600.woff2',
]);
