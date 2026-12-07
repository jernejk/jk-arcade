# JK's Arcade

The site is static files. GitHub Pages serves them under `/jk-arcade/`. `games.json` is the list the launcher renders.

| Rule | Enforced by |
| --- | --- |
| `games.json`, the README table, `sw.js`, and `manifest.webmanifest` name files that exist, and the README follows `games.json` order | `scripts/check-catalog.mjs`, run by `npm test` |
| A service worker deletes only caches from its own game, and HTML links stay relative to the page | `scripts/check-static-safety.mjs`, run by `npm test` |
| `localStorage` and `sessionStorage` run inside `try`, and a page-level `keydown` listener ignores Alt, Ctrl, and Meta | ESLint rules `arcade/safe-storage` and `arcade/keydown-guard-modifiers`, run by `npm test` |
| The shared file server refuses a path that only shares a prefix with the repo directory | `test/static-server.test.mjs`, run by `npm test` |

No check covers the three lines below.

- Replace a published build in `block-loop-shooter/`, `jewel-swap/`, `loose-ends/`, `nap-patch/`, `shiftworks/`, or `tumbleverse/` by copying a new build. Do not edit the minified files in place.
- `npm test` does not play a game. When a change is visible in the browser, follow `.cursor/skills/verify-jk-arcade/SKILL.md`.
- Leave a pull request unmerged until JK says to merge it.
