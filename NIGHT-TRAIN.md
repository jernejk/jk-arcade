# Night Train

Open [the station](./night-train.html) from the arcade. **Build a route** takes you straight to Pip’s lighthouse. **Map** lets you start on any island. The train, island vignettes, passengers, sky, rails and postcards are drawn locally in canvas.

## Your first delivery

1. Tap a mint tile next to the train or drag a line through adjacent tiles. Pick up the red parcel before reaching the flag. Collect the two stars along the way for a three-star ride.
2. Watch the number of rails left. Blue water costs two rails. Rocks block the way. Follow silver rails through their set entrances and exits. A violet key opens its matching lock.
3. Tap a piece of track to rewind, or choose **Undo**. **Hint** suggests a scenic route. If you need a detour, it keeps the longest stretch of your track that can still earn three stars. Hints are free.
4. **Pin track** remembers your route and carriage while you try a detour. The dotted line shows the other track. **Swap** shows its bonus stars and rails left. Press **P** to pin, unpin or swap. Use **×** to discard the alternate. The pin lives in this tab until you depart or change lines. Only the active track goes into your backup.
5. Choose **Depart**. The delivery is saved as the train leaves. Read the letter at the other end, print a postcard or pick another line.

Arrow keys lay rails, Backspace rewinds, H gives a hint and Enter at the flag dispatches the train. Tab reaches the controls. Escape closes a dialog or goes back one screen. The pause button stops scenery and skips train motion. The game starts paused if the device requests reduced motion. Sound starts off. Turn it on with the **?** menu. Unfold a narrow screen during play or tap the sparkle in the sky to call the star whale.

## Riding for weeks

Every island has six routes. Deliver the first gift, then choose line 2 or 3. These lead to lines 4 and 5 respectively. Both lead to the final delivery. Each line lights another lamp on its island. There are 42 letters and 126 stars to find. Replaying costs nothing and preserves the highest rating. A tied best replaces its postcard with the latest track and carriage.

The first three lines per island are free. Lines 4 and 5 each cost four sparks and line 6 costs six. A first departure spends the sparks. Start a free excursion from the map for a new puzzle worth one spark, as often as you like. Excursions follow a separate sequence through the seven islands and can be printed on arrival.

Finish a daily game through the station and return in the same browser and site. Tideline counts at any completed score. The four original daily links and their game saves are independent. Daily boards change at local midnight. Each different game and puzzle date earns one spark. The third stamp earns a ticket and one extra spark. The fourth turns it gold and adds another spark. That makes up to six sparks a day. Miss as many days as you like. The ticket book shows the most recent 28 calendar days and older sparks stay banked.

| Carriage | How to get it | Effect |
| --- | --- | --- |
| Night local | Start the game | Standard rails |
| Reef glass | Finish a daily tide | Water costs one rail |
| Ruby salon | Make a daily brooch in Jewel Swap | Gain one rail at each star |
| Air post | Deliver daily Sky Mail | Gain two rails at the gift |
| Clockwork | Clear daily Key Pals | Pass locks without a key |
| Moon sleeper | Earn a ticket | One extra rail |
| Sun chaser | Earn gold | Two extra rails |
| Star whale | Visit all seven islands | One extra rail, water costs one |

Story skies follow the local calendar in the southern hemisphere. Free excursions cycle through four seasonal deliveries so you can ride through cherry blossom, summer lights, falling leaves and snow in one sitting. **Postcards** lets you change the season on a souvenir whenever you like. Save a still 1800 × 1200 PNG or a looping animated PNG with 32 frames at 630 × 420. Open the animated file in a browser if a photo viewer shows only the first frame.

## Offline play and transferring a railway

Let the arcade finish its first online visit to cache the railway. Open each individual daily game online first if you plan to use its own offline mode. The railway works entirely in this browser without a login. It makes no third-party requests.

Use **Backup → Download backup** before clearing site data or changing devices. The same controls are available from **Tickets**. The file contains the railway, the current unfinished route, best story tracks, carriage choice, excursion count and banked stamps. It omits game journals, browser settings and other arcade data. To restore, choose that JSON file, check the totals and confirm **Replace my railway**. Current daily game results on this site will be read again, once per game and date.

The single railway key is `jk-arcade:night-train:1`. Loading a file checks its size, format, version, checksum, dates, route prerequisites, balance, carriages and legal moves. The checksum detects accidental changes. It does not authenticate the player. The game keeps an unreadable local save intact and falls back to in-memory play. A warning means you should download a backup before closing the tab.

## Local checks

Use Node 24. From the arcade directory in PowerShell run

```powershell
node --test test/catalog.test.mjs test/rail-engine.test.mjs
$env:ARCADE_MODULES = (Resolve-Path ../talk-deck-template/node_modules).Path
node --test --test-concurrency=1 test/night-train.test.mjs test/railway.test.mjs test/browser.test.mjs
```

Set `ARCADE_EVIDENCE` to an existing directory for screenshots and exported samples. The campaign tests use local Playwright interception. The launcher upgrade test serves snapshots on loopback and reads Git history. The generator in `rail-engine.js` is part of the version 1 save format. Keep existing blueprints stable or migrate stored tracks when changing it.
