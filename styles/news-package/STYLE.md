# Broadcast News Package

> A television bulletin's graphics package opens with a sting, keeps one strap on screen, and moves through dated stories with maps, split-flap boards and verdict stamps.

## 1. Essence

The look of a well-run weekly news programme, entirely in graphics: a sting that becomes the corner bug, a
rundown that opens and closes the show, a strap that never leaves, and each story told in the order what, how big,
who said it, verdict. The feeling is authority and order; the viewer always knows which story, which day, which source.

It is not a social caption edit (no slamming giant words, no vertical-first hook) and not a cinematic documentary
(no slow moody footage, no atmospheric score). It is tidy, branded, dated.

## 2. Materials and rendering

- Graphics are flat with a slight depth: panels have a 1 px top highlight and a soft drop shadow (12 px, 30 %).
- The map: a dark stylised projection, land in a lifted navy, coastlines 1 px light, cities as dots with rings.
- The strap: a two-tier bar at the bottom third: a coloured category tab on the left, a white headline bar, a thin
  ticker line below.
- Split-flap boards: dark tiles with a hinge line; each tile flips with a two-frame half-fold.
- Documents and quote cards: white panels with mono eyebrow lines carrying source and date.
- A subtle moving background behind graphics: slow diagonal light bands at 4 % alpha.

## 3. Colour

| Role | Hex |
| --- | --- |
| Programme navy | #0B1F3A |
| Map land | #1D3557 |
| Strap white | #F4F6F8 |
| Programme red | #E2231A |
| Highlight gold | #F2B705 |
| Text ink on white | #101820 |
| Secondary grey | #8A94A6 |

- Category tabs use a fixed set: red for top story, gold for markets, a teal #1F9E9A for science, a violet
  #6C4AB6 for policy. A tab's colour is its category for the whole series.
- Gold marks the number that matters; red marks the programme and the threshold.

## 4. Type and on-screen text

- Barlow Condensed 800 for headlines, numbers, names and the plate; 600 for secondary lines and quotes.
- Space Mono 500 for datelines, sources and axis labels, all caps with 1-4 px tracking.
- Headline on the strap 44-52 px; numbers on cards 120-180 px; eyebrow lines 18-20 px.
- Narration subtitles sit in the strap's ticker line or just above it, Barlow Condensed 600 34 px, held at least
  max(1.8 s, speech + 0.6 s).
- No handwriting faces.

## 5. Motion

- A 120 bpm grid, beat zero at the end of the sting; every cut and wipe on a beat or half-beat.
- Sting 1.5 s; rundown 4-5 s; story shots 3-7 s; a map long take 6-12 s as the bulletin's breath.
- A package action every 0.5-1 s inside a shot: a flip, a count, a stamp, a tick, a strap change, a map light.
- Panels enter by a short slide (8 frames) with an exponential ease-out; exits are faster (5 frames).
- What never moves: the corner bug and the strap group, from the first story to the recap.

## 6. Camera

- Locked graphics frames for cards and boards: authority.
- Push and pan across the map with labels attached through a world-to-screen function: the world's geography.
- A slow lateral drift across a quote card: reading time.
- Push into a city dot until it becomes the next story's location card.
- Pull back to the full rundown at the close.

## 7. Music

- Format is narrated; the music is a news bed.
- Piano hook over pulsing strings, a saw-synth pulse and a synth bass; a timpani hit on the sting.
- 120 bpm, minor key resolving to relative major on the recap; a two-bar sting theme reused as a stinger between stories.
- The bed stops for one beat before a threshold is crossed; the crossing gets the heaviest hit.

## 8. Sound

- A short hit on each stamp, a low drone riser into the sting, clicks under split-flap flips.
- A typewriter-free newsroom: no keyboard beds, no telex clatter.
- Effects sit under the voice by 10-12 dB.

## 9. Signature moves

- Sting becomes the bug: the brand plate slams in and flies to the corner, where it stays.
- Strap tab equals category: the tab changes colour and word with a white flash when a new story starts.
- Rundown, then ticked off: the opening list returns at the end and each row gets its tick.
- Split-flap before and after: old and new values on one board, each tile flipping.
- Breaking the threshold: a line advances toward a dashed threshold one period per step.
- Quote card and verdict stamp: the official's own words, an underline on the key word, one stamp.

## 10. Pitfalls

- Stories without dates; a weekly round-up blurs which day each item happened.
- The strap leaving and returning between stories.
- Too many simultaneous animations; one action at a time, on the grid.
- Real channel logos, real anchors or real officials' likenesses for invented stories.
- Gradients and lens flares that date the package.

## 11. Building it

- 2D canvas or DOM to video with a single timeline on the beat grid; graphics as reusable components
  (sting, bug, strap, rundown, map, board, quote card, stamp).
- The map is GeoJSON drawn with a projection; labels and flying documents use one world-to-screen function.
- Fonts subset to the characters used.
- Assets: Natural Earth (public domain) for map shapes; everything else drawn in code.

## 12. Range

- Weekly round-ups for a team, a school or a community.
- Market updates: three numbers and what changed.
- Science bulletins: three findings, each dated and sourced.
- Event recaps: what happened each day of a festival.
- Internal company news with a real rundown and verdicts.
