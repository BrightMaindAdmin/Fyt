# Handoff brief: "How things work" channel, contactless pilot

Read CHANNEL.md first (the channel); this file is the pilot only.

Attach this zip to a new chat and say: "Read BRIEF.md and continue."

## Where we are
- Channel: faceless "how things work" explainers. Pilot topic: contactless payment.
- Visual approach chosen: motion graphics built in code (Remotion), NOT cartoon characters (tested, rejected).
- Draft brand (not locked): **Cutaway**. Deep teal #0B3A40, scan dark #072A2F, bone #E8F3EE, signal amber #FFB020, shell sand #D8C7A0. Anton for titles, IBM Plex Sans for labels. Signature device: a scan band that reveals the insides of an object, plus numbered part callouts. Brand mockups live on the "Channel brand mockups" Design canvas in claude.ai.
- Format: 9:16, 1080x1920, 30 fps. Script is ~250 words / ~67s (in shot_list.md).

## Files
- `remotion/` — Remotion project. `src/Tap.tsx` = 10s motion test (card, timer, chip, coil) with captions and frame-timed SFX. `src/Styles.tsx` = 3 style frames. Restore with: `npm i remotion @remotion/cli @remotion/renderer react react-dom`, then `npx remotion render src/index.ts Tap out/tap.mp4 --codec=h264 --crf=17`.
- `remotion/public/sfx/` — WAVs rendered from Lumina SFX v1.5 (royalty-free for videos). Cue list is the `CUES` array in Tap.tsx.
- `anatomy-figure/build.mjs` — first anatomy-skill figure: card hovering over a payment terminal; writes a default and a Cutaway-tinted page. `both.png` shows the result.
- `stills/` — the 10s test video with sound, and the style-frame comparison.
- `shot_list.md` — 36-shot list with the script.

## Tools (re-install in the new session; user has approved running them)
- anatomy skill: `git clone --depth 1 https://github.com/wheresryan22/anatomy.git` (MIT). Run its scripts by absolute path. Capture needs `CHROME_PATH` pointing at Remotion's headless shell.
- Lumina SFX: `git clone --depth 1 https://github.com/LuminaBench/lumina-sfx.git` (~200 MB). `node scripts/search.mjs --intent "..."`, `node scripts/install-sfx.mjs <ids> --engine wav --dest <dir>`.

## Done (session 2, 28 Nov 2026)
- Figure ported straight into Remotion as React (`remotion/src/TapFigure.tsx`), using the anatomy kit's own TS geometry vendored in `remotion/src/iso/` (MIT, licence included). Every frame is computed from props; no CSS animation.
- Figure fixes: card raised and shifted sideways on screen so the field rings show; terminal bigger; counter cut down to a slab just larger than the terminal; terminal top has a cutaway window showing the reader coil (4 turns, amber when powered).
- Scan band: `ScanFigure band={[y0,y1]}` draws the shell, then an x-ray layer (outlines plus insides: card coil traced to the chip) clipped to the band, with amber edges.
- 10s test rebuilt in Cutaway palette, Anton captions, IBM Plex labels, numbered amber callouts. S1 and S4 use the figure; S2 (timer) and S3 (chip macro) are restyled. SFX cues unchanged.
- Fonts are self-hosted in `remotion/public/fonts` (the render browser can't reach Google Fonts).
- Output: `stills/tap_v2_cutaway_10s.mp4`, frames in `stills/tap_v2_frames.png`. `Fig` composition = static figure still.
- Render: `cd remotion && npm i && npm run render` (uses the container's headless shell at /opt/pw-browsers; drop `--browser-executable` locally).

## Previous task (done above)
Improve the anatomy figure, then use it in Remotion:
1. Raise the card and move it off-centre so the field rings are visible.
2. Make the terminal bigger; cut the counter down so it isn't empty.
3. Show the terminal's own coil in a cutaway (the Cutaway scan-band idea).
4. Check with 2–3 screenshots only, not anatomy's full audit.
5. Then port the figure into Remotion as React so Remotion drives every frame, and rebuild the 10s test with it.

## Open decisions
- Lock the brand (Cutaway is the front-runner) and check the name is free on YouTube, TikTok and as a domain.
- The user records the voiceover once the script is final.
- After a good video: package the pipeline as a skill, plus a DESIGN.md for the style.

## Resume here (after /clear)
- Read CHANNEL.md, then this file. The model routing rules are in CLAUDE.md.
- Open: name availability for Whyre (user checking), then DESIGN.md. Next build: extend the figure to shots 6–9 (tap, field, coil, wake).
- Keep sessions short; usage was high in session 2 because of a long context.
