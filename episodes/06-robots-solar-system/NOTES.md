# NOTES: ep06 What if robots colonised the solar system?

## Status
- Stage: **script v2.2 approved and fact-checked** (1 Dec 2026). Waiting on the new voice ID, then shot list → voice.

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
