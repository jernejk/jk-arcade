# Vector Tide original score

**Music credit**
Original music for *Vector Tide*, composed and synthesized with OpenAI Codex.

The six instrumentals were written for the game. A procedural instrument rack generated every sound from oscillators, resonating modes, filters and seeded noise. The music contains no imported recordings, sample packs, borrowed melodies, vocals or game sound effects.

**Three Stars at Dusk** adds a plucked lead, reeds and brass to Celje. The arrangement falls quiet at the crest before the final descent.

## Tracks and loop points

Every loop starts on frame 0. End frames are exclusive and refer to decoded stereo PCM at 48,000 Hz. Seconds are rounded for display.

| Course file | Title | BPM | Bars | Seconds | End frame | LUFS-I | dBTP |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `brisbane.mp3` | Glasshouse Sun | 140 | 40 | 68.571438 | 3,291,429 | −13.0 | −1.9 |
| `maribor.mp3` | Over the Drava | 150 | 44 | 70.400000 | 3,379,200 | −12.9 | −3.3 |
| `celje.mp3` | Three Stars at Dusk | 156 | 52 | 80.000000 | 3,840,000 | −13.5 | −3.5 |
| `tokyo.mp3` | Last Train in Blue | 132 | 40 | 72.727271 | 3,490,909 | −13.0 | −3.0 |
| `cloud.mp3` | Prism Sail | 144 | 48 | 80.000000 | 3,840,000 | −13.0 | −3.4 |
| `frost.mp3` | Violet Latitude | 166 | 48 | 69.397583 | 3,331,084 | −13.0 | −3.8 |

Each file is a 192 kbps constant-bit-rate stereo MP3 with LAME encoder delay and padding in the Info header. Play the complete gapless decoded buffer on repeat. Echoes, reverb and note releases already cross the wrap. Preserve the header and avoid trimming an already gapless decode a second time. If the playback context resamples the audio, use the decoded buffer duration in that context.

## Live Brisbane scores

Two original 32-bar scores play through the Web Audio sequencer in [audio.mjs](../audio.mjs). They travel with the game and need no separate recording.

- **Last Service** · Northside Rush · 144 BPM. A two-note chime answers the cinema melody, with electric piano, bouncing bass and a suspended glass bridge.
- **Second Set** · Valley After Dark · 150 BPM. A brass riff over clipped octave bass trades phrases with bright pinball arpeggios.

## Musical cues

- **Glasshouse Sun** opens with picked strings and a syncopated echo over breaks. The reply at 13.714 s leads to an open half-time passage at 27.429 s. The high melody enters at 41.143 s and the beach riff returns at 54.857 s.
- **Over the Drava** starts with paired hammer strikes in F-sharp minor. The full triplet groove enters at 6.400 s and climbs at 19.200 s. A bowed solo takes over at 32.000 s. The hammers return above a countermelody at 44.800 s and turn home at 57.600 s.
- **Last Train in Blue** pairs electric piano and clipped guitar chords with a moving bass. The lead answers at 14.545 s, then leaves space for a piano solo at 29.091 s. The brass and strings build from 43.636 s to the last refrain at 58.182 s.
- **Prism Sail** puts a long melody above a rotating arpeggio. The first lift arrives at 13.333 s. The drums fall away at 26.667 s, rebuild at 40.000 s and return in full at 53.333 s. The last variation begins at 66.667 s.
- **Violet Latitude** runs a glass melody against a detuned low pulse and two-step drums. The break changes at 11.566 s, drops to half time at 23.133 s and rebuilds from 34.699 s. The full beat returns at 46.265 s with a final turn at 57.831 s.
