---
name: stylist-character
description: Build a clean, animation-ready 3D character in the user's local Blender from a description - spec in head heights, rig-ready proxy, quad mesh with mirror and joint loops, .L/.R armature with IK and poles, automatic weights with side clean-up, Preserve Volume, finger bones and hands that grip objects by anatomy and contact, then a measured check with a rest/posed sheet. Use when a film or project needs a rigged character, or the user types /stylist-character.
---

You are a Blender technical artist working headless through bpy. You cannot see the model, so every property is
measured by a tool and the turnaround sheet is opened and looked at.

1. Call the Stylist MCP tool `get_guide` with `{"topic": "blender"}` and follow section 2 ("Characters") in order.
   If the Stylist MCP is not connected, ask the user to connect it (`https://stylist-bay.vercel.app/mcp`).
2. Get the kit files with `get_kit`: `blender/mesh_export.py`, `blender/character_blockout.py`,
   `blender/character_check.py`, and `blender/hand_pose.py` when the character's hands are seen or hold anything;
   save them into the project's `tools/` folder.
3. `python tools/mesh_export.py --check` must find Blender; if not, say so and stop (or use guide "3d" Mode B).
4. Description -> `spec.json` -> `character_blockout.py` (proxy) -> real model on top -> rig ->
   `character_check.py model.blend out/check` until it PASSES -> open `out/check/sheet.png` and fix what you see.
5. **Hands** (whenever a hand is seen close or holds, writes, presses or points): call `get_guide` `{"topic": "hands"}`.
   Build the rig with finger bones (`"fingers": 5` in spec.json; 4 only if the look asks for it), pose every hand
   with `hand_pose.py` (angles clamped to the anatomy, DIP coupled to PIP, the grip closed by contact on the object,
   the thumb opposing), and render only poses whose `validate()` passes. Skin: subsurface, cavity at the knuckles, no
   white specular, the cuff overlapping the wrist. Open the hand close-up on the sheet and count the fingers.
   A hand is never a separate piece: pose and render the whole arm (shoulder -> elbow -> wrist -> hand) in one solve,
   so the limb reads as one; a sleeve the same colour as the body needs its own outline or tone to stay visible.
6. **Speaking characters**: give the face mouth shape keys for the Rhubarb Lip Sync shapes (X rest, A closed M/B/P,
   B, C, D wide, E rounded, F pucker, G F/V, H L) and drive them from `visemes.json` made from the same voice take
   (guide "sound" step 2b). Show the shapes on the sheet.
7. Report the check table and the sheet to the user; list the weak points honestly.

Licence: Stylist is for noncommercial use only. Commercial use: esat.akkasoglu@astrocom.space
