# Craterwake title

Craterwake opens on a title with Start duel and How to play. The 3D view starts after Start duel.

## Sub-features

- `craterwake-title` shows the title and Start duel.
- `craterwake-help` opens How to play from the title.

## How to get to it (user POV)

- Open `craterwake/`.
- From the launcher, choose Play on the Craterwake cabinet.

## Driving it with the Chrome driver

Preconditions:

- `google-chrome` is on `PATH`.
- The current directory is the repo root.
- WebGL is available before you choose Start duel. The title itself does not need it.

- **Open the title.** From a short script, call `openArcade`, then `goto(session, '/craterwake/')`, then read the `h1` text and the button named Start duel. The heading is `Craterwake`. The Start duel button is `#start`.
- **How to play.** Click `#instructions`. The dialog `#panel` opens and its title is How to play.

There is no shipped one-shot for this screen yet. `node scripts/verify-launcher.mjs` does not open Craterwake. A proof that only opens the launcher does not cover this file.

## Gotchas

- Start duel throws a dialog, "3D view unavailable", when WebGL is missing. Record that dialog and stop. Do not skip Start duel and call the duel verified.
- The shell view needs the vendored Three.js file at `craterwake/vendor/three.module.min.js`. A 404 on that file is a failed load.
