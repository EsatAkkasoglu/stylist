# Sound sources used by `sampler.py` and `score.py`

All samples are **CC0 1.0** (public domain dedication): no credit line is required in a film; we list them as thanks.
They are not stored in this repository: `python kit/audio/sampler.py --fetch` downloads only the mapped instruments
into `$STYLIST_ASSETS/samples` (default `~/stylist-assets/samples`, about 2.6 GB).

| Library | Author | Licence | Source (branch with SFZ) | Used for |
|---|---|---|---|---|
| VS Chamber Orchestra: Community Edition (VSCO 2 CE) | Versilian Studios (Sam Gossner) | CC0 1.0 | https://github.com/sgossner/VSCO-2-CE (`SFZ`) | strings (violins, violas, cellos, contrabass: sustain, pizzicato, spiccato, tremolo; solo violin), harp, flute, piccolo, oboe, clarinet, bassoon, trumpet (open, muted), horn, trombone, tuba, timpani, orchestral snare, log drum, cowbell, triangle, gong, upright piano, pipe organ |
| Versilian Community Sample Library (VCSL) | Versilian Studios (Sam Gossner) | CC0 1.0 | https://github.com/sgossner/VCSL (`sfz`) | grand piano (Kawai), harpsichord, glockenspiel, xylophone, marimba, vibraphone (soft, hard, bowed), tubular bells, hand chimes, balafon, kalimba, mbira, wine glasses, recorder, ocarina, tenor sax, saxello, harmonica, didgeridoo, strumstick, dan tranh, bass drums, snare, toms, hi-hat, cymbals, claps, shaker, woodblock, cajón, tambourine, frame drum, conga, darbuka, claves |

## Analysis library

- `listen.py` uses [librosa](https://github.com/librosa/librosa) (ISC licence) to read music and sound effects; it ships no audio.

## Our own sounds (no third-party material)

- Plucked strings (`pluck:<model>`: nylon/acoustic/electric guitar, electric bass, upright bass, ukulele, banjo, koto, guqin, pipa, shamisen, harp, music box): Karplus-Strong models written for this kit.
- The pop-kit kick (`drum_kit` `kick_drum_left`), the reverb and the limiter: written for this kit.
- Procedural SFX (`sfx_synth.py`, the `"synth"` cues of `mix_pro.py`): written for this kit, no samples.

## Stand-ins (no CC0 recording here, nearest voice used)

| Name | Plays as |
|---|---|
| `alto_sax` | VCSL saxello |
| `jazz_bass`, `upright_bass_pizz` | VSCO contrabass pizzicato |
| `erhu` / `erhu_stac` | VSCO solo violin / violin section spiccato |
| `accordion` | VCSL harmonica (Special 20), two reeds detuned 12 cents |
| `honky_tonk` | VSCO upright piano, two strings detuned 14 cents |
| `hang` | VCSL vibraphone, soft mallets |
| `celesta` | VCSL glockenspiel |
| `guitar_nylon`, `acoustic_guitar`, `ukulele`, `electric_guitar`, `electric_bass` | our pluck models |
| `drum_kit` snare / hats / ride / crash | VCSL snare, hi-hat, suspended cymbal (stick), clash cymbals |

No choir: neither library has one.
