# NOTES: ep07 What if AI broke encryption?

## Status
- Stage: **v1 delivered** (`final/whyre-ep07-v1.mp4`, 65.2 s, -14.2 LUFS, -1.4 dBFS) with cover and post pack (YouTube, TikTok, X), 1 Dec 2026.

## Decisions
- 1 Dec 2026 (user): ep07 premise is "What if AI breaks encryption?" (replaced the first idea, "What if AI proves P = NP?"; that draft is parked in `research/hooks/_parked-ep07-pnp.md` and could become a later episode).
- Format: what-if + **five** consequences (user, 1 Dec: the count comes from the topic, never forced to six; cards and crypto merged into one money beat). Badge: "No.5 = 🤯". Build note: ep06's `Rail` is hard-wired to six pips; make the pip count a prop when building. Voice: Arthur, tempo 1.08.
- Visual world must differ from ep05 (phone padlock): 3D toon city of locked doors, sealed-parcel updates, high-street tills, a vault, a courier, a warehouse of sealed envelopes.
- Payoff calls back to ep05 (an AI already found a crack in the new lock, too slow to use).

## Resume here
1. User picks hook A/B/C and approves (or edits) script v1.
2. Full fact-check (verify the hotline one-time tape and the ASUS ~1M figure with primary sources).
3. Shot list (step 3) → voice take → blocks → sound → music → finalize → cover + post pack.

## Build notes (1 Dec 2026)
- First-second test: cold open = a generic chat inbox, SEEN stamps with pings from frame 0, padlock snaps open, messages fly at the camera; screen text "DID AI JUST BREAK ENCRYPTION?" alone for ~2 s (first sentence uncaptioned on purpose); spoken hook by the user: "Someone just got access to every message you've ever sent. That's what would happen if AI breaks encryption."
- Voice: Arthur, tempo 1.08, `voice.post.fx = radio-light` (user's pick) and natural pauses (max_pause 0.32, gaps 0.32). `tools/build_vo.py` now supports the fx.
- World: bright daylight toon town (`ep07/world.tsx`), scenes in `ep07/scenes.tsx`, 2D in `ep07/flat.tsx` (PhoneOpen, Maze, TwinPages, 5-pip Rail). Envelope wall (`EnvelopeBurst`) is no longer used in the cut (kept for reuse).
- Music bed_1 -20.1 LUFS → ducking 0.16 / 0.32. ~35 SFX cues.
