---
name: hook-lab
description: Whyre's hook and script workflow (fact mining for A-vs-B contrast, then hooks via the vendored viral-hooks and storytelling skills, with evidence from research/hooks/bank.md). Write and stress-test hooks, cold opens, titles, thumbnail text and script beats for a Whyre video, using real first lines from breakout videos (research/hooks/bank.md) instead of generic advice. Generates 10+ hooks across proven types, scores them on a rubric, returns the top 3 with matched title + thumbnail text pairs, then checks the full script's pacing and re-hooks. Use at step 1 of whyre-episode, when a hook feels weak, or when packaging a finished video.
---

# Hook lab

Read first: `CHANNEL.md` (Packaging), `research/hooks/bank.md` (proven first lines), the latest `research/outliers/*.md` and `research/weekly/*.md` if they exist. Formats are **not** locked. Use what the latest scan says is working, and say which evidence you used.

## A. Hooks (before any script)
Hook craft comes from the vendored **`viral-hooks`** skill (the four hook killers: Delay, Confusion, Irrelevance, Disinterest; lever stacking; audit format). Story craft comes from **`storytelling`** (lens, write the end first, but/therefore). Shorts specifics come from **`viral-youtube-shorts`**. Read all three first. This section adds Whyre's evidence and rules on top.

0. **Stay on the agreed concept.** Restate the episode's agreed premise in one line and check every hook against it. A better hook for a different episode goes to the backlog, not into this one (lesson from ep05 v2).
1. **Mine surprising facts before writing any hook.** List 8-10 true facts about the topic, each as **A vs B**: what most viewers believe (A) against what's actually true (B). Source every B (⚑ = still to verify). Keep a fact only if the gap is big *and* believable. **No contrast, no hook.** The best ones are an **astonishing, concrete number about an everyday act** (Broch: "London to New York… 130 milliseconds"). (Lesson from 1 Dec 2026: the first ep05 hooks were clear and concrete but had no A-vs-B gap, and the user rightly called them weak.)
2. **Pick the lens** (`storytelling` §3): push past the obvious angle. Invert the villain, jump to the second-order effect, or tell it from the thing's point of view. The lens usually comes from the strongest fact.
3. **Write 8-12 hooks**, each stacking 2-3 levers (`viral-hooks` writing mode) and built on one fact's A-vs-B. Use the proven types in `research/hooks/bank.md` as a check on shape, not as templates. Each hook = the first spoken line (≤ 2 s, ≤ 12 words) + the first image.
4. **Audit each one** in `viral-hooks` audit format, against the four killers, quoting the offending words. Add two Whyre gates:
   - **True:** it survives the fact-check as worded. A fail kills the hook.
   - **Three layers:** the first frame, the spoken line and the title text say the same thing, and it reads on mute.
   Any flag means rewrite or drop. Don't average scores: one dead property sinks a hook.
5. **Return the top 3** with *different* lever stacks, each as a set: hook + first image + Shorts title (same promise) + long-form title (angle + search term) + 3 thumbnail texts for Test & Compare. Name the levers and the A-vs-B for each.
6. **Gate:** the user picks one.

Whyre overrides on the vendored skills: no "send this to…" share prompts or "follow" asks (a one-word comment ask was tested in ep03 and is allowed); no I-framed creator stories (faceless channel: the viewer and the object are the characters); British spelling; claims hedged to stay true.

## B. Script beats (after the hook is picked)
Patterns measured from breakout transcripts (Broch Builds, Things Opened, The World Decoded, shirusekaii; 30 Nov 2026). Re-measure when the bank grows. Generic advice ("keep Shorts under 60 s", "30-45 s is the sweet spot") conflicts with our measured outliers, which mostly ran 70-150 s: trust the scan data over the advice.
- **Pace:** 2.6-2.8 words/s. A 75 s Short ≈ 200 words. New beat every 5-10 s.
- **Turns:** a "But there's a problem" (or equivalent) every 2-4 beats. Each problem is felt in the viewer's own life ("your coffee goes cold"), not in the abstract.
- **Plant and pay:** one detail planted early ("remember those numbers") and paid off in the last third.
- **One vivid comparison per idea** (garden hose, a mirror the size of Germany), never two in a row.
- **Name the part at the payoff of each beat** ("That's the inverter"). Whyre shows it as a numbered callout.
- **Re-hook at 40-60 %** ("here's the part most people miss"), so the middle doesn't sag.
- **Ending:** call back to the hook's number or image, plus one reframe line. No share prompts and no "follow for more" (user's rule); a one-word comment ask is allowed (ep03 test).
- **Loop (Shorts, to test):** make the last line and frame hand straight back into the first, so an auto-replay feels intentional (re-watches lift % viewed above 100). Mark loop-tested episodes in the bank so the 48 h numbers can show whether it helps.
- **Long-form first 30 s:** 0-3 s the cold line (no greeting); by 0:10 restate the title's promise in plain words; by 0:18 open a loop (obstacle or surprise); by 0:28 a watch-contract ("by the end you'll see…"); then hard cut into the body. Re-hook at every section break.
- **Check:** read the script aloud at 2.7 words/s against the beat map. Flag any 10 s stretch with no new image, turn or number.

## C. Voice pass
Run the vendored `anti-ai-writing` and `dumbify` skills on the script (or `humanizer`) (AI tells: "delve", triplets, "it's not X, it's Y" overuse, hedging stacks), then read it as spoken British English. Short words, active verbs, one idea per sentence. Captions show 2-4 words at a time, so avoid long words.

## D. Diagnose after posting
At the 48 h check, read the Shorts retention graph against YouTube's grey "typical" band:
- **Cliff in the first 3 s** → the hook failed: rewrite the hook and the first frame next time (change only that).
- **Slow bleed through the middle** → no turns: add problems or re-hooks every 5-10 s.
- **Late drop before the payoff** → the payoff is buried: move it earlier or cut the setup.
Log the shape in the bank's Whyre table with the "stayed to watch" %.

## E. Grow the bank
After each `outlier-finder` or weekly scan, add each new ≥5× transcript's first line, type and ratio to `research/hooks/bank.md`. After each Whyre video's 48 h check, log the hook's "stayed to watch" % in the Whyre table there. That table becomes the evidence for which types to favour, and it replaces gut feel over time.

## Sources
Vendored skills (MIT, see `.claude/skills/THIRD_PARTY.md`): viral-hooks, storytelling, dumbify, anti-ai-writing (artemnovitckii/content-skills); viral-youtube-shorts (vyralcontent/content-skills).
Our own scan data (research/outliers, research/hooks/bank.md) comes first. Ideas adapted, not copied, from three MIT-licensed skill repos reviewed 1 Dec 2026: weakest-link scoring and per-type "fails when" notes (Jakeschincariol/youtube-agent-skill); the long-form first-30-seconds beat map and the Shorts loop line (sergebulaev/youtube-skills); the three-layer hook and the retention-graph shapes (vyralcontent/content-skills). None of them is installed: they target talking-head creators and their numbers are unsourced.
