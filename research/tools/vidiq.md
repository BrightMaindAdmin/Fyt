# vidIQ for Claude: assessment (1 Dec 2026)

Sources: vidIQ's plugin repo (github.com/vid-io/vidiq-mcp, README tool table), vidIQ support "features & credits by plan", vidiq.com/claude ("free for a limited time"), Activepieces and OutlierKit 2026 guides. vidiq.com itself is blocked from this container, so pricing was not read first-hand; check it before paying.

## What it is
A hosted MCP server (`https://mcp.vidiq.com/mcp`) plus an official Claude plugin (14 workflow skills: next-video planner, trend radar, outliers/Shorts inspiration, packaging studio, retention analysis, new-upload review, competitor watchlist, comment insights, SEO, publishing). Connect via Claude.ai → Settings → Connectors → vidIQ, then sign in to a vidIQ account. No Google Cloud key needed.

## Cost
- MCP access: vidIQ says all plans (Free, Boost, Max). Marked as "free for a limited time / launch period" with no published end date.
- Credits are shared with the vidIQ web app. Research calls (keyword research, outliers, channel/video stats, search, transcripts, comments, channel analytics) ≈ **5 credits each**. Video Watch ≈ 25. Balance, bookmarks, trend categories, competitor list are free.
- Free: ~150 credits/month ≈ **30 research calls**. Boost: ~2,000/month ≈ 400 calls, ~$16.58/month billed annually. Max: reportedly 6,000 (unverified).

## What it adds that we don't have
| Capability | Us today | vidIQ |
|---|---|---|
| **Keyword search volume + competition scores** | none (autocomplete only) | `vidiq_keyword_research`: the one thing we can't get anywhere else |
| **Outliers across YouTube's whole catalogue** | only channels our searches happen to surface | `vidiq_outliers`, `vidiq_similar_videos`, `vidiq_similar_thumbnails` |
| **Our own private analytics** (retention, stayed-to-watch, traffic) | manual Studio screenshots at 48 h / 7 d | `vidiq_channel_analytics`, `vidiq_channel_performance_trends`, `vidiq-retention-analysis`, `vidiq-new-upload-review`: automates the measuring step |
| **TikTok / Instagram outliers** | none | `vidiq_instagram_tiktok_outlier_search` (we post to both) |
| Title/thumbnail scoring | hook-lab rubric | `vidiq_score_title`, `vidiq_score_thumbnail`: a model's opinion, treat as a signal, not proof |
| Transcripts, channel/video stats | TubeAlfred + free YouTube API | duplicate: keep using ours (free) |

## Risks
- Write tools exist (`vidiq_update_video`, `vidiq_social_post_publish`, thumbnail updates). They require approval of the exact change, but keep them unused: we publish by hand.
- Free tier runs out fast. Spend credits on keyword volume and the outliers search, not on things the YouTube API does free.
- Scheduled tasks (the Sunday scan) don't carry connectors, so vidIQ works only in live sessions.
- The free-access "launch period" may end.

## Recommendation
Connect it on the **Free** plan now. Use it for (1) keyword volume on titles before each upload, (2) a monthly cross-check of our outlier scan against vidIQ's catalogue, (3) pulling @whyrehq retention at the 48 h check. Upgrade to Boost only if 150 credits run out in the first month of regular posting.
