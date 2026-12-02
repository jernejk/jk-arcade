# Clinkwell

A portrait idle pit for JK's Arcade. Coins drop from a hopper, bounce inside a riveted well, and pay **clinks** every time they strike a pad. Two matching coins mint the next tier. Clear the goal and the well changes shape.

Inspired by drop-and-merge coin pits. Original name, pits, tiers, art, and rules. No store, no ads, no purchases for real money.

The opening screen offers two modes. Each has its own save.

## Modes

**Classic** is the default. Coins stay on the board. They are not called home. Two of the same tier merge when they touch, and again on a short timer, lowest tier first. The pit holds 50 live coins; at the cap, merges speed up instead of refusing a new coin, and the count reads `24/50`. Prices start cheap (a pad is $46, a coin is $220) and climb on a gentle curve. The first upgrade lands in 5–10 seconds, and the next few early upgrades are 6–36 seconds apart. Hits float a `+$`, and a merge flashes the new tier. Because the coins never leave, each well clears in 30–300 seconds, quicker at the start than Continuous:

900 · 4,200 · 5,200 · 9,000 · 15,000 · 24,000 · 38,000 · 58,000

**Continuous** is the hopper game. Coins fly for 2.35 seconds and return to the queue. The wallet carries from well to well; the bar is only the current well, which is why a coin can cost $720 while Tin Cup’s bar still says 900. The cabinet labels the purse “carries over” and the bar “This well”. Its goals and the 75–300 second pacing below are unchanged.

## Core loop

The steps below describe Continuous. Classic uses the same pads, tiers, and wells, but skips the hopper recall and the paid-merge requirement for pairs that touch.

1. Two copper **nubs** start in the hopper. The hopper fires one coin every 0.42s, up to 7 in the air. A counter beside the hopper shows the queue (`x108` and a short stack).
2. A coin pays clinks on each fresh pad contact, then flies for at most **2.35s** and is recalled to the hopper. Coins are not spent, and they do not stay in the well.
3. Spend clinks on three upgrades:
   - **Add Pad** opens the next bumper in this well.
   - **Add Coin** queues another nub.
   - **Merge** mints two of the same tier into one coin of the next tier. The merge holds for 1.15s while the two coins slide together.
4. The goal bar tracks clinks earned in this well. Filling it opens the next pit. Money, coins, pads bought, glints, and temper carry over. `levelEarned` resets.
5. When every pad slot in the well is open, Add Pad reads ALL PADS and stops. Owned pads do not add a leftover percent.

## Coin tiers

Pay is \(3^n\) clinks per hit before pad, chain, and temper. A merge is worth more than the pair it consumes (3× one coin, versus 2×).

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

Radius grows slowly: \(12 + \lfloor tier / 3 \rfloor\) world pixels. Mass is \(1 + tier \times 0.4\).

Add Coin always drops a nub. Price follows how many nubs are already owned, in the pit or the queue: `400 + 160 × nubs`. Merging two nubs away drops the price back to $400.

## Pads

| Kind | Look | Pay | Notes |
| --- | --- | --- | --- |
| Chevron | Amber and ink chevrons | 1× | Default bumper. |
| Kiln | Red-hot chevrons | 2× | Same contact, double clinks. |
| Vein | Green chevrons | 1.5× and a glint | The glint is granted on one vein hit in three, and only for slug tier or higher. |

Owned pads = `1 + padsBought`. Slot 0 is free. A locked slot that is part of the shell stays as plain metal. A locked bumper that is only a bumper is absent until bought. The next unbought slot is drawn as a ghost.

Add Pad, while this well still has a closed slot: `260 + 120 × padsBought` (260, 380, 500, 620…). There is no banked-pad bonus.

Some pads sit on slides. A slide pad pays once on a fresh contact and does not kick the coin back up, so it keeps sliding downhill. A bumper pad clamps the exit speed into 340–520 px/s.

Fans and wheels are stamped as 4px squares along their blades. Nothing is drawn with a canvas rotation. A wheel is a rim the coin sticks to: it rides the angle for a visible stretch, then steps off downward so the floor still earns. A coin falling fast from below is not captured.

## Economy curve

Merge cost depends on the tier you mint: $1,800, $4,200, $9,000, $22,000, $50,000, $120,000, $280,000, $650,000, $1,500,000. Chip and above also spend glints (2, 4, 8, 16 for result tiers 6–9). Lower mints are clinks only.

**Temper** is one curve: 4, 7, 11, 16, 22, 30, 40, 52 glints, then +14 each rank. The cabinet chip is at least 44px, reads `Temper N · +N0%`, and lights up when the next rank is affordable. Each rank is +10% and a flat +rank clinks on every hit.

Glints drip slowly so they stay a sink. A vein pays a glint on every third qualifying hit. Other hits below crown tier pay one glint on every tenth hit. Temper spends them. They do not pile into the thousands while the chip is used.

Hit value:

```
mult = pad × chain × (1 + 0.10 × temper)
clinks = round(base × mult + temper)
```

Chain: hits within 0.55s climb one step per frame, capped at 9. The pay uses that same step, which is the multiplier the badge shows: `1 + 0.25 × min(8, chain - 1)`, so the loudest chain is ×3.

One floater per bounce. It appears for a glint or a fat hit (at least $81 and 0.3% of the goal). Chain steps use that same bar, so a +$2 chain tick stays quiet.

Continuous goal clinks, by well index. They are round and strictly rising. Greedy (pads, then merges, then a few nubs), merge-first (save for a waiting pair), pad-first, the same greedy player with a 2 second decision gap, and a player who fills the hopper with nubs before the first merge each clear every well in 75–300 seconds:

900 · 27,000 · 64,000 · 170,000 · 400,000 · 4,500,000 · 9,000,000 · 17,000,000

The two starter nubs earn about $40 in the first 10 seconds, a few percent of Tin Cup, so the bar actually moves. After Crown Well the goal is `round(17_000_000 × 2.2^loop)` and the eight shapes cycle. Overflow pay still enters the wallet; the bar holds full until the player opens the next well.

## Wells

World is 360×500, y downward. One-sided walls face a gaze point inside the pit. The rivet pattern changes with each well. Coins that leave the field return to the hopper.

1. **Tin Cup** — U pit, hopper top-left. Floor chevrons, a shelf, a kiln, and a vein.
2. **Split V** — one descending slope each side, with the paying pads on the lower half where coins actually slide, then a small floor.
3. **Hopper House** — round arch bowl, house roof drawn behind it, eave bumpers.
4. **Verdigris Rail** — a long green slide that dumps into a paying bowl, with a kiln and a vein in the bowl.
5. **Fan Mill** — side blowers, a vein slide above the wheel on the left of the drop, a wheel the coins ride and then leave, then a kiln and a chevron continuing that fall to the floor.
6. **Gem Vault** — a steep slide of vein and kiln segments down the shaft, ending on the floor.
7. **Switchback** — one descending staircase of slide-pads (chevron, kiln, vein), then a floor. Bought pads are the ramps, not stickers on top of them.
8. **Crown Well** — a descending staircase of slide-pads and a small side blower off the shaft, so a high-tier roster still touches every shelf and the floor.

## Feel

- Gravity 1500 px/s². Speed cap 860.
- Substeps of 1/120s. Each coin's move is sliced so one slice is at most half a radius, which stops tunnelling.
- Pads restitution 0.92. Walls 0.42. Coin-to-coin 0.58. Slide rails keep the tangent.
- The pit is scaled by whole device pixels and letterboxed. No fractional CSS scale.
- Floating text, pad flash, squash, a short shake on big hits, the chain badge, the merge slide, and a goal fanfare. `prefers-reduced-motion` turns off shake and squash.
- Sound is two-note WebAudio blips (hit, buy, launch, merge, fanfare). Mute lives on the cabinet and in the wrench, and it is saved.

## Save

`localStorage` key `clinkwell-save`, version 1. Writes the wallet, well index, goal progress, upgrade counts, temper, mute, and each coin. Earnings arm a 1.2s save timer. Coins that fall out of the field are parked in the hopper queue before the write. A bad payload is ignored. A service worker caches the static game for offline reloads.

## Controls

Portrait first, including 360–430px widths. The cabinet is a single column: goal and wallet, the pit, then three thumb buttons. Header controls are at least 48px. Safe-area insets, no page scroll.

| Action | Touch | Keyboard |
| --- | --- | --- |
| Add Pad / Add Coin / Merge | Bottom buttons | 1 / 2 / 3 |
| Mute | Speaker | M |
| Wrench | Settings, temper, erase all progress, how to play | Esc closes |
| Next well | Banner button | Enter on the button, or N |

Desktop centers the same cabinet on a riveted bay. Coins are not dragged.

## Out of scope

No accounts, ads, offer walls, or real-money shop. Glints are only earned in the pit.
