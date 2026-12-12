# Tideline

Open [index.html](index.html) for immediate play. The same files can be served from `/jk-arcade/tideline/` or any other subdirectory. There is no build step, analytics, account or runtime dependency.

## Twelve casts

Tap any coloured piece. All its twins on the three straight axes through that piece come home, even across other colours. Each shell or pearl is worth one point. Every pearl caught repeats that sweep in all six directions and adds two bonus points. Each piece scores once, even on overlapping lines.

A sweep without pearls makes one when it reaches the count beside the pearl at the top right. A new pearl starts under the tapped shell. The tide slides all survivors, including that pearl, in the arrow's direction. This can line up multiple pearls for a later sweep.

Drag to compare catches. Hold still for a little over half a second to see the exact landing, including new shells. Release to cast or slide off the board to cancel. Undo is unlimited, including after the last cast. Rewinding preserves earned records.

Tap **Plan** on the tide arrow or press P to compare two casts. Pick the first shell to see its landing, then try different follow-ups. **Change** lets you pick a different first shell. **Cast first** or C plays one move and leaves a ring on the follow-up. Cancel or Escape discards the plan. Nothing is saved or scored until you commit a cast.

Arrow keys enter and move around the board. Enter casts. Hold Space to preview and release to cast, or press Escape to cancel. Z undoes a cast, M toggles sound and H opens help. Settings offer sound, four skies and reduced motion. The OS reduced motion preference is also respected.

## Replay and progression

The gold button switches between the local calendar day and a separate series of numbered voyages. Past tides reopens started charts. Each chart fixes the starting layout, tide pattern, piece mix and a supply for each of the twelve casts. Each cast draws from the same supply on every retry. The arrow and the pearl threshold matter most when planning a chain.

| Sea | Kinds | Starting pearls | Make a pearl | Tide pattern |
| --- | ---: | ---: | ---: | --- |
| Beacon Bay | 4 | 1 | 7 | Three bearings, two casts each |
| Twin Reefs | 4 | 3 | 7 | Reverses every cast |
| Honey Shoal | 3 | 1 | 9 | Rotates one step each cast |
| Glass Cove | 4 | 0 | 6 | Swings around one bearing |
| Moon Sound | 4 | 5 | 8 | Rotates two steps each cast |
| Star Strait | 3 | 2 | 8 | Reverses every second cast |

The captain plays two legal routes before each chart starts. One takes the highest immediate score and one looks ahead through the following cast. The stronger completed route sets the star goals. The captain can be beaten. First finishes on different charts earn twelve illustrated keepsakes over 78 tides. Scores never block access to the next voyage. There is no streak to lose.

Progress, settings and the current move lists live in `localStorage` under `tideline.v1`. Storage belongs to the current browser and origin. A browser that denies storage can still play for the session. File URL storage behaviour varies by browser. The game has no external requests. On HTTPS or localhost a worker scoped to this folder caches the files for offline reloads after its first successful install. Bump `VERSION` in [sw.js](sw.js) when changing cached assets.

## Bottle post

1. Play any daily tide or voyage. Finish all twelve casts and choose **Challenge a friend**. **Copy code** gives you a short TL1 code to pass along yourself. When playing on HTTP or HTTPS, **Copy link** uses the same game path and a `#bottle=` fragment. It drops the query string. Local files offer only the code so your file path stays private. If clipboard access fails, copy the selected text manually.
2. Open the bottle in the sky, press **B**, or use **Choose a tide**. Paste the code and press **Open bottle**. A link opens this same invitation. Only **Play this tide** starts the challenge. The sender’s route and score stay hidden through your final cast. You get exactly the same starting shells, currents, pearls and incoming supplies, with the usual preview and undo.
3. At the finish, the boats follow both players’ actual cumulative scores. **Replay best casts** plays the sender’s three highest scoring sweeps, breaking ties by pearls and then earlier cast. Choose **You** or **Friend** to compare the same turn. **All 12 casts** shows the full run. Tap the board to switch between sweep and landing. Use the arrows or Left and Right to step, and Escape for results. Reduced motion starts with manual stepping. **Send mine** makes a fresh code from your own twelve casts.

Bottle post keeps one separate challenge in `tideline.bottle.v1`, containing just the received code and your current casts. Reopen the bottle to resume or see results. A different invitation warns before replacing it. Your usual chart, keepsakes, voyage number and daily completion record for Night Train stay separate. The original `#daily` entry still opens the local day.

Codes carry a version, a daily date or numbered voyage, twelve shell positions and a copying checksum. There are no names, scores, timestamps, URLs or free text in the payload. [bottle.js](bottle.js) bounds the input before unpacking it, checks the canonical encoding and replays every move through [sea.js](sea.js). Bad dates, truncated or extended records, impossible pearl taps and malformed codes cannot start a game. The checksum catches transcription mistakes. Anyone can construct a legal route, so this is a friendly challenge with no identity or anti-cheat guarantee. Nothing is sent automatically. No server, account or clipboard read is involved.

## Local tests

With Node 22 or later, run these commands from this folder.

```powershell
node test/rules.cjs
node test/bottle.cjs
node test/pilots.cjs 60
```

The rules test covers six-direction sweeps, echo chains, stable gravity, fixed supply, legal replay, 366 daily charts and 180 voyages. It compares seeded random, greedy and two-cast policies. The second command prints a shorter per-sea balance report.

The browser runner uses a test-only Playwright Core install and its matching Chromium and FFmpeg binaries. If those are already available, point `NODE_PATH` at the folder containing `playwright-core`. To set up a separate test directory on Windows, use the following commands.

```powershell
$evidence = Join-Path $env:TEMP 'tideline-evidence'
$tools = Join-Path $evidence 'tools'
npm install --prefix $tools --no-save --no-package-lock playwright-core@1.56.1
$env:NODE_PATH = Join-Path $tools 'node_modules'
node (Join-Path $env:NODE_PATH 'playwright-core\cli.js') install chromium
node test/browser.cjs $evidence --clip
```

Omit `--clip` for screenshots and tests alone. Use `--clip-only` for just the real-time gameplay recording. The runner fixes the date to 12 December 2026 in Brisbane, exercises touch and keyboard input, and checks each landing against the rules. It tests the files directly and briefly binds an ephemeral loopback port inside the test process for the scoped worker and offline reload checks. No external deployment is involved.

With Playwright Core and matching Chromium and WebKit browsers already available, run the file-mode challenge checks sequentially. Each engine plays both sides with touch, exercises keyboard controls, validates every replay frame, and saves screenshots and a log in the specified evidence folder.

```powershell
node test/post.cjs $evidence chromium
node test/post.cjs $evidence webkit
node test/browser.cjs $evidence --offline-only
```

The file checks resize live through 382×580, 382×618, 382×678, 951×585, 951×620, 867×669 and 669×867 and simulate safe insets. The offline check also covers a copied link and a cached launch from both directory and named index paths. Clipboard writes in these tests use an in-page stand-in.

The hand-drawn lettering, landscape, pieces, keepsakes and synthesised sounds are part of this game. The locally bundled Bricolage Grotesque font is supplied under the [SIL Open Font License](fonts/OFL-Bricolage.txt).
