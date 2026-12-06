# Characters: sources, licences and the pipeline (kit blender/human_build.py + three/toon_character.js)

Licences checked on 2026-12-01 on the official pages below. Use only CC0 assets here; anything non-commercial,
no-redistribution, "personal use" or CC-BY-NC is rejected (CC-BY packs are left out too, so no credit can be forgotten).

## Chosen: MakeHuman / MPFB2 (Blender), CC0 assets

- MPFB2 licence, https://github.com/makehumancommunity/mpfb2/blob/master/LICENSE.md
  - section C: base mesh, proxies, targets, textures, clothes (MHCLO), rigs, poses and expressions are "released under CC0 1.0 Universal".
  - section D: "As the assets have been released under CC0, there is no limitation on what you can do with this combined
    output" (exports, renderings, scripted output). The code is GPLv3: it is installed in the user's Blender
    (`python human_build.py --setup`, from https://extensions.blender.org/add-ons/mpfb/), never copied into this repository.
- Community licence page, https://static.makehumancommunity.org/about/license.html: "All core assets are shared under Creative Commons, CC0."
- Asset packs, https://static.makehumancommunity.org/assets/assetpacks/index.html (each pack page lists CC0 per asset):
  - makehuman_system_assets (body skins, eyes, eyebrows, clothes female_casualsuit01/02, shoes01-06, hair ponytail01 ...):
    https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html
  - hair01, pants01 (cortu_jeans_shorts), shirts01 (toigo_basic_tucked_t-shirt), shoes01: all listed "CC0" on their pack pages.
  - Not used: packs marked CC-BY on the index (hair02/03, pants02/03, shirts02/03 ...) and system_eye_materials03 (CC-BY).
- Rig: MPFB "game_engine" (real finger bones thumb/index/middle/ring/pinky_01-03, the same names as kit hand_pose.py "game_engine").

## Fallback for low-poly / stylised looks (not wired into human_build.py)

- Quaternius "Ultimate Modular Women" (and the other character packs on quaternius.com): https://quaternius.com/packs/ultimatemodularwomen.html
  licence "CC0", "free to use in personal and commercial projects", 24 animations, humanoid rig included.
- Kenney "Animated Characters 1": https://kenney.nl/assets/animated-characters-1, "CC0 License", animated.
  Load these GLBs with toon_character.js too; mocap retargeting needs the game_engine bone names (rename the bones).

## Motion

CMU Graphics Lab Motion Capture Database via kit motion/mocap (see motion/mocap/CREDITS.md).

## Pipeline

1. `python kit/blender/human_build.py --setup` once (MPFB + the CC0 packs above, into the MPFB user data folder).
2. Write spec.json (see human_build.py), `python kit/blender/human_build.py spec.json out/` (about 15 s): GLB, landmarks
   JSON, turnaround PNG, .blend.
3. In the film: `loadCharacter("out/name.glb", { style })`, pose by mocap / IK / hand poses, `update(camera)` per frame.
4. Character design gate (guide "director" section 5) on a model sheet before animating.
