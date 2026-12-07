# Clinkwell mode question

Clinkwell asks whether coins stay in the pit or keep firing before a well starts.

## Sub-features

- `clinkwell-modes` shows Classic and Continuous.
- `clinkwell-from-launcher` reaches that question from the launcher Play link.

## How to get to it (user POV)

- Open `clinkwell/`.
- From the launcher, choose Play on the Clinkwell cabinet.

## Driving it with the Chrome driver

Preconditions:

- `google-chrome` is on `PATH`.
- The current directory is the repo root.

- **Direct entry.** Run `node scripts/verify-launcher.mjs --only clinkwell`. Exit code 0. `launcher.txt` has `classic` `Classic` and `continuous` `Continuous`. `clinkwell-picker.png` shows both buttons.
- **Launcher entry.** Run `node scripts/verify-launcher.mjs`. The same heading is present after the Play click.

## Gotchas

- The cabinet controls under the question are inert until a mode is chosen. A click on Add Pad before that choice does not start a well.
- Choosing Classic or Continuous starts a saved or new well. Stop before that click unless the journey is about play.
