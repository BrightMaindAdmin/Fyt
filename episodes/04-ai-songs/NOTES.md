# NOTES: ep04 AI songs (news-tied: Tidal deletes fully AI-generated tracks from 9 Dec 2026)

- **Posted ~12:00 UK, 1 Dec 2026** (YouTube, TikTok, Instagram, X). Check-ins: 48h on 3 Dec 12:10 UTC, 7-day on 8 Dec 12:10 UTC. User's first read: most viewers swiping away almost immediately. **48 h (3 Dec): 136 views, 1 like at 48 h** (public API); Studio retention still to collect.
## Status
- 1 Dec 2026: cover rebuilt 4:5-safe (`remotion/src/ep04/Cover.tsx`, composition ep04-cover; the old one touched Instagram's crop). Posting now (user), with ep05.
- **LOCKED 30 Nov 2026.** Final `final/whyre-ep04-ai-songs.mp4` (61.1 s, -14.5 LUFS, -1.4 dBFS). Publish notes `publish.md`, post pack `post-pack/` (cover = the thumbnails session's ep04-thumb). Post by 8 Dec. Sound: 27 library cues; music bed_1 (-15.8 LUFS, ducked 0.095/0.19).
- Stage: angle/hook drafting (30 Nov 2026). Topic = brand chat's #1 news pick, chosen by the user. Deadline: post by 8 Dec (before the removals start on 9 Dec).

## Facts checked (30 Nov 2026)
- Tidal, 24 Nov 2026: from 9 Dec removes wholly AI-generated tracks; 43% of tracks delivered in the last 90 days detected as wholly AI; ~27M tracks = 6.3% of catalogue (some outlets 29M: use Tidal's 27M); 96% of them have no streams; AI-assisted tracks stay; detector from Ircam Amplify; distributors may no longer deliver fully-AI tracks. Sources: TechCrunch, Rolling Stone, Music Business Worldwide, Forbes (24-25 Nov 2026).
- Ircam Amplify's method is not public. Published mechanism (Deezer research, arXiv 2501.10111, 2506.19108): neural audio decoders upsample with transposed convolutions, which leave evenly spaced energy peaks in the spectrum; a classifier spots them; >99% on raw tracks, but accuracy collapses under simple edits (speed/pitch changes). Don't state the evasion method in the video.
- Michael Smith (US): charged Sept 2024 with ~$10M streaming fraud (hundreds of thousands of AI songs played by bots, 2017-2024); pleaded guilty to wire-fraud conspiracy; forfeits ~$8M; sentenced Oct 2026 (18 months per Unite.ai/Stereogum: second source needed before using the sentence).

## Decisions (30 Nov 2026)
- Angle 1 (mystery: songs nobody plays), chosen by the user. Title "Tidal Is Deleting 27 Million Songs Nobody Played" (48); thumbnail "27M GONE" (thumbnails session, sent the packaging). Source tag frame 0: "Tidal announcement · 24 Nov 2026". Payoff option 1 approved. Comment ask: "Comment HUMAN".
- Voice v1: eleven_v3, two takes (B for lines 0, 6, 12; A for the rest), tempo 1.0 (was 1.06; changed so the video runs over 60 s for TikTok Creator Rewards eligibility). Awaiting the user's approval.

## Script v1 fact-check
| # | Claim | Verdict | Source |
|---|---|---|---|
| 0 | 9 Dec, 27M songs, almost nobody played them | OK (96% have no streams) | Tidal via TechCrunch / Rolling Stone / Forbes, 24-25 Nov 2026 |
| 1 | One sentence makes a finished song in under a minute | OK (Suno: "under a minute"; guides 20-60 s) | Suno; Tom's Guide |
| 2 | One man in America got hundreds of thousands of them | OK ("got": supplied by an AI-music company CEO) | US DOJ SDNY press release, Sept 2024 |
| 3 | Thousands of bot accounts | OK (up to ~10,000 active accounts) | DOJ SDNY |
| 4 | Spread thin so nobody noticed | OK (streams spread across thousands of songs to avoid detection) | DOJ indictment |
| 5 | Made millions before he was caught | OK (~$10M charged; pleaded guilty; forfeits ~$8M) | DOJ; Bloomberg Law; Vice |
| 8-9 | AI tools build sound in steps; each step leaves evenly spaced spikes; detectors find them | OK as the published mechanism (Deezer research), hedged "AI music tools" | arXiv 2501.10111, 2506.19108 |
| 10 | Editing blurs the spikes; Tidal only deletes what it's sure is fully AI | OK (detectors weaken under edits; Tidal acts on fully generated tracks to avoid false positives). No evasion method stated. | arXiv 2026 robustness paper; Tidal |
| 11 | The only thing fast enough to catch an AI is another AI | OK as framing (detectors are trained AI classifiers; 27M songs is beyond human listening) | - |

- Thumbnail: `thumbnails/ep04-thumb.png` (merged 30 Nov). **Match it in the video:** spectrum on dark scan fill, grey noise floor, 4 evenly spaced amber spikes with dot tips, equal-spacing ticks under them; the waveform as bone vertical bars either side of the band.

- **Voice v2 (30 Nov 2026):** switched to eleven_v4 (released 28 Sep 2026), no tags, stability 0.7 (user's pick from a v3/v4 test: `voiceover/v4-test/`, clip 5). Take B for all lines, gaps widened slightly so the video runs over 61 s. Tags removed from script.json.
