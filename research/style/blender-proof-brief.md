> **Outcome (1 Dec 2026):** done on the laptop. Blender 5.3 proof + Whyre 2D overlay in `blender/robots-proof/` (clean plate and overlay MP4s, scene script, track export, `remotion/src/robots/`). The user then changed direction: ep06 became "What if robots colonised the solar system?" (six consequences), and the look moved to **three.js inside Remotion** drawn as the 2D house style, so Blender is not used for ep06. See `episodes/06-robots-solar-system/NOTES.md`.

# Blender proof: brief for a Claude Code session on the user's laptop (1 Dec 2026)

Why local: the cloud session couldn't reach the laptop's folders through Remote Control (every folder "not available", even on the latest Claude app). This session runs on the laptop (BM-THINKPAD-01, AMD Ryzen Pro with Radeon graphics, Blender installed) and drives Blender directly.

## Goal
A **15-second, 1080x1920, 30 fps proof** of the opening of "Could robots populate the solar system?" in proper 3D, so the user can judge whether Blender beats the bright 2D style before we commit the "what if" series to it. Silent is fine (voice, captions and music get added in the main Remotion pipeline later).

## The beat (matches the hook in research/hooks/what-if-shortlist.md, #3)
"At Jupiter, sunlight is twenty-seven times weaker. A solar-powered robot there would starve."
1. 0-4 s: a small robotic probe with big solar panels, sunlit and bright, near Earth; warm sun flare in frame.
2. 4-10 s: camera follows it outwards past Mars to Jupiter; the sunlight visibly dims (sun lamp strength scaled by 1/distance², from 1.0 at Earth to ~1/27 at Jupiter).
3. 10-15 s: at Jupiter (big striped planet filling one side of frame), the panels are dark, a status light blinks amber, the probe drifts. Hold.
Leave the top ~15% and the band at y 1480-1600 clear of key action (title band and captions are added in Remotion).

## Look
- Bright, clean, slightly stylised (not photoreal grit). Warm sunlight, soft shadows, a little bloom, shallow depth of field on close shots.
- Whyre amber (#FFB020 / #E09400) is the one signal colour: the status light, a thin trajectory line.
- **Eevee** renderer (fast on the Radeon). Target under ~20 s per frame; drop samples or resolution for drafts.

## Assets (free and safe to use)
- NASA 3D models (public domain, nasa3d.arc.nasa.gov / science.nasa.gov 3D resources): e.g. Juno, a real solar-powered Jupiter probe (the perfect hero, and a true fact: Juno's panels are huge because sunlight at Jupiter is so weak).
- Planet textures: NASA / Solar System Scope (check the licence; Solar System Scope textures are CC BY 4.0, so credit them).
- Poly Haven (CC0) for any HDRI or props.
Record every asset with its source URL and licence in `blender/ASSETS.md`.

## How to work
1. In the laptop session, clone the repo (`git clone https://github.com/BrightMaindAdmin/Fyt`), work in `blender/robots-proof/`.
2. Build the scene from a Python script (`build_scene.py`, run with `blender -b -P build_scene.py`) so it's reproducible; save the .blend too.
3. Render 4 stills first (0.5 s, 5 s, 9 s, 13 s), look at them, fix, then render the full 15 s to `blender/robots-proof/render/` as PNG frames and encode an MP4 with ffmpeg.
4. Commit the script, ASSETS.md, stills and the MP4 (not the PNG frames, not large .blend files over ~50 MB) and push to the working branch. Tell the user it's ready; the cloud session will pick it up from the branch and add title band, captions and sound for comparison.

## Facts to keep straight (fact-check before anything goes on screen)
- Sunlight at Jupiter (≈5.2 AU) is about 1/27 of Earth's (inverse square). ⚑
- Juno's three solar arrays are about 9 m long each and make ~500 W at Jupiter. ⚑ (check against NASA)
