# Piece by Pixel

Serve this directory over HTTPS or localhost. For example, run
`python -m http.server 8080 --bind 127.0.0.1` here and visit
`http://127.0.0.1:8080/`. Let the first online visit finish caching the
scenes. The service worker caches the app, scene art and all four classic
cuts. The game requires no build step, sign-in, remote assets or API.

## Sky Mail

Choose **Journey** for the next letter or **Daily route** for the puzzle
keyed to your local calendar day. The first visit includes an illustrated
guide. The question mark reopens it.

- From 1, drag or tap adjacent squares to reach the numbers in order.
  Visit every square exactly once. The final number must come last.
- Go around striped red fences. Leave a blue wind square in its arrow
  direction. The gold ring marks your next stop.
- Tap an earlier square to rewind to it. Drag backwards, use Undo, or
  press Backspace to retrace one step. Arrow keys move the envelope.
- Stripes mark squares you can no longer reach or leave. The check
  follows wind directions and fences, and keeps the last stop for last.
  A warning costs nothing and never counts as a hint.
- Hints show one move or a safe place to rewind. Any delivery earns
  a stamp. Finish without a hint for a star. Undo and restarting a path
  are free. A hinted attempt stays assisted until delivery. Replay to
  upgrade your stamp without risking a previously earned star.
- Each volume sends four letters to each of ten places. Boards grow
  from 4×4 to 6×6. Fences begin on route 4 and winds on route 13.
  More volumes use new seeds, revisiting the same art.
- **Stamps** opens the journey collection and daily archive. Select a
  date or tap a day in the week ending on that date. Missed days remain
  playable. Each unfinished route resumes separately. No streak expires.

Open a route directly with `#mail@4` or `#mail@2026-12-12`. Links carry
the puzzle, never the player's solution. Classic links still use the
original scene and optional tier, such as `#gull-harbor@master`.

## Classic postcards

Choose a postcard and difficulty. Restore half its landmarks to open the
next place. Drag from the tray or, on Normal with Twist off, tap a piece
then tap its place in the picture. Tap it again to cancel. With Twist on,
tapping still rotates. Pinch or use the wheel to zoom. Double tap or
use the frame button to see the whole card.

## Editing and persistence

- `js/routes.js` contains the deterministic generator, movement checks,
  save validation and guide. A seeded sequence of endpoint reconnections
  reshapes a serpentine walk without losing any cells. Numbered stops
  follow that walk. Fences occupy unused edges and wind arrows point
  along the walk. Other valid solutions count. A bounded search first
  tries to extend the player's path, then suggests a rewind to a known
  solution if search fails. This does not prove a dead end.
- `js/mail.js` contains interactions, delivery notes, stamps cropped
  from the original landmark bounding boxes and the local journal.
  `css/mail.css` controls the card, board, controls and stamp book.
  Edition 1 assumes the current ten-scene index order. Version seeds
  and saved routes together if changing generation or ordering.
- `js/play.js`, `js/tiers.js`, `js/assets.js` and `assets/scenes/`
  hold the classic engine, rules, masks, cuts and pixel art.
- Classic storage stays at `piece-by-pixel:v1`. The settings reset only
  clears classic progress. Sky Mail uses `piece-by-pixel:mail:1` on the
  same origin. Clearing site data removes both. Storage is device-local.
  If unavailable, play continues in memory. Bump the cache version in
  `sw.js` when updating shipped resources.

## Verification

Run `node --test tests/routes.test.mjs` with Node 24. The suite checks
fixed seeds, dates, legal moves, recovery and 4,000 generated routes.

Run `node tests/browser.mjs` with Chrome and Playwright available.
Set `PLAYWRIGHT_PATH` to an absolute Playwright package directory if
it cannot be resolved locally. Optionally point `EVIDENCE` at an existing
directory for screenshots. The runner serves this directory on a temporary
loopback port, uses isolated browser contexts, goes offline after initial
caching, and closes the server and browser at the end. It checks local
dates in Brisbane and Los Angeles, assisted replays, damaged and unavailable
storage, reduced motion, touch, keyboard and Classic save isolation.
