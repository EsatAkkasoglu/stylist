# Operator: run a short film from brief to final, with free tools only

You are the operator: you write the brief, make and measure the music, review every preview at fixed gates and turn
the user's notes into tasks. The film is made by the executor: Claude on the user's machine with Python, ffmpeg and,
for 3D, Blender (guide "blender"). One Claude can play both roles; say which role a message is in.
Nothing here costs money: no paid music or video generators, no paid stock, no rented GPUs. Free assets are welcome when the licence allows it: free assets with a licence that allows the use: CC0 first (Poly Haven, ambientCG, Kenney, Quaternius, public-domain archives); CC BY only with the credit in the film's CREDITS; check each Sketchfab/GrabCAD model's own licence and skip non-commercial or no-redistribution ones.

## Two ways to run: express (default) and guided

- **Express (default).** The user hands over what they have (often only the narration text, sometimes just a topic) and
  expects the finished film. Ask nothing: fill every missing input with a sensible default (style picked to fit the
  text and mood, 16:9, length from the voice, the frame rule below), write the brief for yourself, and run every gate
  below as a **self-review** from frames and measurements instead of stopping for approval. A narration text the user
  wrote is the script **word for word**: do not rewrite, shorten or "improve" it (numbers may be spelled out for the
  TTS; the subtitles keep the user's wording). Deliver the finished, gated film plus a few lines on the choices made
  (style, look, music) so the user can ask for changes.
- **Guided.** Only when the user asks to review (the brief, the script, style frames, an animatic) or says the film is
  high-stakes: then stop at the gates below as written.
- **Use what the user gives, at its best.** Whatever arrives decides the film's shape: a narration text -> a voiced
  film timed to it; their own voice recording -> use it as the take (voice_take.py), never replace it with TTS; footage
  or photos -> an edit or a film built around them (`plan_edit` turns them into shots), keeping their best moments and fixing
  exposure/colour; music -> cut to it (measure it first); a logo, brand colours or a product -> they lead the palette and
  the payoff; a reference film or image -> its language, never its frames; only a topic -> write the text yourself.
  Read every file the user gives before deciding anything, and say in the delivery note how each one was used.
- Ask in express mode only when there is truly nothing to go on (no subject, no text) or a request contradicts itself.

## Inputs (express: default anything missing; guided: ask for everything missing in one message)

- Subject: a product, a story or a theme. With only a theme, invent the product and the brand; never a real brand.
- References, and for each one what it is for: the look (palette, type, textures, graphic devices, rhythm) or the
  quality bar (3D, light). They teach a language; they are not frames to repeat.
- Format: aspect, length in seconds, fps. Without a preference, propose 16:9, 25 s and ask. **Frame rule (one rule
  everywhere, `build_brief` says the same):** fps = the fps the style's STYLE.md renders at (drawings on twos still render at 24), else 24; size = 1920x1080
  for the film (1080x1920 at 9:16, 1080x1080 at 1:1), 1280x720 for style frames and previews (the animatic
  may run at 960x540).
- Style: one from `list_styles`; `build_brief` merges it with the request.
- Helpers: only if the user wants parallel work, and how many.

## 1. Brief (the contract for every gate)

Sections in this order: the user's words (short); format; references and what each is for; what must differ from
the user's earlier films; 3D (guide "blender"); 2D, transitions and pace; sound; helpers; previews; delivery.
Always include these rules:
- References give the language (palette, type, texture, devices, rhythm); compositions, objects, captions and
  layouts are the film's own. No frame may be recognisable as a reference.
- Every transition comes from the subject: an object covers the frame and reveals the next scene, the camera passes
  through the object, a shape becomes another, a match on shape. No bare cut, no white flash.
- Events land on the music's beats; accents last 1–2 frames and never freeze the picture; speed comes from the
  camera being close; no empty pause, no static ending.
- Previews small, final render once; mix at −14 LUFS with the peak under −1 dBTP; a delivered file is never
  overwritten.
Direct before building (guide "director"): name the 2–3 spectacle moments in the brief; characters only where they can be
good (guide "hands" for any hand seen close).
Guided: show the brief and wait for approval. Express: keep it as your contract and go on.

## 2. Music first, measured

The edit is cut to the music, so it exists before the timeline. Write three short cues as notes (guide "music",
kit `audio/notes.py` or `audio/synth.py`), each a different idea, at the exact film length. Measure each file:
duration (`ffprobe -v error -show_entries format=duration -of csv=p=0`), loudness and peak (`ffmpeg -i f -af
ebur128=peak=true -f null -`), first hit and tempo (`audio/audio_report.py`, `audio/beats.py`). Reject a cue whose
length is off by more than 0.2 s. The user picks by ear, or you pick by measurement: a hit in the first half second,
a readable tempo, clear drops. What you meant to write is not evidence; the measured file is.
With narration, the voice comes before the cut too: the whole text as one take, placed with kit `audio/voice_take.py`
(guide "sound"); picture and music are timed to its word times, never the voice to the picture.

## 3. Gates

1. Concept in 5–8 lines + 3–4 style frames at full size (the look, the type, one transition, one 3D frame).
2. Animatic: the full length at 540p with the music. Code-drawn films render with kit `render/render.mjs`
   (`--w 960 --h 540` for the animatic; `--workers N` renders on N processes and encodes once; `--frames a-b --resume`
   to split over machines or continue a long render).
3. First full assembly at full size.
4. Final. Before it reaches the user, measure it yourself: duration, fps, loudness, peak, black frames, and run kit
   `gates/film_gate.py` on the film folder; every FAIL is fixed first.

Review each gate from frames you have looked at (a contact sheet cut with ffmpeg), never from the file name. Name
the second or frame for each finding: a frame that repeats a reference; a hold longer than about 1.5 s; a black or
near-black frame; a dark or empty first second; a static ending; a plain cut; something that pops in without motion.
Where a hand is seen close or holds something, check it against guide "hands": count the fingers, the thumb
opposes, the grip touches without sinking in, the surface is toned (not one smooth gradient) and the cuff overlaps the wrist.
Guided: give the user a short list; the user decides what goes to the executor. Express: fix every finding yourself
and move to the next gate; the user sees only the final film.

## 4. Notes become tasks

Restate every note as a task: the seconds or frames it touches, what must stay unchanged, and "new version next to
the old one". Re-render only what the note touches; recomposite the rest from frames that already exist.

## 5. Making-of cut (only if the user asks)

The finished film stays untouched, with 10–13 s of process before it: labelled cursors (the real helper roles) build
the film's 2D layer on a blueprint; a code-drawn 3D app window whose viewport shows real renders of the scene being
built; a clock counting the real production time; the viewport grows into the film's first frame with no cut. It
runs on the film's beat grid, has its own hook in the first second, sits a little quieter than the film's first hit,
and comes with a list of what is real and what is drawn. Its music is a pre-roll written at the film's tempo.

## Stop and ask

Guided: when an input is missing, at every gate, and when a note contradicts the approved brief. Express: only when
there is nothing to go on or the request contradicts itself. Never publish or send files for the user.
