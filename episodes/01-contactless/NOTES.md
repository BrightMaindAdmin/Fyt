# NOTES: ep01 How a chip with no battery pays for your coffee

## Status: LOCKED 29 Nov 2026
- Delivery file: `final/whyre-ep01-contactless.mp4` (85.1s, 1080x1920, -14.1 LUFS / -1.3 dBTP). Not yet published; packaging in `publish.md`.
- Rebuild: `tools/build_vo.py 01-contactless` (only if the voice changes), then `tools/finalize.sh 01-contactless <tag>`. Composition `ep01`, code in `remotion/src/ep01/`.
- Restructured into `episodes/01-contactless/` on 29 Nov 2026; the re-render matched the locked cut (61 dB average PSNR, audio difference -91 dB). Paths in the history below predate the move: `shot_list.md`, `voiceover/`, `stills/` and `anatomy-figure/` are now in this folder; `remotion/src/Block*.tsx` etc. are now in `remotion/src/ep01/`; `vo/pilot_vo.mp3` → `public/ep01/vo.mp3`, `music/bed.mp3` → `public/ep01/music.mp3`; the voice/music/sfx scripts are now in `tools/`.
- Next for the channel: publish ep01 on @whyrehq, then episode 02 with the `whyre-episode` skill.

## History (sessions 1-7, as written at the time)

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
- `shot_list.md` — 36-shot motion-graphic shot list with the script, visual vocabulary, build blocks and the fact-check list (rewritten 28 Nov 2026, session 3).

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

## Resume here (fresh Opus session, after /clear)
1. Run `/model opus`. Read CLAUDE.md (model routing), CHANNEL.md, then this file.
2. **DONE (session 3): rewrite `shot_list.md` as motion-graphic shots.** The old visual columns are character-based and contradict the chosen direction. Keep the `Line`, `Start` and `Caption` columns. Replace the rest with diagram visuals. Judgement work, so do it on Opus.
   - Visual vocabulary: isometric figure parts (card, terminal, coil, chip), the scan band, numbered amber callouts, the amber "wire" line tracing the signal, a data packet moving along a path (reader, processor, card network, bank), tick marks, a ledger, a stamp, a timer.
   - Rules: change the picture every 2-3s, camera never fully still, one idea per shot, 1-3 word captions. No characters, no brand logos, no real people.
3. **DONE (session 3): fact-check.** Verdicts at the bottom of shot_list.md; 3 line edits applied. Script is final; the user can record. Original task: (flag, don't assert; errors kill an explainer channel). Verify: the "half a second" claim; what the chip actually sends (card number vs token, and the one-time cryptogram); the key held in the chip; the authorisation vs settlement split ("no money moved", batches, "usually within a day"); the card network's role.
4. Build in blocks, looking at frames after each block. **Block 1 (shots 6–10) DONE, session 4:** `src/Block1.tsx`, render with `npm run render:block1`. Shared camera/callout/caption/SFX code now lives in `src/Parts.tsx` (Tap.tsx imports it). **Block 2 (shots 1–5) DONE, session 5:** `src/Block2.tsx`, `npm run render:block2`; see shot_list.md build blocks. **Block 3 (shots 11–19) DONE, session 6:** `src/Block3.tsx`, `npm run render:block3`; `Wire`, `Packet`, `Stamp` now in `Parts.tsx`. **Block 4 (shots 20–31) DONE, session 7:** `src/Block4.tsx`, `npm run render:block4`. **Block 5 (shots 32–36) DONE, session 7:** `src/Block5.tsx`. **Whole pilot assembled:** `src/Pilot.tsx`, `npm run render:pilot` → `stills/pilot_v1_67s.mp4` (67.4s, silent apart from SFX, captions on estimated timing). **Voiced, session 7:** ElevenLabs voice `B9Az3Pwxoz7W9XqHK8yD`, model eleven_multilingual_v2, speed 1.1, pauses between lines trimmed to ~0.2s (0.3–0.55s at act breaks). Audio `remotion/public/vo/pilot_vo.mp3`; generator and raw word alignment in `voiceover/`; `src/vo.ts` holds per-line and per-word frames. Every block's shot cuts (`shotsFrom`) and captions (`wordCaps`) now come from vo.ts, so a new take only needs vo.ts regenerated and a re-render. Shots 31 and 34 stretch their beats to the voiced length. SFX at 0.5 gain under the voice. Output `stills/pilot_v2_voiced_80s.mp4` (80.7s). API key is a network secret on the Default environment (host api.elevenlabs.io), Text to Speech permission only. **v3, session 7:** cold open added (`src/Block0.tsx`, line 0 "When you tap your card, no money moves. Here's what actually happens.", hook title NO MONEY MOVES / WHEN YOU TAP from frame 0, four word-synced flashes); line 19 → "All of that took under half a second. Now the message goes on a trip.", line 20 → "It flies to the shop's payment processor,", line 32 → "Remember: no money moved."; replaced lines generated singly with context (`voiceover/gen_line.py`), assembled by `voiceover/build_vo.py` from `voiceover/script.json` (loudness-normalised to -16 LUFS). SFX cut from ~105 to ~35 cues: whooshes only at act changes/whips, one signature sound per key moment. Shot 1 chip flash moved to 0.5s. Output `stills/pilot_v3_85s.mp4` (85.2s). **v4:** music bed from ElevenLabs Music (`music/gen_music.py`, prompt in the file history; `remotion/public/music/bed.mp3`), ducked under each spoken line in `Pilot.tsx`; final encode loudness-normalised to -14 LUFS. Output `stills/pilot_v4_music_85s.mp4` (older pilot renders removed from git to save space; they are in history). The ElevenLabs key now has TTS + Music + SFX permission. **v5:** sound effects replaced with 26 custom ElevenLabs Sound Effects (`sfx/gen_sfx.py`, prompts in the file; `remotion/public/sfx/el/`, peak-normalised to -3 dBFS), one distinct sound per moment; `Cue` takes an optional playback rate (the three bank checks rise in pitch). **v6:** three generated sounds the user flagged (0:12 coil trace, 0:56 bank line lights, 1:14 promise slip) swapped for Lumina library renders (`remotion/public/sfx/lib/`, cue ids `lib/<id>-0N`). Lumina runs need the allow rule in `.claude/settings.json` (committed) or a non-Auto permission mode; clone it to the scratchpad each session (`git clone --depth 1 https://github.com/LuminaBench/lumina-sfx.git`) and run `node <abs>/scripts/search.mjs --intent "..." --isolated --json` / `install-sfx.mjs <ids> --engine wav --dest <abs>/remotion/public/sfx/lib`. Prefer the library first; generate with ElevenLabs only for gaps. **v7:** line 18 → "So even if a thief copies it, it's already useless." (copied packet labelled THIEF'S COPY; REJECTED on "already", USED on "useless"). Output `stills/pilot_v7_85s.mp4`. **Next: user review on a phone, then judge the pilot before DESIGN.md / skill packaging.**
5. The user records the voiceover once the script is final. Then do the word-timing pass.
6. After one finished video only: DESIGN.md and packaging the pipeline as a skill.

## Pilot packaging (29 Nov 2026)
- Superseded: the first draft ("Your Card Has Half a Second to Prove It's Real") was written against the old opening line. Ep01 now opens "When you tap your card, no money moves", so its packaging is in `publish.md` (title "When You Tap Your Card, No Money Moves"; the old title is kept there as the alternative).

## Open decisions (user's side)
- Name: LOCKED as **Whyre**, handle **@whyrehq** (28 Nov 2026). Still open: whyrehq on TikTok/Instagram, a whyre.tv or .co domain. Brand look is the Cutaway direction; DESIGN.md comes after the pilot (step 6).

## Scope and usage guardrails
- This is a side project: ad income is 6-12 months away at best. Don't let it displace paid work.
- Finish the pilot as one complete video, then stop and judge the result before building the skill, the AI strand or long-form.
- If the first block of 8 shots takes more than about two sessions, cut the pilot to about 20 shots.
- Keep sessions short and `/clear` between tasks (session 2 was expensive because of long context). Sonnet is the default model; Opus for the shot list and layout/composition judgement.

- **Posted ~21:15 UK on 30 Nov 2026** to YouTube Shorts, TikTok, Instagram and X. Check-ins scheduled: 48h on 2 Dec, 7-day on 7 Dec (21:31 UTC).
