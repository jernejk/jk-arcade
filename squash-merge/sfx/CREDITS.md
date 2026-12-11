# Sound credits

Every sound in this folder is public domain: **CC0 1.0** (https://creativecommons.org/publicdomain/zero/1.0/).
Nothing needs attribution; we credit the authors anyway (Settings shows "Sounds: Kenney, Versilian Studios (CC0)").
The licence files that came with each pack are beside this file (`LICENSE-*.txt`), verified on 11 Dec 2026.

Processing (all files): mono, 44.1 kHz, the lead-in cut to 3 ms before the main transient (within 24 dB of the peak;
the reversed `rewind` keeps its swell) with a 3 ms fade-in, cut to a maximum length with a short fade-out, levelled per category (taps quietest, the press loudest, mallet notes peak −3 dBFS), MP3 96 kbps.
Some are low-passed, mixed or reversed, as noted. The event → file mapping is `src/content/sounds.ts`.

## Sources

| Pack | Author | URL | Licence |
|---|---|---|---|
| Interface Sounds 1.0 | Kenney | https://kenney.nl/assets/interface-sounds | CC0 (`LICENSE-Kenney-Interface-Sounds.txt`) |
| UI Audio (UI SFX Set) | Kenney | https://kenney.nl/assets/ui-audio | CC0 (`LICENSE-Kenney-UI-Audio.txt`) |
| Casino Audio 1.1 | Kenney | https://kenney.nl/assets/casino-audio | CC0 (`LICENSE-Kenney-Casino-Audio.txt`) |
| RPG Audio | Kenney | https://kenney.nl/assets/rpg-audio | CC0 (`LICENSE-Kenney-RPG-Audio.txt`) |
| Impact Sounds 1.0 | Kenney | https://kenney.nl/assets/impact-sounds | CC0 (`LICENSE-Kenney-Impact-Sounds.txt`) |
| Versilian Community Sample Library (VCSL) | Versilian Studios (Sam Gossner) | https://github.com/sgossner/VCSL | CC0 (`LICENSE-VCSL-CC0.txt`) |

## Files

| File | Pack | Original file | Processing |
|---|---|---|---|
| `click-a.mp3` | UI Audio | `Audio/click2.ogg` | ≤ 70 ms |
| `click-b.mp3` | UI Audio | `Audio/click4.ogg` | ≤ 70 ms |
| `click-c.mp3` | UI Audio | `Audio/click5.ogg` | ≤ 70 ms |
| `keyup.mp3` | Interface Sounds | `Audio/click_001.ogg` | low-pass 6 kHz |
| `flap.mp3` | Interface Sounds | `Audio/tick_002.ogg` | low-pass 2.6 kHz |
| `tock-a.mp3` | Casino Audio | `Audio/chip-lay-1.ogg` | low-pass 6 kHz |
| `tock-b.mp3` | Casino Audio | `Audio/chip-lay-2.ogg` | low-pass 6 kHz |
| `lift-a.mp3` | Casino Audio | `Audio/card-slide-1.ogg` | ≤ 120 ms |
| `lift-b.mp3` | Casino Audio | `Audio/card-slide-6.ogg` | ≤ 120 ms |
| `seat-a.mp3` | Casino Audio | `Audio/chip-lay-3.ogg` | ≤ 150 ms |
| `seat-b.mp3` | Casino Audio | `Audio/chips-stack-2.ogg` | low-pass 3.5 kHz |
| `clack-a.mp3` | Casino Audio | `Audio/chips-collide-1.ogg` | low-pass 7 kHz |
| `clack-b.mp3` | Casino Audio | `Audio/chips-collide-3.ogg` | low-pass 7 kHz |
| `thump-a.mp3` | Impact Sounds | `Audio/impactWood_light_000.ogg` + `Audio/impactMetal_medium_004.ogg` (−9 dB) | mixed |
| `thump-b.mp3` | Impact Sounds | `Audio/impactWood_light_002.ogg` + `Audio/impactMetal_medium_002.ogg` (−9 dB) | mixed |
| `flip.mp3` | Casino Audio | `Audio/card-place-1.ogg` | ≤ 160 ms |
| `pop.mp3` | Interface Sounds | `Audio/drop_002.ogg` | ≤ 120 ms |
| `runner.mp3` | Impact Sounds | `Audio/impactMetal_light_004.ogg` | ≤ 200 ms |
| `ka.mp3` | RPG Audio | `Audio/metalLatch.ogg` | low-pass 8 kHz |
| `zip.mp3` | Casino Audio | `Audio/card-slide-3.ogg` | ≤ 240 ms |
| `whir.mp3` | Casino Audio | `Audio/chips-handle-4.ogg` | ≤ 300 ms |
| `rewind.mp3` | Casino Audio | `Audio/card-slide-2.ogg` | reversed, ≤ 300 ms |
| `buzz.mp3` | Impact Sounds | `Audio/impactWood_light_001.ogg` + `Audio/impactWood_light_004.ogg` (95 ms later) | mixed, low-pass 1.8 kHz |
| `slam.mp3` | Impact Sounds | `Audio/impactPunch_heavy_002.ogg` + `Audio/impactMetal_heavy_004.ogg` (−4 dB) + `Audio/impactPlate_heavy_001.ogg` (−10 dB) | mixed |
| `clang.mp3` | Impact Sounds | `Audio/impactPlate_medium_000.ogg` | ≤ 450 ms |
| `marimba-c4.mp3` | VCSL | `Idiophones/Struck Idiophones/Marimba/Marimba_hit_Outrigger_C4_med_01.wav` | ≤ 900 ms |
| `marimba-g4.mp3` | VCSL | `Idiophones/Struck Idiophones/Marimba/Marimba_hit_Outrigger_G4_med_01.wav` | ≤ 900 ms |
| `marimba-f5.mp3` | VCSL | `Idiophones/Struck Idiophones/Marimba/Marimba_hit_Outrigger_F5_med_01.wav` | ≤ 900 ms |
| `marimba-c6.mp3` | VCSL | `Idiophones/Struck Idiophones/Marimba/Marimba_hit_Outrigger_C6_med_01.wav` | ≤ 800 ms |
| `glock-c7.mp3` | VCSL | `Idiophones/Struck Idiophones/Glockenspiel/glock_soft_C7_03.wav` | ≤ 900 ms |
| `vibes-c5.mp3` | VCSL | `Idiophones/Struck Idiophones/Vibraphone/Soft Mallets/Vibes_soft_C5_v1_rr1_Main.wav` | ≤ 1.8 s |
