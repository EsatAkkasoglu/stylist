# New styles proposal: 35 original styles (100 → 135)

## Summary table

| # | Slug | Name | Category | Format | Inspiration | Technique | Main use |
|---|---|---|---|---|---|---|---|
| 1 | mythic-saga | Mythic Quest Saga | Painting & Illustration | music-led | Romantic landscape painting, Arts-and-Crafts illustration | three.js + painterly grade | Fantasy trailers, epic openers |
| 2 | plasticine-stop-motion | Plasticine Stop-Motion | 3D & Miniature | narrated | Handmade stop-motion | three.js | Kids, mascots |
| 3 | felt-yarn-stop-motion | Felt & Yarn Stop-Motion | 3D & Miniature | music-led | Needle-felt and knitted craft | three.js | Kids singalong, seasonal |
| 4 | inked-3d-comic | Inked 3D Comic | Cartoons | promo | Comic print on a 3D camera | three.js NPR | Sports and product launch |
| 5 | painted-3d | Painted 3D | Painting & Illustration | art piece | 2D/3D hand-painted hybrid | painterly shader | Art shorts, cinematics |
| 6 | pastoral-gouache | Pastoral Gouache Anime | Cartoons | art piece | Daylight pastoral animation (East Asia) | 2D canvas | Tribute, calm films |
| 7 | centred-storybook | Centred Pastel Storybook | 3D & Miniature | narrated | Symmetrical deadpan staging | three.js | Weddings, milestones |
| 8 | polygon-fog | Polygon Fog | Games | art piece | Late-1990s early 3D | three.js (low-res) | Indie teasers, eerie art |
| 9 | camcorder-tape | Camcorder Home Tape | Film & Tape | narrated | Consumer analog videotape | photo-based + tape shader | Birthdays, family archive |
| 10 | aqua-gloss | Aqua Gloss | Screens & Interfaces | music-led | Mid-2000s glossy optimism | three.js | Water, wellness, idents |
| 11 | liquid-chrome | Liquid Chrome | 3D & Miniature | promo | Y2K metal shaders | three.js | Product launch (fragrance, fashion) |
| 12 | refractive-glass | Refractive Interface Glass | Screens & Interfaces | promo | 2025 refractive UI material | three.js | App launch |
| 13 | grid-sunset | Grid Sunset | Light & Lines | music-led | 1980s retro-futurist synth art | three.js / GLSL | Electronic music videos |
| 14 | clear-line-odyssey | Clear-Line Desert Odyssey | Cartoons | art piece | European clear-line comics | 2D canvas | Travel, world-building |
| 15 | floating-marbling | Floating Colour Marbling | Traditional Crafts | art piece | — | 2D canvas / WebGL fluid | Meditative art, titles |
| 16 | glazed-tile | Glazed Tile Painting | Traditional Crafts | art piece | — | 2D canvas + three.js glaze | Craft and hospitality films |
| 17 | star-lattice | Star Lattice Geometry | Line Diagrams | narrated | Middle Eastern geometric star patterns | 2D canvas + three.js | Maths and education |
| 18 | reed-pen-calligraphy | Reed-Pen Calligraphy | Graphic & Type | music-led | Arabic-script calligraphy (Middle East) | 2D canvas | Lyric and poetry films |
| 19 | dot-loop | Dot-Loop Threshold Drawing | Line Diagrams | narrated | South Indian threshold drawing | 2D canvas | Maths, coding lessons |
| 20 | hand-block-print | Hand Block Print | Print & Printmaking | promo | South Asian block printing | 2D canvas + three.js cloth | Fashion and textile launch |
| 21 | truck-ornament | Painted Road Ornament | Traditional Crafts | music-led | South Asian truck art | 2D canvas | Music video, road film |
| 22 | enamel-savanna | Enamel Savanna | Painting & Illustration | narrated | East African enamel animal painting | 2D canvas | Kids lessons |
| 23 | afrofuturist-collage | Afrofuturist Collage | Print & Printmaking | music-led | Afrofuturism, African collage | 2D canvas | Music video, culture idents |
| 24 | tissue-banners | Tissue Banners | Traditional Crafts | music-led | Latin American cut-tissue banners | 2D canvas | Events, weddings |
| 25 | fresco-mural | Civic Fresco Mural | Painting & Illustration | narrated | Latin American public muralism | 2D canvas painterly | Documentary, civic history |
| 26 | jazz-sleeve | Jazz Record Sleeve | Graphic & Type | music-led | Mid-century North American record sleeves | 2D canvas + duotone | Jazz and live music |
| 27 | reef-caustics | Reef Caustics | Instruments & Evidence | narrated | Coral Sea and Pacific reefs (Oceania) | three.js | Science, nature doc |
| 28 | sunlit-plein-air | Sunlit Plein-Air | Painting & Illustration | art piece | Australian 1880s plein-air impressionism | painterly shader | Travel, art shorts |
| 29 | chiaroscuro-still-life | Chiaroscuro Still Life | Painting & Illustration | promo | 17th-century Northern European still life | three.js + painterly post | Food and wine promo |
| 30 | overhead-kitchen | Overhead Kitchen | Edit & Documentary | narrated | Top-down recipe video | photo-based / three.js | Food, recipes |
| 31 | match-day-hype | Match-Day Hype | Edit & Documentary | promo | Sports hype reels | photo-based | Sports |
| 32 | event-aftermovie | Event Aftermovie | Edit & Documentary | music-led | Festival and conference recaps | photo-based | Event recap |
| 33 | translucent-anatomy | Translucent Anatomy | Instruments & Evidence | narrated | Medical illustration | three.js | Health, biology |
| 34 | archviz-light | Architectural Light Walkthrough | 3D & Miniature | promo | Architectural visualisation | three.js | Real estate |
| 35 | data-loom | Data Loom | Data & Maps | narrated | Geometric flatweave and the loom | 2D canvas | Data story |

Counts: 35 styles (catalogue 100 → 135). Formats: music-led 10, narrated 11, art piece 7, promo 7.

Date: 2026-11-29. Sources: the style-gap trends report and the catalogue gap analysis (same date), checked against `styles/catalog.json` (slug, name, pitch and uses for all 100 styles).

**Ground rules for every style below**

- **Original work.** None of these styles is adapted from a lemo-opuscar text. That matches the user's preference for something new, and it is the only route to a commercial licence: 99 of the current 100 styles come from a CC BY-NC upstream.
- **No names.** Brand, studio, franchise and artist names may appear only in the Risk lines of this document, never in a slug, name, pitch, STYLE.md, style.json or demo. Demos use invented brands, teams and places.
- **Lineage line.** Regional styles name the craft or movement they draw on in one respectful "lineage" sentence in STYLE.md. The two no-label styles (#15, #16) are the exception: no place, nation or language-specific craft word appears anywhere in their text.
- **Music by default.** Every film has a hand-written score: `notes.py` for acoustic parts, `synth.py` for electronic ones. The music lines give a mode, a meter and a lead voice instead of a genre label, because genre-preset scores read as AI output. Music-led demos have no voiceover; text cards are allowed.
- **Asset policy change.** `guides/3d.md` line 3 currently says everything is drawn in code. The user has now allowed outside sources. This proposal uses CC0 or public-domain assets by default and names sources only at category level, without asset IDs. Look up each ID with the Poly Haven API (`https://api.polyhaven.com/files/<id>`) before use. Sketchfab (licence set per model), GrabCAD (no open licence; the user's own CAD only), Freesound (per sound) and OFL fonts are not CC0. Keep a credits line for each of them. To match the user's wish for sources that differ from what the skill already uses, prefer the sources marked *new* below.

| Source | Licence | What for | New to this repo? |
|---|---|---|---|
| Poly Haven | CC0 | HDRIs, PBR textures, models (food, furniture, props) | new |
| ambientCG | CC0 | PBR textures (plaster, fabric, tile, rock, wood) | new |
| Kenney | CC0 | modular kits (city, furniture, low-poly) | new |
| Quaternius | CC0 | rigged, animated low-poly characters, animals, fish, vehicles | new |
| Smithsonian Open Access, The Met Open Access, Rijksmuseum | CC0 / public domain | reference images, paper and texture scans | new |
| NASA, NOAA Photo Library, Library of Congress (public-domain items) | public domain | space, ocean and archive reference | new |
| Openverse (CC0 filter), Wikimedia Commons (PD only) | CC0 / PD | photos for refraction backgrounds and duotones | new |
| Freesound (CC0 filter only) | per sound | ambiences, mechanisms | already mentioned |
| Sketchfab (CC0 filter; CC BY needs credit) | per model | a hero prop when nothing CC0 fits | already mentioned |
| Google Fonts | OFL | type, including Arabic-script and geometric sans | — |

## Requirement coverage

- **Two styles with a large following among the product's home audience, with no national labelling:** #15 and #16. Audience evidence is in the trends report, entries B1 and B2.
- **Epic high-fantasy saga:** #1. All six requested motifs are in its rules and demo: misty ranges, an ancient hand-drawn map, candle-lit parchment, carved stone with invented glyphs, golden-hour vistas, and a choir-and-strings score.
- **Music-led (10):** 1 orchestral (choir, strings, low brass, Northern European folk winds); 3 chamber (string quartet pizzicato, celesta); 26 jazz (hard-bop quintet); 10, 13 and 32 electronic; 18 Middle Eastern folk (oud, qanun, ney, daf); 21 South Asian folk (dholak, harmonium, rubab); 23 West African folk with electronics (talking drum, kora-like harp); 24 Latin American folk (diatonic harp, jarana-style guitars).
- **Art pieces (7):** 5, 6, 8, 14, 15, 16, 28.
- **Regions:** Europe (1, 14, 29); the Americas (24 and 25 Latin America; 26 North America); Africa (22, 23); the Middle East (17, 18); South Asia (19, 20, 21); Oceania (27, 28); East Asia (6).
- **Use cases:**

| Use case | Style numbers |
|---|---|
| Product launch | 11, 12, 20 |
| Education | 17, 19 |
| Documentary | 25, 27 |
| Event | 32, 24 |
| Kids | 2, 3, 22 |
| Food | 30, 29 |
| Travel | 28, 14 |
| Science | 27, 33 |
| Sports | 31, 4 |
| Data story | 35 |
| Extra: wedding and milestones | 7, 9, 24 |
| Extra: real estate | 34 |

## Styles

### 1. Mythic Quest Saga (`mythic-saga`)
- **Pitch:** A small traveller crosses misty mountain ranges, from a candle-lit parchment map to a golden-hour summit, carried by choir and strings.
- **Category:** Painting & Illustration
- **Format:** music-led. There is no voiceover; parchment title cards carry any words.
- **Inspiration:** European Romantic sublime landscape painting (lone figure seen from behind, seas of fog, ruins on crags) and Arts-and-Crafts pencil-and-watercolour book illustration.
- **Use:** Fantasy book and game trailers, tabletop campaign intros, epic event openers, origin myths.
- **Nearest:** hd-2d is a pixel diorama and gilded-illumination is a flat gold-ground fable. This style adds:
  - Land at real scale, with tiny people. Long lenses stack the ranges, and fog layers fill the valleys.
  - A colour key for each realm. The homeland is gold and green in full sun. The refuge is autumnal, with lavender-blue nights. The forest has late gold light raking through it. The underground is desaturated and lit from above. The wastes are ash grey.
  - Highlight bloom only on sacred places.
  - Firelight from four steady sources and four that flicker at random.
  - Villains lit by rim light only.
  - A map inked on parchment, with mountains drawn in profile. The camera dives from the map into the land.
  - Carved stone with an invented 24-glyph alphabet, generated once and stored in style.json.
- **Music:** original leitmotifs.
  - Homeland: tin whistle and harp in D Mixolydian, 6/8 at 92 bpm.
  - Danger: low brass and low male choir on a bare fifth, 4/4 at 60 bpm.
  - Summit: full strings and a mixed choir singing vowels only, moving from Aeolian to Dorian, 72 bpm. The music swells, then holds.
  - `notes.py` covers whistle, harp and fiddle. Choir pads and low brass need synthesis.
- **Demo (35 s):** A candle gutters over a stained parchment map. An ink line creeps from a farmhouse toward a mountain glyph. The camera dives through the map into fog. A lone traveller climbs a ridge path above a sea of cloud. She passes a carved standing stone whose invented glyphs catch the last light. The clouds part at golden hour on a far green valley. On the map, the ink line reaches the summit mark. Parchment title card.
- **Technique:** three.js terrain (heightmap, layered fog) with a painterly grade shader. 2D canvas for the parchment, the ink and the candle flicker.
- **Assets:** Poly Haven golden-hour and overcast HDRIs; ambientCG rock, moss and ground PBR; procedural terrain; CC0 blank old-paper scans from Smithsonian or The Met for the parchment.
- **Risk:** HIGH if careless. The genre is dominated by one early-2000s film trilogy and its book source.
  - Never use franchise names, places, peoples, scripts, magic jewellery, a tower-and-eye motif, signature weapons, creature designs or costume silhouettes.
  - Never name real filming locations, quote or paraphrase its melodies, or write "in the style of" any concept illustrator.
  - Generate the glyph alphabet. Do not adapt it from any fictional script or a historical runic row.

### 2. Plasticine Stop-Motion (`plasticine-stop-motion`)
- **Pitch:** A plasticine snail runs a corner bakery: every thumbprint shows, and every move is shot on twos.
- **Category:** 3D & Miniature
- **Format:** narrated
- **Inspiration:** handmade stop-motion. Brands made visible handwork their strongest 2025-26 signal against AI-looking output.
- **Use:** Kids' lessons, mascots, holiday greetings, warm explainers.
- **Nearest:** brick-toy uses rigid bricks. This style has soft, deforming material, thumbprint normals, stepped 12 fps timing, frame-to-frame "boil" and a miniature set lit by a key and a bounce.
- **Music:** plucked double bass, clarinet and woodblock in F major, 2/4 at 104 bpm. The clarinet motif bounces up a sixth. Hits land on held frames. Cheeky.
- **Demo (30 s):** Narrator: "Every morning at six, Sol opens the bakery." A plasticine snail shapes a loaf; it slumps, and she pinches it back, leaving a fingerprint. A rush of customers arrives, so her shell opens into a delivery cart. The camera pulls back to show the miniature set, a ruler and a modelling tool on the table edge.
- **Technique:** three.js with subdivided soft shapes, per-frame vertex noise for the boil, a procedural thumbprint normal map, stepped 12 fps and shallow depth of field.
- **Assets:** ambientCG plaster and wood-table PBR; a Poly Haven studio HDRI.
- **Risk:** MED.
  - "Claymation" has been registered as a trademark; avoid the word.
  - Avoid character shapes close to famous stop-motion leads (an inventor-and-dog duo, a penguin, a sheep).

### 3. Felt & Yarn Stop-Motion (`felt-yarn-stop-motion`)
- **Pitch:** A knitted fox follows a loose red thread across a woolly winter village to find who keeps leaving mittens.
- **Category:** 3D & Miniature
- **Format:** music-led
- **Inspiration:** needle-felt and knitted craft animation.
- **Use:** Kids' singalongs, seasonal greetings, cosy brand idents, charity appeals.
- **Nearest:** plasticine-stop-motion (#2) and crayon-world. Here every surface is fibre: fuzzy rim light, stitch-row normals, and yarn that pulls, unknits and redraws the set.
- **Music:** chamber: string quartet pizzicato, celesta and glockenspiel in G major, 3/4 waltz at 120 bpm. A four-note celesta motif climbs one step each verse. Curious and warm.
- **Demo (28 s):** Felt-ball snow falls on a knitted village. A fox finds a lost mitten and tugs a loose red thread. The thread stitches a trail through the houses, unknitting a fence and knitting a bridge. It ends at an old woman's window: she has been knitting mittens for everyone, and the thread is her ball of yarn. She knits the fox a scarf.
- **Technique:** three.js with a shell-fur fibre shader, knit-stitch normal maps, sheen and stepped 12 fps.
- **Assets:** Poly Haven and ambientCG knit and wool fabric textures; procedural fibre noise.
- **Risk:** LOW. Avoid famous knitted characters and well-known holiday-ad characters.

### 4. Inked 3D Comic (`inked-3d-comic`)
- **Pitch:** A skater chases her runaway board through a 3D city drawn in hand-inked lines and halftone shade, its colour slipping off register on every hit.
- **Category:** Cartoons
- **Format:** promo
- **Inspiration:** comic print (ink contour, Ben-Day dots, offset misregistration) on a moving 3D camera.
- **Use:** Sneaker, bike and sport launches, game trailers, energetic social promos.
- **Nearest:** halftone-dossier and comic-teardown are flat panels. This style keeps a free 3D camera, with comic shading, frame-rate shifts between 12 and 24 fps, and sound words lettered in 3D space.
- **Music:** breakbeat drums, slap bass and brass stabs in E Dorian, 172 bpm with a half-time feel. A rising three-note brass motif comes back every 8 bars. Cocky.
- **Demo (25 s):** A skater's board shoots off downhill without her, and the city inks itself around her as she runs. Dots form the shadows. A speed-line tunnel takes her through a market. She leaps a railing, and the colour plates split as she lands on the board in mid-air at the edge of a bowl, with "SNAP" lettered in space. End card for the invented shoe "STRIDE 9".
- **Technique:** three.js with a toon ramp, inverted-hull and depth/normal edge lines, screen-space halftone, an RGB offset pass and stepped animation.
- **Assets:** Kenney city kit; Quaternius characters.
- **Risk:** MED. The look is tied to an animated superhero film series. Never name it. No masked-hero costumes, spider motifs or its caption-box lettering.

### 5. Painted 3D (`painted-3d`)
- **Pitch:** Two sisters cross a lantern market on a canal at dusk, modelled in 3D but painted stroke by stroke, with light laid down like oil.
- **Category:** Painting & Illustration
- **Format:** art piece
- **Inspiration:** hand-painted textures over CG, and 2D effects animated over 3D (the 2026 hybrid trend).
- **Use:** Art shorts, game cinematics, music-video interludes, gallery loops.
- **Nearest:** impasto is a flat 2D oil painting. This style has volumetric models and a moving camera with brush-stroke surfaces, plus hand-keyed 2D sparks, smoke and ripples.
- **Music:** solo cello over hang drum and low strings in D Dorian, 5/4 at 80 bpm. Tender.
- **Demo (30 s):** Lanterns ignite one by one along a canal market. The camera glides behind two sisters in a boat. One drops a lantern, and the ripples spread in painted 2D strokes; the other catches it. The background paints itself in as the camera moves. The last frame freezes into a canvas on an easel.
- **Technique:** painterly shader in three.js (flow-aligned brush stamps, Kuwahara-style filter) with a canvas FX layer on top.
- **Assets:** Quaternius boats and props; a Poly Haven dusk HDRI; procedural brush stamps.
- **Risk:** MED. A well-known painted animated series looks like this. Never name it, its studio or its characters, and avoid its tech-punk design vocabulary.

### 6. Pastoral Gouache Anime (`pastoral-gouache`)
- **Pitch:** Summer wind runs over a grassy hillside as a girl races a cloud's shadow to her grandmother's kitchen.
- **Category:** Cartoons
- **Format:** art piece
- **Inspiration:** gouache-painted backgrounds of daylight pastoral animation (East Asia).
- **Use:** Tribute and family stories, slow-living brands, calm loops, music interludes.
- **Nearest:** cel-anime-80s is a neon night city. This is daylight countryside: towering cumulus, gouache texture, wind through grass, warm interiors and steaming food.
- **Music:** piano, flute and strings in C Lydian, 3/4 at 96 bpm. The piano melody leans on the raised fourth. Nostalgic.
- **Demo (32 s):** Tall cumulus over green hills, wind combing the grass. A girl on a bicycle races a cloud's shadow down a lane. Rain starts as she reaches a wooden house. Inside, steam rises from a pot, and her grandmother sets out two bowls. Through the window, a rainbow.
- **Technique:** 2D canvas layers with gouache-texture fills, cel-shaded characters, procedural grass sway and parallax.
- **Assets:** procedural; optional public-domain paper grain scans.
- **Risk:** MED-HIGH. The look is tied to one famous studio whose co-founder has publicly condemned AI art. Never name the studio or its films, and use none of its spirits, creatures, vehicles or character types. Only original look rules.

### 7. Centred Pastel Storybook (`centred-storybook`)
- **Pitch:** Two people meet, marry and move house, told in dead-centred pastel tableaux with flat sideways pans.
- **Category:** 3D & Miniature
- **Format:** narrated
- **Inspiration:** symmetrical, colour-blocked, deadpan film staging, one of TikTok's top trends of 2023 (about 44M views).
- **Use:** Wedding save-the-dates, love-story timelines, anniversaries, hotel and café promos.
- **Nearest:** isometric-picture-book (isometric) and memphis-diorama (seasons). This style uses front-on symmetry, 90° whip pans, chapter title cards and deadpan poses.
- **Music:** harpsichord, pizzicato strings and tremolo mandolin, moving from A minor to C major, 2/4 at 112 bpm. Brisk and wry.
- **Demo (35 s):**
  1. Card: "Part One: The Bakery." A man stands dead centre at a counter; a pan right finds a woman in the next shop.
  2. Card: "Part Two: The Umbrella." Rain, and one umbrella for two.
  3. Card: "Part Three: The House." The couple stand at the centre of a pink façade, every window open and full of waving friends.
  4. Save-the-date card.
- **Technique:** three.js diorama, long-lens framing locked to centre, flat-shaded pastel sets.
- **Assets:** Kenney furniture and city kits, recoloured; Quaternius characters.
- **Risk:** MED. The look is tied to one living director. Never name him or his films, copy his sets, or use his signature typeface; use an OFL geometric sans such as Jost.

### 8. Polygon Fog (`polygon-fog`)
- **Pitch:** A night-shift attendant at a mountain petrol station in wobbling low polygons, where fog swallows the world twenty metres out.
- **Category:** Games
- **Format:** art piece
- **Inspiration:** late-1990s early-3D console rendering.
- **Use:** Indie game teasers, eerie art shorts, nostalgia pieces, music-video interludes.
- **Nearest:** lowpoly-island is clean modern low-poly. This style adds hardware artefacts: vertex snapping, affine texture warp, a 320×240 upscale, ordered dithering and thick distance fog.
- **Music:** detuned FM pad and a low-bit-rate music box in B Phrygian, rubato around 66 bpm. Uneasy.
- **Demo (30 s):** A lone attendant mops the floor of a mountain petrol station while the textures swim. The lights flicker. Headlights glow in the fog outside but never come closer. The radio crackles, and the attendant steps out with a torch into fog closed to ten metres. A warped shape looms up: a deer, which walks calmly past the pumps. A dithered card reads "SHIFT 1".
- **Technique:** three.js into a 320×240 render target, snapping in the vertex shader, affine UVs, dither and linear fog.
- **Assets:** Kenney low-poly kits; Quaternius props; textures downsampled from Poly Haven.
- **Risk:** LOW. Use no console brand names (the slug avoids them) and no specific horror game's characters.

### 9. Camcorder Home Tape (`camcorder-tape`)
- **Pitch:** A family's 1990s birthday tape, tracking errors and date stamp intact, turns into a 70th-birthday tribute.
- **Category:** Film & Tape
- **Format:** narrated
- **Inspiration:** consumer analog videotape. Analog-horror videos passed 500M YouTube views in a year.
- **Use:** Birthdays, memorials, family archives, retro ads, analog-horror teasers.
- **Nearest:** backrooms is phone-filmed. This style has tape artefacts: chroma bleed, head-switching noise, tracking roll, a timestamp, autofocus hunting and tape-stop.
- **Music:** soft upright piano with tape wobble in C major, 4/4 at 76 bpm. Warm.
- **Demo (30 s):** Date stamp "JUN 14 1994 3:12PM". Wobbly handheld footage: a cake, candles, a young father laughing. A tracking roll cuts to the same garden today, where an old man blows out 70 candles. A grandchild narrates: "Grandpa filmed every birthday but his own. So we filmed this one."
- **Technique:** photo-based (the user's footage or staged scenes) with a WebGL tape shader: chroma offset, noise, roll, scanlines and timestamp type.
- **Assets:** the user's own clips; Freesound CC0 tape-deck sounds.
- **Risk:** LOW. Family faces need consent. For horror, do not copy known analog-horror series' cards or characters.

### 10. Aqua Gloss (`aqua-gloss`)
- **Pitch:** One water drop falls from a glossy cloud through bubbles, green hills and a bright stream into a glass.
- **Category:** Screens & Interfaces
- **Format:** music-led
- **Inspiration:** the glossy, optimistic interface and advertising look of the mid-2000s, revived on TikTok.
- **Use:** Water and wellness brands, app idents, nostalgia music videos, eco campaigns.
- **Nearest:** none. glass-product is a studio product shot. This style has aqua gradients, bubbles, lens flares, glossy icons, green fields under blue sky, and rounded type.
- **Music:** electronic: sine and FM bells over airy pads and a softened four-on-the-floor, E major, 4/4 at 118 bpm. The lead bell motif rises a fifth. Buoyant.
- **Demo (25 s):** A glossy cloud releases a drop. It falls through floating bubbles that refract the hills, lands in a stream past glossy fish and leaf icons, and is filtered into a glass, which clinks. Rounded logo for the invented water brand "clearday".
- **Technique:** three.js transmission materials, bloom, lens-flare sprites, rounded OFL type.
- **Assets:** Poly Haven sky HDRIs; procedural bubbles.
- **Risk:** LOW. The usual name for this aesthetic contains a commercial typeface name, so do not use it. No OS logos or default wallpapers.

### 11. Liquid Chrome (`liquid-chrome`)
- **Pitch:** A fragrance bottle melts into liquid silver, flows into letters and cools into brushed steel.
- **Category:** 3D & Miniature
- **Format:** promo
- **Inspiration:** Y2K chrome and the 2026 "metal shaders" trend.
- **Use:** Launches for products outside tech (fragrance, cosmetics, fashion, jewellery); single covers.
- **Nearest:** glass-product (glass earbuds) and dark-keynote. This style's subject is metal itself: mirror chrome, liquid silver, brushed steel, iridescent titanium and bubble lettering.
- **Music:** electronic: sub bass, metallic percussion and granular shimmer in F# minor, 4/4 at 100 bpm. A sliding three-note lead. Luxurious.
- **Demo (22 s):** A black void. A chrome droplet falls and splashes into a pool that rises into a bottle. The bottle melts and flows into the invented name "SELVANE", which cools from liquid to brushed steel. An iridescent sheen passes across it.
- **Technique:** three.js with SDF raymarching or marching cubes, HDRI reflections, anisotropic brushed steel and thin-film iridescence.
- **Assets:** Poly Haven studio HDRIs.
- **Risk:** LOW. Do not copy real bottle shapes.

### 12. Refractive Interface Glass (`refractive-glass`)
- **Pitch:** A to-do app's panels bend the photo behind them, their edges catching light as the phone tilts.
- **Category:** Screens & Interfaces
- **Format:** promo
- **Inspiration:** the refractive interface materials of 2025.
- **Use:** App and feature launches, UI keynote segments, SaaS onboarding.
- **Nearest:** glass-product is an object, and dark-keynote is a dark stage. This style is an interface material: stacked translucent panels that refract the content behind them, with specular edges that react to motion.
- **Music:** felt piano, soft clicks and a warm pad in D major, 4/4 at 96 bpm. Calm.
- **Demo (24 s):** The invented app "Ebb" opens over a sunrise photo. A glass panel slides up and bends the photo. Finished tasks merge like water droplets. A tilt shows the edge highlights. The panel shrinks into a glass app icon.
- **Technique:** three.js screen-space refraction through normal-mapped rounded rectangles, with the UI drawn to a texture.
- **Assets:** a Poly Haven HDRI; the user's photo or an Openverse CC0 photo.
- **Risk:** MED. Do not use a platform owner's marketing name for this material, or copy its system UI, icons or fonts.

### 13. Grid Sunset (`grid-sunset`)
- **Pitch:** A night drive across an endless neon grid toward a striped sun that never sets.
- **Category:** Light & Lines
- **Format:** music-led
- **Inspiration:** 1980s retro-futurist synth art.
- **Use:** Electronic music videos, retro game trailers, event visuals, idents.
- **Nearest:** neon-tubes (glass signs) and cel-anime-80s. Neither has a perspective-grid floor, a striped sun, chrome lettering, palm silhouettes or horizon glow.
- **Music:** electronic: an analog-style arpeggio written by hand, not a preset, with gated snare and side-chained bass. A minor, 4/4 at 100 bpm. A sawtooth lead is answered by a pad a third below. Melancholy drive.
- **Demo (30 s):** A car silhouette drives as the grid streams past. The sun's stripes lift one by one on the beat, and wireframe mountains glow. At the drop the road curves up into the sky. Chrome title of the invented track "Afterglow Mile".
- **Technique:** three.js with a GLSL grid shader, bloom and chrome text with an environment map.
- **Assets:** procedural.
- **Risk:** LOW-MED.
  - One common genre name is an arcade-racer trademark, so do not use it.
  - Avoid a well-known 2011 film's pink script title and famous synth artists' car artwork.
  - Write the arpeggio by hand; presets sound generic.

### 14. Clear-Line Desert Odyssey (`clear-line-odyssey`)
- **Pitch:** Two travellers ride a six-legged walking machine across a pastel desert of giant fossils, all drawn in one even ink line.
- **Category:** Cartoons
- **Format:** art piece
- **Inspiration:** European clear-line comics and 1970s science-fiction comic albums.
- **Use:** World-building films, travel and adventure brands, game art reveals, album visuals.
- **Nearest:** one-line (a single line) and comic-history (history panels). This style uses an even-weight line, flat pastel fields with no hatching, vast alien vistas and tiny figures.
- **Music:** Rhodes, slide guitar and wind pads in D Mixolydian, 7/8 at 88 bpm. Wonder.
- **Demo (30 s):** A long lateral pan over dunes shaped like rib cages. The travellers in long coats ride the walking machine. A wall of sand rises, and they shelter under a giant fossil skull. The storm clears to show pale towers on the horizon under a flat pink sky with two moons.
- **Technique:** 2D canvas vector with uniform stroke, flat fills and slow parallax.
- **Assets:** procedural.
- **Risk:** MED. Close to two famous comic artists, one with a litigious estate. Never name them, and use none of their characters (no boy reporter with a quiff), vehicles or worlds.

### 15. Floating Colour Marbling (`floating-marbling`)
- **Pitch:** Drops of pigment bloom on still water, are combed into waves and flowers, and are lifted onto paper as a single print.
- **Category:** Traditional Crafts
- **Format:** art piece
- **Inspiration:** — (no place or nation named; see the coverage section).
- **Use:** Meditative art shorts, opening titles, craft and stationery brands, calm loops, music visuals.
- **Nearest:** flow-field draws data wind lines. This style has a pigment-on-water surface, needle and comb strokes, flowers built drop inside drop, and a final paper-lift reveal.
- **Music:** end-blown reed flute over a bowed drone and a sparse frame drum, free rubato around 60 bpm. A five-note descending phrase with ornaments, and water drops as the rhythm. Meditative.
- **Demo (35 s):** A tray of thickened water from above. A brush flicks rings of blue, ochre and rose onto it. A needle pulls them into a wave pattern, and a comb turns the waves into a fine repeat. Drops placed inside drops become a flower, and an awl draws its stem. A sheet of paper lowers and lifts, and the film becomes the print. It dries on a line among a row of others.
- **Technique:** 2D canvas or WebGL: dye-field advection with closed-form tine-line deformation, then paper texture on the lift.
- **Assets:** public-domain paper scans; otherwise procedural.
- **Risk:** LOW-MED. Keep place, nation and language-specific craft words out of the slug, STYLE.md, style.json and demo; this is a stated requirement. Do not copy living artists' signature pieces.

### 16. Glazed Tile Painting (`glazed-tile`)
- **Pitch:** A wall of blank white tiles paints itself in cobalt, turquoise and coral red, flower by flower, until it becomes one garden.
- **Category:** Traditional Crafts
- **Format:** art piece
- **Inspiration:** — (no place or nation named; see the coverage section).
- **Use:** Hotel, café and ceramic-brand films, heritage-style openers, art shorts, wall-sized loops.
- **Nearest:** stained-glass is lit glass in lead lines. This style is ceramic: white slip, black outlines, cobalt, turquoise and green with a raised coral red, glaze sheen, a grout grid, and motifs that repeat and mirror across tiles.
- **Music:** hammered dulcimer, clarinet and frame drum in A harmonic minor, 7/8 at 132 bpm. The clarinet line turns around the fifth. Graceful.
- **Demo (30 s):** Close on one white tile. A brush draws a black outline of a carnation, then fills it with cobalt. Turquoise leaves follow, then a raised coral dot. The tile glows as if fired. Neighbouring tiles repeat and rotate the motif. The camera pulls back to an arched wall, and sunlight slides across the glaze as a child's hand touches it.
- **Technique:** 2D canvas tile shader (repeat and mirror per tile, line-then-fill reveal) and a three.js plane for the glaze highlight.
- **Assets:** ambientCG ceramic tile PBR for glaze and grout normals; The Met CC0 tiles for study only, never traced.
- **Risk:** LOW-MED. No place, nation or language-specific craft words (requirement). Compose motifs from generic floral parts; never trace museum pieces.

### 17. Star Lattice Geometry (`star-lattice`)
- **Pitch:** With only a compass and a straight edge, one circle grows into a ten-point star pattern that covers a dome.
- **Category:** Line Diagrams
- **Format:** narrated
- **Inspiration:** geometric star-and-polygon patterns in Middle Eastern and Central Asian architecture, built from five-tile systems.
- **Use:** Maths and symmetry lessons, architecture explainers, museum films, design education.
- **Nearest:** bauhaus-shapes (primitive shapes) and stained-glass. This style is driven by construction: compass arcs, ruler lines, polygon tiling, and interlace strapwork that rises out of the construction lines.
- **Music:** a quiet oud-and-qanun bed in a Hijaz-flavoured mode on D (D, E♭, F♯, G, A, B♭, C), 4/4 at 84 bpm. It stays low so the narration leads.
- **Demo (35 s):** Narrator: "Draw one circle, and divide it into ten." A compass arc appears on sand-coloured paper and steps off ten equal points. Joining every third point makes a ten-point star. "Five tile shapes can cover a wall forever." The decagon, pentagon, bowtie, rhombus and hexagon slide into place, and strapwork weaves over them. The view pulls out to a dome built on the same rule.
- **Technique:** 2D canvas with exact compass-and-straightedge constructions, then a three.js dome for the last shot.
- **Assets:** procedural; optional CC0 architecture photos from The Met as reference.
- **Risk:** LOW. Present it as mathematics and craft, not religion. No sacred text in the ornament. Credit the tradition in the lineage line.

### 18. Reed-Pen Calligraphy (`reed-pen-calligraphy`)
- **Pitch:** An original four-line poem is written right to left in ink, each letter swelling with the reed pen's angle while the oud answers.
- **Category:** Graphic & Type
- **Format:** music-led
- **Inspiration:** Arabic-script calligraphy: Naskh, hanging Nastaliq, and geometric angular scripts.
- **Use:** Lyric and poetry films, holiday greetings with secular wording, cultural events, titles for brands in RTL languages.
- **Nearest:** text-flash-cuts (Latin type cuts) and ink-wash (brush painting). This style is kinetic right-to-left lettering with a modelled reed-pen stroke, dots placed last, stretched connecting strokes, and gilded margins.
- **Music:** oud lead with qanun, ney and daf, in a Bayati-flavoured mode on D with a quarter-flat E, 4/4 at 72 bpm, daf on beats 1 and 3. Contemplative. `notes.py` needs pitch bend for the quarter tone.
- **Demo (30 s):** A reed pen dips. The first line is written right to left, black on cream, and its dots drop in on the oud's plucks. The second line hangs on a diagonal. On a long ney note, the third line's connecting strokes stretch to fill the width. The poem settles into a circular composition. A small English translation appears at the end.
- **Technique:** 2D canvas. OFL Arabic-script outlines are revealed along stroke skeletons, and the stroke width follows the pen angle.
- **Assets:** OFL fonts (Amiri, Noto Naskh Arabic, Noto Nastaliq Urdu, Aref Ruqaa); not CC0.
- **Risk:** MED.
  - No Qur'anic or other sacred text, and no divine names, unless the user supplies the text and asks for it. Use original or public-domain secular verse.
  - A native reader checks shaping and spelling before render.
  - No "Arabian nights" clichés.

### 19. Dot-Loop Threshold Drawing (`dot-loop`)
- **Pitch:** A grid of dots on a morning doorstep becomes one unbroken white line, and the loops turn out to be an algorithm.
- **Category:** Line Diagrams
- **Format:** narrated
- **Inspiration:** South Indian kolam: rice-powder lines looped around a grid of dots at the threshold every morning.
- **Use:** Maths, graph-theory and coding lessons, morning and festival greetings, craft and museum films.
- **Nearest:** one-line (a life drawn in one line) and pen-plotter. This style is a rule system on a dot grid: white powder on dark stone, loops that close around dots, mirror symmetry and single-stroke paths.
- **Music:** a plucked lute in the veena family, a double-headed hand drum and a tanpura drone, in a mode on C with a flat second and flat sixth. An 8-beat cycle at 90 bpm. Bright.
- **Demo (30 s):** Narrator: "Before sunrise, she lays out twenty-five dots." From overhead, a hand sifts white powder into a 5×5 grid, and one line winds around every dot. "One rule: never trace the same path twice." The pattern turns into a graph diagram, then a three-line loop of code. A 9×9 version grows in seconds. Morning light; footsteps step around it.
- **Technique:** 2D canvas with procedural kolam generation (mirror curves, Eulerian path) and a powder-grain particle line.
- **Assets:** ambientCG stone texture.
- **Risk:** MED. This is a living daily practice with auspicious meaning. No deities or sacred symbols unless asked. Credit the tradition, and avoid exotic-India clichés.

### 20. Hand Block Print (`hand-block-print`)
- **Pitch:** Carved wooden blocks stamp a shirt fabric in three colours, one pass per beat, until the pattern runs off the table.
- **Category:** Print & Printmaking
- **Format:** promo
- **Inspiration:** South Asian hand block printing on cotton with natural dyes.
- **Use:** Fashion and textile launches, home goods and stationery brands, artisan stories.
- **Nearest:** woodcut (relief print on paper) and risograph. This style is repeat stamping on cloth: registration marks, uneven pressure, dye bleeding into the weave, a natural-dye palette (indigo, madder red, turmeric yellow) and a pattern that runs on forever.
- **Music:** santoor, tabla and electric bass in D major, 4/4 at 108 bpm. Each block stamp lands on the kick. Warm.
- **Demo (25 s):** A carved block is dipped in madder red and stamped, then repeated down a length of cotton. A second block adds indigo outlines, and a third fills them with turmeric. The cloth lifts and dries in the sun, then becomes a shirt on a cyclist. End card for the invented label "Weft & Block".
- **Technique:** 2D canvas stamp compositing with per-stamp jitter and a weave texture; three.js cloth for the lift.
- **Assets:** Poly Haven and ambientCG cotton and wood textures; procedural motifs.
- **Risk:** LOW-MED. Do not reuse specific workshops' heritage motifs or geographically protected patterns as brand IP. Credit the craft.

### 21. Painted Road Ornament (`truck-ornament`)
- **Pitch:** A long-haul lorry's painted panels come alive on a mountain road: a peacock fans out, mirror inlay flashes and chain fringe chimes.
- **Category:** Traditional Crafts
- **Format:** music-led
- **Inspiration:** South Asian truck-art decoration.
- **Use:** Music videos, road and travel films, street-food and festival promos, idents.
- **Nearest:** neon-tubes and art-deco. This style has saturated enamel sign paint, reflective mirror work, chain fringes, framed panels holding small painted landscapes, and motion that rides the road.
- **Music:** dholak, harmonium, rubab and chimta in G major, an 8-beat cycle at 128 bpm. The harmonium calls and the rubab answers. Joyful.
- **Demo (30 s):** The engine starts, and a painted eye on the bumper blinks. As the lorry climbs a hairpin road, its panels animate: a painted river flows, a peacock fans its tail, and the chain fringe swings to the dholak. Night falls, and the mirror inlay catches oncoming headlights. At dawn, at a market, the driver adds one new painted panel.
- **Technique:** 2D canvas panel compositing, a glitter specular shader for the mirror work, verlet physics for the fringe.
- **Assets:** procedural; optionally a Quaternius truck for one 3D wide shot.
- **Risk:** MED. A living craft with named painters: credit it, and do not caricature drivers. No religious verses, political symbols or flags.

### 22. Enamel Savanna (`enamel-savanna`)
- **Pitch:** A giraffe, a tortoise and a weaver bird learn to share the last waterhole, painted in glossy enamel with flat bright grounds and patterned skins.
- **Category:** Painting & Illustration
- **Format:** narrated
- **Inspiration:** East African glossy enamel animal painting, a movement founded in the 1960s.
- **Use:** Kids' lessons with recurring characters, environmental education, picture-book films, wildlife charities.
- **Nearest:** crayon-book (crayon bedtime stories) and rubber-hose. This style has an enamel sheen, outlined stylised animals packed edge to edge, patterned skins, flat saturated grounds and no depth perspective.
- **Music:** kalimba, marimba, shakers and a wordless children's chorus, C major pentatonic in 12/8 at 104 bpm. Call and response. Playful.
- **Demo (30 s):** Narrator: "In the dry season, Tall, Slow and Quick all wanted the last of the water." They argue. Quick the bird spots rain far away. Slow the tortoise remembers a hidden spring. Tall the giraffe pulls the branch that blocks it. Water for all, then glossy rain. Lesson card: "Share what you know."
- **Technique:** 2D canvas vector with specular gloss strips, pattern fills and cut-out animation.
- **Assets:** procedural.
- **Risk:** MED.
  - The movement carries its founder's name, as does a living cooperative. Do not use the name or copy members' paintings.
  - Avoid "safari" exoticism and any famous animated lion film.
  - Involve African creatives where possible.

### 23. Afrofuturist Collage (`afrofuturist-collage`)
- **Pitch:** A girl braids a star map into her hair, and her patterned city lifts into orbit, cut from textiles, chrome and cosmos.
- **Category:** Print & Printmaking
- **Format:** music-led
- **Inspiration:** Afrofuturism as an art and music movement; contemporary African collage and studio portraiture.
- **Use:** Music videos, festival and culture idents, tech-for-good campaigns, art shorts.
- **Nearest:** vintage-collage uses archival paper and looks back. This style looks forward: bold patterned grounds, metallic foil, cut-out portraits, star fields and geometric architecture.
- **Music:** talking drum, a kora-like harp ostinato, synth bass and a wordless vocal chant, F minor pentatonic in 4/4 at 112 bpm with 3-against-2 cross-rhythm. Euphoric.
- **Demo (30 s):** A patterned studio backdrop. A cut-out girl (an original illustration) braids her hair, and the braids join up like star-chart dots. Patterned buildings slide up around her, foil glinting. The whole city lifts off as a collage ship of textile panels. Last frame: a patterned planetary ring.
- **Technique:** 2D canvas collage with torn-paper edges, a foil shader and pattern generators.
- **Assets:** NASA public-domain star fields and planet images; procedural patterns.
- **Risk:** MED.
  - Avoid a superhero film's fictional-nation imagery and named musicians' iconography.
  - Do not copy kente or adinkra symbols, which carry meaning and some protection.
  - Involve African creatives where possible.

### 24. Tissue Banners (`tissue-banners`)
- **Pitch:** Strings of cut-tissue banners flutter over a street as a neighbourhood gets ready for a wedding, each banner wiping to the next scene.
- **Category:** Traditional Crafts
- **Format:** music-led
- **Inspiration:** Latin American papel picado, used at weddings, birthdays and fiestas all year round.
- **Use:** Weddings, birthdays, community festivals, restaurant openings, invitations.
- **Nearest:** papercut-red is a single red window cutting, held still. paper-lantern is a lit paper-cut lightbox, with stacked layers inside a frame. This style uses translucent tissue in many colours, strung on lines, backlit by the sun, fluttering in the wind, and used as wipes.
- **Music:** diatonic harp, jarana-style small guitars, violin and footwork percussion in D major, 6/8 with the 3/4 cross-accent at 138 bpm. Festive.
- **Demo (30 s):** A tissue sheet is folded and chisel-cut, then opens into doves and flowers. Dozens of banners string across a street. The wind wipes from scene to scene: a grandmother cooking, cousins setting out chairs, a band tuning up. At night the banners glow over the couple's first dance.
- **Technique:** 2D canvas cut-out masks, verlet strings for the sway, sun translucency.
- **Assets:** procedural; optionally a Poly Haven street HDRI.
- **Risk:** LOW-MED. Do not default to Day of the Dead skulls or one animated film's afterlife imagery. No sombrero or cactus clichés.

### 25. Civic Fresco Mural (`fresco-mural`)
- **Pitch:** A town's water story painted along one plaster wall, where monumental workers and engineers carry the river into homes.
- **Category:** Painting & Illustration
- **Format:** narrated
- **Inspiration:** 20th-century Latin American public muralism.
- **Use:** Civic and infrastructure documentaries, cooperative histories, museum films, nonprofit impact stories.
- **Nearest:** impasto (oil scenes) and comic-history (panels). This style is fresco: matte earth pigments on plaster, sculptural figures, many scenes flowing along one wall inside architectural framing, and a camera that tracks along the wall.
- **Music:** guitar, marimba and low strings in A minor, 3/4 at 84 bpm. Dignified.
- **Demo (35 s):** Narrator: "In 1950, our town carried its water in buckets." The camera tracks along a fresco: women carrying buckets, engineers bent over plans, workers digging a channel, children at a new fountain. Cracks in the plaster show its age. It ends on tap water poured into a child's hands. The town is fictional.
- **Technique:** painterly 2D canvas with plaster texture and visible day-section seams, dollying along a long panorama.
- **Assets:** ambientCG plaster textures.
- **Risk:** MED. Never name or copy the famous muralists. No political symbols unless the user's story calls for them.

### 26. Jazz Record Sleeve (`jazz-sleeve`)
- **Pitch:** A late-night quintet plays one tune, and every chorus becomes a new square record sleeve: duotone photo, huge type, one bold colour.
- **Category:** Graphic & Type
- **Format:** music-led
- **Inspiration:** mid-century North American jazz record-sleeve design.
- **Use:** Jazz and live-music promos, podcast and album visuals, club nights, café brands.
- **Nearest:** swiss-motion (Swiss grid posters) and spy-titles. This style uses a square sleeve layout, duotone photographs, oversized condensed sans type, off-register colour blocks and a spinning record.
- **Music:** hard-bop quintet (muted trumpet, tenor sax, piano, upright bass, ride cymbal), a B-flat blues in swing 4/4 at 168 bpm. Head, two short solos, head. Cool and driving.
- **Demo (35 s):** The needle drops. Sleeve one: a duotone trumpet close-up with "AFTER" in giant letters. Each four-bar phrase slides the type blocks. The sax solo flips to a new sleeve; the piano chorus shows halftone hands. The sleeves file into a record shelf. Title: "Late Set at Number Nine".
- **Technique:** 2D canvas type, a duotone shader on photos, 1:1 sleeves composed into 16:9 or 9:16.
- **Assets:** Openverse CC0 instrument photos or staged shots; OFL condensed fonts.
- **Risk:** MED. One famous jazz label's sleeve trade dress is close. Never use its name or logo, never recreate real covers, and never show real musicians.

### 27. Reef Caustics (`reef-caustics`)
- **Pitch:** Sunlight ripples over a reef as one parrotfish grinds coral into the white sand of a beach.
- **Category:** Instruments & Evidence
- **Format:** narrated
- **Inspiration:** the reefs of the Coral Sea and the Pacific, and scientific underwater filming (Oceania, told through the land and sea).
- **Use:** Nature documentaries, ocean science lessons, eco-tourism, marine charity appeals.
- **Nearest:** microscope, and watercolor (painted Australia). This style is underwater 3D: caustic light, colour lost with depth (red first), marine snow, light shafts, and dive-camera framing with a depth readout.
- **Music:** marimba, vibraphone, strings and bass clarinet in E-flat major, 4/4 at 70 bpm. Wonder.
- **Demo (35 s):** Narrator: "This beach used to be a reef." The camera dives from a turquoise surface. Red drains out at 5 m and orange at 12 m. A parrotfish crunches coral and puffs out sand. A time-lapse drifts the sand ashore. A cited figure card shows how much sand one fish makes in a year. The camera surfaces onto the beach.
- **Technique:** three.js with a projected caustics texture, per-channel exponential absorption, volumetric shafts and particle snow.
- **Assets:** Poly Haven and ambientCG sand and rock; Quaternius animated fish; NOAA public-domain photos as reference.
- **Risk:** LOW.
  - Every fact needs a source on a citation card.
  - No Indigenous sea-country motifs or sacred designs.

### 28. Sunlit Plein-Air (`sunlit-plein-air`)
- **Pitch:** A painter's small oil sketches catch one summer day in the bush, with heat haze shimmering through broken colour.
- **Category:** Painting & Illustration
- **Format:** art piece
- **Inspiration:** Australian plein-air impressionism of the late 1880s: small panels painted outdoors in hard southern light.
- **Use:** Travel and destination films, wine and outdoor brands, art shorts, calm loops.
- **Nearest:** impasto (thick oil, urban rain) and watercolor. This style is a high-key outdoor oil sketch: a small wooden panel with grain showing, broken colour, blue shadows and heat shimmer.
- **Music:** string quartet and piano in A major, 6/8 at 84 bpm. The lead violin rises in sixths. Sunlit and open.
- **Demo (30 s):** On a small wooden panel, dawn strokes become a eucalyptus grove, and the camera steps into the painting. A shearing shed shimmers at noon, and a cart rolls down a dirt road. The blue shadows lengthen, and sunset turns the panel orange. The painter's hand writes the date. The camera pulls back to nine panels: one day.
- **Technique:** painterly shader (a stroke-based renderer on canvas over a procedurally painted scene) with heat-haze displacement.
- **Assets:** ambientCG wood-panel texture; Poly Haven HDRIs as light reference.
- **Risk:** LOW. The paintings are public domain, but do not copy works or name the painters. No Indigenous motifs; the land is the subject.

### 29. Chiaroscuro Still Life (`chiaroscuro-still-life`)
- **Pitch:** Bread, a lemon, oysters and wine gather on a dark table, and one window of light turns the meal into a painting.
- **Category:** Painting & Illustration
- **Format:** promo
- **Inspiration:** 17th-century Northern European still-life painting.
- **Use:** Restaurant, food and wine promos, bakery launches, menu reveals, luxury goods.
- **Nearest:** impasto (city scenes) and glass-product (studio tech). This style has a single window of light on a dark ground, a lemon peel spiralling down, reflections in pewter and glass, and a slow push-in.
- **Music:** solo harpsichord with viola da gamba, a D minor sarabande in 3/4 at 66 bpm. Stately.
- **Demo (25 s):** Black. A window of light opens. A loaf rolls in, and a knife cuts it. A lemon peels itself into a spiral, oysters open, and wine pours into a ribbed glass. A fly lands. The push-in shows the invented restaurant's name, "Tafel 17", painted on the table edge.
- **Technique:** three.js PBR with one area light, a varnish-glaze grade and a soft painterly post-filter.
- **Assets:** Poly Haven food models and textures (check IDs with the API); Rijksmuseum CC0 paintings as lighting reference only.
- **Risk:** LOW. Do not trace a specific painting.

### 30. Overhead Kitchen (`overhead-kitchen`)
- **Pitch:** Straight down over a wooden board, ingredients drop in, are labelled and turn into dinner in thirty seconds.
- **Category:** Edit & Documentary
- **Format:** narrated
- **Inspiration:** top-down recipe video grammar.
- **Use:** Recipes, food brands, cooking lessons, menu explainers, nutrition education.
- **Nearest:** ipad-sketch (a sketched food explainer) and rubber-hose. This style is hands and ingredients from directly above: quantity labels, speed ramps, step numbers and steam.
- **Music:** acoustic guitar, upright bass and brushes in G major, 4/4 at 116 bpm. Cuts land on the bar. Cosy.
- **Demo (30 s):** Narrator: "Lentil soup, in four steps." An onion is chopped at speed, labelled "1 onion". Lentils pour in, labelled "200 g". The pot simmers in steam. A lemon is squeezed. A bowl slides to centre, and a hand takes the spoon.
- **Technique:** photo-based with the user's overhead clips, or three.js food models; 2D label overlays.
- **Assets:** the user's footage; Poly Haven food and kitchen models; ambientCG wood.
- **Risk:** LOW. No branded packaging in shot. Label allergens on real recipes.

### 31. Match-Day Hype (`match-day-hype`)
- **Pitch:** A local team's season in thirty seconds, cut on the kick drum, with speed ramps, slammed-in stats and a silent final whistle.
- **Category:** Edit & Documentary
- **Format:** promo
- **Inspiration:** sports broadcast hype reels.
- **Use:** Club and school sport recaps, athlete profiles, match-day posters in motion, esports.
- **Nearest:** telestrator (analysis) and silhouette-rhythm. This style is hype: speed ramps, freeze-frame cut-outs with stroke outlines, stat slams, grain and impact shake.
- **Music:** taiko, a string ostinato and 808 bass in C minor, 140 bpm with a half-time feel. A bar of silence before the drop. Rising.
- **Demo (30 s):** The invented club "Riverside Otters". Tape is wound around an ankle in the changing room. A speed ramp hits a tackle. A frozen cut-out with an outline and "14 GOALS". The crowd. Silence at the final whistle, then the roar. A poster card: "Saturday 15:00".
- **Technique:** photo-based (the user's footage) with 2D canvas overlays; cut-outs by segmentation where available.
- **Assets:** the user's own footage; Freesound CC0 crowd ambience.
- **Risk:** MED. No real clubs, leagues, logos or broadcast footage without rights. Consent for minors.

### 32. Event Aftermovie (`event-aftermovie`)
- **Pitch:** A three-day festival in forty seconds: crowd, light, hands and faces cut exactly on the beat of one track.
- **Category:** Edit & Documentary
- **Format:** music-led
- **Inspiration:** festival and conference aftermovies.
- **Use:** Recaps of conferences, festivals, wedding parties and launch events; teasers for next year.
- **Nearest:** city-symphony (one city day) and double-exposure. This style is built from the user's own clips: cuts on detected downbeats, light leaks, date and venue lower thirds, flash frames and a slow-motion peak.
- **Music:** electronic: house at 124 bpm, four-on-the-floor, F minor piano stabs, a breakdown at 0:20 with a filtered lead. Euphoric. The user's licensed track can replace it.
- **Demo (40 s):** A time-lapse of setup in an empty field at dawn. The gates open. On the drop: hands up, confetti, a stage-light sweep. In the breakdown, friends hug in slow motion. The build returns, and an end card reads "See you in 2027".
- **Technique:** photo-based, with onset detection, automatic cuts on downbeats and light-leak overlays.
- **Assets:** the user's own clips; Freesound CC0 crowd sounds; no stock footage.
- **Risk:** LOW-MED. Faces need consent, the music must be licensed, and no artist logos appear.

### 33. Translucent Anatomy (`translucent-anatomy`)
- **Pitch:** A runner's knee turns to glass mid-stride, showing how ligaments and cartilage take each step.
- **Category:** Instruments & Evidence
- **Format:** narrated
- **Inspiration:** medical illustration and 3D patient education.
- **Use:** Patient education, physiotherapy, biology lessons, medical-device explainers.
- **Nearest:** security-xray (a scanner image) and microscope. This style is translucent 3D: frosted-glass skin, colour-coded tissue layers, ghosted context, a slow orbit and callouts.
- **Music:** soft piano over a synth pulse at 60 bpm, like a resting heart, E major. Reassuring.
- **Demo (30 s):** A runner freezes mid-stride, and her skin turns to frosted glass. The thigh and shin bones ghost in, and one ligament glows. Narrator: "Four ligaments hold your knee together." On landing, the cartilage compresses under a pressure heatmap. The stride resumes.
- **Technique:** three.js transmission and fresnel materials, layered meshes, callout labels.
- **Assets:** a Quaternius character for the silhouette and procedural bones. Z-Anatomy and BodyParts3D are CC BY-SA, not CC0: credit them and share alike if used.
- **Risk:** MED. A qualified reviewer checks accuracy. No diagnostic claims and no gore.

### 34. Architectural Light Walkthrough (`archviz-light`)
- **Pitch:** Morning sun travels through an empty apartment as furniture appears room by room, from floor plan to lived-in home.
- **Category:** 3D & Miniature
- **Format:** promo
- **Inspiration:** architectural visualisation.
- **Use:** Property listings, architecture studios, before-and-after renovations, hotel and co-working promos.
- **Nearest:** white-model (projection on white massing) and tilt-shift. This style is photoreal interior light: walls extruded from the plan, a sun-path time-lapse, materials appearing, and a slow dolly.
- **Music:** felt piano, soft strings and light glitch percussion in D major, 4/4 at 90 bpm. Airy.
- **Demo (30 s):** A line-drawn floor plan. The walls extrude, and the sun moves across. Parquet appears, then a sofa, plants and books. The camera dollies to the window at golden hour. Card with an invented address.
- **Technique:** three.js PBR with HDRI sky and approximate global illumination (baked lightmaps or SSAO).
- **Assets:** Poly Haven interior HDRIs, furniture, wood and plaster; ambientCG; Kenney furniture for blocking.
- **Risk:** LOW. Do not misrepresent a real property; label renders as illustrative.

### 35. Data Loom (`data-loom`)
- **Pitch:** Thirty years of rainfall woven row by row into a flatweave: one row of colour per year, and the missing records show as gaps.
- **Category:** Data & Maps
- **Format:** narrated
- **Inspiration:** geometric flatweave textiles and how a loom works.
- **Use:** Data stories, annual reports, climate and census explainers, museum data films.
- **Nearest:** data-physical (stacked plates) and dataviz (charts). This style maps data onto weaving: warp threads, weft rows as time steps, stepped diagonals as trends, slit gaps for missing data, and the shuttle as the cursor.
- **Music:** nylon-string guitar, cello and soft woodblock "shuttle" percussion in D minor, 4/4 at 92 bpm, one weft row per bar. Thoughtful.
- **Demo (35 s):** Narrator: "Each row is one year of rain in one valley." The shuttle passes: blue for wet years, ochre for dry ones. A stepped diagonal climbs as the rain falls away, and three slit gaps mark the missing records. The camera pulls out: thirty years make one finished rug, and the legend is woven into its border. The valley is fictional.
- **Technique:** 2D canvas weave renderer (warp and weft grid with thread texture) driven by a CSV.
- **Assets:** ambientCG fabric normals; the user's data or public-domain data (for example NOAA).
- **Risk:** LOW-MED. Use pure geometry. Do not copy motifs that carry a specific community's meanings.

## Needs beyond the current kit

Items 1, 2 and 5 are best built as skills: an asset-sourcing skill with a licence log, a reference-board step, and a cultural and script review gate. Items 3, 4 and 6 are kit code.

1. **Asset fetcher with a licence log.** Turn the user's Poly Haven script into `tools/assets/fetch.py` covering Poly Haven, ambientCG, Kenney, Quaternius and the CC0 museum APIs. It writes `CREDITS.json` (source, id, licence, URL) for each film, then update `guides/3d.md` line 3 to match the new policy.
2. **Reference-board step.** Pull public-domain reference images into a per-film mood board. They are for study only and never shipped or traced. This step fits in the operator skill.
3. **Kit shaders:**
   - stop-motion stepping and boil (#2, #3);
   - NPR ink and halftone pass (#4, #14);
   - brush-stroke painterly pass (#5, #28, #29);
   - low-res console pass (#8);
   - tape pass (#9);
   - refraction and caustics (#10, #12, #27);
   - marbling advection (#15).
4. **Footage pipeline:** onset and downbeat detection, speed ramps and safe-area captions (#30, #31, #32).
5. **Script and culture gates:** RTL and complex-script shaping checks with a native-reader sign-off (#18), and a cultural-review gate in `stylist-operator` for styles with a lineage line (#17-#28).
6. **Microtonal pitch bend in `notes.py`:** quarter tones for #18.
