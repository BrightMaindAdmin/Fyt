# CHANNEL.md: the channel, not just the pilot

Read this before BRIEF.md. BRIEF.md covers the contactless pilot only; this file covers the channel it belongs to.

## Pivot: the "What if" channel (decided by the user, 1 Dec 2026)
**This section overrides anything below that conflicts with it.**
- Whyre is now a **"What if" channel: speculation grounded in science.** Every video asks one "What if…?" and follows it to dramatic, surprising consequences. The everyday-tech explainers (ep01-05) and the AI run are the back catalogue, not the plan.
- **Drama and shock over absolute accuracy.** Outcomes can be pushed to their speculative extreme ("we get trapped on Earth forever"). What stays real is the science underneath: the mechanism, the numbers we quote, and the named studies. Record in each fact-check table which lines are dramatised on purpose, so nobody "fixes" them later.
- **Default format:** the hook "What if…?" + a numbered chain of consequences in rising order of surprise, each causing the next; the first frame and thumbnail show the premise mid-action with "WHAT IF" and "No.N = 🤯", where N is the last number (ep06: No.6). **The count is set by the topic, never forced (user, 1 Dec 2026):** use as many consequences as there are genuinely distinct, causally linked ones (typically 3-7). Merge beats that overlap; never pad to reach a number. Varying the count across episodes also helps the monetisation safeguards.
- **Look:** Remotion, with three.js for depth-heavy shots (swarms, planets, galaxies) drawn to read as the 2D house style (toon shading, ink outlines, house palette); SVG for information. See `episodes/06-robots-solar-system/NOTES.md`.
- **Monetisation safeguards (user, 1 Dec 2026).** YouTube's "inauthentic content" rule (renamed July 2025, clarified July 2026; https://support.google.com/youtube/answer/1311392) demonetises channels whose uploads look templated or mass-produced, judged across the whole channel, not per video. A recurring format is fine; sameness of substance is not. So, for every episode:
  1. **New hero visuals per topic.** Recurring parts (countdown rail, stamps, title band, source tags) are branding only; the main scenes of each episode are built for that topic. Never reskin a previous episode's scenes.
  2. **Causal scripts, not lists.** Each consequence causes the next ("therefore", "so"); no six loosely related facts read in the same cadence.
  3. **Rotate the structure** every 3-4 episodes, and let the count vary with the topic: an N-step countdown (N from the topic), one deep chain ("and then…"), or a "which is worse?" pair. Same channel identity, visibly different videos.
  4. **Show the original work.** Fact-check table per episode, source tags on screen, sources in every description; Dramatised lines flagged as speculation in the description.
  5. **Quality over cadence.** Never thin the research or the build to post faster.
  6. **Disclose.** Name the AI voice in every description; TikTok AI label on; YouTube "altered content" = Yes only for realistic synthetic footage (our stylised animation = No).
  7. **Audit before applying to YPP** (and every ~10 uploads): the last 10 covers and first frames side by side must look like different videos.
- First episode in the new format: ep06, "What if robots colonised the solar system?". Candidate topics: `research/hooks/what-if-shortlist.md`.

## What the channel is
- A faceless YouTube channel (TikTok and Shorts for reach) that explains how everyday technology works, using animated explainers made with Claude.
- Angle: **everyday tech you use daily but don't understand.** Mostly digital and electrical things (payments, wireless, sensors, audio), explained with clean diagrams of signals, flows and layers.
- Why that angle: big search demand, and the big mechanical-engineering channels (Branch Education, Animagraffs, Jared Owen, Real Engineering) own high-end 3D cutaways of engines and machines. Don't compete there; win on everyday digital/electrical topics where clear 2D/isometric diagrams beat 3D.
- Scope extension (decided 28 Nov 2026): **robotics and electromechanical tech** is in, where the explanation is sensors, control and signals (robot vacuums, robot arms, servos, e-bikes, lifts, self-checkout scales). **Purely mechanical topics** (engines, gearboxes, watches) are out as a pillar. That's where the 3D channels win; do one only occasionally.
- Second strand (now leading the next five episodes): **how AI works, in plain English.** Runs inside the same channel, not as a separate one. Evergreen concepts first (how a chatbot picks its next word, what a context window is, why chatbots make things up, how image generators work). Avoid model-specific news, which dates fast. 3Blue1Brown, Welch Labs and IBM Technology own the deep end; our gap is plain-English and practical.

## Audience and promise
- General viewers who are curious about the devices in their pocket and house. No prior knowledge assumed.
- Promise: "See inside the things you use every day." Every video makes one invisible mechanism visible.

## Format
- Long-form: 6–10 min, 16:9, 1920x1080. This is where watch time and ad money come from.
- Shorts/TikTok: 2–3 vertical cuts (1080x1920, 30–60s) from each long video, for discovery.
- Episode 01 is an 85s vertical short that proved the look; long-form comes after.
- Captions: the spoken line, 2–4 words at a time, timed to the voice, bottom of frame (DESIGN.md §3).

## Next episodes: AI run with angle tests (decided 29 Nov 2026, revised same day)
The next episodes are about AI, chosen for intrigue and stakes rather than "how it works" basics (the user rejected next-word prediction, tokens, hallucination, diffusion and context-window topics as not gripping enough, and also the reward-hacking boat and adversarial-sticker stories). Each tests a different **hook angle**; house style, length (60–90s) and pipeline stay fixed.

| Ep | Topic | Angle under test | Draft hook (fact-check before use) |
|---|---|---|---|
| 02 | Nobody fully knows how AI works, not even its makers (interpretability) (**locked 29 Nov 2026**) | **Mind-bending claim** | "The people who build AI can't fully explain how it works." |
| 03 | How GPUs work (`episodes/03-gpus/`) (**locked 30 Nov 2026**) | **Hidden origin, told as a story** (+ first one-word comment ask, first eleven_v3 voice) | "In 2012, a student with two gaming graphics cards in his bedroom beat the best AI labs on Earth." Title: Two Gaming Cards in a Bedroom Beat the AI Labs |
| 04 | **Tidal deletes 27M AI songs** (news-tied; `episodes/04-ai-songs/`, **locked 30 Nov 2026**, post by 8 Dec) | **News-tied mystery** + first-second rule | "Tidal is about to delete 27 million songs. Almost nobody has ever played them." |
| 05 | How AI clones your voice from seconds of audio | **Fear / personal stakes** | "A few seconds of your voice is enough for AI to phone your mum as you." |
| 06 | AI can tell what you typed from the sound of your keyboard | **"That's impossible"** | "AI worked out what people typed just by listening to their keys." |
| 07 | Invisible text that hijacks AI assistants (prompt injection) | **Hidden threat** | "Hidden text on a webpage can take control of an AI assistant." |

Rules for the AI strand:
- Evergreen mechanisms only: no model-version news, no benchmark claims, no "AI will…" predictions. Name products in titles only where it helps search ("ChatGPT"); never show logos or UIs.
- Fact-check harder than ep01. The AI field moves fast, so date-sensitive claims (e.g. "can't count letters") need hedging that stays true ("some models", "often").
- New visual vocabulary to build once and reuse: token tiles (a `Packet` variant), probability bars, the model as a stack of iso layers, attention as `Wire`s between tokens, a noise field that resolves into an image. Add each to DESIGN.md when it's built.

Measuring the angle test (YouTube Studio and TikTok analytics, at 48h and 7 days):
- **Stayed to watch vs swiped away** (Shorts feed): the hook's job. Aim for 70%+ staying.
- **Average % viewed:** the story's job. Aim for 80%+ on a 60–90s Short.
- **Shares and subscribers per 1,000 views:** whether the angle builds a channel, not just views.
- After ep06, rank the angles and make the winner the default hook style; retire the worst.
- **Results so far (1 Dec 2026):** YouTube public views at check time: ep02 145 (48 h), ep03 286 (24 h), ep04 121 (9 h), ep05 50 (9 h), ep06 94 (2 h). ep02 Studio at 25 h: 65.2% stayed, ~56% average viewed. TikTok: ep02 219 views / 10.0 s avg / 2% full; ep05 655 / 13.4 s / 4.9%; ep06 211 (2 h) / 10.3 s / 2.6%. Every TikTok loses most viewers at 0:01; YouTube keeps ~2× more past the first second. **ep02 on YouTube at 48 h: 65.2% stayed, 92% average viewed (1:17 of 1:23), rewatches above 100% at 0:30.** So on YouTube the story works and the hook is close to target; the gaps are TikTok's first second and reach on both. Details: `research/hooks/bank.md`. Instagram account disabled 1 Dec 2026 (final): post to YouTube, TikTok and X only.
- **7-day public views (6 Dec 2026):** ep02 148 (flat since 48 h), ep03 352, ep04 138, ep05 211, ep06 1,376. The angle test can't compare ep02 with ep01 (ep01 never posted); the what-if video (ep06) is far ahead of every explainer.

## Topic backlog (after the AI run)
Each topic has a packaging angle (see Packaging below; angles drafted in the parallel thumbnails conversation, 29 Nov 2026). ⚑ = check the claim at fact-check before using it.

| # | Topic | Title angle | Thumbnail text | Trigger |
|---|---|---|---|---|
| 1 | Contactless payment (**ep01, locked**) | packaged to match its final cold open: see `episodes/01-contactless/publish.md` | | Twist fact (fact-checked) |
| 2 | Noise-cancelling headphones | Your Headphones Make Noise to Kill Noise | ANTI-SOUND | Belief reversal |
| 3 | Wi-Fi | Your Router Is a Radio Station That Talks Back ⚑ | IT'S A RADIO | Hidden knowledge |
| 4 | Induction hobs | Your Hob Doesn't Heat the Pan. The Pan Heats Itself. ⚑ (glass warms from the pan) | COLD HOB | Belief reversal |
| 5 | QR codes | Tear Off a Corner and a QR Code Still Works ⚑ (depends on error-correction level; never the 3 corner squares) | STILL WORKS | Blind mechanism |
| 6 | GPS | Your Phone Never Talks to GPS Satellites | IT ONLY LISTENS | Belief reversal |
| 7 | Touchscreens | Why Your Screen Ignores You in Gloves | GLOVES? | Open loop |
| 8 | Microwaves | Microwaves Don't Cook From the Inside Out | MYTH | Belief reversal |
| 9 | Wireless charging | Your Bank Card and Wireless Charger Use the Same Trick | SAME TRICK | Open loop, links to ep01 |
| 10 | Passwords | Good Websites Don't Know Your Password | THEY DON'T KNOW IT | Hidden knowledge |

Robotics/electromechanical candidates: how a robot vacuum maps your room, how a robot arm knows where it is (servos and encoders), how an e-bike knows how hard to help, how a self-checkout knows you skipped an item.

More AI candidates: how voice assistants hear their wake word, how AI recommends your next video, how a chatbot is trained to be helpful, what "parameters" actually are.

## Visual approach (decided)
- **Motion graphics built in code, not character animation.** A hand-drawn caricature cartoon was tested and rejected: drawing characters by code looked poor. Don't go back to characters.
- Remotion is the core renderer (React, frame-exact, deterministic).
- anatomy skill for hero figures: detailed isometric machines whose working *is* the explanation. Retinted to the channel palette.
- Sound: Lumina SFX library first, ElevenLabs-generated sounds for gaps, ElevenLabs voice and music (DESIGN.md §6).
- Optional later: three.js via Remotion for occasional 3D, Lottie for bought icons, Manim only for maths-heavy AI topics, Blender MCP once the channel is proven.

## Brand (locked 29 Nov 2026)
- **Name: Whyre** (say "wire"; why + wire). Handles: **@whyrehq** on YouTube and TikTok (secured by the user; @whyre is taken on YouTube). Use whyrehq everywhere (YouTube, TikTok, Instagram, X). Still to do by the user: Instagram, whyre.tv or whyre.co, recheck UK IPO/USPTO Class 41 before any paid branding.
  - Name checks (28 Nov 2026, from a parallel session): no other YouTube channel or podcast called Whyre. Other users of the name: WHYRE, a small London venture advisory (whyre.io, Whyre Limited 12783170); Whyre Technologies (Singapore IoT); Argon Transform aka Whyre (helmet AR). No WHYRE trademark found (Whyred, a Swedish fashion brand, is unrelated). whyre.com redirects to an unrelated site.
- The visual system first drafted as "Cutaway" is now simply the Whyre house style, specified in **DESIGN.md** (palette, type, devices, motion, sound, loudness). The reference is episode 01.
- Brand idea: one amber line ("the wire") traces the hidden mechanism through every video; the scan band opens the object. Possible sign-off: "Follow the wire."
- Risk: spoken as "wire", so people will type it wrong; secure `wire` lookalikes where possible.
- **Logo (locked 29 Nov 2026, made in a parallel session):** Anton wordmark WH + circuit-trace Y + RE in amber; the Y's stem continues as the wire to a ring under the E. Avatar is the circuit Y alone (amber on teal). Tagline: **"Complexity, simplified"** (IBM Plex Sans 500). Sources and exports in `brand/` (`python3 brand/build.py && node brand/render.js`); on light backgrounds use amber #E09400. Banner keeps logo and tagline inside YouTube's 1546x423 safe area (check with `brand/png/banner-safe-check.png`). Concepts A–E and the comparison sheets (`brand/png/logo_options.png`, `logo_e.png`) are kept for reference.

## Packaging (titles, thumbnails, hooks): decided 29 Nov 2026 (parallel thumbnails conversation)
Rule: every title + thumbnail pair must carry an **outcome** or an **open loop** (ideally both). A plain statement like "HOW X WORKS" has neither, so it is not used as thumbnail text.
- **Pick the angle before designing anything.** A strong angle with plain execution beats a polished thumbnail with no angle.
- **Our triggers, in order of fit:** belief reversal (a common myth corrected), hidden knowledge (the surprising thing inside), blind mechanism (point at a part without naming what it does), open loop with stakes.
- **Not for us:** polarisation/conspiracy ("they're lying", "don't trust them"), hype adverbs ("insanely", "brutally"), face/credential proof. Every packaging claim must be grounded in real science (since the 1 Dec 2026 pivot, dramatised outcomes are fine; invented facts are not).
- **Titles (long-form):** lead with the angle, keep the search term too, e.g. "Your Phone Never Talks to GPS Satellites (How GPS Works)". Shorts can drop the search term.
- **Shorts/TikTok:** the thumbnail is barely seen in the feed, so the first line and first image are the packaging. Test: does the first 2s raise a question or promise a payoff? The title should say the same thing as the cold open, not a different hook.

## Default body structure (provisional, 29 Nov 2026)
- **"Let's build it from scratch"** is the default for any topic that is a machine or a process you can assemble: start from the naive version, and each problem (with a vivid physical comparison) → fix → the part named on screen with a numbered callout. Fits the backlog (headphones, induction hobs, wireless charging, touchscreens, Wi-Fi, GPS) and most of the AI run (ep04 "build a voice cloner", ep05 "build a keyboard spy", ep06 "build an AI assistant, then hijack it").
- **Not for idea topics** where the story is a mystery or a reveal (ep02 is the model): use the structure that fits.
- Hooks stay angle-first and varied; titles never use competitors' formulas. "Build it from scratch" can be a playlist name and a cold-open line.
- **Confirm with ep03's numbers** (first chain video): lock it in if its average % viewed beats ep01 and ep02.

## Competitor notes
- **GlimpseLab** (TikTok @glimpselab1, thousands of followers; YouTube @glimpse.lab1, 50 subs, ~50 Shorts mostly ~1K views, best 4.6K: success is TikTok-specific). Researched 29 Nov 2026 with TubeAlfred (two transcripts: parachute, air conditioner).
  - Structure: **"build it from scratch" chain**. Every 3-5s: naive version fails with a vivid physical simile ("snap you in half like a folded lawn chair") → the fix → the part is named as the payoff ("…the harness"). Second person throughout.
  - Ending: share prompt ("Send this to that friend who is terrified of skydiving").
  - Series titles ("The Genius Engineering Inside Your ___", "How to Actually Survive ___"); high volume across loose topics; no sources.
  - Share prompts ("Send this to…"): tried on ep03, **rejected by the user**; end on the payoff line instead.
  - **Adopt:** the problem → fix → named-part chain (our numbered callouts already name parts); one vivid physical comparison per idea; a recognisable series title for the AI run. **Don't adopt:** topic sprawl, unsourced claims. Lesson on volume: get faster, not sloppier.

## Thumbnails
- Same house look every time: dark teal, the object cut open by the scan band, **one** part circled in amber, 2-3 words of Anton text that open a loop (see backlog column), small logo in a corner.
- One subject, one highlighted part. No numbered callouts on thumbnails (too fine at phone size; they belong in the video).
- The text adds tension to the image, it doesn't caption it. Test: does text + image make the viewer need the title or the click?
- Check every thumbnail at phone size (about 160px wide) before publishing.
- **Covers are built, not grabbed:** one 1080x1920 cover per episode with title, tag and object inside the centre 4:5 crop (y 285-1635), so Instagram's feed (4:5) and profile grid (3:4) and TikTok's grid (3:4) never cut the text. Instagram covers can only be set in the phone app during upload.

## Production pipeline (per video)
Formalised as the project skill **`.claude/skills/whyre-episode/SKILL.md`** (steps, commands, gates, lessons). Short version: topic → **packaging angle first** (title + thumbnail text, see Packaging) → script with cold open that pays it off → fact-check → shot list → voice first (ElevenLabs, timestamps) → build in blocks timed to the voice → sound (Lumina library first) → music bed → finalize at -14 LUFS → user lock → package and publish (`publish.md` per episode). Each episode lives in `episodes/<NN-slug>/`; `episodes/_template/` starts a new one.

## Platform facts to respect
- YouTube Partner Program: 1,000 subscribers plus 4,000 watch hours, or 10M Shorts views in 90 days. Expect 6–12 months before meaningful ad money.
- YouTube penalises mass-produced, repetitive "inauthentic" content. Every video must be clearly distinct and researched; never templated volume.
- Avoid kids' content (made-for-kids: low pay, no comments, heavy AI scrutiny).
- No brand logos (Visa, Mastercard and so on), no real people.

## Success checks
- After the first 10 videos: click-through around 4%+, average view duration around 40%+.
- Comments asking for topics = demand; make those next.
- Weak numbers: fix thumbnails and titles first.

## Working preferences
- Be direct and critical; flag weak output honestly instead of overselling it.
- Keep usage low: scoped tasks, few screenshot checks, Sonnet for routine build work, Opus for planning and judging quality.
- Don't lock brand decisions without the user.

## Parked ideas (revisit after the ep04/ep05 check-ins, 3 and 8 Dec 2026)
- **News scan, 4x a day on Sonnet** (~07:40, 11:40, 15:40, 19:40 UK), push alert only for stories that score on freshness, YouTube demand, a mechanism to explain and an image we can legally use. Hourly rejected: ~24 sessions/day of usage and over the YouTube API's 10,000 units/day.
- **Real image as the cover and first frame** for news episodes. Only licensable sources: press kits / newsrooms (editorial use, credited), public domain (US government), Creative Commons with attribution, brief credited screenshots of the announcement; never agency/news photos (UK fair dealing for current events excludes photographs). Would need the "no logos / no real people" rules revisited. Test it while changing only the first second.
