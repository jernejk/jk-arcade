# Launcher list

The launcher reads `games.json` and shows one cabinet per game, in that order, with a Play link.

## Sub-features

- `launcher-list` shows every game title from `games.json`.
- `launcher-play` follows the first Play link into that game.

## How to get to it (user POV)

- Open the site root.
- Use a link in the jump strip. Each link is `#` plus the game id.

## Driving it with the Chrome driver

Preconditions:

- `google-chrome` is on `PATH`.
- The current directory is the repo root.

- **Open the list.** Run `node scripts/verify-launcher.mjs --only launcher`. Exit code 0. `/tmp/jk-arcade-verify-evidence/launcher.txt` has a `titles` array that matches `games.json` order, and `playHref` is `clinkwell/`. `launcher.png` shows the Ready to play list.
- **Follow Play.** Run `node scripts/verify-launcher.mjs`. After the list, the script clicks the first Play link. `launcher.txt` has `heading` `How should the coins live?`. `clinkwell-picker.png` shows that question.

## Gotchas

- Opening the HTML file directly does not load `games.json`. Use the script, which serves the repo over HTTP.
- The status line stays on "Loading the games…" until `games.json` arrives. Wait for `#ready` to be visible.
- The jump strip is hidden when `games.json` has fewer than two games.
