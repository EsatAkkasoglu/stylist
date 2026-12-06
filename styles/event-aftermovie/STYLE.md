# Event Aftermovie

> A three-day festival in forty seconds: crowd, light, hands and faces cut exactly on the beat of one track.

## 1. Essence
A recap film made from the user's own footage of an event: wide establishing shots, hands in the air, faces lit
by stage light, details of wristbands and confetti, all cut to the downbeats of one track, with a slow-motion
peak in the breakdown and a final card that promises next year. The feeling is euphoric memory: "I was there".
It is not a city symphony (one city's day, observational, unhurried), and it is not a double-exposure art film
(images layered in silhouettes). Cuts are tight, light leaks warm, and text is minimal.

## 2. Materials and rendering
- Source: the user's own clips and photos (phone or camera). Faces need consent; no stock footage, no artist logos.
- Conform: 25 or 30 fps, 16:9 master with 9:16 and 1:1 crops chosen per shot by a centre-of-interest point.
- Grade: one look across all clips: lift shadows slightly toward teal (#14323A at 8 percent), push highlights
  warm, saturation +10 percent, contrast S-curve; match exposure per clip first.
- Light leaks: additive overlays of soft orange and magenta blobs drifting across 10 to 20 frames on section
  changes, at 30 to 60 percent opacity (procedural gradients are enough).
- Flash frames: 1 to 2 frames of warm white between sections, on the drop.
- Grain: fine film grain at 0.03, consistent across clips to glue phone and camera footage.
- Speed: time-lapse (8x to 30x) for setup; normal speed for the drop; 40 to 50 percent slow motion (frame
  blending or optical flow) for the breakdown.

## 3. Colour
| Role | Hex | Use |
|---|---|---|
| Night | #0B0D14 | blacks, end card ground |
| Teal shadow | #14323A | grade shadows |
| Stage magenta | #E23D8C | light-leak accent |
| Leak orange | #FF8A3D | light leaks, warm highlights |
| Dawn gold | #F7C873 | opening time-lapse tint |
| Paper white | #F7F3EA | lower thirds, end card text |
Rules: the footage gives the colour; the grade unifies it. Graphics use only white and one accent.

## 4. Type and on-screen text
- Lower thirds: Anton or Bebas Neue for the event name and date, 64 to 90 px, white, with a small Inter 500
  line under it for the venue (24 to 28 px), letter-spaced 10 percent. Bottom left, 2 s, on a downbeat.
- Day markers: "DAY 1", "DAY 2", "DAY 3" in Anton, 120 px, one beat each, hard cut on and off.
- End card: Anton, centred (the one centred text), "See you in 2027", with dates and a URL in Inter.
- No subtitles; if anyone speaks (a short sound bite), use Inter 34 px white with a soft shadow.

## 5. Motion
- Cut exactly on detected beats: on the drop every beat (0.48 s at 124 BPM), in the verse every 2 beats,
  in the breakdown every 4 beats or longer.
- Every shot moves: push or drift 3 to 6 percent of frame per second in post if the source is static.
- Speed ramps into the breakdown over 6 frames; ramp out on the build.
- Text hard-cuts on and off on beats; no fades on text.
- Flash frames and leaks only on section boundaries, never every cut.
- What never moves: the end card once it lands (hold 3 s).

## 6. Camera
- Time-lapse wide of the empty field at dawn: before.
- Gate opening, low angle with people running in: arrival.
- Over-the-crowd wide toward the stage: scale on the drop.
- Close on hands, confetti and wristbands: details, touch.
- Faces lit by stage sweeps: joy, with consent.
- Slow-motion medium of friends hugging: the emotional peak.
- Pull back or drone-like high wide at night: the whole event, then the end card.

## 7. Music
Music-led; house at 124 BPM, four-on-the-floor, F minor. The user's licensed track can replace it.
- Lead: piano stabs on chords Fm, Db, Ab, Eb. Pad: string-like pad held under the breakdown.
- Pulse: drum kit with kick on every beat, open hats on the off-beat, claps on 2 and 4. Bass: off-beat electric bass.
- Sparkle: glockenspiel line doubling the filtered lead in the breakdown.
- Structure for 40 s: 0:00 to 0:08 intro (setup time-lapse), 0:08 build, 0:12 drop, 0:20 breakdown with a
  filtered lead (slow motion), 0:30 build back, 0:34 final drop and end card at 0:37.

## 8. Sound
- Crowd cheer swells (CC0) on the drop and under the end card, ducked under the music by 8 dB.
- One short natural sound bite at most (a laugh, a countdown "three, two, one").
- No designed whooshes; transitions are carried by the music.
- Master to -14 LUFS for social platforms.

## 9. Signature moves
1. Dawn time-lapse of an empty field filling with tents and stages in eight seconds.
2. The drop: a flash frame, then hands, confetti and a light sweep cut on four consecutive beats.
3. Slow-motion hug in the breakdown with a warm light leak passing over.
4. Day markers slamming on single beats.
5. End card "See you in 2027" landing on the last kick, with the crowd cheer.

## 10. Pitfalls
- Cuts that miss the beat by even 2 frames.
- Footage of people without consent, minors without guardian consent, or visible artist and sponsor logos.
- Unlicensed music.
- Too many effects: leaks, flashes and grain on every shot cheapen it.
- Ungraded clips side by side with different white balance.

## 11. Building it
- Photo-based: the user's clips are the material (needs_images true).
- Detect onsets and downbeats with an audio analysis step (librosa beat tracking or the kit's beat tools), then
  generate an edit decision list that assigns clips by energy: wides on build, details on the drop, slow motion
  for the breakdown.
- Compose in HTML/canvas or a video tool: clips as layers with push/drift transforms, a grade via a LUT or shader,
  leaks as additive gradients.
- Sounds: CC0 crowd ambience from Freesound. Fonts: Anton, Bebas Neue, Inter (OFL), self-hosted.

## 12. Range
- Conference recap: keynote light, hallway talks, badges, applause.
- Wedding party film: guests, first dance, confetti, a toast.
- Product launch event: queue, reveal, hands on the product.
- Sports tournament highlight: fans, goals, the trophy.
- Teaser for next year built from this year's best four beats.
