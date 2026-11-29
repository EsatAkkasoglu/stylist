# Long-form 2D explainer (3–15 min, 16:9) with the ReachMora engine

For story and explainer videos of 3, 5, 10 or 15 minutes in a flat ink-on-paper cartoon look: round-head puppets with
one thick ink line, night or day sets, hand-lettered labels, stamps, documents, charts, maps and a polaroid ending.
The film is written as a `story.json` storyboard; the engine aligns it to the voiceover word by word and renders it
with skia-python + ffmpeg.

**The engine is not part of Stylist.** It is the third-party `reachmora-2d-longform` skill (made by ReachMora, with
code adapted from aivxer). Stylist ships none of its code. Use it only if it is already installed on the user's
machine; its own SKILL.md, references and CREDITS.md are the instructions for the engine, and its credits stay intact.
If it is missing, say so and offer the Stylist route instead (`build_brief` + guide "operator", or guide
"cartoon-short" for vertical shorts).

## Stylist rules on top of the skill
- **Noncommercial.** Stylist's styles, guides and kit are not licensed for monetized channels, sponsorships or paid
  promotions. Drop any monetization or "views and watch time" framing when pitching ideas; pitch for the story.
  Commercial licence: esat.akkasoglu@astrocom.space.
- **Original only**: original characters, no likeness of real people, no other channel's characters, series or videos
  shot for shot. Check the key facts of anything presented as true; never invent statistics for charts or counters.
- **Look before the long render**: contact sheets of every shot, looked at and fixed, then one full render. Give the
  render-time estimate first and offer 720p when 1080p would take over an hour.
- **Sound**: the engine puts a whoosh on every whip transition and has no switch for it; Stylist uses no whooshes
  (guide "sound"), so prefer push-ins and cuts over whips in `story.json`, and tell the user the remaining whips carry
  one. Its bed sits ~18–21 dB under the voice during speech, which matches guide "music"; check the printed levels.
- **Delivery**: never overwrite a delivered file (each fix is a new version), `ffprobe` the result, pull frames at cue
  moments and look at them, and tell the user to watch once for timing (Claude cannot hear the audio).
- A Stylist style can steer the palette, type and labels (`get_style`), but the engine's ink-line bible stays the base;
  say what you changed.
