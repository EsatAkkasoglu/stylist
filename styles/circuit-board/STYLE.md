# Circuit Board

> A city, a supply chain or a signal re-routed as a glowing circuit board, where pulses of light travel copper
> traces and pads ignite on the beat.

## 1. Essence

The world redrawn as printed electronics: roads become traces, places become pads and components, borders become
clearance lines, and whatever flows (power, parcels, messages, people) becomes light moving along copper. The feeling
is quiet precision at night, a system humming and legible from above.
It is not a sci-fi hologram (no floating blue HUDs, no glitch) and not a schematic diagram (no abstract symbols on
white; this is a physical board with mask, copper and silkscreen). Everything sits on one plane and obeys board rules.

## 2. Materials and rendering

- Top-down orthographic board. Layers, bottom to top: substrate, copper, solder mask (semi-transparent over copper,
  so traces read as raised darker-green ridges), exposed pads, silkscreen, light.
- Traces route only at 0, 45 and 90 deg with chamfered corners; widths 6 px (signal), 14 px (power), 24 px (bus).
- Pads: round or rounded-square, gold with a 1 px darker rim; vias are rings 10 px outer, 4 px hole, often in
  fences of 5-9 along a clearance.
- Components are footprints: rectangles with pin rows, a pin-1 dot and a silkscreen outline 1.5 px.
- Light is additive: a core line 2 px at full brightness, a glow pass (gaussian 8-14 px) at 40 %, and bloom only on
  pads that are lit. Lit copper turns from `#C8803B` to the current colour.
- Depth of field: a tilt-shift band (blur outside a horizontal band) only on wide shots; macro holds are sharp.
- Micro texture: fiberglass weave noise at 4 %, tiny silkscreen part tags, REV lines in corners.

## 3. Colour

| Role | Hex |
|---|---|
| Substrate (deep background) | `#0B2A22` |
| Solder mask over copper | `#14523F` |
| Copper (unlit) | `#C8803B` |
| Pad gold | `#D9B45A` |
| Silkscreen white | `#E9F1EA` |
| Current amber (DC / main flow) | `#FFB347` |
| Second flow silver-blue | `#BFD3E0` |

Rules: at most two kinds of light per scene (amber and silver). A lit pad blooms once and settles at 70 %. Silkscreen
never glows. Nothing is pure black; the darkest value is the substrate.

## 4. Type and on-screen text

- All type is silkscreen: one monoline stroke font routed like traces (strokes at 0/45/90 deg, round caps), drawn in
  code and plotted stroke by stroke (each stroke 60-120 ms). A geometric OFL face such as Share Tech Mono may be used
  as the skeleton reference for widths.
- Labels: a name line (28-36 px cap height at 1080p) over a smaller value line ("BRIDGE ST / 4.2 km").
- Text lives on the board and stays when the camera pulls back; hold every label at least 1.5 s plus 1 s per 15
  characters.
- Subtitles (if any): silkscreen white, 32 px, bottom centre on a 60 % substrate bed.

## 5. Motion

- 30 fps on ones; render(t) is a function of t only; motion blur from measured screen motion (180 deg shutter).
- Kinds of current told apart only by how light moves:
  - one-way (DC): a lit head travels at constant speed with a stream behind it and an afterglow that decays over
    0.8 s;
  - alternating: short dashes rock back and forth along the trace over a faint energised line;
  - thinning: a stream whose width halves at each branch.
- Pads ignite on the beat: brightness 0 -> 1.3 in 2 frames, settle to 0.7 over 10 frames.
- Silkscreen draws on; components never move; the board never warps.

## 6. Camera

- Ride the pulse: camera locked to the moving head, head on a third, slow zoom out until both ends are in frame.
- Crash zoom onto a pad: arrival.
- Locked macro hold: reading two values side by side.
- Whip along a trace to the next station (directional blur from the move, one pass).
- Plunge through a via and reverse out of another into a smaller board.
- Continuous pull-out across nested boards: the reveal that everything was one board.
- Transitions are motion into motion or matched cuts on a centred symbol; no fades, no wipes.

## 7. Music

Music-led synthwave, 100 bpm, A minor. A clean 1980s-style pluck arpeggio is the lead, a warm string-pad holds the
chords (Am - F - C - G), a saw pulse in sixteenths sits under it, a round synth bass plays roots, and a sine bell
rings once for each lit pad. Kick on 1 and 3, tight snare on 2 and 4 from bar 5. Arc: 4 bars of pad and bells only,
build as the pulse rides, drop to pad alone for the plunge, full band for the final pull-out, last chord rings 2 s.

## 8. Sound

Small clicks when silkscreen strokes land, a soft bell per pad (pitched to the chord), a low drone riser before the
pull-out, faint paper-scratch for plotting text. Effects at -24 LUFS under the score, never louder than the bells.

## 9. Signature moves

- Flow becomes current: a silver flow enters a row of pads; each pad lights on a beat and amber leaves the far side.
- Pulse-path explainer: each stage is a component on one trace; the way the light changes tells what it does.
- The map is a board: geography rerouted octilinear; rivers are clearances with via fences, cities are test points.
- Nested boards: a module footprint is a whole board; plunge in or pull out through every level in one move.
- Timestamp tags: silkscreen frames print times at two stations, the second repeating the first digit for digit.

## 10. Pitfalls

- Curved or free-angle traces; the 0/45/90 rule is the whole look.
- Glow on everything; bloom only where current is.
- Neon cyan and magenta cyber palettes; this is copper on green at night.
- Text that cuts or fades as the camera moves; it is printed on the board.
- Random blinking lights with no meaning.

## 11. Building it

2D canvas or WebGL. Author the board as data: nodes (pads, components) and edges (polyline traces snapped to the
octilinear grid with chamfers). Pre-compute arc-length tables so a head's position along any route is f(t).
Render copper and mask to an offscreen layer once; draw light each frame into an additive layer, blur it with a
two-pass gaussian, composite. Nested boards are separate layers whose transforms chain, so a pull-out is one
log-space zoom. No external assets.

Demo shot list, Last Tram, Board 7 (30 s, music-led):
0-4 s: macro on a silkscreen label "DEPOT 7" as it plots; a pad blooms on the first bell.
4-14 s: ride the pulse; the tram is an amber head travelling a power trace through the city board; each stop is a
pad that lights on the beat while silver passenger dots join from side traces.
14-18 s: whip along a trace to the river: a clearance with a via fence; the head crosses on a bridge bus of three
parallel traces.
18-24 s: crash zoom onto the terminus pad, timestamp tag "00:41"; the light settles; drop to pad and bells.
24-30 s: continuous pull-out: the city board shrinks into a module footprint on a larger board, labelled
"TICKET UNIT", the whole route still glowing amber.

## 12. Range

- Logistics: one parcel through sorting hubs, each hub a component.
- Energy explainer: power from a dam to a kitchen, voltage step-downs as matched cuts.
- Networks: a message across undersea cables re-routed as copper.
- Product promo: the board inside a device, pulled out to the city it serves.
- Music video: a track's beat lighting a board pad by pad.
