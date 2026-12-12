# Clinkwell

A portrait idle pit for JK's Arcade. Coins drop from a hopper, bounce inside a riveted well, and pay **clinks** every time they strike a pad. Two matching coins mint the next tier. Clear the goal and the well changes shape.

Inspired by drop-and-merge coin pits. Original name, pits, tiers, art, and rules. No store, no ads, no purchases for real money.

The opening screen offers three modes. Each has its own save.

## Mint Trials

The six authored tables in `src/trials.js` are short score attacks. Each row in TABLES defines a title, five peg counts from top to bottom, zero-based seal indices in reading order, lateral acceleration, catcher angular speed and star thresholds. A UTC date hashes into a stable table, peg offsets and wind for Daily mint. All daily attempts use the Sun coin.

**Aim and timing.** The preview runs the same 120 Hz solver as the live coin for up to 112 steps. Drag along the glass or use six-unit arrow increments. The cup keeps moving while aiming. Drop with Space or the centre button. Tap either side of the glass or use its arrow to kick upwards and sideways. After three coins, take either two kicks per remaining coin or a cup widened from 72 to 112 units. A shot ends at the cup line or after seven simulation seconds. Help, pause, the boost choice and the results sheet freeze the table.

**Scoring.** A peg pays once per drop. The first strike on each gold seal per trial gives 250 base points and lights it. Other qualifying hits pay 50 base. Each previous distinct peg on this drop adds 20 points to the next hit. Landing inside the moving cup pays 300. The three stars reward all seals, the points target and the catch quota independently. A crown needs all three in a single six-drop run.

**Collection.** Completed trials update `clinkwell-mint-v1`. Each table keeps its best score, three earned bits and a crown flag. The 18 permanent stars unlock Moon at 3 (lower gravity), Comet at 8 (more lateral kick) and Nova at 14 (higher restitution). The starting Sun coin can crown every table. Daily records track the latest played date, its best and badges, and how many daily dates have been played. Trials store their own mute setting and coin selection. Unfinished runs are ephemeral. The campaign keys and payloads stay independent.

**Rendering.** `src/mint-art.js` draws the engraved harbour on a cached canvas per table. The main layer paints seals, a trajectory, score bursts and a coin trail. Reduced motion suppresses trails, sparks and drifting text. `src/mint.js` owns the controls, state transitions, album and sound. The service worker includes the game and practice modules. No external art or network calls are needed during play.

### Trick shots

`src/tricks.js` defines six one-coin boards. A UTC day index highlights one for practice, and all six stay open. Each uses the Sun coin and the trial solver. The cup waits at the centre until launch. Touch snaps to the same 51 six-unit aim positions as the arrow keys. A numbered seal always bounces the coin, but it only lights when its turn comes. Returning to an early seal can complete the sequence.

One kick is available. Focus freezes flight and previews the next 112 steps for a kick in either direction. Earlier and Later move four solver steps at a time. Seeking rebuilds the unassisted flight from the launch, so even a backwards seek through an impact returns the correct velocities. The previews and seeks discard sound and scoring events. The practice canvas stops redrawing when there is no movement or new input.

Completing the chain earns bronze. A catch with the chain earns silver. A centre error of at most 12 table units earns gold. A longer chain wins, then a higher medal, then a smaller absolute error. A tie leaves the old shot intact. Only drops that light a seal qualify. `clinkwell-tricks-v1` stores one input triple per board, containing aim coordinate, kick tick and direction. No kick is encoded as tick −1 and direction 0. The reader simulates valid inputs to reconstruct the best paths, medals and landing offsets. Replays never write progress. A change to route order or physics must account for the versioned inputs.

## Modes

**Classic** is the default campaign and plays as a clicker. Coins live on the board for good, slowly merge on their own, and the board holds at most 50. The first upgrade lands 5–10 seconds in, then something new is affordable every 4–30 seconds, and something pays at least once a second. Rules are in the Classic section below.

**Continuous** is the hopper game. Coins fly for 2.35 seconds and return to the queue. The wallet carries from well to well; the bar is only the current well. The cabinet labels the purse “carries over” and the bar “This well”. Prices are set against Tin Cup’s 1,300 goal so nothing on the first screen costs more than 30% of it.

The title screen shows a progress line on each card from its own save (`Classic · Split V · 33 coins · $2.4k`, `Continuous · Tin Cup · $469`, or `New`). The outlined campaign is the last one played, Classic if none. An old save from before modes existed loads as Continuous, and its card reads `Your saved run` until a mode has been picked.

## Classic

Code: `src/classic.js` (prices, pay, the ripe pick; pure) and `src/classic-session.js` (the tick). None of it runs on the Continuous path.

**Board.** Two nubs start on the board with $0. Coins are never deleted and never queued; only a merge removes coins, and it turns two into one. A coin that leaves the field, or has not paid for 2.0 seconds, is **lifted**: it fades up for 0.2s and drops again from the launcher. Lifts share a bucket of 6 a second, longest-waiting coin first. A coin crawling slower than 36 px/s is also nudged down.

**Cap and lid.** At 50 coins the lid shuts (red lid on the launcher, a clunk, the meter reads `50/50 merging…`). While it is shut the free drip stops and the clock merges every 1.5 seconds; it opens again at 40. Add Coin at exactly 50 first merges the lowest pair at once, ripe or not, then drops the new coin, so the count stays at 50. If 50 coins hold no pair below Opal, Add Coin reads `50/50 FULL`. The meter turns amber at 45.

**Merging: the consolidation clock.** No contact merge and no paid merge. A coin is **ripe** after 10 seconds on the board (a light 1px rim); a merged coin starts unripe again, so merges cannot cascade. With 8 or more coins the clock runs at `coins / 160` merges a second (one every 20s at 8 coins, every 4.8s at 33, every 3.2s at 50); below 8 it is idle; with the lid shut it is one every 1.5s. It picks the lowest tier with two ripe coins, then the closest two. The pair glows with a tether for 0.6s, slides together for 0.35s, and the new coin pops up at the midpoint. Two tier-k coins (2·3^k a hit) become one 3^(k+1) coin, so every merge is +50% pay and nub value Σ2^tier is conserved exactly. The first coin ever of a new tier gets an 80ms hit-stop and a 1.5s card, `NEW: Slug · $9/hit`.

**Pay.** `3^tier × pad kind × 1.3^(pads bought in this well)`, with the fraction carried from hit to hit so a +30% pad lifts a $1 nub on average too. No chain, glints or Temper in Classic; their badges are hidden.

**Upgrades** (the third button is Hopper instead of Merge):

| Button | Effect | Price |
| --- | --- | --- |
| Add Coin (2) | Drops one coin of the well’s base tier, `min(well, 5)`: nubs in Tin Cup, discs in Split V, up to rings | `30 × 1.45^k` for k ≤ 20, then `30 × 1.45^20 × 1.12^(k − 20)`; k = coins bought over the run, and a merge never lowers it |
| Hopper (3) | A free base-tier coin every `max(1, 6 × 0.82^h)` seconds while the lid is open (h = 0 drips every 6s from the start) | `100 × 2.4^h` for h ≤ 5, then `100 × 2.4^5 × 2^(h − 5)`; h = 0–8, then MAX at 9 |
| Add Pad (1) | Opens the next slot in this well | Tin Cup to Verdigris Rail: goal × 2%, 12%, 30% for pads 1–3. Fan Mill on: goal × 2%, 6%, 10%, 14%, 18% for pads 1–5 |

Pads are per well: they reset when the next well opens. Coins, wallet, the coin count k, and Hopper level carry over; the coins are dealt in rows across the top of the new well.

**Late prices.** Every player has bought 17–18 coins by 5:00 and reaches Hopper 6 after 3:00, so everything bought in the first three minutes, and every coin in the first five, is on the steep steps. After that the steps soften. On the steep curves alone, coin 40 cost about $59m, and Fan Mill to Crown Well went 30–60 seconds between buys after Hopper was MAX. Late coins add little to a crowded board, so the gentle coin step keeps one affordable without speeding up the wells. Late wells open with every pad reset, and the base tier stops at rings, so a well’s income starts low against its goal; the lighter pad shares keep the next pad within about half a minute. Every Classic policy (cheapest button every 0.5s or 2s, and coin-, hopper- or pad-first) buys something at least every 30 seconds from the first buy until Crown Well clears.

**Goals**, clinks earned in this well. Tuned so the cheapest-first clicker clears each well in 2–4 minutes, checking every 0.5s or every 2s:

15,000 · 100,000 · 450,000 · 3,000,000 · 7,500,000 · 30,000,000 · 75,000,000 · 200,000,000

After Crown Well the goal is `200,000,000 × 3^loop`.

**Tap the pit.** Coins within 48px of a tap jump up (`vy ≤ -420`) and reset their lift timer. A 48px ring shows the reach. At most 5 taps a second count. Taps pay nothing; tapping the densest pile at the limit lowers income, so it is for freeing a jam, not a strategy.

**Feedback.** Every hit flashes its pad for 60ms. With 8 coins or fewer every hit floats a `+$N`; above that each pad floats one rolling sum every 0.5s, and at most 12 floaters live at once. Hit blips are capped at 12 a second and 6 voices. The merge chime rises with tier. Buys click. Each button has a fill bar for wallet ÷ price and pulses with a chime when it becomes affordable. The wallet counts up. A countdown arc on the launcher shows the next drip. `prefers-reduced-motion` turns off the hit-stop, shake, squash, pulses and the roll-up.

**Classic-only shapes.** Fifty coins that never leave pile up, so three wells have a Classic variant (`CLASSIC_LEVELS`; Continuous keeps the originals):

- **Split V**: the floor runs 90–270 instead of 152–208. In the narrow V, 40 coins hit 0.24 times a second each; on the wide floor, 1.17.
- **Fan Mill**: the kiln and chevron below the wheel are shorter bumpers on the same line, ending at (250, 425). As slides they sat inside the pile and buying them lowered income.
- **Gem Vault**: the last vein slide ends at (227.5, 420) instead of 18px above the floor, which had steered the pile into the right-hand corner.

## Core loop (Continuous)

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

Continuous: Add Coin always drops a nub. Price follows how many nubs are already owned, in the pit or the queue: `120 + 60 × nubs`. Merging two nubs away drops the price back to $120. (Classic prices are in the Classic section.)

## Pads

| Kind | Look | Pay | Notes |
| --- | --- | --- | --- |
| Chevron | Amber and ink chevrons | 1× | Default bumper. |
| Kiln | Red-hot chevrons | 2× | Same contact, double clinks. |
| Vein | Green chevrons | 1.5× and a glint | The glint is granted on one vein hit in three, and only for slug tier or higher. |

Owned pads = `1 + padsBought`. Slot 0 is free. A locked slot that is part of the shell stays as plain metal. A locked bumper that is only a bumper is absent until bought. The next unbought slot is drawn as a ghost.

Continuous Add Pad, while this well still has a closed slot: `60 + 180 × padsBought` (60, 240, 420, 600…). There is no banked-pad bonus. `padsBought` is global in Continuous, so later wells can open with ALL PADS; that is known and left for a follow-up. Classic counts pads per well.

At Tin Cup open (two starter nubs, goal 1,300) the three prices are $60 pad (4.6%), $240 coin (18.5%) and $380 Nub→Disc merge (29.2%).

Some pads sit on slides. A slide pad pays once on a fresh contact and does not kick the coin back up, so it keeps sliding downhill. A bumper pad clamps the exit speed into 340–520 px/s.

Fans and wheels are stamped as 4px squares along their blades. Nothing is drawn with a canvas rotation. A wheel is a rim the coin sticks to: it rides the angle for a visible stretch, then steps off downward so the floor still earns. A coin falling fast from below is not captured.

## Economy curve

Continuous merge cost depends on the tier you mint: $380, $4,200, $9,000, $22,000, $50,000, $120,000, $280,000, $650,000, $1,500,000. Chip and above also spend glints (2, 4, 8, 16 for result tiers 6–9). Lower mints are clinks only.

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

1,300 · 55,000 · 260,000 · 1,400,000 · 2,600,000 · 7,000,000 · 10,000,000 · 21,000,000

The two starter nubs earn about $40 in the first 10 seconds, about 3% of Tin Cup, so the bar actually moves. After Crown Well the goal is `round(21_000_000 × 2.2^loop)` and the eight shapes cycle. Overflow pay still enters the wallet; the bar holds full until the player opens the next well.

## Wells

World is 360×500, y downward. One-sided walls face a gaze point inside the pit. The rivet pattern changes with each well. Coins that leave the field return to the hopper (Continuous) or are lifted to the launcher (Classic). Split V, Fan Mill and Gem Vault have Classic-only variants, described in the Classic section.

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
- Campaign pits use a whole-pixel backing scale and CSS sizing to fit the available space on short screens.
- Continuous: floating text, pad flash, squash, a short shake on big hits, the chain badge, the merge slide, and a goal fanfare. Classic feedback is listed in the Classic section. `prefers-reduced-motion` turns off shake and squash.
- Sound is two-note WebAudio blips (hit, buy, launch, merge, fanfare; Classic adds a buy click, a lid clunk and an affordable chime). Mute lives on the cabinet and in the wrench, and it is saved.

## Save

Version 1 payloads in `localStorage`. Each mode has its own key: `clinkwell-save` for Continuous (also the key saves used before modes existed; a payload with no `mode` loads as Continuous), `clinkwell-save-classic` for Classic, and `clinkwell-mode` for the last mode played. Writes the wallet, well index, goal progress, upgrade counts, temper, mute, and each coin. Classic also writes `hopper` (0–9) and each coin's `age` in seconds (clamped to 0–600), and never writes a queue. Older Classic saves load with Hopper 0 and every coin ripe; any queued coins drop live at the launcher; a board over 50 is merged down to 50 at load, never trimmed. Earnings arm a 1.2s save timer. In Continuous, coins that fall out of the field are parked in the hopper queue before the write. A bad payload is ignored. A service worker caches the static game for offline reloads.

## Controls

Portrait first, including 360–430px widths. The cabinet is a single column: goal and wallet, the pit, then three thumb buttons. Header controls are at least 48px. Safe-area insets, no page scroll.

| Action | Touch | Keyboard |
| --- | --- | --- |
| Add Pad / Add Coin / Merge (Continuous) or Hopper (Classic) | Bottom buttons | 1 / 2 / 3 |
| Nudge coins (Classic) | Tap the pit | — |
| Mute | Speaker | M |
| Wrench | Settings, temper (Continuous), change mode, erase this mode, how to play | Esc closes |
| Next well | Banner button | Enter on the button, or N |

Desktop centers the same cabinet on a riveted bay. Coins are not dragged.

`tools/measure.mjs` prints the headless pacing numbers (`classic <policy> <gap> [seconds] [log]`, `first5`, `gaps [all|clicker@0.5|…] [log]` for the whole-campaign buy gaps, `continuous <policy> <gap>`, `prices`). It is not loaded by the page or the tests.

## Out of scope

No accounts, ads, offer walls, or real-money shop. Glints are only earned in the pit.
