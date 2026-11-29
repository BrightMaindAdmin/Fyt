# CHANNEL.md: the channel, not just the pilot

Read this before BRIEF.md. BRIEF.md covers the contactless pilot only; this file covers the channel it belongs to.

## What the channel is
- A faceless YouTube channel (TikTok and Shorts for reach) that explains how everyday technology works, using animated explainers made with Claude.
- Angle: **everyday tech you use daily but don't understand.** Mostly digital and electrical things (payments, wireless, sensors, audio), explained with clean diagrams of signals, flows and layers.
- Why that angle: big search demand, and the big mechanical-engineering channels (Branch Education, Animagraffs, Jared Owen, Real Engineering) own high-end 3D cutaways of engines and machines. Don't compete there; win on everyday digital/electrical topics where clear 2D/isometric diagrams beat 3D.
- Scope extension (decided 28 Nov 2026): **robotics and electromechanical tech** is in, where the explanation is sensors, control and signals (robot vacuums, robot arms, servos, e-bikes, lifts, self-checkout scales). **Purely mechanical topics** (engines, gearboxes, watches) are out as a pillar. That's where the 3D channels win; do one only occasionally.
- Second strand (planned): **how AI works, in plain English.** Runs inside the same channel, not as a separate one. Evergreen concepts first (how a chatbot picks its next word, what a context window is, why chatbots make things up, how image generators work). Avoid model-specific news, which dates fast. 3Blue1Brown, Welch Labs and IBM Technology own the deep end; our gap is plain-English and practical.

## Audience and promise
- General viewers who are curious about the devices in their pocket and house. No prior knowledge assumed.
- Promise: "See inside the things you use every day." Every video makes one invisible mechanism visible.

## Format
- Long-form: 6–10 min, 16:9, 1920x1080. This is where watch time and ad money come from.
- Shorts/TikTok: 2–3 vertical cuts (1080x1920, 30–60s) from each long video, for discovery.
- The pilot is a ~67s vertical short to prove the look first; long-form comes after.
- Captions: 1–3 words, timed to the voice, lower middle.

## Topic backlog (first 10)
Each topic has a packaging angle (see Packaging below). ⚑ = check the claim at fact-check before using it.

| # | Topic | Title angle | Thumbnail text | Trigger |
|---|---|---|---|---|
| 1 | Contactless payment (pilot, in progress) | Your Card Has Half a Second to Prove It's Real | 0.5 SEC | Open loop + stakes (fact-checked) |
| 2 | Noise-cancelling headphones | Your Headphones Make Noise to Kill Noise | ANTI-SOUND | Belief reversal |
| 3 | Wi-Fi | Your Router Is a Radio Station That Talks Back ⚑ | IT'S A RADIO | Hidden knowledge |
| 4 | Induction hobs | Your Hob Doesn't Heat the Pan. The Pan Heats Itself. ⚑ (glass warms from the pan) | COLD HOB | Belief reversal |
| 5 | QR codes | Tear Off a Corner and a QR Code Still Works ⚑ (depends on error-correction level; never the 3 corner squares) | STILL WORKS | Blind mechanism |
| 6 | GPS | Your Phone Never Talks to GPS Satellites | IT ONLY LISTENS | Belief reversal |
| 7 | Touchscreens | Why Your Screen Ignores You in Gloves | GLOVES? | Open loop |
| 8 | Microwaves | Microwaves Don't Cook From the Inside Out | MYTH | Belief reversal |
| 9 | Wireless charging | Your Bank Card and Wireless Charger Use the Same Trick | SAME TRICK | Open loop, links to the pilot |
| 10 | Passwords | Good Websites Don't Know Your Password | THEY DON'T KNOW IT | Hidden knowledge |

Robotics/electromechanical candidates: how a robot vacuum maps your room, how a robot arm knows where it is (servos and encoders), how an e-bike knows how hard to help, how a self-checkout knows you skipped an item.

AI strand candidates: how a chatbot picks its next word, what a context window is, why chatbots make things up, how image generators work.

## Visual approach (decided)
- **Motion graphics built in code, not character animation.** A hand-drawn caricature cartoon was tested and rejected: drawing characters by code looked poor. Don't go back to characters.
- Remotion is the core renderer (React, frame-exact, deterministic).
- anatomy skill for hero figures: detailed isometric machines whose working *is* the explanation. Retinted to the channel palette.
- Lumina SFX v1.5 for sound: a fixed house sound kit placed on exact frames, so every video sounds the same.
- Optional later: three.js via Remotion for occasional 3D, Lottie for bought icons, Manim only for maths-heavy AI topics, Blender MCP once the channel is proven.

## Brand (name locked; look still draft)
- Look: the **Cutaway** direction (scan band, palette below). Cutaway is no longer the name.
- Name (LOCKED 28 Nov 2026): **Whyre**. YouTube handle **@whyrehq** (@whyre is taken on YouTube). Use whyrehq on every platform.
  - Name checks: no other YouTube channel or podcast called Whyre found. Other users of the name: WHYRE, a small London venture advisory (whyre.io, Whyre Limited 12783170); Whyre Technologies (Singapore IoT); Argon Transform aka Whyre (helmet AR). No WHYRE trademark (Whyred, a Swedish fashion brand, is unrelated). whyre.com redirects to an unrelated site.
  - Origin: say "wire"; why + wire. Earlier options considered and set aside: Invisible Machines, Inner Thread, Inside Line, Inner Loop, Innards, Lumacut, Cutaway. Dropped: The Hidden Layer (HiddenLayer is an AI security company).
  - Brand idea to carry over: one amber line ("the wire") traces the hidden mechanism through every video; the scan band opens the object, the line shows how it works. Possible sign-off: "Follow the wire."
  - Risk: spoken as "wire", so people will type it wrong; secure `wire` lookalikes where possible.
  - Still open (user): confirm whyrehq on TikTok and Instagram; pick up whyre.tv or whyre.co; recheck UK IPO/USPTO Class 41 before any paid branding.
- Logo (LOCKED 29 Nov 2026): Anton wordmark WH + circuit-trace Y + RE in amber; the Y's stem continues as the wire to a ring under the E. Avatar is the circuit Y alone (amber on teal). Tagline: "Complexity, simplified" (IBM Plex Sans 500). Sources and exports in `brand/` (`python3 brand/build.py && node brand/render.js`); on light backgrounds use amber #E09400. Banner keeps logo and tagline inside YouTube's 1546x423 safe area (check with brand/png/banner-safe-check.png).
- Palette: deep teal #0B3A40, scan dark #072A2F, bone #E8F3EE, signal amber #FFB020, shell sand #D8C7A0.
- Type: Anton for titles, IBM Plex Sans for labels and callouts.
- Signature device: a **scan band** sweeping across an everyday object to reveal its working parts inside (amber on dark teal). Used in the logo, avatar, thumbnails and as the in-video transition. Plus numbered part callouts borrowed from patent drawings.
- Alternatives considered: "Exploded View" (patent drawing on paper, magenta, numbered "Fig." episodes) and "Gubbins" (two-ink riso, objects split open). The user wants a mixture overall, with Cutaway leading.
- Mockups (logo, avatar, palette, two thumbnails per direction) are on the "Channel brand mockups" Design canvas in claude.ai.
- When locked: write it as a DESIGN.md (Google Labs spec) so the style travels with the project.

## Packaging (titles, thumbnails, hooks) — decided 29 Nov 2026
Rule: every title + thumbnail pair must carry an **outcome** or an **open loop** (ideally both). A plain statement like "HOW X WORKS" has neither, so it is not used as thumbnail text.
- **Pick the angle before designing anything.** A strong angle with plain execution beats a polished thumbnail with no angle.
- **Our triggers, in order of fit:** belief reversal (a common myth corrected), hidden knowledge (the surprising thing inside), blind mechanism (point at a part without naming what it does), open loop with stakes.
- **Not for us:** polarisation/conspiracy ("they're lying", "don't trust them"), hype adverbs ("insanely", "brutally"), face/credential proof. Our credibility is accuracy; every packaging claim must survive the fact-check.
- **Titles (long-form):** lead with the angle, keep the search term too, e.g. "Your Phone Never Talks to GPS Satellites (How GPS Works)". Shorts can drop the search term.
- **Shorts/TikTok:** the thumbnail is barely seen in the feed, so the first line and first image are the packaging. Test: does the first 2s raise a question or promise a payoff? Pilot passes: "A chip with no battery just woke up in your pocket. It has half a second to prove it's the real card."

## Thumbnails
- Same house look every time: dark teal, the object cut open by the scan band, **one** part circled in amber, 2-3 words of Anton text that open a loop (see backlog column), small logo in a corner.
- One subject, one highlighted part. No numbered callouts on thumbnails (too fine at phone size; they belong in the video).
- The text adds tension to the image, it doesn't caption it. Test: does text + image make the viewer need the title or the click?
- Check every thumbnail at phone size (about 160px wide) before publishing.

## Production pipeline (per video)
1. Pick a topic from the backlog.
2. Pick the packaging angle first (title + thumbnail text, see Packaging), then research and write the script to pay it off (brisk, ~3.5 words/sec, no filler). Open on the strangest moment, end on a line that lands the point.
3. Fact-check and flag anything unconfirmed, including the title and thumbnail claim. Errors kill an explainer channel.
4. Voiceover: the user records it, or uses a text-to-speech tool. Time every shot and caption to the words.
5. Shot list: every clause gets a visual; change the picture roughly every 2–3s; camera never fully still.
6. Build scenes from the reusable Remotion components (card, chip, labels, timer, transitions, scan band).
7. Sound: place house SFX cues on exact frames, mixed under the voice.
8. Render, review stills and the full cut, fix, re-render.
9. Thumbnail and title: house thumbnail look plus the angle chosen in step 2; check at phone size.
Once one video comes out well, package this pipeline as a Claude skill so each new topic starts from the kit.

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
