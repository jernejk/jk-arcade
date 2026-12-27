# Highway to Doom: the score

Eight minutes and seven seconds for orchestra and choir, written for this one road. Every bar belongs to a place on it: where
the sky tears, where the hammer is caught, where the camera is held fast. It has nothing from a film: tunes, harmony and
arrangement were written for this story.

## What to listen for

It starts quietly and saves its strength. Before a big moment everybody holds their breath, the engine and the road too, and
then it comes all at once.

| File | From | What happens |
| --- | ---: | --- |
| `01.mp3` | 0:00 | The heroes gather, low strings and one horn. The sky holds its breath and tears open. |
| `02.mp3` | 0:29 | A town rises into the clouds, a warning, and it breaks. The town once more: its chord slides down with its engines, and goes out. |
| `03.mp3` | 0:52 | Silence. It falls, and from the blow on the tone is another one: a bell, a sigh, one bow that taps. Two halves of one team run at each other. |
| `04.mp3` | 1:11 | Drums of the valley, the titan, one blow. Then no music at all, and a snap of the fingers. |
| `05.mp3` | 1:42 | What is left: a cello, and a cave without music. |
| `06.mp3` | 2:00 | A van door, five years later, a city at night. |
| `07.mp3` | 2:26 | An idea in plucked strings, the launch, and a heist in five. |
| `08.mp3` | 3:10 | Morning breaks with a snap, a ship takes the light away, and the enemy is there. |
| `09.mp3` | 3:34 | Three against one. The line holds, everything goes quiet, and the portals open. |
| `10.mp3` | 4:05 | A giant, a hammer in the air, the storm, and four blows, the last the heaviest. |
| `11.mp3` | 4:41 | He has decided. |
| `12.mp3` | 4:55 | The last snap, a farewell, and the roots of a tree. |
| `13.mp3` | 5:23 | A branch that nobody knows. Three Earths drift in, and one of them breaks. |
| `14.mp3` | 5:44 | The others collide. A lonely woodwind among what fell. |
| `15.mp3` | 6:07 | The edict: the tune of the one who rules here. |
| `16.mp3` | 6:32 | A familiar tower, its lights go out, and the rest is on tiptoe. |
| `17.mp3` | 7:01 | The throne, and a quiet road that leads to it. |
| `18.mp3` | 7:29 | Twelve steps of light. Then something holds the camera, and a fist closes with the last bar. |
| `00.mp3` | | The loop of the page before the ride, 24 seconds. |

The nineteen files are 9.8 MB. Each begins 0.1 seconds early and goes on for 1.5 seconds, so that two of them meet inside the same
music. The whole is mixed to −16 LUFS with peaks below −1.6 dBTP.

## How it stays with the picture

The road gives the beat. [doom-reels-map.mjs](../doom-reels-map.mjs) knows the second of the score for every place on the road,
706 beats, 121 hits and the fourteen places where everything holds its breath. [doom-reels.mjs](../doom-reels.mjs) conducts:

- Whoever only steers rides on the clock the score was written to and hears it exactly as it was recorded.
- Whoever brakes, hurries or misses a launch strip gets an orchestra that plays slower or faster, at the same pitch. It goes on in
  pieces of about a tenth of a second, and between two of them it leaves out a few hundredths, or plays them twice: where the wave
  goes on as if nothing had happened, and never across a beat or a hit. Every hit is heard once, with its picture.
- Earphones without a cable play everything a moment late, and the browser knows by how much. Score and sounds then set out that
  much earlier, so that they are heard with their picture.
- Two files are in memory, the one that plays and the next. Chapters, pause, mute and a call on the phone find their place again.
  A chapter begins with the hit it was cut on, and a hit that falls next to a pause is heard once.
- When a file cannot be had, or has not come after four seconds, the coded score in [doom-score.mjs](../doom-score.mjs) steps in for
  the rest of the ride.

Change the pace of the ride or the place of a scene and the score has to be cut again. `node --test
test/vector-doom-reels.test.mjs` rides the whole road and says so.

## How it was made

39 cues with about 15,000 notes, written as code and played by [Walzer](https://github.com/DominikScholz/walzer) (MIT) with recorded
instruments. A tempo map ties each cue to the pictures: the beat bends, so that a chord falls on the frame where a stone lights up.
Everything was judged by ear, scene by scene, by listeners who had not heard it before.

## Whose instruments

- Horns, trumpets, trombones, woodwinds, strings and the far choir: **Sonatina Symphonic Orchestra** by Mattias Westlund, under the
  [Creative Commons Sampling Plus 1.0](https://creativecommons.org/licenses/sampling+/1.0/) licence. Its notes were cut, tuned,
  layered and mixed into this music. The licence covers the music, not the bare recordings, and it does not allow them to
  advertise anything but the work itself.
- The singers who stand near: **VocalSet** by Julia Wilkins, Prem Seetharaman, Alison Wahl and Bryan Pardo (2018), under
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Single notes of several singers were tuned and layered into a
  small choir.
- Solo strings, harp, organ, mallets and most of the drums: VSCO 2 Community Edition and VCSL by Versilian Studios, both CC0.
- Some big drums, crowded chords, slides, a scream and a whisper were generated for this score with Codex Sound (OpenAI).
