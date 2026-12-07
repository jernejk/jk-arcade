# JK's Arcade verification map

Read this index, then the feature file for the screen you changed.

## Baseline preconditions

- The current directory is the repo root.
- `google-chrome` is on `PATH`.
- Run `node scripts/verify-launcher.mjs` for the launcher and Clinkwell. It refuses to continue when the doctor check fails.
- The script writes `/tmp/jk-arcade-verify-evidence`. Run one proof at a time.
- Drive only the Chrome process this run started.

## Driving conventions

- Start from the launcher unless the feature file names another URL.
- Use the `id` or accessible name in the feature file.
- Record the feature id with the evidence files.

## Proof and skip reporting

- Save the screen before the action and the screen after it when both exist.
- A skipped entry point is not verified by a different entry point.
- If a precondition is missing, stop and write the missing precondition in that feature's Gotchas. Do not change the journey so it passes.

## Features

- [Launcher list](./launcher.md) covers the game list, the jump strip, and the first Play link.
- [Clinkwell mode question](./clinkwell-mode.md) covers Classic and Continuous before a well starts.
- [Craterwake title](./craterwake-title.md) covers the title screen before a duel starts.
