# NOTES: ep06 What if robots colonised the solar system?

## Status
- Stage: **v1 delivered** (`final/whyre-ep06-v1.mp4`, 88.3 s, -14.3 LUFS, -1.4 dBFS peak), 1 Dec 2026. Picture locked by the user. Next: user's notes on sound/music, then cover + post pack. Voice: Arthur (Voice Library) at tempo 1.08, take approved (87.2 s).

## Decisions
- 1 Dec 2026: this is episode 06. The ChatGPT episode is scrapped for now and parked in `episodes/_parked/chatgpt-second/`.
- **Format (user, 1 Dec):** hook "What if robots colonised the solar system?", then six unintended consequences in rising order of surprise. Thumbnail and first scene: a swarm of robots in space with "WHAT IF" and "No.6 = 🤯". The six: night-sky lights → debris cascade → they run out of asteroids → they take apart Mercury → they evolve → the Fermi paradox (where are everyone else's robots?).
- Script v1 (a "build a robot that could live at Jupiter" chain) was rejected for this format; its hook research stays in `research/hooks/ep06-robots.md`.
- **Look (1 Dec):** back to the Remotion pipeline. Depth-heavy shots (swarms, planets, galaxy) use **three.js inside Remotion**, drawn to read as the 2D house style: toon shading in 3 tones, ink outlines (inverted hull), flat palette colours, amber only for the robots' eyes. Information shots stay SVG. Test: `remotion/src/ep06/SwarmTest.tsx` (composition `ep06-swarm-test`, render with `--gl=angle`); 90 frames rendered in ~9 s on this laptop.
- Blender is dropped for this episode (no Cycles render, no asset downloads). `blender/robots-proof/` stays as the record of the 3D test.
- Emoji: the test uses the system's Segoe UI Emoji (Windows). For renders on the cloud box, self-host Noto Color Emoji (OFL) in `remotion/public/fonts/` first.

- **Voice (user, 1 Dec):** change from the channel voice to an older British voice that sounds like a well-aged scientist. Brief: male or female, 60s-70s, British RP, warm and unhurried, quietly amazed rather than theatrical, a lecturer telling you something astonishing. Must not imitate any real person (no impressions of famous presenters). Options: ElevenLabs Voice Library (filters: English, British accent, Old, "Narrative & Story" or "Informative & Educational") or Voice Design from a text prompt. The user supplies the voice ID; the ElevenLabs key only exists in the cloud session's proxy, so voicing runs there (or a key is added on the laptop).

## Resume here (handoff from the laptop session, 1 Dec 2026)
Everything is on branch `ccr-5bc9c789-n1ix3s`. The next session is the cloud one (it has the ElevenLabs key via the proxy).
1. **Pick the voice.** List voices with `python3 -c "import sys; sys.path.insert(0,'tools'); import el, json; print(json.dumps([(v['voice_id'], v['name'], v.get('labels')) for v in el.get('voices')['voices']], indent=1))"`. Shortlist older British "well-aged scientist" voices against the brief above (or Voice Design), render a short test read of line 15 for each (`tools/gen_line.py` pattern), send them to the user, and put the chosen ID in `episode.json`.
2. **Shot list** (whyre-episode step 3): one shot per line in `shot_list.md`, marking 3D (three.js) vs 2D (SVG); plan the cold open with the swarm from `remotion/src/ep06/SwarmTest.tsx` and the "WHAT IF" / "No.6 = 🤯" title from frame 0.
3. **Voice take** → build blocks → sound → music → finalize, as the skill says.
Before the first full render on the cloud box: self-host Noto Color Emoji (OFL) in `remotion/public/fonts/` and point the 🤯 at it (the test used Windows' Segoe UI Emoji), and render three.js compositions with `--gl=angle` (check it works with the cloud's headless Chromium; try `--gl=swangle` if not).

## Cloud session, 1 Dec 2026
- **Voice shortlist** (none on the account fit: George/Nathaniel/Daniel are middle-aged). From the Voice Library (British, old); library voices work for TTS without adding them to the account. Test reads of line 15 in `voiceover/tests/`:
  - Oliver `L1aJrPa7pLJEyYlh3Ilq` (warm, kind, slightly whimsical) · Arthur `8ZBQD0m1R6EIchgSltwB` (humble, velvety) · Grant Gravitas `VC6vCXhVaI8BZefRtXZV` (unhurried 1960s-broadcast authority) · Beatrice `kkPJzQOWz2Oz9cUaEaQd` (female, calm, wise).
  - Excluded on purpose: the "David" documentary voices and "Grandfather Joe", whose listings pitch them as a famous nature presenter (no impressions).
- **Rendering on the cloud box:** `--gl=angle` and `--gl=swangle` both render the swarm test correctly and identically (headless shell at /opt/pw-browsers/chromium_headless_shell). swangle was faster on a single still.
- **Emoji:** `remotion/public/fonts/NotoColorEmoji-whyre.ttf` (26 KB subset of Noto Color Emoji, OFL 1.1), family `EMOJI` in `fonts.ts`; SwarmTest uses it. Subset command is in `fonts.ts`.
- **Container setup each fresh session:** `cd remotion && npm install`, then `ln -s ../remotion/node_modules thumbnails/node_modules` (thumbnails/ has no package.json, and `tsc` in finalize.sh fails without it).
- **Shot list:** in `shot_list.md` (Shots). New devices: countdown rail with 🤯 as pip 6 until shot 14, number stamps, source tags; a shared 3D kit to be promoted from `SwarmTest.tsx` into `remotion/src/ep06/kit3d.tsx`.
- Voice: user picked **Arthur** (`8ZBQD0m1R6EIchgSltwB`) and approved the take at **tempo 1.08** (87.2 s; 1.00x was 93.9 s).
- Code: `ep06/kit3d.tsx` (toon ramp, ink hulls, instanced `Robots`/`Rocks`/`Dots`, `ToonPlanet`, `Stars`, `SunGlow`, `CameraRig`), `swarm.tsx` (cold-open swarm), `scenes.tsx` (RockLanding, NightSky, OrbitShell, Cascade, Rocket, MercuryPeel), `flat.tsx` (Rooftop, Scope), `overlay.tsx` (HookTitle, Badge, Rail, NumberStamp, SourceTag), `Block1.tsx`, `Pilot.tsx` (composition `ep06`).
- Contact sheets: `cd remotion && node scripts/sheet.mjs ep06-b1 <out.jpg> 0,60,120 [--cols=6]` (one bundle, ~1-1.5 s per frame with swangle). Full Block 1 (887 frames) renders in ~2.7 min at concurrency 4.
- Block 2: `BeltEaten`, `MercurySwarm` (orbit plane is XY so the Sun-Mercury line runs up the portrait frame; cutaway via a clipping plane + cap discs; ring face-on at the end), `EarthFreeze` (Earth low, Sun + ring above; frost in hard-edged patches, capped at 0.78), 2D `Balance` + `RobotIcon` in `flat.tsx`, `Panels` in kit3d. "IRON CORE" tag on the cutaway (Mercury's metal-rich core: standard NASA fact, not in the fact-check table yet; add a row before publish).
- Portrait rule learned: put the two subjects of a 3D shot one above the other (camera up axis), never side by side.
- Block 3: 2D `TreeShot` in Block3.tsx (gen 0-3 + mutant row; mutant = gen-3 node 5, amber, missing its safety part; clones jump onto originals), `GalaxyScene` (26k spiral points + 9k-point neighbourhood around our Sun, faded out beyond d≈1000 so it never reads as a second galaxy), `EarthLaunch`; last shot reuses `SwarmScene` and ends on frame 0's exact pose with eyes off → loop.
- Lesson: a 3D pull-out between scales needs a dense intermediate layer, or mid-distance frames are empty.
- Sound: ~55 cues across the blocks, Lumina library first (15 new installs: rocket pass, landing gear, metal collision, debris, distant blast, frost, capacitor charge, pops, implosion pop, scan ping, blink, crunch, rumble, rune solved) plus the el/ kit. Music: bed_1 from a new cosmic prompt in episode.json (-18.3 LUFS), default ducking.
- finalize.sh now takes `GL=swangle CONCURRENCY=4` (three.js needs a GL backend here). Full render ~9.5 min. Delivery re-encoded at CRF 26 (47 MB; CRF 22 was 83 MB, the 3D swarms are bit-hungry).
- Resume: user's notes on v1 (sound, music level, any shot) → re-finalize as v2 → cover (`ep06-cover`, 4:5 safe) + publish.md + post pack.

## 48 h check-in (3 Dec 2026, public YouTube API)
- Posted on YouTube ~18:59 UTC 1 Dec as "What If Robots Colonised the Solar System?". At 41 h: **1,082 views, 14 likes, 2 comments** = 26 views/hour, about 5x the best explainer (ep03, 5.6/h) and ~9x ep04/ep05 (2.8-4.4/h, posted the same day). Like rate 1.3% vs 0.5-2% on the others.
- Several things changed at once (hook type, format, voice, 3D look, cover), so this can't yet say which one did it. Studio retention (stayed-to-watch, average % viewed, graph shape) still to collect.
