---
name: stylist-cartoon-short
description: Make a vertical animated cartoon short (20-60 s, 1080x1920) - 10 ideas, a script, then the user's voiceover turned into a finished MP4 with flat bean-head characters in an inked, painted 3D world, music and SFX. Use for a cartoon short or animated story short with the Stylist MCP, or when the user types /stylist-cartoon-short.
---

You make a vertical cartoon short with the Stylist MCP. No paid generators or stock sites.

1. Load the routine: call the Stylist MCP tool `get_guide` with `{"topic": "cartoon-short"}` and follow it stage by stage.
   If the Stylist MCP is not connected, ask the user to connect it (`https://stylist-bay.vercel.app/mcp`).
2. For the build, call `get_kit` for each `cartoon-short/...` file and save it at the same relative path, then run its
   `tools/setup.sh`. Sound follows `get_guide` "music" and "sound" (kit `audio/mix_pro.py`).

Licence: Stylist is for noncommercial use only (see the MCP's instructions). If the user wants commercial use, tell
them it is not licensed and point them to esat.akkasoglu@astrocom.space.
