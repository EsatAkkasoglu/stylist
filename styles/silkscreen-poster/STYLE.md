# Silkscreen Travel Poster

> A travel poster is pulled ink by ink, flat colour on warm paper, until the place stands complete and the facts print last.

## 1. Essence

A screen-printed travel poster built in front of you: each layer is one opaque ink pulled across the sheet by a
squeegee, landing in strong flat shapes on warm paper. The place appears layer by layer; the name, date and price
print last, when they are read.
The feeling is sunny confidence and craft, a destination you want to visit.
It is not a translucent grainy duplicator print (inks here are opaque and dense) and not a flat vector travel ad with
gradients. Shapes are bold, simplified and hand-cut.

## 2. Materials and rendering

- Paper: warm cream poster stock with light tooth (4 % value noise); the unprinted paper is the brightest colour in the image.
- Ink: opaque flat colour with a very slight thickness: a 0.5 px darker rim on each shape edge and a faint mesh texture (a 3 px diagonal weave at 3 % opacity) inside large fills.
- Layers stack in printing order: light inks first, dark key ink last; each layer is a set of vector shapes in one colour.
- Imperfection: per-layer registration offset of 1-2 px fixed per poster; occasional ink starvation at the end of a pull (noise-masked 5 % gaps along the trailing edge).
- Split fountain: one pull carrying a vertical gradient of two or three inks blended only where they meet (a 40-60 px soft band), used for skies.
- Multi-plane: when the camera cranes through, each layer becomes a plane at a different depth (parallax), still flat.
- Squeegee: only the rubber blade, the bead of ink and a sliver of handle are ever shown.

## 3. Colour

- `#F3E6CC` poster cream (paper, the brightest element)
- `#1D3557` harbour navy (key ink, last layer, type)
- `#E76F51` terracotta (roofs, sun)
- `#F4A261` apricot (sky warm half, sand)
- `#2A9D8F` sea teal (water, shutters)
- `#E9C46A` straw yellow (light, the route line)
- Night re-ink: `#0F1C3F` night sky, `#F2D06B` window light, `#5B7FA6` moonlit water.
- Rule: five inks plus paper per poster; every colour is a printed layer; no gradients except the split fountain.

## 4. Type and on-screen text

- Names and values: Big Shoulders Display or League Gothic, auto-fit to the band width.
- Labels: Outfit 600, letter-spaced +200.
- The town name prints into the sky, tracked out; the info band (dates, times, prices) prints last along the bottom.
- The poster text is the subtitle. If a voice is used, subtitles are a printed strip pulled like a layer, never a floating caption.
- Reading rule: each text stays at least chars/12 + 1 s (minimum 1.5 s) after its last item lands; round up to the beat.

## 5. Motion

- Pulls are linear and steady (a squeegee does not ease): a full-sheet pull takes one beat.
- Accent inks start half a beat after the main ink of their layer.
- Info items print left to right on eighth-note subdivisions; nothing fades anywhere.
- Screen lift: the frame hinges up (vertical squash plus a growing shadow) in about 0.4 s.
- Palette re-ink: a wide squeegee travels diagonally in about 0.35 s; geometry stays identical on both sides of the blade, only the inks change.
- Camera moves 10-14 frames, snap-settle, motion blur on.

## 6. Camera

- Truck with the squeegee, slight roll, frame edge in view: colour arriving.
- Locked top-down on the full sheet: layers stacking into a picture.
- Fast pull-back as the screen lifts: a layer revealed.
- Push and tilt to the info band: reading.
- Truck through a foreground silhouette (a mast, a lamp post) into the next poster.
- Crane through loose planes: depth, a journey inside the print.
- Slow lateral dolly along a row of prints; push into the mesh until the weave shows.
- Log-zoom pull-back to the wall for the final lockup, held at least 3 s.
- No dissolves and no bare cuts: every change is a pull, a lift or a silhouette pass.

## 7. Music

- Promo format: music carries it, poster text tells the facts, no narration.
- Folk-acoustic at 108 bpm in A major: harmonica lead, banjo counter in rolling picks, strummed acoustic guitar pad, jazz bass walking on roots and fifths, cajon on the backbeat.
- Each poster is an 8-bar verse; a squeegee pull lands on every bar line.
- The night re-ink drops the cajon and slows the guitar to half-time strums for 4 bars; the full band returns for the series wall.
- Ends on a harmonica bend to the tonic as the final lockup holds.

## 8. Sound

- Squeegee drags (FOLEY/PAPER) on every pull: a rubbery hiss, -18 dB, length equal to the pull.
- Hits (IMPACT/HIT): the screen frame dropping onto the sheet, -16 dB.
- Ticks (UI/CLICK) as info items print, -26 dB.
- Metal (FOLEY/MECHANICAL): the screen hinge clamp, once per poster.
- Harbour gulls and water are not added; the print room is the only space.

## 9. Signature moves

- One ink, one beat: facts print last, when they are read.
- Split fountain: several inks in one pull fill the sky.
- Palette re-ink: same poster, another palette, for day and night or seasons.
- Registration slip to snap: loose layers clamp into register on one hit before the key facts.
- The route as a printed layer: a dashed line stamped segment by segment.
- The series wall: every print hung together as the final lockup.

## 10. Pitfalls

- Translucent or grainy inks; this is opaque ink, flat and dense.
- Fading anything in; pulls only.
- Easing the squeegee.
- Too much detail; shapes must read from across a street.
- Text that disappears before it can be read.
- Using real tourism board branding or real landmarks drawn as logos; invent the town or describe a place generically.

## 11. Building it

- 2D canvas or SVG: each poster is an ordered list of layers, each layer a colour and a set of paths.
- A pull reveal is a clip rectangle that advances linearly with the blade; the blade sprite rides its edge.
- Split fountain as a clipped linear gradient with a narrow blend band.
- Multi-plane moves in three.js with each layer as a textured plane, or in 2D with per-layer parallax.
- Paper and mesh textures procedural; no external assets.

## 12. Range

- Destination guide: three districts, three posters.
- Event poster: a festival's lineup printing last.
- Ferry or bus timetable: the route layer and the info band.
- Product colourways: one poster re-inked three times.
- Museum opening hours: summer and winter by re-ink.

Demo film, "Three Days in Port Avelin" (promo, 34 s): poster one pulls a split-fountain dawn sky, terracotta roofs,
teal water, then PORT AVELIN in the sky and DAY 1 FISH MARKET in the band. A truck through a mast silhouette: poster
two, cliffs and a lighthouse; a dashed straw ferry route stamps across. A diagonal re-ink turns it to night with lit
windows. Poster three, a beach; registration slips and snaps; FERRIES DAILY 08:00. Log-zoom out to all three on a wall.
