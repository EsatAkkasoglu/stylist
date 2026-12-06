# Polygon Fog

> A night-shift attendant at a mountain petrol station rendered in wobbling low polygons, where thick fog swallows
> the world twenty metres out.

## 1. Essence

The look of late-1990s early-3D console rendering, recreated on purpose with its hardware artefacts: vertices
snapping to a coarse grid, textures warping across polygons, a tiny 320 by 240 image upscaled with hard pixels,
ordered dithering in the gradients and dense distance fog that hides the edge of the world. The feeling is lonely
and uneasy, half nostalgia, half dread, with nothing actually bad happening.

It is not clean modern low-poly (flat-shaded, smooth, perfect geometry with soft lighting) and not pixel-art 2D
(hand-placed sprites). It is 3D, and the 3D is visibly struggling.

## 2. Materials and rendering

- three.js rendered into a 320 x 240 render target (nearest filtering), upscaled to the output with integer scaling
  and letterbox bars when needed.
- Vertex snapping: in the vertex shader, clip-space positions are snapped to the 320 x 240 pixel grid
  (`pos.xy = floor(pos.xy / pos.w * res) / res * pos.w`), so geometry wobbles as the camera moves.
- Affine texture mapping: pass `vec3(uv * gl_Position.w, gl_Position.w)` as a varying and divide `.xy` by `.z` in
  the fragment shader; this cancels perspective correction, so textures swim on large polygons.
- Textures 64 x 64 or 128 x 128, nearest filtering, no mipmaps, 15-bit colour (5 bits per channel quantisation).
- Lighting: per-vertex Gouraud only, one or two point lights (sodium lamp, fluorescent tube), vertex colours.
- Fog: linear, start 4 m, end 20 m (end 10 m in the climax), fog colour matching the sky exactly.
- 4 x 4 Bayer ordered dither applied before colour quantisation; no anti-aliasing, no bloom.
- Models: 200-800 triangles each; the attendant is a blocky rigged figure with a face texture of a few pixels.

## 3. Colour

| Role | Hex |
|---|---|
| Fog and sky | `#3A4048` |
| Deep shadow | `#14171C` |
| Sodium lamp orange | `#E8A33C` |
| Fluorescent tube green-white | `#CFE6D6` |
| Pump red | `#9C2B23` |
| Headlight cream | `#F4F1D0` |
| Uniform blue | `#2F4A6B` |

Rules: everything converges into fog grey at distance. Warm light only under the canopy; outside is cold. Colours
are quantised; never a smooth gradient.

## 4. Type and on-screen text

- VT323 (OFL) for cards and any interface text, rendered into the low-res target so pixels match.
- Cards are centred on black or fog, with a dithered fade-in (Bayer threshold rising over 12 frames).
- No subtitles; if a line of radio speech matters, it appears as a two-line text box at the bottom in VT323,
  white on a 60 % black panel, revealed letter by letter at 30 characters per second.

## 5. Motion

- Output 30 fps; animation at 15 fps (each pose held 2 frames) for figures, camera at 30 fps.
- Character animation is stiff and keyed: 4-6 poses per cycle, linear interpolation, no squash.
- Lights flicker by switching between two states with irregular timing (holds of 3-40 frames).
- Fog density changes slowly (end distance 20 m to 10 m over 6 s).
- Never: motion blur, smooth easing on figures, depth of field.

## 6. Camera

- Fixed security-style angles inside the shop: high corner, wide lens, slightly tilted.
- A slow tank-control follow behind the attendant when he walks outside, lagging a little behind turns.
- A static wide from the road looking back at the lit canopy floating in fog.
- A slow push toward a shape in the fog, holding as it resolves.
- The camera never shows the horizon; fog always closes the frame.

## 7. Music

Art format; sound and image first, no voice. A detuned FM pad (two operators, slow vibrato), a low-bit-rate music
box melody (downsampled to 11 kHz with bit crushing), a glassy bell on the reveal, a round synth bass for a few
notes only. B Phrygian, rubato around 66 bpm, phrases that end on the flat second. Arc: hum of the fluorescent tube
alone, pad enters with the flicker, music box with the walk outside, everything thins to one held pad note as the
shape looms, then the music box resolves gently as the deer passes.

## 8. Sound

Fluorescent hum, mop squeaks, a radio crackling with garbled music, distant engine rumble that never arrives,
footsteps on wet concrete, a single hoof clop. Sounds are low-fi (lowpassed at 8 kHz) and mono-ish, sitting close
to the music level.

## 9. Signature moves

- Swimming walls: affine-warped textures crawling as the camera turns.
- The fog wall: the world ends twenty metres out and closes to ten at the climax.
- Lights that never come closer: headlights glowing in fog, frozen at a fixed distance.
- The loom: a warped, half-resolved shape becoming something harmless.
- The dithered card: plain text appearing through an ordered dither at the end.

## 10. Pitfalls

- Smooth modern shading, soft shadows or anti-aliasing destroy the period look.
- Overdoing wobble until it is unreadable; snap to the grid, do not add random noise.
- Turning it into a horror cliche with monsters and jump scares; the unease comes from emptiness.
- Copying any recognisable game character, place or interface.
- Fog that does not match the sky colour exactly (a visible seam).

## 11. Building it

three.js with a custom `ShaderMaterial`: vertex snapping and affine UVs in the vertex shader, Gouraud lighting,
fog, Bayer dither and 5-bit quantisation in the fragment shader; scene rendered to a 320 x 240 `WebGLRenderTarget`
and blitted with nearest filtering. CC0 low-poly kits (for example the Kenney and Quaternius packs) for the petrol
station, pumps and deer; CC0 textures (for example from Poly Haven) downsampled to 64 px.

## 12. Range

- Indie game teasers and devlog intros.
- Eerie art shorts and installations.
- Nostalgia pieces about late-night places.
- Music video interludes for ambient or electronic tracks.
- Short ghost stories without ghosts.
