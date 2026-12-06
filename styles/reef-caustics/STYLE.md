# Reef Caustics

> Sunlight ripples over a reef as one parrotfish grinds coral into the white sand of a beach.

## 1. Essence

Scientific underwater filming rebuilt in 3D: dancing caustic light on sand and coral, shafts of sun from the surface,
drifting marine snow, and colour that drains with depth, red first. A dive camera's depth readout keeps it honest.
The feeling is wonder grounded in fact.
It is not a microscope look (no circular vignette, no cell scale) and not a painted watercolour landscape. It is a
believable water volume with physics: absorption, scattering and light from above.

## 2. Materials and rendering

- Water: exponential absorption per channel with depth and distance, approximate coefficients per metre: red 0.45, green 0.07, blue 0.03, so reds vanish by about 5 m and oranges by about 12 m.
- Fog: distance scattering toward the water colour at the current depth (lighter teal near surface, deep blue below 15 m).
- Caustics: a tiling animated caustic texture (procedural Voronoi-edge pattern, two layers scrolling at different speeds, 0.4 and 0.25 m/s) projected from above onto all surfaces, intensity falling with depth.
- Light shafts: volumetric god rays from the surface (screen-space radial blur from the sun position, or raymarched cones), swaying with the surface waves.
- Surface: from below, a bright rippled mirror with Snell's window (a bright circle above, total internal reflection outside).
- Marine snow: 2,000-5,000 small particles, drifting slowly downward and sideways with turbulence, soft-focused near the lens.
- Reef: coral and rock meshes with PBR materials (sand, rock, coral textures); coral colour exists but is absorbed by the water model, never painted blue.
- Fish: animated meshes with a sine-wave body swim cycle; the parrotfish has a beak-like mouth and visible bite marks on coral.
- Sand puffs: particle clouds of white grains that settle over 2-3 s.

## 3. Colour

- `#7FE3E0` shallow turquoise (surface zone, 0-3 m)
- `#1B8FB3` mid-water blue (5-12 m)
- `#0B3D6B` deep blue (15 m and below)
- `#F4EBDD` coral sand white
- `#3FA7A0` parrotfish teal-green (as seen at depth)
- `#E98A6B` coral pink (visible only with the dive light or near the surface)
- `#FFFFFF` readout white
- Rule: colour is a result of depth, not a choice. A dive light (a small cone) restores reds briefly on the parrotfish to show what depth takes away.

## 4. Type and on-screen text

- Dive readout: Source Code Pro 28 px, white at 85 %, top left: depth in metres with one decimal, water temperature, and elapsed time; updates at 2 Hz.
- Citation cards: a clean white card bottom left, Source Sans 3 600 30 px for the figure, 18 px for the source line (author, year, journal or agency). Every fact on screen has a card.
- Subtitles (narration): Source Sans 3 34 px, white with a soft dark shadow, bottom centre. Hold at least max(1.8 s, speech + 0.6 s).
- Labels on species: a thin leader line and a small lowercase common name, used once.

## 5. Motion

- 30 fps; underwater motion is slow and buoyant: camera moves 14-22 frames per change with a soft landing ease, plus a gentle surge (0.1 Hz sway of 5-10 cm).
- Fish turn with a body bend first, then the tail; the parrotfish bites in a 3-bite rhythm and then trails a cloud of fine white sand behind it (the ground coral it excretes).
- Kelp-like and soft coral elements sway on a slow sine with a phase offset by position.
- Caustics and shafts never stop moving.
- Time-lapse: sand drift is shown as a fast sequence (one day per second) with stable lighting interpolated, marked by a clock in the readout.
- Never moves: the readout position.

## 6. Camera

- Surface break and descent: the camera starts at the surface with half sky, half water, then dives; the readout counts depth.
- Slow glide over the reef at 1-2 m above coral: survey, abundance.
- Close medium on the parrotfish at its eye level: the protagonist.
- Locked macro on coral being bitten: the mechanism.
- Lift and track the sand: following the material from reef to shore.
- Ascent and surface onto the beach: the result.
- Transitions: one continuous dive; the time-lapse is the only cut, marked by the readout clock.

## 7. Music

- Narrated: a warm documentary voice; music at -20 dB.
- Ambient wonder at 70 bpm in E-flat major: marimba lead in slow arpeggios, low clarinet counter (bass-clarinet stand-in), viola pad swelling as the camera descends, vibraphone pulse with motor off, contrabass long notes, glockenspiel on each citation card.
- Harmony: I, IV, vi, V with suspended chords during the descent; the chord on the parrotfish bite is a bright IV add 9.
- Silence: the music thins to a single viola note at the deepest point; returns full on the ascent.
- Ends on the tonic as the camera breaks the surface onto the beach.

## 8. Sound

- Underwater ambience (AMBIENCE): a low, soft roar with distant clicks, -28 dB.
- Bubbles (MISC): the diver's exhale bursts every 4-5 s, -24 dB.
- Coral crunch (FOLEY/MECHANICAL): the parrotfish bite, close and crisp, -16 dB, the film's signature sound.
- Soft chime (DESIGNED/CHIME) on citation cards.
- Waves (AMBIENCE) on the surface and on the beach at the end.

## 9. Signature moves

- The colour drain: reds disappear at 5 m and oranges at 12 m while the readout counts down.
- The dive light: a small cone briefly restores the true colours.
- Caustics as a living floor, rippling over sand and coral.
- Marine snow in focus planes, giving depth to every shot.
- From reef to beach: the camera follows the material, not just the animal.

## 10. Pitfalls

- Fish swimming like birds; keep them buoyant and body-bending.
- Blue tint applied as a filter instead of absorption; reds must vanish with depth and distance.
- Static caustics or shafts.
- Uncited numbers; every fact needs a source on screen.
- Indigenous sea-country motifs or sacred designs used as decoration.
- Sparkly fantasy reefs with neon corals.

## 11. Building it

- three.js scene (mode B): custom shader material that applies per-channel absorption from camera distance and depth; a projected caustics texture added in the lighting; a post pass for god rays and depth of field.
- Particles for marine snow and sand with instanced points.
- Assets: CC0 sand and rock textures (Poly Haven, ambientCG); CC0 animated fish models (Quaternius) adapted for the parrotfish shape; NOAA public-domain photos as reference only.
- The camera path is a spline from surface to reef to shore, with depth driving water uniforms.
- The time-lapse is a separate scene with the sand drift as a simulated particle flow.
<!-- Source for the demo's citation card: Yarlett, Perry & Wilson (2021), Ecology and Evolution 11(22): 16250-16265, citing Bellwood (1996) and Bellwood et al. (2003): sediment production by one parrotfish is estimated at under 3 kg to over 5,000 kg a year, assuming bioerosion equals new sediment. Show it as a range, never as one number. -->

## 12. Range

- Nature documentary short: one species, one process.
- Ocean science lesson: light and colour absorption with depth.
- Eco-tourism film: a reef dive told responsibly.
- Marine charity appeal: what is lost when a reef dies.
- Research summary: a finding shown with citation cards.

Demo film, "The Beach Was a Reef" (narrated, 35 s): "This beach used to be a reef." The camera dives from a turquoise
surface; the readout counts down and red drains at 5 m, orange at 12 m. A parrotfish crunches coral in three bites and
trails a cloud of white sand behind it. A citation card gives the published range for one parrotfish, under 3 kg to over 5,000 kg
of sediment a year, with its source. A time-lapse drifts the sand ashore. The camera rises and breaks the surface onto the white beach.
