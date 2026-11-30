---
name: outlier-finder
description: Find videos on small YouTube channels that did 5x or more the channel's normal (median of its last 30), then pull transcripts of the best ones and extract the reusable format (hook, structure, pacing, ending, packaging) adapted to Whyre's house style. Use when looking for video or format inspiration, modelling a competitor's breakout, or before scripting an episode that tests a new hook angle.
---

# Outlier finder

Method: step 2 of `research/reference/celtic-5-step-method.md`. **Raw views mislead. Views ÷ the channel's own median shows what the format did, separate from the channel's size.** Copy the format, never the video. Read `CHANNEL.md` (Packaging and Competitor notes) first.

Data sources and credit rules are the same as in `.claude/skills/niche-validate/SKILL.md`: the Data API through `tools/research/yt.py` first; TubeAlfred only on a budget (this skill: ≤12 credits per run, and stop at 5 left).

## Steps
1. **Pick the channels (8-20).** Sources, in order: the "Next move" list of the latest `research/niche/*.md`; channels already in CHANNEL.md Competitor notes; search for adjacent formats (a format can transfer from another niche, e.g. a science or psychology Short structure that fits a tech topic). Default size filter: **≤100K subs** (`--max-subs 100000`). Small channels are the point: their outliers are proof that the format works, not that the brand is famous.
2. **Compute the ratios.**
   - API: `python3 tools/research/yt.py outliers <ids...> --max-subs 100000 --out research/outliers/<date>-<slug>/outliers.json`. Shorts (≤180 s) and long-form get separate baselines. Videos under 7 days old are left out of the median.
   - TubeAlfred: `youtube_channel_shorts` or `youtube_channel_videos` (1 credit per page). Save `data.shorts` or `data.videos` as JSON, then run `yt.py ratios FILE --min 5`. Listings carry no dates, so the newest uploads look weak and old ones have had longer to grow: flag that in the report.
3. **Filter out flukes before studying anything.** Drop: news spikes tied to a one-off event (unless the format, not the event, is what Whyre would reuse); collabs or features of a famous person; compilations or re-uploads; a channel's very first video, if the median is under 100 views (the ratio is noise). Keep ≥5×. Note 3-5× as "watch list" only.
4. **Pick the top 3-6 outliers** by ratio, weighted towards Whyre fit (topics we could explain with a diagram). Fetch metadata if you need dates or a description (`youtube_video_get`, 1 credit), and the transcript (`youtube_video_transcript`, 1 credit). With no transcript, use the title, description and duration only, and say so.
5. **Extract the format** from each transcript, one card per video:
   - **Hook (0-3 s):** the exact first line, its type (question, claim, "what if", belief reversal, stakes), and what it promises.
   - **Structure:** the beats with timestamps (e.g. setup → escalation ×3 → twist → payoff), and the length of each beat.
   - **Pacing:** words per second, how often the picture changes (if visible from the description or metadata; otherwise "unknown, needs frames"), and where the re-hooks fall.
   - **Ending:** payoff line, loop, or comment ask.
   - **Packaging:** the title pattern (abstracted, e.g. "Your [object] secretly [does X]"), thumbnail text if visible, and search phrase position.
   - **Why it beat the median** (a hypothesis: what was different from the channel's normal video).
6. **Translate to Whyre** for each card: one concrete Whyre episode idea using the format, with the hook rewritten in our voice and the topic picked from the backlog or the AI strand. It must respect CHANNEL.md: no characters or faces, no share prompts (rejected by the user), no conspiracy or hype framing, every claim fact-checkable, and no copying of competitors' title formulas word for word (abstract the pattern instead).

## Output
- `research/outliers/<YYYY-MM-DD>-<slug>.md`: a table of outliers (channel, subs, format, median, views, ratio, age, title, URL), the format cards, the Whyre translations ranked by fit × evidence, and the cost (credits and units used).
- Append each new format card, deduplicated, to `research/outliers/library.md`, the running swipe file of formats. Note how many times each pattern has been seen and on how many channels. **A pattern seen on ≥3 channels is a candidate default**; propose it to the user before writing it into CHANNEL.md or the whyre-episode skill.

## Rules
- Ratios need a baseline of ≥10 settled videos. Below that, report the raw numbers and don't call anything an outlier.
- Quote transcripts in short excerpts only (hook lines, a beat or two) for analysis; never reproduce a whole script.
- Don't claim visual pacing you haven't seen. Frames need a thumbnail or video inspection, which is out of scope unless the user asks.
