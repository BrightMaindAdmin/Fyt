# Shot list: Ep06, "Every word ChatGPT types takes a lifetime of maths"

9:16, 1080x1920, 30 fps. Script v1 (draft, awaiting the user's approval), 1 Dec 2026. 227 words ≈ 76 s.
Concept (agreed 30 Nov): slowed-down journey of the ~2 s after you hit send. Hook: hook-lab v3 #1 + "let's slow it down" (chosen by the user 1 Dec). Structure: Broch Builds' clock journey (research/outliers/2026-11-30-whyre.md, F1). Plant: the first word (line 8) → paid off as "every single word" (line 9) and the closing line. Loop: the last line hands back into line 0.

| # | Clock | Line | Beat | Connector | ⚑ facts to check |
|---|---|---|---|---|---|
| 0 | — | Every word ChatGPT types takes more maths than you could do in your whole life. So let's slow it down. | hook (awe number) → turn | — | per-token compute ≈ 2 × active params ≥ 10¹⁰; human lifetime at 1 sum/s ≈ 2.5 × 10⁹ |
| 1 | 0.00 s | Zero seconds. You hit send, and your phone chops your message into little word-pieces. | stop 1 | — | tokenisation: does it happen on the phone or on the server? (probably the server; may need "your message is chopped") |
| 2 | | But your phone can't answer it. So the pieces race off as flashes of light, down glass cables, to a building full of computers. | stop 2 | but / so | fibre carries the data for most of the trip (Wi-Fi/cell first hop) |
| 3 | ~0.05 s | Hundredths of a second later, they arrive. But yours isn't the only one. Thousands of messages land here every second. | stop 3 | but | network latency tens of ms; ~2.5 bn prompts/day (OpenAI via Axios, Jul 2025) ≈ 29k/s worldwide, across many data centres, so "here" needs care |
| 4 | | So your question gets bundled with strangers' questions, and they're all worked on together, on the same chips. | twist 1 | so | batching is standard practice for LLM serving |
| 5 | | But the model is too big for any one chip. So it's split across several, working as one. | twist 2 | but / so | model parallelism across GPUs |
| 6 | | Now the maths. To pick just one word, it multiplies tens of billions of numbers. | re-hook (~45%) | — | "tens of billions" needs ≥5 bn active params; frontier sizes unpublished |
| 7 | | Do that by hand, one sum a second, and you'd die of old age before you finished the first word. | the hook made concrete (wry line) | — | 10¹⁰ s ≈ 317 years ✓ if ≥10¹⁰ |
| 8 | ~0.5 s | Under a second in, the first word lands on your screen. But the rest of the answer doesn't exist yet. | plant | but | time to first token for standard (non-reasoning) models, usually under 1 s |
| 9 | | So that word is added to everything so far, and the whole model runs again. For every single word. | mechanism | so | autoregressive generation (caching skips recomputing the old words, so the model still "runs again" per word) |
| 10 | | That's why it types. It isn't an effect. You're watching the answer being made. | reveal | — | streaming (a little UI smoothing) |
| 11 | ~2 s | So a short reply is more sums than a hundred of your lifetimes. All done in about two seconds. | payoff (number returns) | so | ~100+ tokens × ≥1 lifetime each; reply speed for a short reply |
| 12 | | Every word, a lifetime of maths. | last line → loops to line 0 | — | — |

Optional ending under test (ep03 tried a one-word comment ask): not included; add "Comment MATHS if…" only if the user wants it.
