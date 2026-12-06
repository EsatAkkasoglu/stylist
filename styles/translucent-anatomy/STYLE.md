# Translucent Anatomy

> A runner's knee turns to frosted glass mid-stride, showing how ligaments and cartilage take each step.

## 1. Essence

The body made gently see-through: skin becomes frosted glass, bones ghost in as pale shapes, and one structure at a
time glows in its own colour while the camera orbits slowly and callouts name what you see. The feeling is calm,
clinical reassurance: this is how your body works, nothing to fear. It is not a scanner image (no grey X-ray film,
no airport-security look) and not a microscope view (whole-body scale, not cells). No gore, no blood, no open wounds,
no diagnostic claims.

## 2. Materials and rendering

- Skin: three.js MeshPhysicalMaterial with transmission 0.85, roughness 0.45 (frosted), thickness 0.6, IOR 1.4,
  a faint cool tint; plus a fresnel rim (view-angle term, power 2.5) so the silhouette reads as a bright edge.
- Muscle context: a ghost layer at 15 % opacity, soft red-pink, unlit, depth-write off; shown only when needed.
- Bone: pale ivory, roughness 0.6, slight subsurface feel (wrap lighting), opacity 0.9 when ghosting in from 0.
- Ligaments: the hero tissue, emissive teal or blue with a soft glow (bloom threshold set so only emissive parts
  bloom); fibre direction suggested by a striped texture scrolling slowly along their length.
- Cartilage: pearly blue-white, smooth; under load it shows a pressure heatmap (a colour ramp from cool to warm
  mapped to a per-vertex pressure value) and compresses only slightly along the load axis
  (an illustration, never a measured value).
- Environment: a soft dark-blue gradient studio; one key light, one rim light; no floor except a faint reflection.
- Callouts: thin 1.5 px leader lines from a dot on the structure to a label, anchored in 3D.

## 3. Colour

| Role | Hex |
|---|---|
| Studio background | `#0D1B2A` |
| Studio glow (centre) | `#1B3350` |
| Frosted skin tint | `#CFE3EE` |
| Bone ivory | `#EDE6D6` |
| Ligament teal (hero) | `#2EC4B6` |
| Cartilage pearl | `#D7E9F7` |
| Pressure warm (heatmap high) | `#FF8A3D` |
| Label white | `#F2F6FA` |

Rules: only one structure glows at a time. Heatmaps use a cool-to-warm ramp from cartilage pearl through yellow to
pressure warm, never red. The muscle ghost stays below 20 % opacity.

## 4. Type and on-screen text

- Labels: Source Sans 3 600, 30-34 px, label white; a second line in Source Sans 3 400 at 22 px for a plain-language
  description.
- At most three labels on screen; each holds at least 1.5 s plus 1 s per 15 characters.
- Subtitles: Source Sans 3 500, 36 px, bottom centre, white on a 60 % background strip; hold at least 1.8 s.
- Use plain words first and the anatomical term second ("the inner ligament (MCL)").

## 5. Motion

- 30 fps, smooth.
- The runner's motion: a looped running cycle; time can slow to 5 % and freeze, then resume with an ease (0.6 s).
- Transitions between layers: skin to glass over 1.2 s (transmission and rim fade in), bones ghost in over 0.8 s.
- Ligaments light one by one, 0.5 s apart, each with a brief brightness peak and settle.
- Loads: on landing, cartilage compresses and the heatmap blooms from the contact centre outward over 0.3 s.
- Camera and orbit never jerk; the body never deforms beyond real anatomy.

## 6. Camera

- Tracking side-on shot with the runner: context, the stride.
- Slow push to the knee as time freezes: focus.
- Slow orbit around the frozen joint (10-15 deg/s): understanding its 3D shape.
- Close front view of the joint: naming the four main ligaments.
- Low angle at the landing: load and pressure.
- Pull back as the stride resumes: back to life.
- One continuous camera; no cuts.

## 7. Music

Narrated, reassuring. E major, 60 bpm like a resting heart. Soft piano plays sparse chords and a simple melody; violas
hold a gentle pad; a vibraphone repeats a soft eighth-note pulse (standing in for a synth pulse); cellos hold low roots;
celesta adds a note for each ligament as it lights. Arc: piano alone with the stride, pad enters at the freeze,
pulse under the explanation, a slight lift to the IV chord at landing, return to the tonic as the stride resumes.

## 8. Sound

Footfalls on a track for the stride, a soft swell as skin turns to glass, a small chime per ligament, a tick for each
label, a quiet room tone. Effects at -28 LUFS, always under the voice.

## 9. Signature moves

- Glass skin: a moving person becomes frosted glass mid-action.
- Layer peel: skin, then muscle ghost, then bone, then one glowing structure.
- One glow at a time: the hero tissue lights while everything else stays quiet.
- Load heatmap: pressure blooms on cartilage at the moment of impact.
- Freeze and orbit: time stops so the camera can walk around the joint.

## 10. Pitfalls

- Gore, blood or realistic open tissue.
- Diagnostic or treatment claims; explain, do not advise. Have a qualified reviewer check accuracy.
- Too many glowing structures at once.
- Hard X-ray greys or neon sci-fi holograms.
- Anatomy that is wrong in shape or count; check every structure.

## 11. Building it

three.js (mode B): a runner mesh with a running animation (a CC0 Quaternius character works for the silhouette),
bones built procedurally from capsules and lathe profiles for femur, tibia, fibula and patella, ligaments as tube
geometry between anchor points, menisci as torus segments. Use MeshPhysicalMaterial for glass skin and an
UnrealBloomPass with a high threshold for emissive parts. Z-Anatomy and BodyParts3D models are CC BY-SA, not CC0:
credit them and share alike if used.

Demo shot list, Four Ropes in the Knee (30 s, narrated):
0-5 s: tracking side-on with a runner on a track; footfalls; piano.
5-9 s: mid-stride, time slows and freezes; push to the knee; her skin turns to frosted glass; thigh and shin bones
ghost in.
9-17 s: slow orbit; the four main ligaments light one by one, with labels: front cross (ACL), back cross (PCL), inner
side (MCL), outer side (LCL). Narrator: "Four main ligaments keep your knee stable."
17-24 s: time resumes slowly; low angle at landing; the menisci (the two cartilage cushions) compress and a heatmap
blooms from the contact centre. Narrator: "Cartilage helps spread the load of every step."
24-30 s: glass fades back to skin; the stride resumes at full speed; pull back.

## 12. Range

- Patient education: what a knee replacement changes, shown calmly.
- Physiotherapy: which muscle a stretch targets.
- Biology lesson: the heart's chambers lighting in sequence.
- Medical device: where a wearable sensor sits and what it reads.
- Sports science: how the spine takes a jump's landing.
