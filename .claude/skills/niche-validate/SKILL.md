---
name: niche-validate
description: Validate a YouTube niche (or Whyre's current one) with evidence that it is being watched right now, by finding young channels in it and measuring views per day of channel life, then scoring the three gates (100 videos? watched now? monetisable?) to a GO / NARROW / PIVOT verdict. Use when choosing or re-checking a niche or sub-niche, or before committing a run of episodes to a new strand.
---

# Niche validation

Method: step 1 of `research/reference/celtic-5-step-method.md`. **A young channel pulling many views per day shows that viewers want the subject, because nobody knows the channel's name yet.** Read `CHANNEL.md` first, so you know what Whyre's niche and strands are.

## Data sources (check first)
1. **YouTube Data API** (preferred, free): `python3 tools/research/yt.py ...`. The proxy injects the key for `www.googleapis.com`. Test with `python3 tools/research/yt.py channels @whyrehq`. An HTTP 400 `API_KEY_INVALID` means no key is saved: tell the user (see "Setting up the key" below) and fall back to 2.
2. **TubeAlfred MCP** (paid credits, about 26 left on 30 Nov 2026). Every result shows `credits_remaining`. Costs: search 1, channel_about 1, a channel's shorts/videos page 1 (~30-48 items, **no dates**), videos_batch **1 per video**, transcript 1. Budget a full validation at **≤15 credits**. Stop and report when 5 are left. Never use videos_batch just to get dates.
   - Save each result's `data` to `research/niche/<date>-<slug>/raw/` and do the maths with `yt.py age FILE` or `yt.py ratios FILE`, never in your head.

## Steps
1. **Define the niche and 2-4 sub-niches to test separately.** For Whyre the defaults are: (a) everyday tech, how it works; (b) AI explained in plain English; (c) robotics and electromechanical. Write 4-6 seed queries per sub-niche, phrased the way viewers search. Use `youtube_search_suggest` (1 credit) on 1-2 stems to get real phrasings, e.g. "how does", "why does my", "how ai".
2. **Discover channels.** Per seed query: `yt.py search "<q>" --shorts --days 90 --out .../search-<n>.json`, then again with `--long`. Each search costs 100 API units, and the daily quota is 10,000. TubeAlfred instead: `youtube_search_query` with `type` shorts/video, `upload_date` month or year, `sort` popularity. If the combined filters come back empty, drop `upload_date`.
3. **Profile the channels.** `yt.py channels <ids...>` gives the creation date, age, subs, views and **views/day of life**. Tag each channel as **young** (≤365 days old) and **very young** (≤180 days).
4. **Check that the young winners are really in the niche.** Look at their top 10 titles. Drop channels that just share a keyword (compilations, kids' content, reaction channels, re-uploads or clips of other creators).
5. **Score the three gates** (thresholds are provisional; adjust after the first two runs and record the change here):
   - **Watched now:** PASS if ≥3 young channels in the sub-niche each average **≥5,000 views/day**, found through ≥2 different seed queries. STRONG if any very young channel averages ≥20,000/day. FAIL if the only big channels are more than 3 years old.
   - **100 videos:** list the topic inventory, made of the CHANNEL.md backlog + autocomplete phrasings + topics the young channels have already proved. PASS at ≥100 distinct topics that fit the promise "one invisible mechanism made visible". Count them; don't estimate.
   - **Monetisable:** PASS if (i) long-form is working for young channels in the niche (≥1 young channel with a long-form median ≥10K views), since the YPP 4,000 hours come only from long-form; (ii) the audience is adult/general, not made-for-kids; (iii) obvious sponsor categories exist. Any RPM figure is an assumption: label it as one, or cite a source.
   - **Whyre fit** (extra gate): can the winning formats be made in house style (2D/iso motion graphics, no characters, no faces, fact-checked)? A niche that only works with faces or 3D cutaways fails here.
6. **Verdict per sub-niche:** **GO** (all gates pass), **NARROW** (passes only in a narrower slice; name the slice), **PIVOT** (fails on watched-now or monetisable). Rank the sub-niches.

## Output
`research/niche/<YYYY-MM-DD>-<slug>.md`:
- Verdict table: sub-niche × gate (PASS/FAIL + the number behind it) → verdict, ranked.
- Young-channel table: channel, handle, age, subs, views/day, the format (Shorts/long), what they actually make, one example title.
- What the young winners have in common: topic choice, format and length, packaging. These are leads for `outlier-finder`.
- Risks and unknowns: thin samples, assumptions, any credits or API units used.
- **Next move:** which channels to feed into `outlier-finder`.

Add a dated line to CHANNEL.md under "Competitor notes" only when the user agrees with the verdict.

## Setting up the key (one-off, by the user)
Google Cloud console → a project → APIs & Services → Library → enable **YouTube Data API v3** → Credentials → Create API key → restrict it to the YouTube Data API v3. Save it as a network secret for host `www.googleapis.com`, header `X-Goog-Api-Key`, with no prefix (Claude can open the secure form with `request_credential`). Never paste the key into chat or into a file. The free quota is 10,000 units/day: a search costs 100 units, and a channel or a batch of 50 videos costs 1.

## Rules
- Report numbers with their source and date. No claims about search volume (neither source exposes it).
- Self-reported creator numbers (such as the Celtic article) are anecdotes, not benchmarks.
- Don't treat one viral video as a channel trend: views/day of life can be one hit. Check the median with `outlier-finder` before calling a channel "proof".
