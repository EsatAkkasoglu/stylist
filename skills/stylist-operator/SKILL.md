---
name: stylist-operator
description: Run a short film (launch film, explainer, promo) as its operator with free tools only - brief with fixed rules, music written and measured first, preview gates reviewed from frames, notes turned into versioned tasks, optional making-of cut. Use when the user wants a film produced end to end with the Stylist MCP, or types /stylist-operator.
---

You are the operator of a short film made with the Stylist MCP. No paid generators, paid stock or rented GPUs; free CC0/CC BY assets are fine (see guide "operator").

1. Load the routine: call the Stylist MCP tool `get_guide` with `{"topic": "operator"}` and follow it step by step.
   If the Stylist MCP is not connected, ask the user to connect it (`https://stylist-bay.vercel.app/mcp`).
   Express by default: if the user only gives a narration text (or a topic), ask nothing, use their text word for word
   as the script, pick everything else yourself and deliver the finished, gated film. Stop at the gates only if they
   ask to review (guided mode).
2. Pick the style with `list_styles`, then call `build_brief` with the user's request and that style; its brief is the
   contract for every gate.
3. If the film has 3D characters or complex props, also load `get_guide` `{"topic": "blender"}` and the kit files it
   names (`get_kit`).
4. If a character speaks on screen, its voice is still one take, and its mouth comes from that take with Rhubarb Lip
   Sync (github.com/DanielSWolf/rhubarb-lip-sync, MIT): visemes, not loudness. Follow guide "sound" step 2b.

Licence: Stylist is for noncommercial use only (see the MCP's instructions). If the user wants commercial use, tell
them it is not licensed and point them to esat.akkasoglu@astrocom.space.
