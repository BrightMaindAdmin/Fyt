# Eve Matchmaking ad: resume point

## Brief (locked)
- Client: Eve Matchmaking (evematchmaking.com), personalized matchmaking for older adults.
- Audience: the seniors themselves. Platforms: Facebook/Instagram first (9:16, 1:1), then 16:9.
- Length: 45s hero; plan a 15s cutdown that reuses the same assets.
- Concept: **A, "Coffee for two"**. Voice: **"we"**. Call to action: "Get started today" + evematchmaking.com (+ phone on the end card, pending).
- Only claim allowed on screen: "screen thousands of candidates" (from the client's own site).

## Script A (draft v1, not yet voiced)
> She makes coffee for one. So does he.
> She loves her garden, Sunday markets, and a good laugh. He grows tomatoes, never misses the market, and laughs at his own jokes.
> Five miles apart. They'd never have met.
> Eve is personalized matchmaking for older adults. We get to know you, screen thousands of candidates, and make the introduction you'd never make on your own.
> Now it's coffee for two.
> True love is ageless. Get started today at evematchmaking.com.

## Brand (sampled from site screenshots; logo files still to come)
cream #F8F7EC · olive #7A8C55 · sage #DDE0C9 · CTA yellow #FFF200 (CTA only) · Montserrat (OFL, self-hosted at `remotion/public/ads-eve/fonts/`).

## Cast (approved)
- Ruth, 64 (`remotion/src/ads/eve/Ruth.tsx`) and Walter, 67 (`Walter.tsx`). Shared rig: `rig.tsx`.
- Rig: head tilt, body lean, 2-joint arms per side, hands (relaxed/open/mug), 5 expressions + blink, eye look.
- Sheets: compositions `eve-cast`, `eve-faces` (renders in `ads/eve/review/`).

## Build status
- Cast: approved.
- Voice (locked): **Angela** (Voice Library, id FUfBrNit0NNZAwb58KWH), model **eleven_v4**, stability 0.5. Stock voices and v2/v3 rejected as too AI-sounding.
- VO built with the Whyre tools: `cd tools && python3 gen_take.py ../ads/eve <tag> && python3 build_vo.py ../ads/eve`, then fix the import in `remotion/src/ads/eve/vo.ts` to `'../../Parts'` (build_vo writes `'../Parts'`). Track: `remotion/public/ads-eve/vo.mp3`. 38.4s of voice; end card holds to 45s.
- Length: 45s, with the added line "No apps. No endless swiping. Just a real person who listens." (line 5).
- Block 0 "Coffee for one" (`Opening.tsx`, comp `eve-916-b0`): timed from `vo.ts`, ends as line 1 starts (frame 108). Preview `review/eve-b0-opening-preview.mp4`.
- Block 1 "Lives" (`Lives.tsx`, comp `eve-916-b1`, frames 108-358): garden/flower stall (Ruth), tomato bed/produce stall (Walter), push transitions on keywords, keyword chips in fixed slots.
- Block 2 "Apart" (`Apart.tsx`, comp `eve-916-b2`, frames 358-474): split screen parts to a town map; dotted 5-mile line between the houses' near corners (label offset along the normal); each person's weekly loop on the far side of their home.
- Logo: traced to vector from the client's PNG -> `ads/eve/brand/eve-logo.svg`, `remotion/src/ads/eve/logo.ts`.
- Line 4 re-voiced (gen_line.py): "Eve is personalized matchmaking for over fifties." On-screen tagline: "for over-50s". Site says "older adults"; Stefan chose over-50s.
- Block 3 "Eve" (`EveBlock.tsx`, comp `eve-916-b3`): no matchmaker character (Stefan's call). Olive iris from the 5-mile line -> logo + tagline; swiping phone dismissed; site-style phone icon ringing with listening waveform; Ruth's profile, candidate grid screened to Walter, cards + heart between the avatars.
- Phone icon path: Material Icons 'call' (Apache 2.0, commercial use OK).
- Block 4 "Together" (`Together.tsx`, comp `eve-916-b4`, 926-1350): iris from the intro heart into a cafe, mugs raise from the waist and clink on "two"; olive end card: logo, "True love is ageless.", yellow "Get started today" button, evematchmaking.com. **No phone number** (Stefan: the ad must drive to the online form).
- Sound (`Sound.tsx`): music bed `ads/eve/music/bed_1.mp3` (ElevenLabs Music, prompt in episode.json) ducked 0.17 under speech / 0.34 in gaps / 0.7 on the end card; ~40 SFX cues derived from the block constants. Lumina: soft-air-page-wipe, soft-air-match-cut, soft-touch-acknowledgement, clean-title-reveal-with-soft-hit, house-sparrow-contact-call, settings-subtab-porcelain-tip (Lumina licence: commercial video use OK, no credit). ElevenLabs SFX via `ads/eve/sfx_gen.py`: pour, clink, ring, market, garden.
- v2 changes: line 6 re-voiced to "...and introduce you to someone you'd never have met on your own." (v1's "make the introduction you'd never make" read like an unwanted match); clink now angle-animated: mugs held at the chest, forearms lift up and over into the toast (IK made elbows flail).
- **4K master v2** (client asked for full-length high res): `ads/eve/final/master/eve-ad-916-v2-2160x3840.mp4`, 2160x3840 (vector render at --scale=2, real resolution), H.264 High CRF 12, yuv420p standard range tagged bt470bg, AAC 320k 48 kHz, 45.0s, -14.1 LUFS, -1.9 dBTP, 55 MB. Rebuild: `ads/eve/master.sh eve-ad-916 v2 2`. Colour: keep Remotion's BT.601 matrix and only convert range; converting/tagging BT.709 shifted the olive ~6 levels (checked by decoding with explicit matrices: ffmpeg's frame grabs ignore the tag).
- **30s cut v2** (Stefan asked for "starts 17s in"; 17.0s is mid-sentence, so it starts at 15.8s on line 4): comp `eve-ad-916-30` (`Ad916` with `from = EVE_START`, Eve block `cold`, earlier SFX dropped, music fades in 0.4s, logo mid-pop on frame 0 for the cover). `ads/eve/final/eve-ad-916-30-v2.mp4`, 29.2s, -14.0 LUFS, -1.9 dBTP. Rebuild: `ads/eve/finalize.sh eve-ad-916-30 v2`. Gotcha: an `<Audio>` volume callback gets the frame counted from the cut's start, so `Sound.tsx` adds `from` before ducking (first render had no music for 15.8s).
- **Final 9:16 v2**: `ads/eve/final/eve-ad-916-v2.mp4`.
- Final 9:16 v1 (superseded): `ads/eve/final/eve-ad-916-v1.mp4`, 45.0s, -14.1 LUFS, -1.9 dBTP. Rebuild: `ads/eve/finalize.sh eve-ad-916 v1`.
- Next: 1:1 and 16:9 layouts; optional 15s cutdown (B hook).
- Master: `Ad.tsx`, comp `eve-ad-916` (blocks + vo.mp3); WIP render `review/eve-ad-916-wip.mp4`.
- Logo: received inline only (white 'eve' wordmark, looks like Montserrat Black lowercase). Need the actual file; fallback is to typeset it.
- Next (was): block 1-2 (Ruth's garden/market, Walter's tomatoes/jokes; keep the split screen), block 3 "Five miles apart" (map), block 4-6 Eve + matchmaker, block 7 coffee for two, block 8-9 end card.

## Assets and licences
- Characters, props: original SVG drawn in code for this project. No third-party art, no licence limits.
- Montserrat: SIL Open Font License 1.1 (commercial use allowed).
- No Lottie or AI video used so far.

## Open items
- Logo files (white + dark wordmark).
- Client's written OK before Upwork use.
- Not for paid Meta ads without Meta's written permission for dating services.
