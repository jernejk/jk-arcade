---
name: verify-jk-arcade
description: Drive JK's Arcade in headless Chrome the way a player does. Use when a change is visible in the launcher or in a game's first screen, or when you need proof beyond npm test.
---

# Verify JK's Arcade

The arcade is static files. A player opens the launcher, picks a game, and plays in the browser. `npm test` does not do that. This skill does.

Two drives can serve at once. `scripts/verify-launcher.mjs` always writes `/tmp/jk-arcade-verify-evidence`, so run one proof at a time.

## Launch

From the repo root:

```sh
node scripts/verify-launcher.mjs
```

The script starts `scripts/static-server.mjs` on `127.0.0.1` with a free port, then starts `google-chrome` headless with its own user-data directory. Ready means the launcher list is visible, or the Clinkwell mode question is visible, and the script prints `verified`.

`--only launcher` stops after the list. `--only clinkwell` opens `/clinkwell/` directly.

## Doctor

`scripts/verify-launcher.mjs` fetches the server before it drives the page. A bad run throws `Doctor failed` and a JSON object with `base`, `chromePid`, `chromeRunning`, and `httpStatus`. Drive the page only when `chromeRunning` is true and `httpStatus` is 200.

## Drive

Use the selectors in `features/`. The shipped script covers the launcher list and the Clinkwell mode question. For another feature, import `openArcade`, `goto`, `click`, `evaluate`, and `screenshot` from `scripts/drive-chrome.mjs` and follow that feature file. Prefer the accessible name or the `id` in the feature file. Do not click by coordinates.

```sh
node scripts/verify-launcher.mjs
```

## Evidence

The script writes three files and leaves them after Chrome exits:

- `/tmp/jk-arcade-verify-evidence/launcher.txt` has the doctor result, the game titles, the first Play href, and the Clinkwell heading and buttons.
- `/tmp/jk-arcade-verify-evidence/launcher.png` is the launcher after the list appears.
- `/tmp/jk-arcade-verify-evidence/clinkwell-picker.png` is the screen after Play.

Proof is the action plus the next screen. A title list without the Play result is incomplete for the launcher feature. Do not treat a unit test as a substitute for this path.

## Cleanup

`verify-launcher.mjs` closes the Chrome process it spawned, closes the server it opened, and deletes that Chrome profile. It does not delete `/tmp/jk-arcade-verify-evidence`. If a run throws before the `finally` in that script, kill the printed `chromePid` and do not kill other Chrome processes.

## Helpers

- `node scripts/verify-launcher.mjs` runs the launcher proof.
- `node scripts/static-server.mjs` is a library. `startStaticServer(root)` listens on `127.0.0.1` and an ephemeral port.
- `scripts/drive-chrome.mjs` exports `openArcade`, `doctor`, `goto`, `click`, `evaluate`, and `screenshot`.

Keep the map current with `/maintain-verification-skill` when a screen in `features/` changes.
