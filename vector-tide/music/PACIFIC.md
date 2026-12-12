# Vector Tide · Pacific

Three original instrumentals for JK Arcade. Only the three MP3s are needed at runtime. All times below refer to the gapless decoded audio.

## Recordings

| Course | Title | File | BPM | 4/4 bars | Exact seconds | Exclusive end frame | LUFS-I | dBTP |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Vertical Current · Chongqing | Switchback Lanterns | `chongqing.mp3` | 160 | 52 | 78.000 | 3,744,000 | −13.999 | −4.5 |
| Fogline · San Francisco | Bell on the One | `sf.mp3` | 125 | 40 | 76.800 | 3,686,400 | −14.000 | −4.4 |
| Festival | Where the Rivers Meet | `festival.mp3` | 120 | 36 | 72.000 | 3,456,000 | −14.000 | −4.2 |

**Switchback Lanterns** opens with a pipa tremolo and a run across the guzheng. The full break lands at 6 s. At 18 s the snare moves to half time and the erhu climbs above the bass. Plucked strings take over at 30 s. The drums fall away at 36 s and return in stages at 42 and 48 s. A three-stroke fill clears the way for the opening riff at 54 s, now with a second bowed tune beneath it. The high call at 66 s comes back down to the opening C♯.

**Bell on the One** puts the cable bell on the first beat over a two-note fog signal. The guitar bends up into its riff at 7.68 s. Fast alternating strokes and double stops take it downhill at 23.04 s. The horn section carries the tune at 30.72 s, leaving gaps for replies from the guitar. The fog rolls back at 46.08 s over a muted bass and guitar break. The band builds from 53.76 s and returns in unison at 61.44 s.

## Where the Rivers Meet · show cues

Play one pass from 0 to 72 s for the complete show. A quarter note lasts 0.5 s or 24,000 frames, a bar lasts 2 s, and each three-bar phrase lasts 6 s. Each city gets four phrases. The opening F♯–A–D leap is the same in all three. The held D at half a second and the higher F♯ at 1.5 s are good places for two successive bursts of light. Each movement lands on D at 22 s local time. Four ringing notes in the last second carry the light into the next city.

| Absolute seconds | First frame | City | Musical cue for lights |
| ---: | ---: | --- | --- |
| 0 | 0 | Brisbane | Trumpet states the hook. Open a path of light along the river. |
| 6 | 288,000 | Brisbane | The second leap reaches higher. Open the first blossoms. |
| 12 | 576,000 | Brisbane | Flugelhorn answers. Send reflections back across the water. |
| 18 | 864,000 | Brisbane | Brass in thirds, then a full bloom on the chord at 22 s. |
| 24 | 1,152,000 | Maribor | Accordion takes the hook. Light alternate rows of vines on the offbeats. |
| 30 | 1,440,000 | Maribor | Quick button turns over walking tuba. Chase the light uphill. |
| 36 | 1,728,000 | Maribor | Clarinet leads the dance. Let two arcs cross over the rooftops. |
| 42 | 2,016,000 | Maribor | Reeds reunite. Bring the rows together at 46 s. |
| 48 | 2,304,000 | Celje | A lone flugelhorn over low voices outlines the castle. |
| 54 | 2,592,000 | Celje | Choir takes the high line. Raise the first stars above the walls. |
| 60 | 2,880,000 | Celje | Low drums, bowed strings and climbing bells. Hold the darker chord at 64 s. |
| 66 | 3,168,000 | Celje | Full choir and horns. High A at 68 s, final burst at 70 s, last glints by 72 s. |

### Playback and loop points

All three files are LAME MPEG-1 Layer III, stereo, 48,000 Hz, 192 kbps CBR. Each decoded frame has one sample per channel. Full tracks start at frame zero. End indices are exclusive. Preserve the Info header with its 576 frames of delay and 576 frames of padding per file. A gapless decoder removes these once. Decode the entire MP3 before applying loop points.

For a single city, set the loop start and end in the same decoded festival buffer. Use the seconds below when the playback device resamples. Schedule the lights from the audio clock, with each phrase starting at the exact six-second grid point. Individual performances have small timing variations around the beat.

| Movement | Seconds | Frames at 48 kHz | LUFS-I | dBTP | Loudness range |
| --- | --- | --- | ---: | ---: | ---: |
| Brisbane · River Blossom | [0, 24) | [0, 1152000) | −13.831 | −4.2 | 1.3 LU |
| Maribor · Lanterns in the Vines | [24, 48) | [1152000, 2304000) | −14.155 | −4.4 | 1.1 LU |
| Celje · A Crown of Stars | [48, 72) | [2304000, 3456000) | −13.969 | −4.2 | 4.8 LU |

The race mixes carry room tails and delays across their wraps. The suite shares a cadence and pickup at all three cuts. The stereo masters match for 960 frames on either side of every festival cut before encoding. Use direct repeats. No extra fades, silence or overlapping playback are needed.

## Measurements

FFmpeg and LAME independently decoded the exact frame counts above with zero clipped samples. EBU R128 measurements use the decoded MP3s. The mono check averages left and right at equal weight. The small-speaker check applies a 220 Hz to 7.2 kHz bandpass to that fold. Both use dual-mono loudness compensation.

| File | Sample peak | L/R balance | Correlation | Mono LUFS-I | Small speaker LUFS-I |
| --- | ---: | ---: | ---: | ---: | ---: |
| `chongqing.mp3` | −4.54 dBFS | +0.01 dB | 0.852 | −14.5 | −17.6 |
| `sf.mp3` | −4.40 dBFS | −0.05 dB | 0.893 | −14.3 | −17.5 |
| `festival.mp3` | −4.24 dBFS | +0.17 dB | 0.687 | −14.8 | −16.5 |

The step is the larger absolute change in either channel across the specified splice, relative to full scale. Local P99 is the 99th percentile of other adjacent-sample changes within 50 ms of the splice. Join peak covers one second on each side, played consecutively. All nine combinations of festival ends and starts passed in both decoders. The table covers the show order and each independent repeat.

| Join in seconds | Step | Local P99 | Join peak |
| --- | ---: | ---: | ---: |
| Chongqing 78 → 0 | 0.00949 | 0.08712 | −6.3 dBTP |
| San Francisco 76.8 → 0 | 0.01758 | 0.06207 | −5.5 dBTP |
| Festival 24 → 24 | 0.00221 | 0.06494 | −6.1 dBTP |
| Festival 48 → 48 | 0.00091 | 0.06123 | −6.8 dBTP |
| Festival 72 → 0 | 0.00642 | 0.06307 | −5.6 dBTP |
| Brisbane 24 → 0 | 0.01221 | 0.06307 | −5.6 dBTP |
| Maribor 48 → 24 | 0.00101 | 0.06494 | −6.1 dBTP |
| Celje 72 → 48 | 0.00242 | 0.06123 | −6.2 dBTP |

Listening checks covered the hooks, contrasting sections, race wraps, the three independent city repeats and the continuous show transitions. A second render shifted the cut by half a cycle. The maximum difference across the two-second test windows was 0.000000149 of full scale before encoding. A clean rebuild reproduced all three MP3s byte for byte.

### SHA-256

```text
0c9fc7f79d810d1a40db2478545ae4172e677c1057ad824f868bc60c68ce4a38  chongqing.mp3
6e2f16622f62e1af6e0f02deb119c627514c967781ca8cfa23d7f03abd693e5b  sf.mp3
55f11cda054b238f239565303c09b521dbc8b2e30b16894ac81a2af90e81790f  festival.mp3
```

## Permission for public use

JK Arcade and the Vector Tide team have worldwide, perpetual, royalty-free permission to use, edit, adapt, synchronize, reproduce, publicly perform, publish, distribute and sublicense these original compositions, recordings. This includes public and commercial games, ports, updates, trailers, live light shows and promotional material. Players and creators may share and monetize gameplay recordings and streams containing the music. Credit is optional. The separate build tools retain their own licenses.

Suggested credit · Original music for Vector Tide, composed and synthesized with OpenAI Codex for JK Arcade.
