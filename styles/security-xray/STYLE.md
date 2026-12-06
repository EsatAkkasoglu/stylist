# Security X-ray

> Bags glide through a scanner and appear as glowing false-colour shadows, orange for organic, green for mixed and blue for metal, while an operator zooms in to judge what is inside.

## 1. Essence
The view from a baggage or cargo screening console: translucent, layered images where density is brightness and
material is colour, framed by the booth, the belt and the operator's tools. The feeling is calm scrutiny: a
routine flow, a pause, a closer look, a verdict. It is not a medical X-ray (no bones on a light box, no grey
film), and it is not a spy thriller (no red targeting reticles, no dramatised threats).

## 2. Materials and rendering
- Image model: each object has a thickness map and a material class. Transmission = exp(-mu x thickness);
  overlapping objects multiply. Render transmission as brightness (dense is dark), hue from material class.
- Material hues (the common dual-energy convention): organic orange, inorganic or mixed green, metal blue,
  impenetrable black. Blend hue by weighted material mix in overlaps.
- Edges: a subtle edge enhancement (unsharp mask, radius 2 px, amount 0.6) as real consoles do.
- Background: the image field is near-white where the X-ray passes freely, with faint horizontal line noise
  from the line-scan detector (1 px rows, 2 percent variation).
- Scan-in: the image is built line by line as the bag moves through, from left to right at belt speed.
- 3D mode A: objects for the CT orbit are meshes rendered with a volumetric look (front-to-back additive
  accumulation of thickness), shown inside the 2D console frame.
- Booth: a flat-shaded, low-detail interior (console, belt, lead curtain strips), lit cool from above.

## 3. Colour
| Role | Hex | Use |
|---|---|---|
| Clear field | #F3F5F2 | empty X-ray background |
| Organic | #E98A2E | food, paper, cloth, wood |
| Mixed | #4FAE5B | glass, light alloys, salts |
| Metal | #2F6FD0 | steel, tools, cast iron |
| Opaque | #101418 | too dense to see through |
| Console | #1C2329 | UI frame and booth |
| UI cyan | #8FD3E0 | operator tools, measurement lines |
| Judgment | #F2C14E | a flagged region; never red |
Rules: material colours mean only what they mean. UI colours live outside the image. The flag is amber, not red.

## 4. Type and on-screen text
- Console UI: Source Code Pro 20 to 26 px, upper case, UI cyan on console grey: lane number, bag number,
  belt speed, a running count.
- Labels on the image: Share Tech Mono 24 px with thin leader lines, material class and an estimate
  ("ORGANIC, DENSE"), never a guess presented as fact.
- Subtitles: Source Sans 3 34 px, white, bottom centre on the booth image, or above the console in the screen.

## 5. Motion
- The belt moves at a constant speed; bags scan in at 1 image width per 3 s.
- Readings slide in from the side over 10 to 16 frames, soft landing; instrument sweeps wipe the image.
- Operator zoom: a rectangle draws, then the view scales into it over 14 frames.
- Material toggles (organic only, metal only, inverse) switch in 2 frames with a click.
- CT orbit: 30 to 60 degrees over 3 s with ease in-out, never a full spin.
- What never moves: the console frame and UI chrome.

## 6. Camera
- Wide booth with the window behind: the place and the routine.
- Push from the booth into the screen: entering the operator's view.
- Tight crop on part of the console: a counter, a toggle, a hand on the trackball.
- Operator zoom inside the image: scrutiny.
- Locked frame with a panel of readings: the evidence.
- CT orbit with a push: understanding the 3D shape.
- Pull back to the window: verdict, the bag rolls on.

## 7. Music
Narrated; a light pizzicato flow that tenses for the judgment. 92 to 100 BPM, minor turning major at release.
- Pulse: pizzicato violins in steady eighths, the belt's rhythm. Bass: pizzicato cellos.
- Pad: tremolo violins entering under the pause. Lead: vibraphone motif of three notes.
- Sparkle: glockenspiel for the relief. Timpani roll and one hit for the judgment.
- Silence for one beat just before the verdict.

## 8. Sound
- Belt motor hum and rollers, a lead curtain swish, trays knocking.
- Clicks of the console keys and toggles, a soft trackball roll.
- A low thump when a bag stops. An alert tone (two notes, soft) when an image is flagged.
- Effects at -22 LUFS; the alert tone may reach -18.

## 9. Signature moves
1. A bag scanning in line by line, its contents appearing as glowing layered colour.
2. An overlap of objects where colours mix and the viewer works out what is on top.
3. The material toggle that makes everything vanish except the metal.
4. A CT orbit that turns a confusing shadow into a clear, harmless object.
5. The verdict: the flag clears, the belt starts again, the next bag arrives.

## 10. Pitfalls
- Wrong colour meanings (metal in orange) or random rainbow colours.
- Drawn outlines instead of density shading; objects must be translucent.
- Content that teaches how to hide or smuggle anything; keep stories about everyday items and routine screening.
- Real airport, airline or equipment branding.
- Red alarms and panic; this is a calm, procedural look.

## 11. Building it
- 2D canvas or WebGL: objects are drawn as thickness maps (filled shapes with internal structure: a jar's glass
  wall, its contents) into per-material float buffers; a shader combines them into transmission and hue.
- three.js (mode A) for the CT orbit using a raymarched density volume or layered alpha slices.
- Booth as simple flat-shaded geometry. All assets procedural.

## 12. Range
- Customs story: an odd package turns out to be a family gift.
- Product internals: a gadget scanned to show its battery, board and screws.
- Cargo inspection explainer: how a truck scanner works.
- Food safety: finding a foreign object on a production line.
- Art conservation: a painting scanned to reveal a hidden earlier sketch.
