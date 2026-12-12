# Tideline

Open [index.html](index.html) for immediate play. The same files can be served from `/jk-arcade/tideline/` or any other subdirectory. There is no build step, analytics, account or runtime dependency.

## Twelve casts

Tap any coloured piece. All its twins on the three straight axes through that piece come home, even across other colours. Each shell or pearl is worth one point. Every pearl caught repeats that sweep in all six directions and adds two bonus points. Each piece scores once, even on overlapping lines.

A sweep without pearls makes one when it reaches the count beside the pearl at the top right. A new pearl starts under the tapped shell. The tide slides all survivors, including that pearl, in the arrow's direction. This can line up multiple pearls for a later sweep.

Drag to compare catches. Hold still for a little over half a second to see the exact landing, including new shells. Release to cast or slide off the board to cancel. Undo is unlimited, including after the last cast. Rewinding preserves earned records.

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

## Local tests

With Node 22 or later, run these commands from this folder.

```powershell
node test/rules.cjs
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

The hand-drawn lettering, landscape, pieces, keepsakes and synthesised sounds are part of this game. The locally bundled Bricolage Grotesque font is supplied under the [SIL Open Font License](fonts/OFL-Bricolage.txt).
