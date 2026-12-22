---
name: vector-tide-track-design
description: Build or revise Vector Tide circuit scenery, animated landmarks, and playable track set pieces, then verify geometry and measure phone performance. Use for visual track design, previs, and scenery optimization, not unrelated Arcade games or soundtrack-only work.
---

# Vector Tide track design

Read [Vector Tide's README](../../../vector-tide/README.md). Keep route shape, handling, music, and other circuits unchanged unless the brief calls for changing them. Develop in an isolated checkout; a private playtest is not approval to merge or publish to the main game.

## 1. Design the drive before polishing it

- Divide the lap into sectors. For each, name a landmark visible at race speed, something nearby that makes the world feel inhabited, and where the eye goes next. Use near/mid/far layers, purposeful animations and occasional quiet stretches before reveals. Keep the racing line and hazards legible; do not use particle density to disguise weak staging.
- In previs, use rough silhouettes and motion to prove sightlines, scale, and timing before surface detail. For an encounter, compare real-speed approaches in both directions from at least two start times. Pause, revisit, and skip across it. Keep continuous ambience independent of driver position where appropriate. Tie discrete story or sound cues to track crossings, test once-per-crossing behavior, and respect the audio brief.
- Generate connected pieces from shared anchors in the same coordinate space. A canopy endpoint meets its support; a support meets its footing. Check the actual joint distances against a small, scale-appropriate tolerance and inspect from approach, side and underneath, not just the showcase angle. Intentional floating pieces need visible separation and a visual language that makes suspension unmistakable, such as a repeating field or deliberate shadow. Don't hide accidental gaps with decoration.
- Before optimizing, capture Race and Scenic checkpoints plus a short run through the weakest sector. Compare with a strong existing circuit at similar speed. Ask a creative reviewer (if available) to flag empty stretches, ambiguous silhouettes, disconnected-looking geometry and distracting motion; otherwise run the same review yourself. Iterate on what is visible in motion. Keep one timestamped, unretimed run of the weakest approach with the race pack and HUD visible. Check silhouettes, foreground occlusion, and flickering or coplanar surfaces from both directions. Label any manually chosen animation phase. Record what the visual pass is meant to preserve.

## 2. Profile, then optimize without flattening the track

- Save the visual-pass baseline. Compare before/after on the same phone or phone-sized browser, viewport, settings, route, speed and run length. Prefer actual mobile measurements; clearly label emulation and name the device/browser. Capture median and p95 frame time and visible hitch locations for a representative lap and the busiest scene. Add draw counts, GPU/CPU indicators, memory or asset load measurements when relevant and available. Record initial load, first draw of a newly built grid, and steady play separately. Alternate before/after runs at matched positions. Label synchronous readback, animation-frame intervals, render resolution, and hardware acceleration independently.
- Fix the measured bottleneck first. Consider culling, batching/instancing, cheap distant silhouettes, animation update throttling, or particle caps before deleting focal details. Recheck the same views and cue timings after every material tradeoff. Keep comparable screenshots and before/after timings; don't claim a phone performance win from desktop-only results.

## 3. Verify the way players enter

- Run relevant existing tests in `test/` (look for `vector-*.test.mjs`); add focused checks for shared anchors, clearance or exact-once track cues when changing them. Test Race and Scenic through the real entry links or menu, including steering/road readability, audio unlock, finish or loop, and reverse when supported. Check the landscape poses of the target phones, the iPhone Duo and the iPhone 18 Pro, with `node test/device-shots.mjs vector-tide/ --only 'landscape|open'` (see the `jk-arcade` skill), and a warm-cache upgrade when changing cached assets.
- In the handoff, state the visual changes, the weakest remaining area, the benchmark changes, and what was not tested on real hardware.

## 4. Release an unlisted preview only when approved

- An approved rough track can merge behind a default-off track flag once it is mechanically safe (drivable entry/finish, valid assets, isolated unlock/progression) without waiting for final art. Use an explicit preview URL that selects the gated track only for that visit. A plain visit, normal picker, cups, random selection, recent history, and official launcher must not expose it; test after previewing and after reload. Verify a warm cache/upgrade keeps normal behavior and doesn't preload hidden-track-only assets. Exercise flag-off or rollback on a disposable preview, including the explicit URL failing safely.
- An unlisted URL is discoverability, not access control: deployed files and routes may be inspectable. Keep genuinely private or surprise assets on an owner-only Site. Never treat a route token as authentication or this skill as permission to deploy.
- After verified integration, remove only your clean temporary worktree and branch once their changes are confirmed on main. Preserve unmerged work. Review stale temporary branches after one day; keep explicitly active branches and do not bulk-delete.
