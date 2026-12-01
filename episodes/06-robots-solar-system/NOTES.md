# NOTES: ep06 What if robots colonised the solar system?

## Status
- Stage: script v2 + swarm look test, 1 Dec 2026. **Awaiting the user's script approval** (whyre-episode step 1 gate). Then fact-check (step 2).

## Decisions
- 1 Dec 2026: this is episode 06. The ChatGPT episode is scrapped for now and parked in `episodes/_parked/chatgpt-second/`.
- **Format (user, 1 Dec):** hook "What if robots colonised the solar system?", then six unintended consequences in rising order of surprise. Thumbnail and first scene: a swarm of robots in space with "WHAT IF" and "No.6 = 🤯". The six: night-sky lights → debris cascade → they run out of asteroids → they take apart Mercury → they evolve → the Fermi paradox (where are everyone else's robots?).
- Script v1 (a "build a robot that could live at Jupiter" chain) was rejected for this format; its hook research stays in `research/hooks/ep06-robots.md`.
- **Look (1 Dec):** back to the Remotion pipeline. Depth-heavy shots (swarms, planets, galaxy) use **three.js inside Remotion**, drawn to read as the 2D house style: toon shading in 3 tones, ink outlines (inverted hull), flat palette colours, amber only for the robots' eyes. Information shots stay SVG. Test: `remotion/src/ep06/SwarmTest.tsx` (composition `ep06-swarm-test`, render with `--gl=angle`); 90 frames rendered in ~9 s on this laptop.
- Blender is dropped for this episode (no Cycles render, no asset downloads). `blender/robots-proof/` stays as the record of the 3D test.
- Emoji: the test uses the system's Segoe UI Emoji (Windows). For renders on the cloud box, self-host Noto Color Emoji (OFL) in `remotion/public/fonts/` first.

## Resume here
User approves script v2 (or edits) → fact-check every ⚑ in shot_list.md → shot list visuals (3D/2D per shot) → voice.
