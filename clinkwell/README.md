# Clinkwell

Coins drop from a hopper into a riveted well. Every pad strike pays clinks. Merge two of a kind into a heavier tier, open more bumpers, and clear the goal so the well changes shape.

No accounts, ads, or real-money shop. Progress stays in this browser under `clinkwell-save`.

## Play

From the arcade repository root:

```sh
npx serve
```

Open `/clinkwell/`. The game is static files and does not need a build.

| Action | Touch | Keyboard |
| --- | --- | --- |
| Add Pad, Add Coin, Merge | Bottom buttons | 1, 2, 3 |
| Mute | Speaker | M |
| Settings, temper, reset | Wrench | Esc closes |
| Next well | Banner button | N |

The cabinet is portrait-first, including narrow phones. On a wide screen it sits in the middle of the bay.

## Tests

```sh
node --test
```

`npm test` runs the same command. The checks cover tier pay, upgrade prices, merge rules, goal math, save and load, tunnelling, coin collisions, and a short run in every well. They need only Node.
