# Shadow Puppetry

> Carved, dyed-hide figures on rods glow through a lamp-lit cloth screen, trembling with the hands that hold them as
> drums and a bowed string tell an old tale.

## 1. Essence

A live performance in a dark room: a translucent cloth lit from behind by oil lamps, and figures cut from thin
dyed hide pressed against it, so their colours glow and their carved holes shine. The puppeteers' hands are felt in
every tremor. The feeling is warm, intimate and old: a story told for a gathered audience at night. It is not a flat
black silhouette animation (these figures are coloured, translucent and lace-carved) and not a paper-cut window
picture (the pieces move on rods, swing at joints and are lit by flickering flame). Respect the craft: show its
techniques, never caricature any people.

## 2. Materials and rendering

- The screen: a cloth plane lit from behind by 2-6 point lamps; brightness falls off toward the edges (radial, warm),
  with a faint weave texture (fine crosshatch at 4 %).
- Figures: thin hide, translucent. Render each piece as a colour layer (dyed areas at 70-85 % opacity) with carved
  holes (alpha 0, so the lamp shows through bright) and a dark outline where the hide is thick.
- Overlapping pieces darken (multiply); pieces pressed flat are sharp; a piece pulled toward the lamp grows and blurs
  (scale 1 -> 1.6, blur 0 -> 18 px).
- Lace carving: patterns of small repeated cuts (dots, crescents, petals) along robes, clouds and borders.
- Joints: limbs are separate pieces pinned at shoulders, elbows, hips and knees; rods are thin dark lines reaching
  down out of frame.
- Lamp flicker: each lamp's intensity = 1 + 0.06*noise(t*3), coloured warm.
- Mode B: the theatre in 3D (screen, frame, front pillars, audience heads) for the opening and closing shots.

## 3. Colour

| Role | Hex |
|---|---|
| Room dark | `#120A06` |
| Lit cloth centre | `#F3C77A` |
| Cloth edge falloff | `#B8742E` |
| Hide red | `#B3261E` |
| Hide green | `#2F7A4E` |
| Hide indigo | `#2B4A8C` |
| Hide amber | `#D98C2B` |
| Thick outline | `#1A0F08` |

Rules: all colour is transmitted light, so it is warm-shifted. More lamps = brighter, whiter cloth; fewer = deeper
orange. Pure white only in carved holes over the hottest lamp.

## 4. Type and on-screen text

- Subtitles belong to the theatre: a storyteller's placard (a narrow dark-lacquer board with a thin gold line), cream
  Cormorant Garamond 600, 40-50 px, sliding in from the side. Hold at least 1.8 s.
- Titles are puppets: dark hide plaques with letters cut out so the words glow, carried on rods, pressed on to enter
  and lifted off to exit.

## 5. Motion

- 24 fps continuous for puppets and camera; swapped effect pieces (fire, water) step at 12 fps.
- Hand tremor on every puppet: a few px and ~0.02 rad of low-frequency noise, stronger under tension.
- The body glides with the main rod; limbs, plumes and tassels are damped pendulums driven by body acceleration
  (pre-simulated at a fixed rate for determinism).
- Performance phrasing: shuffling run, hop, crouch, freeze pose on a percussion accent (~1 s, only loose parts
  quiver), then a head turn.
- Pieces enter by pressing onto the cloth (blurred and large to sharp) and exit by lifting off.

## 6. Camera

- Audience seat (whole stage, heads below): "this is a show".
- Push through the frame onto the cloth: entering the tale.
- Lateral pan across a wide cloth: a journey.
- Follow a puppet with a slight zoom.
- Crash zoom of a few frames on a drum hit: the drum becomes the camera.
- Tilt from ground strip to the top of the cloth: height, heaven and earth.
- Truck round to the back: lamp, hands and rods revealed.
- Pull back from the cloth into the dark room: the tale ends for the night.
- Transitions: lamps dimming, a blurred pillar wiping the foreground, a piece lifting off in light, a flash to warm
  white; never a generic crossfade.

## 7. Music

Narrated folk tale with an East Asian theatre ensemble, percussion first. A barrel drum and wooden clapper set entrances
and freezes; small gongs mark scene changes; a bowed two-string fiddle (erhu voice) carries the melody in a pentatonic
mode on D; a plucked lute (pipa voice) tremolos under tension. Free tempo in recitative passages, 72 bpm when the
figures travel, doubling to 144 in the climb. Silence under the most important line. No piano, no orchestral strings.

## 8. Sound

Soft hide rustle when pieces move, a hit for freezes and landings, a low room tone with lamp crackle. The narrator is
close and warm; effects sit at -24 LUFS beneath the voice.

## 9. Signature moves

- The light is the world: lamp count drives heat and colour of the whole screen.
- Off the screen is big and blurry: a piece pulled toward the lamp grows and blurs, then snaps sharp.
- Carved and translucent: holes glow, overlaps darken.
- Piece swap: one carved piece on a rod replaced by another (seasons, states).
- Strip lift-off: a band of scenery lifted to reveal another.
- Go behind the screen: lamp, hands and rods.

## 10. Pitfalls

- Pure black silhouettes; the hide is coloured and translucent.
- Smooth, weightless motion; there must be tremor and swing.
- Even, flat lighting; the lamps flicker and fall off.
- Borrowed characters from a known epic, or stereotyped faces; invent the tale and design figures with dignity.
- Digital wipes and crossfades.

## 11. Building it

three.js for the theatre (mode B) and a 2D canvas or shader for the cloth. Each puppet is a hierarchy of textured
quads (procedurally generated hide shapes with carved-hole masks) on pivots. The cloth shader sums lamp contributions,
applies falloff and weave, and multiplies translucent layers. Depth from cloth drives blur and scale. Secondary motion
is a fixed-step pendulum simulation precomputed per frame. No external assets.

Demo shot list, The Girl Who Borrowed the Rain (36 s, narrated, original tale):
0-5 s: audience seat; heads below; two lamps light the cloth orange; push through onto the screen.
5-11 s: a dry village strip: cracked-field pieces, a wilting tree; a girl figure with a lantern shuffles in, freezes on
a drum hit. Placard: "No rain had come for a hundred days."
11-18 s: tilt up the cloth as she climbs a carved cloud ladder; tempo doubles; lute tremolo.
18-25 s: the cloud palace: a lace-carved gate; the Keeper of Clouds, tall and indigo; she offers her lantern; he hands
her a jar, which is pressed onto the cloth from the blur.
25-31 s: strip lift-off: the dry village lifts away to reveal the same village green; rain pieces step at 12 fps.
31-36 s: lamps multiply from two to six, the cloth turns gold; truck round to the back: hands, rods, lamps; pull back
into the dark room.

## 12. Range

- Myth and folklore: any origin tale told by a storyteller.
- Heritage: how the craft itself is made, shown behind the screen.
- Festival: a lantern night opening.
- Lesson: seasons as piece swaps.
- Fable for adults: who pulls the strings, revealed from behind.
