# Squash & Merge

The index opens Classic. All previous query strings still use Classic, including debug fixtures. The dedicated `?pals` link opens Key Pals. Both modes use the original install manifest and scoped worker. When releasing changes, bump both the worker VERSION and the matching sm-build meta tag in the index. Precache new runtime files alongside the original files.

## Classic

Press Enter on the title screen or use Play. Hold any stack to read its top PR and remaining count. Dashed gold outlines identify other stacks showing the same top label. Move between stacks and release to send, or move off to cancel. Number badges show keyboard shortcuts. The small bottom badges count PRs.

Left and right arrows inspect stacks. Enter or Space sends the selection. M switches audio. Classic's number keys, Z, R and + still work. Finish a level without tools for a clean build. Replay to lower peak belt occupancy. The overlay reads visible button labels and result statistics. It stores clean records separately in `squash-merge:clean-builds:v1`. The original game continues to own `squash-merge:v1`.

## Key Pals

Tap two matching bots in the same row or column, or drag between them. Wires cross occupied sockets, gaps and screws. Each socket on the wire scores a point, including the endpoints. Remaining bots slide toward the large arrow, with screws splitting the lanes. The smaller arrow forecasts the following slide.

Tap a bot to compare wire values. A × warns that a wire leaves bots stranded with no legal pair. Drag to a twin to preview the slide and the number of wires available next. Release to connect or slide away to cancel. Arrow keys preview the same slide after you select a bot.

Clear the board to earn stars. Undo is unlimited. Hint looks for a path to a clear. If it finds a route from an earlier turn, you can keep playing or rewind to that position. Enter or Space selects a bot, Escape cancels, Z undoes, H hints and M mutes audio.

Shifts opens twelve campaign desks and a numbered Overtime series. Daily follows the browser's local date. Scores, moves and sound preference live in `squash-merge:key-pals:v1`. Progress remains in memory if storage is unavailable. Board deals and their three-star target come from the same seeded solver. The target is reachable and can be beaten.

The new desk, supervisor and six bot designs are local SVG geometry. Music cues use Web Audio. The fonts were already bundled with Classic. No build step or external resources are required.

## Verification

Run from this folder with Node 22 or newer. Browser tests require an existing Playwright installation with the chosen browser. Each fixture uses an ephemeral loopback port and closes its browser on exit.

```powershell
node test/rules.cjs
$env:NODE_PATH = 'path/to/node_modules'
$env:EVIDENCE = 'path/to/evidence'
$env:ARCADE_BROWSER = 'webkit'
node test/browser.cjs
node test/clean.cjs
$env:ARCADE_BROWSER = 'chromium'
node test/browser.cjs
```

The Chromium run also checks both modes offline after installation. The clean-build test uses the Classic debug witness and real stack buttons. All browser contexts are disposable.
