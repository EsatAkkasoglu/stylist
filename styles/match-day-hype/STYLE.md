# Match-Day Hype

> A local team's season in thirty seconds, cut on the kick drum, with speed ramps, outlined freeze-frame cut-outs, slammed-in stats and a silent final whistle before the roar.

## 1. Essence

The sports hype reel: the user's own footage cut hard to a drum, sped up and slowed down mid-action, frozen on the
best moment with the player cut out and outlined, and punched with huge numbers. It builds like a match: tension,
contact, glory, then a single bar of silence before the crowd. The feeling is rising pride, a club in its best light.

It is not:
- **Tactical analysis**: no telestrator arrows, no pitch diagrams, no slow explanation.
- **Silhouette music video**: real footage stays recognisable. Graphics serve the players, not abstraction.

## 2. Materials and rendering

- **Footage**: the user's clips, graded high contrast: crushed blacks (lift -4 %), a teal-shadow and warm-highlight
  split tone at 20 %, saturation +10 %, sharpening 0.4 and 4 % grain to unify phones and cameras.
- **Speed ramps**: 100 % to 25 % at the contact frame, held for 8-16 frames, then up to 140 % out (frame blending
  or optical flow interpolation).
- **Freeze cut-out**: the frame freezes; the player is segmented (person mask) and lifted 2-3 % in scale, the
  background darkens 40 % and desaturates; a white stroke (8 px) then a team-colour stroke (6 px) outline the
  player; the cut-out casts a hard offset shadow.
- **Stat slam**: a number in a condensed heavy face lands from 160 % scale to 100 % in 4 frames with a 6 px
  camera shake (damped over 10 frames) and a team-colour slash bar behind it.
- **Texture**: halftone or scan-line overlays only on graphics; a light leak only once, on the trophy or final shot.
- **Frames**: 16:9 broadcast and 9:16 vertical cuts from the same timeline; graphics re-lay out per aspect.

## 3. Colour

| Hex | Role |
|---|---|
| `#0D0F14` | black, cards and background darken |
| `#F5F5F0` | white, outlines and numbers |
| `#1F7A8C` | team primary (example club: river teal) |
| `#F2A541` | team secondary (example: otter amber) |
| `#E63946` | alert red, only for the final whistle card |
| `#8A9099` | steel grey, small labels |

Rules: the club's two colours replace teal and amber; white and black stay. Graphics use at most the two team
colours plus white. Red appears once.

## 4. Type and on-screen text

- **Faces** (OFL): Anton for stats and big words (200-360 px), Oswald 500 for names and labels (40-56 px, +6 %
  tracking), Bebas Neue for the poster card.
- **Stats** are a number plus one word ("14 GOALS"), never a sentence.
- **Names** sit beside the freeze cut-out on a slanted team-colour bar (skew -12 deg), entering with a 6-frame wipe.
- **Poster card**: the date and time ("Saturday 15:00") huge in Bebas Neue over a frozen crowd frame, the club crest
  area left for the user's own crest.
- **Subtitles** (if an athlete speaks): Oswald 500 at 42 px, white on a 70 % black bar. Hold for at least max(1.8 s,
  speech + 0.6 s).

## 5. Motion

- Cut on the kick: every cut lands on a kick drum, with shots of 2-8 beats.
- **Speed ramps** land the slowest frame exactly on a snare or taiko hit.
- **Impact shake**: 4-8 px, 2-3 oscillations, decaying over 8-12 frames. Never constant shake.
- **Graphics** arrive fast (4-6 frames, ease-out expo) and leave faster (3 frames).
- **Freeze** duration: 1.5-2 beats, then the footage resumes from the frozen frame.
- **Never moves**: the poster card's text once landed; the final hold is perfectly still for 1.5 s.

## 6. Camera

Most camera comes from the footage; the edit adds:
- **Digital punch-in** (110-130 %) on a hit: the moment of contact.
- **Slow push** (2 % over the shot) on wide crowd shots: scale.
- **Whip cut**: a hard cut on a pan in the footage, matched in direction.
- **Low-angle hero shot** held on the cut-out: glory.
- **Locked final frame** for the poster card.

## 7. Music

Promo. The score is taiko-style drums, a driving string ostinato (violins and violas in sixteenths), horns for the
anthem line, and an drum-machine-style sub bass with pitch drops, in C minor at 140 bpm with a half-time feel. Rising: each
8-bar section adds a layer and moves up a step in energy.

Arc: the changing room opens with sub bass and a ticking string figure; drums enter on the first tackle; horns on the
first freeze; full texture across the stats; then one full bar of silence at the final whistle (only the whistle
itself), and the drop hits with the crowd roar on the downbeat; a horn tag under the poster card.

## 8. Sound

- Real sounds from the footage kept and boosted at key frames: boots, ball contact, breath, tape tearing.
- Impact hits layered under each speed-ramp contact, -12 dB.
- Crowd ambience (CC0) building under the last third, -20 dB, then the full roar at -8 dB.
- One referee whistle, alone, in the silent bar.
- A camera shutter on each freeze.
- Never use stock whooshes on cuts.

## 9. Signature moves

- **Speed ramp on contact**: full speed into the hit, slow on contact, fast out.
- **Freeze cut-out**: the player lifted out of the frame with a double outline and a stat.
- **Stat slam**: one number lands with a shake.
- **The silent whistle**: one bar of silence before the roar.
- **Poster finish**: the next match date over a frozen crowd.

## 10. Pitfalls

- Real club names, league marks, sponsor logos or broadcast footage without rights.
- Footage of minors without consent from parents or guardians.
- Constant shake, or flashing that could harm photosensitive viewers (no more than 3 flashes per second).
- Too many graphics: one freeze or stat per 4 bars at most.
- Generic trailer hits on every cut.
- Cuts off the beat.

## 11. Building it

Photo-based: the user's footage plus 2D canvas overlays. Pipeline: detect beats from the score, place cuts on kicks,
compute speed ramps with frame interpolation (ffmpeg `minterpolate` or optical flow), segment players for freezes
with a person-segmentation model (where available, else a hand-drawn mask), then composite outlines, bars and stats
on canvas and render. Crowd ambience from CC0 libraries such as Freesound (CC0 filter). Only use footage the user
owns or has rights to.

## 12. Range

- **Club season recap**: goals, saves and the next fixture.
- **School sports day**: every event in 30 s.
- **Athlete profile**: one player, three stats, one freeze.
- **Match-day poster in motion**: a 10 s vertical teaser.
- **Esports highlights**: screen captures cut and frozen the same way.
