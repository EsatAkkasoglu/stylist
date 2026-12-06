# Star Lattice Geometry

> With only a compass and a straight edge, one circle grows into a ten-point star pattern that covers a dome.

## 1. Essence

Geometric ornament shown as construction. Every pattern begins with a single compass circle on sand-coloured paper;
points are stepped off, lines joined, polygons tiled, and finally interlaced strapwork rises out of the construction
lines and takes colour. The tradition is the star-and-polygon patterns of Middle Eastern and Central Asian
architecture, built from a small family of five tile shapes. The feeling is quiet wonder at how much order comes from
so few rules.

It is not primary-colour modernist shape play (no free composition, no rolling or bouncing shapes) and not
stained glass (no lead lines and backlit glass as the main material). It is driven by construction: every line has
a geometric reason.

## 2. Materials and rendering

- 2D canvas at high resolution for the construction; three.js for the final dome shot.
- Paper: warm sand stock with faint fibre noise (multiply, 4 %).
- Construction lines: graphite, 1 px at 45 % opacity, drawn by a visible compass (two thin legs, a pivot dot)
  and a straight-edge (a translucent ruler band); arcs drawn with exact centre and radius.
- Points: small 5 px ink dots where arcs meet; stepped-off points get a tiny tick.
- Pattern lines: ink, 2.5 px, square caps, exact intersections.
- Strapwork: bands 10-14 px wide with a 1.5 px ink outline on both sides, over-under interlace at every crossing
  (the under strand broken 3 px from the over strand).
- Fills: flat colour per tile type with a slight hand-painted unevenness (low-frequency noise, 3 % value variation).
- Dome: the same pattern mapped onto a hemisphere as glazed tile (roughness 0.25, subtle normal map of tile joints).

## 3. Colour

| Role | Hex |
|---|---|
| Sand paper | `#E9DCC2` |
| Construction graphite | `#8A7F6E` |
| Ink | `#2A2420` |
| Lapis blue (stars) | `#1F4E8C` |
| Turquoise (polygons) | `#3A9C9B` |
| Terracotta (bowties) | `#B5523B` |
| Gold (strapwork highlight) | `#C9A243` |
| Plaster white (strapwork band) | `#F6F1E7` |

Rules: colour arrives only after the construction is complete. Each of the five tile shapes keeps one colour across
the film. Strapwork is plaster white with gold edges; construction lines fade to 15 % under it but never vanish.

## 4. Type and on-screen text

- Alegreya Sans (OFL) for subtitles and labels; Alegreya (OFL) italic for the closing lineage line.
- Subtitles: Alegreya Sans 500, 38 px, ink on a translucent sand band at the bottom, one line where possible.
- Labels name geometry only ("decagon", "pentagon", "bowtie", "rhombus", "hexagon"), Alegreya Sans 600 caps
  20 px, with a hairline leader.
- No calligraphy, script or text inside the ornament.
- Closing lineage line: "Pattern tradition of Middle Eastern and Central Asian architecture", italic, 26 px.

## 5. Motion

- 24 fps on ones. Compass arcs sweep at constant angular speed (a full circle in 1.2 s), then the compass lifts.
- Lines draw at constant speed from point to point (dash offset), 0.25-0.5 s each, with a 2-frame pause at each
  point.
- Repeated constructions accelerate: the first is slow and narrated, the next four run at double speed, the rest
  appear together.
- Tiles slide into place along their edges and lock with no overshoot (geometry is exact).
- Strapwork grows outward from the centre star along the pattern lines, 0.6 s per ring.
- Never: bouncing, rotation for decoration, wobble.

## 6. Camera

- Locked top-down over the paper during construction: the drawing is the event.
- Slow push to a single intersection when a rule is named.
- Slow pull out as the tiling repeats: one motif becomes a field.
- Final shot: the flat pattern lifts and wraps onto a dome; the camera looks up from below and slowly rotates.

## 7. Music

Narrated; the score is a low, quiet bed. Nylon guitar played in a low register with tremolo (standing in for a
fretted lute), a plucked zither (dan_tranh) in ornamented runs, a frame drum in a slow 4/4 pattern (dum on 1,
tek on the and of 2 and 4), breathy flute for the final dome. D Hijaz-flavoured mode (D, E-flat, F-sharp, G, A,
B-flat, C), 84 bpm. Arc: frame drum and a drone alone during the first circle, zither enters with the star, guitar
with the tiling, flute with the dome; a full bar of silence before the strapwork appears.

## 8. Sound

The compass: a fine graphite scratch for arcs and a small click when it lifts. The ruler: a soft slide. Tiles lock
with a dry ceramic tap. Very quiet paper room tone. All effects sit 10 dB under the voice.

## 9. Signature moves

- One circle, ten points: the compass steps off equal divisions and every third point joins into a star.
- Construction to ornament: grey working lines stay faint beneath the finished colour.
- The five tiles: decagon, pentagon, bowtie, rhombus and hexagon slide in and cover the plane without gaps.
- Strapwork rising: interlaced bands grow over the tiling, going over and under at every crossing.
- The dome wrap: the flat pattern lifts from the paper onto a dome seen from below.

## 10. Pitfalls

- Inexact geometry; a single misaligned intersection is visible to anyone who knows this craft.
- Decorating with script, sacred text or symbols; keep it to geometry.
- Presenting it as religion rather than mathematics and craft.
- Exotic cliches in the music or imagery (desert sunsets, stock ornament borders).
- Skipping the construction and showing finished patterns only.

## 11. Building it

2D canvas with exact geometry: compute points from angles (`2 * PI * k / 10`) and radii, construct lines and
intersections analytically, derive the five tile polygons for a decagonal tiling, and build strapwork by offsetting
pattern lines to both sides and resolving crossings with an alternating over/under flag. Render the finished pattern
to a canvas texture and map it to a hemisphere in three.js with spherical UVs for the dome. Procedural; public-domain
museum photographs may be studied for reference but never traced or shown.

## 12. Range

- Maths and symmetry lessons: rotation, tiling, ratios.
- Architecture and craft explainers for museums.
- Design education: construction methods, grids.
- Exhibition openers for geometric art.
- Calm, meditative films built on a single growing pattern.
