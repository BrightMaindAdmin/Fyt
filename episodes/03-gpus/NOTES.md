# NOTES: ep03 How GPUs work

## Status
- **LOCKED 30 Nov 2026** (re-rendered same day after the C.mid colour fix: chart subtitle/baseline and tile outlines now visible). Final: `final/whyre-ep03-gpus.mp4` (61.5 s, -14.0 LUFS, -1.4 dBFS peak). Publish notes: `publish.md`; paste-ready post pack: `post-pack/` (cover `ep03-cover.png`). Next: the user posts it ~21:15 UK, about a day after ep01, and reports the time for the check-ins.
- What changed from the plan (30 Nov 2026): rewritten as a story (script v5, hook 1: "a student with two gaming graphics cards in his bedroom beat the best AI labs on Earth") after the user judged v4 not engaging enough; voice moved to eleven_v3 with audio tags (channel-wide); first episode with a one-word comment ask ("Comment GPU"), as a test from the Matheus Celtic article.
- Build: `remotion/src/ep03/` (kit.tsx: iso GPU card, CPU, bedroom, labs, core grid, Whip; Block0-3; Pilot). Shot list and fact-check: `shot_list.md`. Sound: 36 Lumina library cues + 4 house whooshes; music `music/bed_1.mp3` (-15.6 LUFS, ducked 0.095 / 0.19).

- **Re-voiced 30 Nov 2026 (user's request):** eleven_v4, no tags, stability 0.7 (take B), the new channel voice. Final now 65.4 s, -14.0 LUFS, -1.3 dBFS; every block re-checked on a 16-frame sheet.

## Older notes (superseded by script v5)
## Decisions
- Topic: how GPUs work, inserted as ep03 of the AI run (user's choice; GPUs are why modern AI is possible, so it extends ep02's audience).
- **Angle A, hidden origin (chosen by the user over a split test):** title "The AI Boom Started on Two Gaming Graphics Cards"; cold open "The AI boom started on two gaming graphics cards."; thumbnail text "2 GAMING CARDS". Line 0 must make this promise; the payoff explains why a gaming card was the right tool.
- Rejected for this episode: B paradox ("16,000 cores, each simpler than your laptop's processor"), C scale ("millions of sums per frame"), D stakes (Nvidia as most valuable company: ranking changes monthly), E question ("why does AI run on graphics cards?"). B is the best spare for a later test.

## Facts already checked (29 Nov 2026, first pass; confirm in the fact-check)
- AlexNet (2012) trained 5-6 days on two Nvidia GTX 580 3GB gaming cards; split across both because it didn't fit one card's memory. Sources: https://en.wikipedia.org/wiki/AlexNet ; original paper https://helios2.mi.parisdescartes.fr/~lomn/Cours/RNVO/AlexNet12.pdf
- Nvidia marketed the GeForce 256 (1999) as "the world's first GPU"; the term existed earlier (3Dlabs 1997). Sources: https://blogs.nvidia.com/blog/first-gpu-gaming-ai ; https://computer.org/publications/tech-news/chasing-pixels/nvidias-geforce-256
- RTX 4090: 16,384 CUDA cores, each a simple arithmetic lane; slower than a CPU on single-threaded work, far faster on parallel matrix maths (AI's core operation); modern AI work mainly on Tensor Cores.
- Avoid: GPU counts for GPT-4 (rumours only, never confirmed by OpenAI). Llama 3 405B: about 16K H100s (Meta paper) if a scale number is needed.

## Research (TubeAlfred, 29 Nov 2026; 14 of 50 free credits used, comment pulls cost 5)
- Competitors: Branch Education "How do Graphics Cards Work?" (28:30, 8.0M views, 2024); CNBC "How Nvidia Grew From Gaming To A.I. Giant" (17:54, 5.1M, 2023) = evidence the gaming-to-AI story pulls; Fireship "CPU vs GPU vs TPU vs DPU vs QPU" (8:25, 2.6M); Fireship "Nvidia CUDA in 100 Seconds" (3:13, 2.5M). Nobody owns a sharp sub-90s version.
- Comment patterns: scale awe ("my GPU rendering 1 frame does more math than I will in my entire life", 951 likes); one strong analogy wins (cargo ship vs plane; trains vs cars); lineage graphics -> crypto -> AI noticed by viewers; many admit being lost in the long versions (our gap: plain English).
- Search suggestions: "gpu vs cpu explained", "gpu vs cpu ai", "gpu vs cpu mythbusters" (famous paint-robot demo: don't copy it).

## Script draft v1 (awaiting user approval; [F] = fact-check)
0. The AI boom started on two gaming graphics cards. [F] Here's why that wasn't luck.
1. Your computer's main chip, the CPU, is a handful of very clever cores.
2. They take tricky jobs one after another, fast.
3. But a video game needs something else.
4. Every frame is millions of pixels, and each pixel needs the same little sum. [F]
5. Sixty times a second. [F]
6. So graphics cards went the other way:
7. thousands of simple cores, all doing that same sum at the same moment. [F]
8. Each one is slower than a CPU core. Together, they win on sheer numbers. [F]
9. Then, in 2012, a team of researchers hit a wall.
10. Teaching an AI to recognise photos meant billions upon billions of tiny multiplications. [F]
11. The same kind of sum as a pixel.
12. So they ran it on two gaming graphics cards. [F]
13. In under a week, it trained an AI that beat every rival by a mile. [F] (recall: AlexNet top-5 error ~15.3% vs ~26.2% runner-up, ILSVRC 2012)
14. That moment kicked off the AI boom. [F]
15. Today's AIs train on tens of thousands of the same kind of chip. [F]
16. Still doing one thing:
17. thousands of simple workers, each doing one tiny sum, all at once.
18. So the chatbot on your phone runs on a trick invented for video games. [F]

## Script draft v2 (build-from-scratch chain; awaiting user approval) — ~243 words, ~85s
0. The AI boom started on two gaming graphics cards. To see why, let's build one from scratch.
1. Start with your computer's main chip, the CPU.
2. A handful of brilliant cores, racing through tricky jobs one at a time.
3. Now ask it to draw a video game.
4. Every frame is two million pixels, each needing its own little sum, sixty times a second. [F]
5. One at a time, that's a queue at a single checkout.
6. So you swap brilliance for numbers: thousands of simple cores, each doing a sum at the same moment. The shader cores. [F]
7. But thousands of cores grabbing data at once jam like a stadium emptying through one door.
8. So you give them their own memory, on a road hundreds of lanes wide. The video memory. [F]
9. And instructing every core separately takes forever, so they march in squads of thirty-two, all doing the same step. The warp. [F]
10. That's a graphics card.
11. Then, in 2012, researchers tried teaching an AI to recognise photos.
12. Inside, that's just multiplying giant grids of numbers: identical little sums, exactly like pixels. [F]
13. So they ran it on two gaming graphics cards. [F]
14. In under a week, it beat every rival by a mile. [F]
15. That moment kicked off the AI boom. [F]
16. Today's biggest AIs train on tens of thousands of them. [F]
17. So the chatbot on your phone mostly runs on a trick invented for video games. [F]
18. Send this to the gamer who thinks their graphics card is just for games.

## Resume here
Say: "Use the whyre-episode skill to continue ep03 (GPUs) from episodes/03-gpus/NOTES.md." TubeAlfred is enabled on the account.

- **Posted ~21:15 UK on 30 Nov 2026** to YouTube Shorts, TikTok, Instagram and X. Check-ins scheduled: 48h on 2 Dec, 7-day on 7 Dec (21:31 UTC).

## 48h check-in (2 Dec 2026, 21:32 UTC)
- **YouTube (public, Data API):** 352 views, 6 likes, 1 comment (our own pinned "Comment GPU" ask). **"GPU" replies: 0**, so the one-word comment-ask test drew nothing at this reach.
- Context: ep03 is the channel's 2nd-best video (ep06 what-if: 1,056; ep02: 146 at 48 h).
- Waiting on Stefan (Studio/TikTok only): YouTube "stayed to watch" %, average view duration and the second the curve drops; TikTok views, average watch, % watched full, where most stopped; X views. Instagram: account disabled 1 Dec, so no data.
