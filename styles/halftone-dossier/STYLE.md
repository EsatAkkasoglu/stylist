# Halftone Dossier

> Coarse halftone dots, off-register overprint and a rubber stamp turn a small household mystery into a mock case file.

## 1. Essence

A tabloid case file printed on cheap paper: big halftone dots, two inks slightly out of register, a black-weight
headline and a stamp that slams the verdict. Small, silly subjects get the full investigation treatment.
The feeling is deadpan comedy with punch.
It is not a gritty crime thriller (no blood, no real crimes, no dark noir lighting) and not a clean pop-art pastiche
of famous paintings. It is a printed dossier, used for laughs.

## 2. Materials and rendering

- Paper: off-white newsprint with grain (fbm noise, 5 % value), faint fold creases and a few ink specks.
- Halftone: images are converted to round dots on a 45 degree grid, cell size 10-16 px at 1080p, dot radius driven by luminance; a second ink screen at 15 degrees.
- Misregistration: the overprint ink is offset +8/+8 px and composited with multiply; offsets are fixed per shot, not jittered every frame.
- Characters and objects: thick 4 px ink outlines with line boil at about 10 fps (re-seeded noise displacement of 1-1.5 px), fills as halftone.
- Folder props: a manila folder edge, paper clips, a height chart, string and pins, all flat drawn.
- Stamp: a rough rectangular border with ink starvation (noise mask removes 10-20 % of pixels), rotated 3-8 degrees.
- Flash: a white overlay frame at up to 0.95 opacity decaying to 0 over 6 frames (capped at 0.5 for big hits).

## 3. Colour

- `#F1EBDD` newsprint (background)
- `#1A1A1A` press black (outlines, headline, dots)
- `#E8412C` tabloid red (overprint ink, stamp)
- `#2AA7C9` process cyan (second overprint, rarely)
- `#F7D046` caution yellow (highlight tape, exhibit tags)
- `#A6998A` folder grey-brown (props, rulers)
- Rule: black plus one ink per shot; red and cyan never both at full strength in one frame. Mixes come only from multiply overprint.

## 4. Type and on-screen text

- Headlines: a black slab serif such as Alfa Slab One, 100-230 px, left-aligned at the margin, with a red misregistration shadow (+8/+8 px, multiply).
- Names, big numbers, times: Bagel Fat One.
- Interjections: Gochi Hand or Patrick Hand in paper fill with a thick ink stroke and offset shadow.
- Case numbers, dates, rulers: JetBrains Mono 800, 22-32 px.
- Headlines pop per character: each glyph drops 30-100 px and squashes in, stagger 0.05-0.08 s.
- Subtitles: a paper strip with a 3 px ink border, JetBrains Mono 600 32 px, bottom left. Hold at least max(1.8 s, speech + 0.6 s).

## 5. Motion

- 30 fps for transforms; line boil at about 10 fps so drawings breathe while positions stay smooth.
- Everything enters with overshoot (back ease, 0.3-0.45 s), rising from below frame or scaling from 0. Nothing fades in.
- Camera moves 10-14 frames with snap-settle.
- Stamp slam: about 0.09 s from 2.6x to 1x with ease-in, then a damped bounce; camera shake, flash and stamp sound on the same frame.
- A small beat pulse on locked frames: the whole page scales about 0.6 % on each downbeat.
- Never moves: the case number in the corner.

## 6. Camera

- Locked frontal with the beat pulse: the page as a poster, for titles and lists of charges.
- Slow push-in, 1 to 1.05-1.08: scrutiny before a verdict.
- Shake with quadratic decay (5-26 px): impact.
- Flash frames: being photographed; the mugshot and the revelation.
- Pan across a pinned evidence board: connections between exhibits.
- Snap zoom into a halftone detail until the dots are huge: "look closer".
- Folder slide to the next file; pull back to reveal a desk of many files.
- Transitions: dot wipe (a halftone field grows dot by dot to cover the frame) or hard cut. No dissolves.

## 7. Music

- Narrated: a deadpan voice reads the charges; music grooves underneath at -16 dB.
- Future-pop at 112 bpm in A minor: marimba-like pluck melody, pizzicato violins counter, a soft synth pad, square synth bass, drum machine with rim clicks and claps; music-box sparkle on discoveries.
- Pauses: the groove drops out for the accusation line and returns with the stamp.
- Each numbered exhibit gets a one-bar fill on the drum machine.

## 8. Sound

- Stamp hits (IMPACT/HIT), the loudest sound, -10 dB.
- Camera shutter (FOLEY/MECHANICAL) on every flash frame.
- Clicks (UI/CLICK) for pins, clips and case numbers rolling.
- A small bell (DESIGNED/CHIME) on "case closed".
- Paper slides under folder moves at -26 dB.

## 9. Signature moves

- The accusation frame: the topic becomes "The Case of X" and its counts are listed.
- Numbered exhibits: a giant halftone numeral behind each beat.
- The mugshot: frontal subject, height chart, name plate, flash.
- The stamp: a verdict as a physical slam.
- Dot density as emotion: dots swell into a halo for joy, crowd the edges for tension.
- Redaction: black bars print over words and lift one by one.

## 10. Pitfalls

- Real crimes, real people or mocking real victims.
- Digital-clean halftone that never misregisters; or the opposite, jitter every frame.
- Fades and soft transitions.
- Tiny dots that look like noise at small screen sizes; keep cells at 10 px or larger.
- Three or more inks fighting in one frame.

## 11. Building it

- 2D canvas or WebGL: a halftone shader takes a source layer (drawn shapes or a grayscale render) and outputs dots per ink screen.
- Two ink layers composited with multiply over the paper texture; per-shot registration offsets.
- Characters drawn as vector paths with a boil displacement applied every third frame.
- Stamp, flash and shake triggered together by one event helper.
- All procedural; no external assets.

## 12. Range

- Bug report explainer: the bug as a suspect with a mugshot.
- Product teardown: numbered exhibits of parts.
- Myth check: "The Case of the 5-Second Rule", stamped VERIFIED or BUSTED.
- Team retrospective: the missed deadline on trial.
- Social short for a pet, a plant or a housemate's habits.

Demo film, "The Case of the Left Sock" (narrated, 30 s): "Case 0417: one left sock, missing." The washing machine
gets a mugshot with a height chart and flash. Exhibit 1: the empty drum (dot halo of suspicion). Exhibit 2: the right
sock, alone. The push-in, the groove stops, the stamp poised over GUILTY. Exhibit 3: a snap zoom into a lumpy duvet
cover; the dots part to reveal the sock. The stamp lands NOT GUILTY, and the bell says case closed.
