---
name: whyre-episode
description: Make a Whyre explainer video (everyday tech, motion graphics in Remotion, ElevenLabs voice, Lumina SFX) from topic to a locked, loudness-correct MP4. Use when starting a new Whyre episode, or resuming, revising or re-voicing one; covers script, fact-check, shot list, block-by-block build, voiceover timing, sound, music and delivery.
---

# Whyre episode pipeline

Read `CHANNEL.md` (what the channel is), `DESIGN.md` (the locked house style) and the episode's `NOTES.md` if it exists. Episode 01 (`episodes/01-contactless/`) is the reference implementation for every step below; copy its patterns before inventing new ones.

**Model routing (CLAUDE.md):** script, fact-check, shot list, new geometry, layout and judging frames are done on Opus. Mechanical renders, moves and applying a specified change go to the `builder` agent.

**Remotion reference:** `.claude/skills/remotion-markup` and `remotion-render` are Remotion's official skills (remotion-dev/skills @a3f4098, MIT), installed 30 Nov 2026. Use them for API questions (transitions, audio, motion blur, text measuring, render flags). Where they conflict with this pipeline, this skill and DESIGN.md win: we draw in SVG from the frame number, keep `useCurrentFrame` at block level, and don't use Studio `Interactive.*` editing components.

**Ground rules:** fact-check before voicing; tie motion to words; check frames yourself after every block; ask the user before locking brand, name or script decisions; never invent facts or sounds you haven't checked.

## Layout

```
DESIGN.md                      house style (tokens + rules)
tools/                         el.py, gen_take.py, gen_line.py, build_vo.py, gen_music.py, gen_sfx.py, finalize.sh
episodes/<NN-slug>/
  episode.json                 id, title, voice, gaps, paths, composition, music_prompt
  NOTES.md                     status, decisions, resume point
  shot_list.md                 script (Line column) + visuals + fact-check verdicts
  voiceover/script.json        [{n, text, src}]: the script as voiced, one entry per line
  voiceover/take_*.mp3/.json, lines/L<nn>.*   ElevenLabs audio + character alignment
  music/bed_<n>.mp3            generated beds
  stills/                      block renders + contact sheets
  final/whyre-<id>-<tag>.mp4   delivery files
remotion/src/
  brand.tsx, Parts.tsx, fonts.ts, iso/      shared kit (all episodes)
  ep<NN>/Block<k>.tsx, Pilot.tsx, timing.ts, vo.ts (generated), episode-only figures
remotion/public/
  fonts/, sfx/el/ (generated kit), sfx/lib/ (Lumina renders), sfx/audio/ (legacy)
  ep<NN>/vo.mp3, ep<NN>/music.mp3
```

## Steps and gates

### 0. Set up the episode
1. Copy `episodes/_template/` to `episodes/<NN-slug>/` and fill in `episode.json`. Keep the channel voice unless the user says otherwise. Set `id` (`ep02`), `composition` (`ep02`) and `paths`.
2. Create `remotion/src/ep<NN>/` with a `timing.ts` like ep01's, and register compositions in `remotion/src/Root.tsx` with ids `ep<NN>`, `ep<NN>-b<k>`.

**Monetisation safeguards (CHANNEL.md, 1 Dec 2026):** check them at script (causal chain; consequence count set by the topic, not forced to six; structure not identical to the last 3 episodes), at shot list (hero scenes new for this topic) and at packaging (sources + AI-voice line in the description; cover distinct from the last 10).

### 1. Packaging angle, then script (Opus)
- **Use the `hook-lab` skill** for hooks, titles, thumbnail text and the beat check (it draws on `research/hooks/bank.md` and the latest scans).
- **Angle first** (CHANNEL.md, Packaging): pick the title + thumbnail-text pair (outcome or open loop; trigger: belief reversal, hidden knowledge, blind mechanism, open loop with stakes) before writing. Line 0 must make the same promise as the title.
- Shorts are 60-90s; about 3 words per second as voiced (ElevenLabs at speed 1.1 ran 250 words to 84s).
- Line 0 is the **cold open**: the most surprising true fact plus "here's what actually happens". The last act pays it off ("Remember: ...") and the last line calls back to the first image.
- **Default structure: build it from scratch** (CHANNEL.md, Default body structure) for machines and processes; use another structure only for idea topics: naive version fails with a vivid physical simile → fix → the part is named, every 3-5s; our callouts name the parts.
- **End on the payoff line** (the callback to the hook). No "Send this to…" share prompts: the user rejected them (ep03).
- One idea per line. Avoid lines that read as instructions to the viewer when they describe someone else ("Copy this message" became "So even if a thief copies it"). Avoid vague verbs ("the reader lets go"); say what happened.
- **The first second decides (TikTok data, 30 Nov 2026):** ep02's TikTok lost most viewers at 0:01, then the curve stayed flat. So: **line 0's first words are the surprise itself** (never a date, "In 2012", "Scientists once", or setup; move dates and sources on screen), and **frame 0 is bright, busy and already mid-action** with a sound on frame 0. Check both before voicing.
- **Script checks before showing the user** (from Tuan Le's five-step storytelling framework, 29 Nov 2026):
  1. *Stop/Stay:* the cold open asks a question in the first 2s and the answer is held until late; the first frame orients the viewer (what object, what's at stake) and carries a **source tag** for authority (e.g. "AlexNet · University of Toronto, 2012"): our fact-checking is our credential.
  2. *Feel:* close-your-eyes test, every line must be picturable; make it about the viewer's life ("your game", "your phone").
  3. *Finish:* every beat connects to the next with **"but" or "therefore", never "and then"**; everything set up pays off; cut lines that add no new information.
  4. *Send:* the story retells in one sentence, and the sharer gets to say something smart about themselves; include one wry line. (No explicit share prompts.)
- **Gate:** the user approves the script.

### 2. Fact-check (Opus)
- Check every claim on the web; record a verdict, the source and any line edit in `shot_list.md` (see ep01's table). Flag, don't assert. Mark checked shots with ⚑.
- Fact-check the title and thumbnail claim too.
- **What if channel (1 Dec 2026, CHANNEL.md):** outcomes pushed to a speculative extreme on purpose get the verdict **Dramatised** (with the real science noted), not Wrong. Invented numbers or studies are still Wrong.
- **Gate:** no unresolved "Wrong" verdicts. The script is frozen for voicing.

### 3. Shot list (Opus)
- One shot per line. Columns: `#`, `Line`, `Visual`, `Motion`, `Camera`, `Builds on`, `Caption` (the key phrase). Group shots into build blocks of 5-12. Use the DESIGN.md devices first.
- Plan the cold open as 3-4 word-synced flashes of later beats, with the hook title from frame 0.

### 4. Voice first (before building)
```sh
python3 tools/gen_take.py <slug>          # full take, consistent delivery
python3 tools/build_vo.py <slug>          # trims pauses, -16 LUFS, writes ep<NN>/vo.ts + public/ep<NN>/vo.mp3
```
- `script.json` is the script as voiced: one entry per shot line, `n` = shot number, line 0 = cold open.
- The key is a network secret on the cloud environment (host `api.elevenlabs.io`, header `xi-api-key`) with TTS, Music and Sound Effects permissions. The tools send the placeholder `proxy-injected`. HTTP 401 `missing_permissions` means the key lacks that scope: the user edits it in ElevenLabs. The key can list voices (`el.get('voices')`, user, 1 Dec 2026). On a local machine there is no proxy: the user puts the key in `~/.elevenlabs_key` (or `ELEVENLABS_API_KEY`) themselves and the tools pick it up; never ask for the key in chat.
- Send the user the take and ask about pace and any mis-stressed words. Fix single lines with `python3 tools/gen_line.py <slug> <n> ["new text"]` (it uses the neighbouring lines as context), then `build_vo.py` again.
- **Gate:** the user approves the voice. Shot lengths now come from `vo.ts`, so build to them.

### 5. Build block by block (Opus for new geometry/layout, builder for mechanical work)
- Every block starts `export const SHOTS = shotsFrom(first, last)` and captions with `wordCaps(n, chunks, SHOTS.base)`; chunks must cover the line's words exactly (a warning prints if not).
- Key beats (stamps, rejections, clock stops, departures) key off `wordsOf(n, SHOTS.base)`. If a shot is much longer than its animation, stretch the beats (`K = (next - s) / designedFrames`); never leave a static hold over 1s.
- After each block, render 6-16 frames into a contact sheet and **look at it**: text clipped at the edges, content under captions, things covering the subject, static frames, beats landing before their words.
```sh
cd remotion && npm run compositions
npx remotion still src/index.ts ep<NN>-b<k> /abs/out.png --frame=<f> --browser-executable=/opt/pw-browsers/chromium_headless_shell
montage frames/*.png -tile 8x2 -geometry 400x711+4+4 -background '#111' sheet.jpg
```
- Run `cd remotion && npx tsc -p .` after writing a block: Remotion renders without type-checking, so a typo like `C.mid` (not a palette key until 30 Nov 2026) silently renders near-black. `finalize.sh` refuses to render with type errors.
- **Gate:** every block's sheet is clean. Send the user the block render if it's a new kind of scene.

### 6. Sound effects
- About 25-35 cues total (DESIGN.md §6). For each key moment, search the **Lumina library first**:
```sh
git clone --depth 1 https://github.com/LuminaBench/lumina-sfx.git <scratchpad>/lumina-sfx   # once per session, never commit it
node <scratchpad>/lumina-sfx/scripts/search.mjs --intent "<what is heard>" --isolated --limit 5 --json
node <scratchpad>/lumina-sfx/scripts/install-sfx.mjs <id> [<id>...] --engine wav --dest /home/user/Fyt/remotion/public/sfx/lib
```
  Running these is allowed by `.claude/settings.json`; in Auto mode the safety check can still refuse, in which case ask the user to switch to Accept edits. Cue id: `lib/<id>-01` (variants -02, -03).
- Only if the library has nothing that fits: add a prompt to `tools/gen_sfx.py`, run `python3 tools/gen_sfx.py <name>`, and peak-normalise to -3 dBFS. Cue id: `el/<name>`. I can't hear the results: tell the user which sounds were generated and ask them to flag any that are wrong by timestamp.
- Cues: `[frame, id, volume, rate?]`, with each block's `CUES` array mixed through `SFX_GAIN`.

### 7. Music
```sh
python3 tools/gen_music.py <slug>      # prompt from episode.json, length from vo.ts
```
The `Pilot.tsx` pattern ducks it under speech. Send the user the bed on its own as well as in the mix.

### 8. Deliver
```sh
tools/finalize.sh <slug> v1             # renders composition, encodes -14 LUFS / -1.5 dBTP into final/
```
- Check that the printed loudness is -14 ±0.5 LUFS and the peak is at most -1.0 dBFS. Sample frames across the final file. Send the user the MP4.
- Iterate on the user's notes (timestamps → shot lines in `vo.ts`), re-finalize with a new tag, and keep only the latest delivery file in the tree (older ones live in git history).
- **Gate:** the user locks it. Record the status, decisions and resume point in `NOTES.md`, and commit.

### 9. Package and publish
- Write `episodes/<slug>/publish.md` from `episodes/_template/publish.md`: Shorts title (repeats the cold open's promise), an alternative title, description (2-3 plain sentences + sources for any surprising claim), hashtags (3-5), pinned comment (a question that invites topic requests), TikTok caption, thumbnail text + source frame, posting slot, AI-disclosure note.
- Every packaging claim must already be in the fact-check table.
- **Cover (never a video frame):** build `remotion/src/ep<NN>/Cover.tsx` (composition `ep<NN>-cover`, see ep03/ep05) at 1080x1920 with the title band, date/source tag and hero object **all inside the centre 4:5 crop (y 285-1635)**, which also clears TikTok's 3:4 grid crop (y 240-1680). Keep the 4:5 rule anyway (it's also the safe area for any future platform that crops): no text above y 285 or below y 1635, no captions, and check it with the crop guides drawn before sending. Save as `post-pack/ep<NN>-cover.png` and use it on every platform (lesson: ep05's first cover lost its title on Instagram, 1 Dec 2026).
- Make a **post pack** in `episodes/<slug>/post-pack/` (see ep01's): `0-checklist.txt` plus one paste-ready file per platform (`1-youtube.txt`, `2-tiktok.txt`, `3-x.txt`: X post ≤280 chars with the video attached, links and sources in a reply because X down-ranks link posts, 1-2 hashtags) with captions and settings. Send the user those files with the final MP4 and the cover PNG.
- **Thumbnails:** follow CHANNEL.md (Thumbnails). The thumbnails session owns `thumbnails/` (own Remotion entry `thumbnails/src/index.ts`) and `brand/`; it works on branch `claude/awesome-bardeen-jleybw`, which gets merged into the main branch. Its thumbnails import shared parts read-only (`BlackBox`, `Bridge`, `Background`, `ScanFigure`, `Coin`, `FigFrame`, fonts, brand): **tell that session before changing those props**, and re-render the thumbnails after.
- Post about a day apart (same-day, hours apart, also works) and always at the **same time of day**, so each video gets its own first-day push and comparable audiences. Compare each video's own first 48h in YouTube Studio. Post to YouTube, TikTok and X the same day. **No Instagram:** the account was disabled by Meta on 1 Dec 2026 (final); don't create a replacement (Meta's terms forbid it).
- Uploading stays manual for now (YouTube API uploads from an unaudited project are locked private). Revisit scheduling tools when posting daily.
- **First second (TikTok data, 1 Dec 2026: every video lost ~70% at 0:01):** frame 0 must have motion in the first 0.3 s, high contrast (brighter than the house teal), ≤5 words of text, and the first spoken words are the concrete surprise. The cover is a separate image, but design frame 0 so it would also work as a frame-picked YouTube thumbnail (Shorts custom upload isn't always available).
- **Gate:** the user posts. Record the publish date and links in `NOTES.md`; read the 48h and 7-day numbers into CHANNEL.md's angle test.

## Lessons from episode 01
- Estimate shot lengths from the voice, not from words per second: ElevenLabs took 92s raw and 84s after trimming pauses for a "67s" script.
- Repetition is the main sound problem. 8 sounds × 105 cues felt cheap; 35 distinct cues worked.
- A branded intro hurts Shorts; a cold open with the twist fact as the first line works.
- Most visual fixes were geometric: labels clipped at the frame edge, packets covering the node they dock on, stamps overflowing tiles. Check for these on every sheet.
