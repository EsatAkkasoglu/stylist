# Floating Colour Marbling

> Drops of pigment bloom on still water, are combed into waves and flowers, and are lifted onto paper as a single
> print.

## 1. Essence

The patient craft of painting on water: pigments sprinkled onto a tray of thickened water float as rings, are pulled
by a needle and combed into waves, built drop inside drop into flowers, and finally a sheet of paper is laid down and
lifted with the whole pattern on it. The feeling is meditative concentration, the hush of a workshop. It is not a
data flow-field (no arrows, no wind lines representing numbers) and not a liquid simulation showreel (no splashing,
no 3D fluid, no glossy CGI). Every mark is made by a tool and every pattern is the trace of a stroke. No place, nation
or language-specific craft names are used; the craft is described only by what it does.

## 2. Materials and rendering

- Overhead view of a shallow tray: the size (thickened water) is a pale, slightly milky surface with a faint
  specular sheen that ripples when touched.
- Pigment is a dye field on the surface: each drop is a disc that spreads (radius grows as sqrt(t), pushing earlier
  rings outward so they become concentric bands), with a slightly darker rim where pigment gathers.
- Tool strokes deform the field with closed-form displacement: a straight needle line displaces points along the
  stroke direction by A*exp(-d/L) where d is distance from the line (A ~ 60 px, L ~ 18 px); a comb applies many
  parallel tines; a curved awl stroke follows a path.
- Colours do not mix; they deform. Edges stay sharp, with a soft 1 px anti-aliased boundary and a faint granular
  speckle inside each colour (pigment grain).
- Tools: a thin brush (bristle bundle), a steel needle, a comb with fine tines, an awl; drawn simply with soft shadows
  on the water.
- The lift: a sheet of paper lowers from above, its shadow shrinking, and lifts; the print is the field mapped onto a
  textured paper (fibre and slight deckle edge), colours slightly softened.
- Drying line: prints hang by clips on a cord against a plain plaster wall.

## 3. Colour

| Role | Hex |
|---|---|
| Size (water surface) | `#E9E4D6` |
| Lapis blue | `#2E4E8F` |
| Ochre | `#C8913A` |
| Rose | `#C96B7A` |
| Leaf green | `#5C7F4E` |
| Ink black (stems, accents) | `#1E1B1A` |
| Paper ivory | `#F4EEDD` |

Rules: three to five pigments per piece. Lay colours dark to light or light to dark, never random. Black only for fine
lines (stems, veins). The paper is warmer than the water.

## 4. Type and on-screen text

- Art format: no subtitles, no labels.
- An optional title written small in Cormorant Garamond 500 italic, 48 px, ink black, on the dried print at the end,
  as if pencilled in the margin.

## 5. Motion

- 30 fps, slow and continuous. The film is one overhead take plus one cut to the drying line.
- Drop blooms: each drop expands over 0.6-1.2 s with ease-out; drops fall on the frame drum's beats or on the water
  drop rhythm.
- Needle strokes travel at a steady 120-200 px/s; the deformation follows the needle tip, not ahead of it.
- Comb strokes are one slow pass across the tray (3-4 s) followed by a stillness of 1 s.
- Flowers: a drop, then a smaller drop inside it, repeated 3-4 times; then an awl pulls a petal outward in one curve.
- The lift: paper lowers over 1.5 s, holds 1 s, lifts over 2 s revealing the empty, faintly tinted water.
- Nothing jitters; the surface sheen moves only when touched.

## 6. Camera

- Locked overhead, square-on to the tray: the default; the tray fills the frame with a thin rim visible.
- Slow push-in (5-10 % over a phrase) during flower building: concentration.
- Macro on a single drop blooming: the material.
- Rise as the paper lowers, so the paper's shadow fills the frame: the turn.
- Cut to a side view of the drying line, then a slow lateral track along the row of prints: the result among others.

## 7. Music

Art piece, drone-sparse, free rubato around 60 bpm. A breathy flute (standing in for an end-blown reed flute) plays a
five-note descending phrase with slides and grace notes; bowed cellos and contrabass hold a low drone on D and A; a
sparse frame drum marks only the major gestures; a harp touches a single note when a flower opens. Water drops are
the rhythm: each pigment drop is placed on a soft pluck. Silence while the paper lies on the water.

## 8. Sound

Soft water drops for pigment (pitched loosely to the drone), a faint scratch for the needle and comb, a paper rustle
for the lift and on the drying line, a quiet workshop room tone. Everything close and intimate at -30 LUFS.

## 9. Signature moves

- Ring bloom: drop after drop pushes earlier colours into concentric bands.
- Needle wave: one stroke back and forth turns bands into a flowing wave pattern.
- Comb repeat: a fine comb turns waves into a crisp, even repeat.
- Drop inside drop: a flower built by nesting drops and pulling petals with an awl.
- The lift: the moving surface becomes a still print on paper.

## 10. Pitfalls

- Colours blending into mud; marbling deforms, it never mixes.
- Splashes, bubbles or 3D fluid rendering.
- Jittery or noisy motion; every movement is a tool's.
- Naming a nation, region or culture-specific craft term; describe the techniques only.
- Copying a living artist's signature pattern.

## 11. Building it

2D canvas or WebGL. Represent the surface as a dye field: either a list of colour regions as polygons whose vertices
are pushed by each stroke's closed-form displacement (exact and sharp), or a texture advected by those same
displacement functions in a fragment shader (inverse mapping per pixel through the stroke history). Each stroke is a
pure function, so frame(t) = apply strokes up to t in order. The lift maps the final field onto a paper texture.
Public-domain paper scans optional; otherwise procedural fibre noise.

Demo shot list, One Pull (35 s, art):
0-4 s: locked overhead on the still, pale tray; the flute's first phrase; a faint sheen.
4-10 s: a brush flicks drops of lapis, ochre and rose; rings bloom inside rings on the water-drop rhythm.
10-16 s: a needle draws back and forth; the rings become a flowing wave.
16-21 s: a fine comb passes slowly; the wave becomes a tight, even repeat; stillness.
21-27 s: push in; drops placed inside drops in rose and ochre build a flower; an awl draws a black stem and pulls two
leaves.
27-31 s: a sheet of ivory paper lowers, lies still in silence, and lifts; the frame becomes the print.
31-35 s: cut to the drying line: the new print hangs among a row of others; slow lateral track.

## 12. Range

- Opening titles: a credit name revealed on the lifted print.
- Stationery brand: a notebook cover being made.
- Calm loop: ring blooms and comb passes on repeat.
- Music visual: drops placed on each note of a slow track.
- Craft lesson: the tools and strokes, one at a time.
