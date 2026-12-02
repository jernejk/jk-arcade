# Clinkwell

A portrait idle pit for JK's Arcade. Coins drop from a hopper, bounce inside a riveted well, and pay **clinks** every time they strike a pad. Two matching coins mint the next tier. Clear the goal and the well changes shape.

Inspired by drop-and-merge coin pits. Original name, pits, tiers, art, and rules. No store, no ads, no purchases for real money.

## Core loop

1. A copper **nub** falls out of the hopper and lives in the pit. It is never spent or lost.
2. Chevron, kiln, and vein pads kick coins back up. Each new contact pays clinks. Vein pads also drop **glints**.
3. Spend clinks on three upgrades:
   - **Add Pad** opens the next bumper in this well.
   - **Add Coin** drops another nub.
   - **Merge** mints two of the same tier into one coin of the next tier.
4. The goal bar tracks clinks earned in this well. Filling it opens the next pit. Money, coins, pads, glints, and temper carry over.
5. When every pad slot in the well is open, Add Pad reads ALL PADS and stops. It does not sell a weak permanent bonus.

The hopper keeps firing the coins you already own. They stay in the well and keep paying. That is the idle loop: more coins, richer tiers, more pads, louder payouts.

## Coin tiers

Pay is \(3^n\) clinks per hit before pad, chain, temper, and banked-pad multipliers. A merge is worth more than the pair it consumes (3× one coin, versus 2×).

| Tier | Name | Metal | Pay |
| ---: | --- | --- | ---: |
| 0 | Nub | Copper | $1 |
| 1 | Disc | Tin | $3 |
| 2 | Slug | Brass | $9 |
| 3 | Washer | Silver | $27 |
| 4 | Crown | Gold | $81 |
| 5 | Ring | Platinum | $243 |
| 6 | Chip | Emerald | $729 |
| 7 | Cab | Ruby | $2,187 |
| 8 | Star | Sapphire | $6,561 |
| 9 | Opal | Opal | $19,683 |

Radius grows slowly: \(12 + \lfloor tier / 3 \rfloor\) world pixels, so a full pit stays readable. Mass is \(1 + tier \times 0.4\).

Add Coin always drops a nub. The first nub is free and does not raise the Add Coin price.

## Pads

| Kind | Look | Pay | Notes |
| --- | --- | --- | --- |
| Chevron | Amber and ink chevrons | 1× | Default bumper. Exit speed at least 560 px/s so the pit never goes quiet. |
| Kiln | Red-hot chevrons | 2× | Same kick, double clinks. |
| Vein | Green chevrons | 1.5× and +1 glint | Glint only if the coin is slug tier or higher (tier ≥ 2). |

Owned pads = `1 + padsBought`. Slot 0 is free. A locked slot that is part of the shell stays as plain metal so the pit never has a hole. A locked bumper that is only a bumper is absent until bought. The next unbought slot is drawn as a ghost.

Banked pads (owned beyond this well's slot count) add +5% pay each.

## Economy curve

Add Coin is priced from how many **nubs are in the well right now**, not from lifetime purchases: `25 + 20 × nubs` (25, 45, 65, 85…). Merging two nubs away drops the price back to $25, so the next tier stays affordable.

Add Pad, while this well still has a closed slot: 80, 140, 220, 340, 500, 720, 1000. When every slot is open the button reads ALL PADS and does nothing. There is no banked +5% trap.

Merge cost depends on the tier you mint, not how many merges you have already done: $10, $28, $70, $180, $450, then higher for the gem metals. Chip and above also spend glints (2, 4, 8, 16).

Temper, on the cabinet, spends 4, 7, 11, 16… glints. Each rank is +10% and a flat +rank clinks. Nubs and discs shed a glint every fourth hit, so the sink works before the gem tiers. Vein pads and crown-tier coins shed glints too.

Buttons grey out when the wallet cannot pay. At 160 coins, Add Coin reads PIT FULL.

Minting into chip or above also spends glints: result tier 6, 7, 8, 9 costs 2, 4, 8, 16 glints. Lower mints are clinks only.

**Temper** (wrench, not a shop) spends 8, 16, 32, 64… glints. Each rank adds ×0.10 and a flat +rank clinks on every hit.

Hit value:

```
mult = pad × chain × (1 + 0.05 × bankedPads) × (1 + 0.10 × temper)
clinks = round(base × mult + temper)
```

Chain: hits within 0.55s climb one step per frame, capped at 9. Multiplier is `1 + 0.25 × min(8, chain - 1)` so the loudest chain is ×3. The first hit of a quiet pit is ×1.

Goal clinks, by well index, tuned so an engaged player (merge when a pair is affordable, keep up to four nubs, buy open pads, temper when idle) clears each well in about two to four minutes:

18,314 · 449,686 · 2,080,415 · 1,389,306 · 1,154,442 · 5,740,862 · 1,100,000 · 6,395,537

After Crown Well the goal is `round(6_395_537 × 2.2^loop)` and the eight shapes cycle. A ring is reached well inside half an hour. Overflow pay still enters the wallet; the bar holds full until the player opens the next well.

## Wells

World is 360×500, y downward. One-sided walls face a gaze point inside the pit. Coins that leave the field respawn in the hopper.

1. **Tin Cup** — U pit, hopper top-left. Floor chevrons, then angled side bumpers, then a kiln and a vein.
2. **Split V** — steep V with pads set into the slopes and a small floor.
3. **Hopper House** — round arch bowl, house roof drawn behind it, eave bumpers.
4. **Verdigris Rail** — a long green slide that dumps into a paying bowl, with a vein kicker at the end of the rail.
5. **Fan Mill** — U pit plus two blowers that loft coins into overhead pads.
6. **Gem Vault** — narrower shaft, staggered vein ledges.
7. **Switchback** — three slide ramps, each ending in a paying kicker, then a floor pad.
8. **Crown Well** — shelves down a deep shaft, a floor blower, kiln and vein caps.

## Feel

- Gravity 1500 px/s². Speed cap 860.
- Substeps of 1/120s. Each coin's move is sliced so one slice is at most half a radius, which stops tunnelling.
- Pads restitution 0.92. Walls 0.42. Coin-to-coin 0.58. Slide rails kill the inward component and keep the tangent.
- Spatial hash for pairs. Three separation iterations. A final wall pass after coins shove each other.
- Juice: floating `+$` text, pad flash, squash, spin, short shake on big hits, chain badge, merge burst, hopper wheel, `$/s` rate. `prefers-reduced-motion` turns off shake and squash.
- Sound is WebAudio blips, one hit voice at a time, mute on the cabinet and in the wrench. Mute is saved.

## Save

`localStorage` key `clinkwell-save`, version 1. Writes the wallet, well index, goal progress, upgrade counts, temper, mute, and each coin's tier and motion. Saved on a short timer, on hide, and on page exit. A bad payload is ignored and the well starts fresh. Storage failures do not stop play.

## Controls

Portrait first, including 360–430px widths. The cabinet is a single column: goal and wallet, the pit, then three thumb buttons. Safe-area insets, no page scroll, 48px targets.

| Action | Touch | Keyboard |
| --- | --- | --- |
| Add Pad / Add Coin / Merge | Bottom buttons | 1 / 2 / 3 |
| Mute | Speaker | M |
| Wrench | Settings, temper, reset, how to play | Esc closes |
| Next well | Banner button | Enter on the button, or N |

Desktop centers the same cabinet on a riveted bay and keeps the buttons usable. Pointer and touch both hit the buttons. Coins are not dragged.

## Out of scope

No accounts, ads, offer walls, or real-money shop. Glints are only earned in the pit.
