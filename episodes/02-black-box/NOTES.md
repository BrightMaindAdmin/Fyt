# NOTES: ep02 Nobody fully knows how AI works, not even its makers

## Status: LOCKED 29 Nov 2026
- Delivery file: `final/whyre-ep02-black-box.mp4` (83.1s, 1080x1920, -14.0 LUFS / -1.5 dBTP). Packaging: `publish.md`. **Published ~21:16 UTC 29 Nov 2026** on YouTube Shorts, TikTok and Instagram (first video on the channel). YouTube thumbnail: auto frame at 0:03 (custom thumbnail locked until the channel is phone-verified); TikTok: AI-generated label on. Check-ins scheduled for 1 Dec and 6 Dec 21:16 UTC.
- Rebuild: `tools/build_vo.py 02-black-box` (only if the voice changes), then `tools/finalize.sh 02-black-box <tag>`. Composition `ep02`, code in `remotion/src/ep02/`, shared AI kit in `remotion/src/ai.tsx`.

## Status
- Stage: voice approved (take 2b). Block 0 (cold open) built: `remotion/src/ep02/Block0.tsx`, composition `ep02-b0`, render `stills/b0_cold_open.mp4`. Shared AI kit started in `remotion/src/ai.tsx` (BlackBox, Tangle, ChatBubble, rng); bridge line art in `ep02/Bridge.tsx`. Block 0 v2 approved (one continuous scene). Block 1 (Act 1, lines 1–9) built: `ep02/Block1.tsx`, `ep02-b1`, render `stills/b1_act1.mp4`; shared kit gained `CodePanel`, `Grow`, `NumberGrid`. Block 1 v2 (tree tips sprout numbers that fly into the grid) approved. Block 2 (Act 2, lines 10–14) built: `ep02/Block2.tsx`, `ep02-b2`, render `stills/b2_act2.mp4`; `BlackBox` takes an `interior`. Korean text renders with the container's WenQuanYi Zen Hei font. Block 3 (Act 3, lines 15–19) built: `ep02/Block3.tsx`, `ep02-b3`, render `stills/b3_act3.mp4`; shared kit gained `Knob`, `BlackBox markSize`. Block 3 v2 (DECODER fits the lid; threads routed down a left trunk) approved. Block 4 (Act 4 + payoff, lines 20–24) built: `ep02/Block4.tsx`. Whole episode assembled: `ep02/Pilot.tsx`, composition `ep02` (83.0s), review render `stills/ep02_assembly_v2_music.mp4` (voice + eerie music bed `music/bed_1.mp3`, ducked via shared `makeMusicVol`; placeholder sounds). Sound pass done (23 Lumina library sounds, levelled to -3 dBFS peak, plus 9 house-kit cues; ~32 cues, one per moment, three deliberate callbacks). **Final v2: `final/whyre-ep02-black-box.mp4`** (83.1s, -14.0 LUFS, -1.5 dBTP; effects 3.8 dB quieter than v1 at the user's request, via the shared SFX_GAIN 0.45). Awaiting the user's lock.

## Decisions

## Resume here

- **TikTok, ~24h (30 Nov 2026):** 219 views, average watch 10.04 s of 83 s, 2% watched in full, 0 new followers; 98.4% from For You; TikTok: most viewers stopped at 0:01, then the curve stays nearly flat. Views stopped after ~5 h. Diagnosis: the first second (slow first words, dark static frame 0), not the body. Led to the 'first words = the surprise, frame 0 mid-action' rule.

- **YouTube, ~25 h (30 Nov 2026, 22:14):** 146 views (133 from the Shorts feed), 65.2% stayed to watch / 34.8% swiped away, watch time 1.9 h (≈47 s average per view of ~83 s, ≈56%), 3 likes, 0 subs; retention curve: not enough data yet; views still climbing steadily (not stalled, unlike TikTok).

- **YouTube public, 48 h (1 Dec 2026, 21:17 UTC, YouTube Data API):** 145 views, 3 likes, 0 comments (no topic requests or confusion to read). Views roughly flat since the 25 h check (146 then; counts settle/dedupe). Studio numbers at 48 h (stayed %, avg % viewed, subs) and TikTok 48 h: requested from the user. Instagram: account disabled by Meta on 1 Dec 2026 (final, automated), so no Instagram numbers.
- **TikTok, 48 h (1 Dec 2026):** unchanged since 24 h: 219 views, 10.04 s average, 2% full, 0 followers; cliff at 0:01; 98.4% For You; search 1.2% ("golden gate"). Views stopped after day 1.
