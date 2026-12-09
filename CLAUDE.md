# Whyre project
- Research: `niche-validate` (is the niche watched now?) then `outlier-finder` (≥5× formats on small channels). Maths in `tools/research/yt.py`; outputs in `research/`. Hooks, titles and script beats: `hook-lab` (bank in `research/hooks/bank.md`). TubeAlfred credits are scarce: prefer the YouTube Data API.
- Making a video: use the `whyre-episode` skill (`.claude/skills/whyre-episode/SKILL.md`). House style: `DESIGN.md`. Channel: `CHANNEL.md`. Each episode: `episodes/<NN-slug>/` (`NOTES.md` = resume point).

# Model routing for build work
Main session should run on Opus (`/model opus`). Route each build step by difficulty:
- **Routine and well-specified** (renders, installs, moving or renaming files, mechanical edits, applying a given change, running checks): delegate to the `builder` agent (Sonnet).
- **Hard** (new geometry or animation logic, SVG/iso-kit maths, layout and composition judgement, debugging unclear failures, anything the builder already failed once): do it directly on Opus, or spawn an agent with `model: opus`.
- If unsure, treat it as hard. A builder retry costs more than doing it right once.
- Always inspect the output yourself (screenshots, frames) before calling a visual step done.

# Comment Quest post packs (Stefan, standing rules, 9 Dec 2026)
- Titles, captions, descriptions, pinned comments, replies and covers never reveal anything from the episode, including what the end choice is (no option names, no "which X does he take?"). Only "watch to the end" + "comment your pick". The cover is an opening frame, never the end card.
- Votes are decided by the MOST COMMENTS for a pick (one per person, both platforms added), not the most likes.

# Comment Quest art (Stefan, 8 Dec 2026)
- Every object is built from many shapes: layered parts, shading, highlights, small details. The more detail the better. This applies to all new art going forward.

# Voices (Stefan, standing rule)
- Every ElevenLabs voice uses `eleven_v4`, on every project (Whyre, Comment Quest, the book). `tools/el.py` enforces it. Never v3 or v2. To change pace, time-stretch the finished line with ffmpeg atempo (keeps the pitch).
