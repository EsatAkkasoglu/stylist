# Refractive Interface Glass

> An app's panels are thick sheets of clear glass that bend the photo behind them, and their edges catch light as the phone tilts.

## 1. Essence

The interface is a material: rounded translucent slabs stacked over a full-bleed photo, each one refracting and
slightly magnifying what sits behind it, with bright specular rims that respond to movement. Buttons are glass
pebbles; finished items merge like water droplets. The feeling is calm, tactile and expensive without being loud.

It is not a glass product shot (the subject is the interface, not an object on a turntable) and not a dark
keynote stage (the world is a bright photo, not a black void). It is also not plain frosted blur: refraction and
edge light are what sell it.

## 2. Materials and rendering

- Background: a full-bleed photo (sunrise, sea, a city at dusk), slightly desaturated (85 %).
- Glass panels: rounded rectangles with a corner radius of 28-40 px at phone scale, 6-10 px apparent thickness.
- Refraction: screen-space offset of the background by the panel's normal map (a rounded-edge height field),
  strongest at the rim (12-20 px displacement) and near zero at the centre; a 1.03-1.06x magnification inside.
- Frost: an optional 6-12 px blur under content areas only, never over the whole panel.
- Rim: a 1-1.5 px specular highlight that slides around the edge according to device tilt, plus a faint inner
  shadow on the opposite edge.
- Dispersion: a subtle red and blue split (1 px) at the very rim.
- UI content (text, icons, checkboxes) sits on the glass as crisp vector, not refracted.
- Merging droplets: metaball blending between two glass shapes before they fuse.

## 3. Colour

| Role | Hex |
| --- | --- |
| Glass tint (very light) | #FFFFFF at 14 % |
| Glass rim highlight | #FFFFFF at 85 % |
| UI ink | #10151F |
| Secondary text | #4A5568 |
| Accent (tick, toggle) | #2F80ED |
| Sunrise warm (photo key) | #F6B17A |
| Sky cool (photo fill) | #8DB8E8 |

- The photo provides the colour; glass adds almost none.
- One accent colour, used for completion and toggles only.

## 4. Type and on-screen text

- UI type: Inter (Semibold 34 px for the list title, Regular 22-26 px for items) at phone scale.
- Promo lines: Inter Display-style setting (Inter Bold, 72-96 px, -0.02 em tracking) on the photo, outside the glass.
- Promo captions sit centred in the upper third, white with a 20 % dark soft shadow, held at least
  max(1.8 s, speech + 0.6 s).
- No platform-owner fonts or system icons; draw icons as simple invented glyphs.

## 5. Motion

- 60 fps, smooth. Springs everywhere: panels slide up with a critically damped spring (about 0.45 s), pebbles
  press with a 0.92 scale and rebound.
- Droplet merge: two items stretch toward each other over 0.3 s, neck, fuse with a slight overshoot, settle.
- Tilt: the phone rotates 6-10 degrees on two axes over 1.5 s; rims and refraction respond continuously.
- Holds of 1-2 s after each feature so the light can play.
- What never moves: the photo itself (except slow parallax with tilt).

## 6. Camera

- Straight-on phone, centred: the interface reads clearly.
- Slow three-quarter rotation of the phone: shows the edge light and thickness.
- Macro push to a panel rim: refraction and dispersion up close.
- Pull back as the panel shrinks into an app icon: the promise in one object.
- No cuts in a feature; transitions are the glass itself sliding or morphing.

## 7. Music

- Format is promo; calm, short, premium.
- Felt piano lead, a celesta counter, a warm low string pad (cellos), soft harp pulse, upright bass, glockenspiel sparkle.
- D major, 4/4 at 96 bpm; two four-bar phrases plus a two-bar tag.
- A gentle swell under the tilt, silence for half a bar before the icon lands.

## 8. Sound

- Soft UI clicks for taps, a muted glass tap for pebbles, a water-drop plip for each merge, a small chime on the icon.
- No harsh glass clinks or shatters; everything is soft and close.

## 9. Signature moves

- Bending the world: content behind a panel visibly warps at its rim.
- Tilted light: the rim highlight travels around the edge as the device turns.
- Droplet merge: completed items fuse like water.
- Pebble press: a button squashes and its refraction deepens on press.
- Panel to icon: the whole app condenses into a single glass icon.

## 10. Pitfalls

- Only frosted blur with no refraction; it looks like an old translucent interface.
- Refracting the UI text itself so it becomes unreadable.
- Too much dispersion; rainbow edges look cheap.
- Busy or low-contrast background photos that fight the text.
- Copying a platform's marketing name, system UI, icons or fonts.

## 11. Building it

- three.js: render the background photo to a texture; draw each panel as a quad with a rounded-rectangle signed
  distance function generating a height field and normals in the fragment shader; offset the background lookup by
  the normal (screen-space refraction) and add Fresnel rim light from a tilt-driven light direction.
- UI drawn to a canvas texture composited on top of the glass.
- Droplet merges via smooth-min of two signed distance fields.
- Assets: a Poly Haven HDRI for reflections; the user's photo or a CC0 photo found through Openverse.

## 12. Range

- App and feature launches: one new interaction shown in material.
- Keynote segments: a feature in 20 seconds.
- Onboarding: three gestures, each with its own light.
- Wearable and car interfaces: glass panels over a camera view.
- Brand idents: a logo as a glass slab over a brand photo.
