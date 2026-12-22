# Filming the games

These scripts film a game in a browser one frame at a time, with its sound, and put the clips together into a trailer. The page runs on a clock that only moves when a frame is taken (`clock.js`), so a recording is smooth and in sync on a busy computer.

You need `ffmpeg`, and `ARCADE_MODULES` set to a `node_modules` folder with Playwright.

```sh
node tools/film/nap-patch.mjs clips            # films every clip, or name the ones you want
node tools/film/promo.mjs tools/film/nap-patch.mjs clips videos/nap-patch.mp4
node tools/film/promo.mjs tools/film/nap-patch.mjs clips tall.mp4 tall
node tools/film/promo.mjs tools/film/nap-patch.mjs clips look.mp4 --stills 1.5,8,20
```

- `film.mjs` is the camera: `start`, `roll(seconds)`, `tap`, `drag`, `press(selector)`, `rollUntil(selector)`, `stop`.
- `<game>.mjs` holds a game’s clips and its storyboard.
- `promo.mjs` and `promo.html` add the title, captions, music and address. A wide film also leaves a poster and a short moving preview for the README.
- `art/` has the key art behind the titles.

Sound starts with the first touch, so touch the page before a clip begins. Look at a few `--stills` before drawing the whole film. `--sound` mixes the sound again without drawing the pictures.
