# Ep01: The Black Death, as a London market trader

Status (6 Dec 2026): concept + outline draft. Nothing fact-checked yet; every ⚑ claim must be sourced in SOURCES.md before scripting.

## Premise
You are a fishmonger with a stall on Cheapside, London, 1348–1351. You are not a doctor, a king or a priest. The video follows the plague through the things a trader actually deals with: customers, rumours, prices, debts, staff, the law, and the strange economy of the survivors.

Why a fishmonger: fish is the meat of fast days (half the year's meals in principle), the trade was tightly regulated by the City, and Smithfield, the livestock market, became the site of the emergency burial grounds ⚑.

## Packaging (draft)
- Title: **You Survived the Black Death. Then the King Came for Your Wages.** (alt: *The Black Death, If You Ran a Market Stall*)
- Thumbnail text: **NOW WHAT?**
- Line 0 (surprise first, no date first): "Half your customers are about to die. And the part nobody tells you about is what happens to the half who don't."

## Outline (≈12 min)
| Act | Mins | Beat | Overlooked detail (⚑ = source needed) |
|---|---|---|---|
| Cold open | 0:00–0:45 | Busy Cheapside morning; flash-forwards to empty street, a ledger, a royal seal | Hook + promise |
| 1. The rumour | 0:45–2:30 | News arrives before the disease. Ships, sailors, merchants talk at your stall | Plague lands at Melcombe (Weymouth) summer 1348 ⚑; reaches London by autumn 1348 ⚑; you hear about it as trade gossip, weeks ahead |
| 2. It arrives | 2:30–4:30 | Customers stop coming; then neighbours; what death looks like from a stall | Symptoms as a layperson saw them ⚑; speed of death (days) ⚑; miasma belief, so you burn herbs, not flee ⚑; King orders London streets cleaned of filth because the air is "infected" (1349) ⚑ |
| 3. The pits at Smithfield | 4:30–6:00 | Churchyards full; new emergency cemeteries | East Smithfield and West Smithfield (Charterhouse) burial grounds, 1348–49 ⚑; archaeology of orderly rows, not chaos ⚑ (Museum of London / Crossrail 2013) |
| 4. The ledger | 6:00–7:30 | Your money problem: who owes you is dead; whom you owe is dead | Spike in wills enrolled at the Court of Husting in 1349 ⚑; debts pass to executors, often dead too |
| 5. Prices go mad | 7:30–9:00 | Some things worthless, some priceless | Knighton's chronicle: livestock sold for a fraction of its value ⚑; labour scarce, wages demanded double ⚑ |
| 6. The King's answer | 9:00–10:45 | You can't hire a boy to gut fish | Ordinance of Labourers (June 1349): wages frozen at pre-plague rates, and victuallers must sell at "reasonable" prices ⚑; Statute of Labourers 1351 ⚑; you're both employer and seller, so the law squeezes you twice |
| 7. The strange good years | 10:45–12:00 | Survivors richer: wages up, land cheap, more meat and ale | Real wages rise for decades after ⚑ (hedge); flagellants in London 1349 as a parting image ⚑; callback to the morning in line 0 |

## Sources to start from
- Rosemary Horrox (ed.), *The Black Death* (Manchester UP, 1994): translated primary sources incl. Knighton, Avesbury, the Ordinance.
- Museum of London Archaeology: East Smithfield excavation; Crossrail Charterhouse Square skeletons (2013–14).
- Ole Benedictow, *The Black Death 1346–1353*; John Hatcher, *The Black Death: An Intimate History* (written as one village's experience; closest model for our POV).
- Calendar of Wills, Court of Husting (Sharpe, 1889–90).

## Style test (before any full build)
One 10–15 s shot built three ways, same voice line, same moment (dawn, your stall on Cheapside):
- **A. 3D, first-person:** `@remotion/three`, camera at your eye level behind the stall, timber-frame street built in code, fog and warm low light. Second person suits a POV camera, and it hides the hardest 3D problem: realistic faces.
- **B. Painted plates + motion:** Gemini-generated period paintings split into layers, parallax camera moves, Remotion particles (smoke, rain, candle flicker). Most realistic for the effort.
- **C. 2D illustrated:** flat, stylised, closest to the Comment Quest reference.
Pick on: does it look like history (not a game), can we make 12 minutes of it, does it hold up in 3 seconds as a thumbnail.

## Style test A (3D) — first pass, 6 Dec 2026
- `tests/style-A-3d.mp4` (12 s), code `remotion/src/hist01/StyleTest3D.tsx`, composition `h01-style-3d`.
- Built in code: jettied timber-framed houses, mud street with central kennel, neighbours' stalls, trade signs, Old St Paul's spire in fog, your fish stall. Poly Haven CC0 textures, sky and props (`tools/ph_fetch.py`). Film finish: grade, vignette, grain.
- Render cost: 6 min 22 s for 12 s of video with software WebGL (`--gl=swangle`, concurrency 4). A fully 3D 12-min episode is about 6–7 hours of rendering.
- Honest read: atmospheric, but reads as a game engine, not film. Weakest parts: no people, procedural fish, uniform houses. Fixes would be people (hard without model sites), varied house types, smoke, light shafts.
- Camera drifts up and loses the stall by the end; fix if A goes forward.

## Style test C (2D, Comment Quest staging, grown up) — 6 Dec 2026
- `tests/style-C-2d.mp4` (12 s), code `remotion/src/hist01/StyleTest2D.tsx`, composition `h01-style-2d`.
- Reference: Comment Quest (`cyoa/` on branch `ccr-5bc9c789-n1ix3s`): side-on stage, outlined characters. Changed: ~6.5-head proportions, muted period palette, thin warm outlines, one shade tone, dawn light, haze, paint texture, parallax.
- Life in the shot: you laying out herring (a new one every ~1.3 s), an apprentice letting a shutter down, passers-by, smoke, birds, candlelit windows, swinging signs.
- Render: 69 s for 12 s of video (about 5.5x faster than 3D). Every element is a reusable component (House, Person, Stall).

## Style test B (painted plates) — blocked
- `tools/gen_plate.py` written. Gemini returned HTTP 402 "prepayment credits are depleted" on both gemini-3-pro-image and gemini-3.1-flash-image. Needs a top-up at ai.studio/projects.

## Style test D: Comment Quest 3D toy town (user's pick, 6 Dec 2026)
- `tests/style-D-toytown.mp4` (12 s), composition `h01-style-toy`, scene `remotion/src/hist01/StyleTestToy.tsx`.
- Reusable kit: `remotion/src/hist/toykit.tsx`: jettied timber-framed House (shop shutter that lets down as a counter, trade signs), BackHouse, Old St Paul's, Smoke, Cloud (ink outline), Folk (the Comment Quest hero in 1348 dress: hood / coif / cap, apron, emotions, arm poses, carried props), Fish, Barrel, Basket, Cart, Dog, dawn Lights + Sky.
- Same approach as the Comment Quest toy-town kit (`toytown/kit.tsx` on `ccr-5bc9c789-n1ix3s`): soft rounded primitives, matte materials, no tone mapping, CSS grade. Tags in Lilita One like CQ's RUN / CHAPTER pills.
- Render: 2 min 39 s for 12 s (swangle, concurrency 4), so a 12-min episode is about 2.5–3 h of rendering.

## Look locked: D, toy town (7 Dec 2026). Final cut needs much more polish (user)
Polish list before the real build:
- Cart wheels were lying flat and spinning like plates: fixed in toykit (torus no longer rotated); also check the roll speed matches the ground speed (roll = distance / radius).
- Setting is the **Stocks Market** (fishmongers moved off Cheapside in 1345, SOURCES S6), not Cheapside: rebuild the stage as a market house with stalls, Cheapside visible beyond.
- People: better hood and coif shapes, 1348 clothing check, walk cycles with weight (heel-toe, arm swing in step), hands that grip what they carry.
- Street: dirt, straw, more house variety, a second stall row, more background people.
- Camera: framed moves that end on composition, no drift off the subject.
- Every visual step: frames checked by eye before it's called done.

## Script, sources, packaging (7 Dec 2026)
- `script.md` draft 1: ~1,430 words (~10 min at a measured pace). Cold open "Two hundred a day" (Avesbury), ending callback.
- `SOURCES.md`: 18 claims, each with a source; ⚑ items still to verify before locking.
- `packaging.md`: series format "[Event], But You're [Job]", ranked titles, thumbnails, hooks, Shorts cuts, end-card vote.

## Next
1. User: confirm which "Comment Quest" (see chat) and react to the outline.
2. Build the style test (A and B are Opus work: new geometry and composition).
3. Research pass: fill SOURCES.md; kill or hedge any ⚑ that doesn't hold.
4. Full script (1,700 words), then fact-check gate, then voice.

## 7 Dec 2026: script locked (draft 4); style test E, 2.5D paper diorama
- Script draft 4 locked by the user. Next on it: resolve ⚑ sources, scratch-voice timing.
- User asked: switch to 2D for speed and easy changes, ideally "2.5D". Built test E (`h01-style-paper`, `remotion/src/hist01/StyleTestPaper.tsx`) on a new kit:
  - `remotion/src/hist/paper.tsx`: pinhole camera (no rotation, lens shift), `Card` (upright flat SVG), `Flat` (SVG lying on a surface), `Poly` (3D polygon), `Box` (solid with shaded visible sides), `Shadow`, `Sorted` (depth sort).
  - `remotion/src/hist/paperfolk.tsx`: big-head toy puppets (walk, arms, faces, hood/coif/cap), fish, basket, barrel, dog, handcart (wheels roll by distance), smoke, clouds, litter.
  - `remotion/src/hist/paperstreet.tsx`: jettied houses (gable or eaves roofs, 2 or 3 storeys, studded or braced), hinged shop shutters that open/close in 3D, perpendicular hanging signs, back roofs, St Paul's.
- Render: 54 s per 12 s at concurrency 4 (vs 2m39s for the 3D toy town). ~11 min episode ≈ 50 min render.
- Output: `tests/style-E-paper25d.mp4`.

## LOOK LOCKED: style E, 2.5D paper diorama (user, 7 Dec 2026)
Supersedes "Look locked: D". The 3D toy-town kit (`remotion/src/hist/toykit.tsx`) is retired for this channel; keep it only for its helpers (`ease`, `pop`, `NAVY`).
Build everything on `hist/paper.tsx`, `hist/paperfolk.tsx` and `hist/paperstreet.tsx`. Carry-over polish items still apply: side-on walk cycle, 1348 clothing check, framed camera moves, dirtier street, frame checks by eye.

## 7 Dec 2026: sources pass 2 + scratch voice
- SOURCES.md pass 2: all draft-4 claims ✓ except S23 (Rochester image, user's call). Three post-lock fixes for accuracy: cut the looting line (S27, no evidence), "twice what Wat got" → "far more than", "Half of London comes out" → "Crowds come out".
- Scratch take (Whyre voice B9Az3…, speed 0.95, for TIMING ONLY): 533.8 s raw = 8.9 min for 1,467 words. With title, end card and story pauses ≈ 9.5–10 min. Section starts (min): open 0.0, summer 0.8, talk 1.7, gap 2.5, rules 3.2, Lent 4.0, carts 4.7, funeral 5.2, Wat 5.8, Alice 6.3, doors 6.9, summer 7.5, whips 7.9, ending 8.4.
- Needed: a voice for this channel (user to pick in ElevenLabs and give the voice ID).

## 7 Dec 2026: voice Adam + full draft cut (h01)
- Voice picked by the user: Adam (Classic Scottish Storyteller, `U5UjeJMsOvyhYhXfZdvZ`), settings in `episode.json`. Take: `voiceover/take_adam.*`. Built VO: 566.4 s; `remotion/src/hist01/vo.ts` (71 lines, VO_END 17020) and `remotion/public/hist01/vo.mp3`.
- Full episode composition `h01` (`remotion/src/hist01/ep/`): `Episode.tsx` (59 shots keyed to VO lines; `L(n)`, `W(n, phrase)` for sync), `sets.tsx` (Market, River, MapTable, Home, Churchyard, Gate, Dig, cast dresses), `overlays.tsx` (tags, pills, notes, title, Week, Timeline, Rain, Fade, EndCard). New props in `hist/paperprops.tsx`. Light pass in `paper.tsx`: `Glow` draws in a screen-blended second pass; wrap raw screen-space rects in `Raw`.
- Map: coastline drawn from real lat/lon (southern England + Wales, north France); rumour route Melcombe -> Bristol -> London.
- QA: mid-line stills of all 71 lines checked by eye (renderStill script, copy into `remotion/` to resolve modules). Fixed: map, TwoCards layout, line-2 cart framing, dig barriers/camera.
- Draft render: `h01-draft.mp4` (~9:37, voice only, NOT committed: regenerate with `npx remotion render src/index.ts h01 ...`).
- Still to do: SFX + music bed, loudness pass; side-on walk cycle; back-view heads read as blank discs; line-64 flagellants partly off-frame. Open with user: runtime (~9.6 min vs 10–14 target), S23 handcart image.

## 7 Dec 2026: draft h01 REJECTED by user
- User watched 1:47: "animation terrible, script worse, boring, barely mentions the Black Death". Correct diagnosis: draft 4 overcorrected into slice-of-life; plague arrives ~2:30. Same stall shot ~6 times, tiny static puppets, murky grade, no SFX.
- New brief (user): the whole episode is the CONSEQUENCES of the Black Death for an average person. Proposed spine: survivor, 1349 pit -> family -> no priest -> pits -> labour shortage -> Ordinance/Statute of Labourers -> land, food, 1363 sumptuary law -> 1361 return -> 1381 revolt. Awaiting "go".
- Voice: Adam on eleven_v4 (user pick; `episode.json` updated). Test clips in `voiceover/tests/`.
- Animation: user points to Comment Quest (branch `ccr-5bc9c789-n1ix3s`, `remotion/src/cyoa/`). Frame study: an event every 1-2 s, big side-on characters, flat clean colour, popping numbers, a HUD that carries the stakes. Proposed: reuse that approach in 16:9 with a "life HUD" (family, wage, land, status) so each consequence is a visible stat change.

## 7 Dec 2026: draft 5 LOCKED ("You Survived") + cold-open test
- Script draft 5 locked by the user. `voiceover/script.json` rebuilt from it (73 lines; the family line is split in three for HUD beats). Take `take_v4a` (Adam, eleven_v4): 514.7 s raw, 534.4 s built (8:54). Paths now `remotion/src/hist01s` and `remotion/public/hist01s`; composition `h01s` (not built yet).
- New kit `remotion/src/hist/cq.tsx`: Comment Quest look in 16:9. Person (hood/coif/cap/hair, emotions, tear), Digger (dig cycle and clods), Spade, Bundle (shrouded body, never more), Lantern, Rain, Face icons + Cross, LifeHud (year, age, family, stats), Tags, Floater, Stamp, Note, Flash, camera keys + shake.
- Cold-open test: `h01s-cold` (`remotion/src/hist01s/ColdOpen.tsx`) -> `tests/survived-coldopen-test.mp4` (50.6 s). Mix: -16.7 LUFS integrated, music bed about 14 dB under the voice.
- Sounds generated (ElevenLabs SFX, `tools/gen_sfx.py` h_*): wind, spade, bell, thud, cart, title hit, pop, cross, ding, scroll. Music bed: `music/bed_1.mp3` (55 s, ElevenLabs Music).
