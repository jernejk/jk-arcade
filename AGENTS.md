# JK’s Arcade

Small browser games with no ads, purchases or accounts. GitHub Pages serves `main` at https://jernejk.github.io/jk-arcade/, so a push to `main` is a release. The repository is public. Keep private details out of code, notes and commits.

## Frozen release: Tiny Bot, Giant Trouble

The Christmas Edition can change through 26 December 2026 in Brisbane. From **00:00 on 27 December 2026 Australia/Brisbane (AEST, UTC+10)**, do not edit, remodel, clean up, refactor, regenerate, redeploy, or migrate this game or its Arcade listing and assets, including as part of bulk changes, unless JK explicitly reopens it. Keep its original Site link so players retain their existing saves. This freeze does not stop unrelated Arcade work.

## Target phones

Every game has to play well on an **iPhone Duo** and an **iPhone 18 Pro**, in Safari and from the Home Screen. That means folded, open, upright and on its side. Desktop still has to work.

- Follow the `jk-arcade` skill in [`.agents/skills/jk-arcade/SKILL.md`](.agents/skills/jk-arcade/SKILL.md) when you add a game or change a layout, a control or a dialog.
- The sizes and safe areas are in [`test/devices.mjs`](test/devices.mjs). Import them instead of copying them.
- Look at the game on every target before you call it done: `node test/device-shots.mjs coinworks/`.

## Working here

- Some games have editable source here and some are a static build. Read the game’s README first.
- Run `node --test test/catalog.test.mjs`, `node test/tap-guard.cjs --check` and the game’s own tests. The [README](README.md#launcher-checks) explains `ARCADE_MODULES`, which the browser tests need.
- Players run the cached copy. When you release a change, bump the version and check the file list in the game’s `sw.js`. Bump the root `sw.js` for a change to the launcher, a cover or a screenshot.
- Vector Tide tracks have their own skill, `vector-tide-track-design`.
