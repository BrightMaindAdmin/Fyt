# Hook lab v3: ep05, the second after you hit send on ChatGPT (1 Dec 2026)

**Agreed concept (30 Nov):** a slowed-down journey of the second after you hit send: your message → network → data centre → chips → the answer streams back. v2 drifted to "ChatGPT doesn't remember you", which is a different episode (kept as a backlog idea). v1 had the right concept but no astonishing payload.

**What the winning hook had that ours lacked:** Broch's hook is awe plus an astonishing, concrete number about an everyday act ("a photo… London to New York… 130 milliseconds"). The equivalent here: the amount of work done in that second. Silicon Up Close's 43× long-form shows the same device on screen ("about 13,000 years for one piece of a word", visible in the frames).

**Core fact (⚑ verify):** generating each word-piece takes roughly 2 × (active parameters) calculations. For models of ChatGPT's class that's ≥ ~10¹⁰-10¹¹ per word-piece. A person doing one sum a second for 80 years manages ≈ 2.5 × 10⁹. So **each word takes more sums than a human lifetime**, and that holds for any model above ~1-2 billion active parameters (frontier sizes aren't published, so hedge to "more than you could do in your whole life").

| # | Hook | A → B | Notes |
|---|---|---|---|
| 1 | "Every word ChatGPT types takes more maths than you could do in your whole life." | "it's just typing" → a lifetime of sums per word | strongest; robust to unknown model size |
| 2 | "You hit send. In the next second, ChatGPT does more maths than you could do in a hundred lifetimes. Let's slow that second down." | instant reply → enormous hidden work | clock format + awe; ⚑ "hundred" depends on tokens/s × size, so may need "dozens" |
| 3 | "ChatGPT answers in a second. Doing it by hand would take you longer than humans have existed." | instant → longer than history | ⚑ needs the full-answer figure (≈10¹³ sums for a short answer vs ~10¹³ seconds since H. sapiens ≈ 300k yrs ≈ 10¹³ s): plausible but on the edge, so check |

Recommended: **1** as the line, with **2's** "let's slow that second down" as the turn into the journey. Each stop then shows where that work happens (the packet, the building, the chips, one word at a time), and the ending returns to the number.

---
## Archived v2 (rejected: drifted off concept)


v1 (archived at the bottom) was rejected by the user: the hooks were clear and concrete but had **no A-vs-B contrast** (`viral-hooks` killer 4, Disinterest). v2 mines facts first.

## 1. Fact mining: A (what viewers believe) vs B (what's true)

| # | A: belief | B: true | Gap | Source / ⚑ |
|---|---|---|---|---|
| 1 | ChatGPT remembers our conversation as it goes | It's handed the **whole conversation again** every time you hit send; the model itself keeps nothing between messages. Even "Memory" is saved notes pasted back in as text. | big | ⚑ standard LLM inference is stateless; OpenAI's Memory docs. Caching reuses some computation, so say "handed", not "re-reads from scratch". |
| 2 | Long chats are fine | Very long chats hit a limit, and the earliest parts get dropped or squeezed. That's why it "forgets" what you said at the start. | big, useful | ⚑ context window limits; exact ChatGPT handling isn't published, so hedge. |
| 3 | The typing animation is cosmetic | The answer doesn't exist yet. It's produced a piece at a time and sent as it's made. | medium (the user rejected next-word as a topic, but it works as a stop) | ⚑ streaming; slight UI smoothing |
| 4 | Each AI question burns huge energy | A typical text answer is about 0.3 Wh, roughly a second of a microwave | big, contrarian | ⚑ Epoch AI (2025) ≈0.3 Wh; Altman (2025) 0.34 Wh; excludes training and long or reasoning answers. Risk: the myth-busting may read as defending AI. |
| 5 | Your question gets its own computer | Your question is processed alongside many strangers' at once, on the same chips | medium | ⚑ batching is standard; OpenAI's specifics aren't published |
| 6 | It's one computer | A frontier model is too big for one chip and is split across several working as one | medium | ⚑ standard practice for large models |
| 7 | The answer is looked up | Nothing is looked up unless it searches the web; it's generated | small (widely known by now) | — |

**Strongest facts:** #1 and #2. They're a belief reversal everyone holds, they're personal (your chat), they're visual (the whole conversation flies back each time), and they're **useful** (the viewer leaves knowing why long chats go wrong and to start a fresh one).

## 2. Lens
Obvious lens: "how ChatGPT answers." **Chosen lens: "ChatGPT has no memory of you. Every message, your whole conversation makes the trip again."** It turns the slowed-down journey (Broch format) into a repeating journey that gets heavier with every message, and the last beat pays off practical advice (start a new chat).

## 3. Hooks (levers stacked) and audit

| # | Hook | Levers | Delay | Confusion | Irrelevance | Disinterest (A→B) | True | 3 layers | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| 1 | "ChatGPT doesn't remember your conversation. Every time you hit send, it gets the whole thing again." | belief reversal + you + process | pass | pass | pass | pass: remembers → re-sent | pass ("gets", not "re-reads") | pass: chat history piling into one packet | **top** |
| 2 | "ChatGPT forgets you the moment it answers." | belief reversal + stakes | pass | FLAG: "forgets you" vs the Memory feature confuses | pass | pass | FLAG: needs a hedge | weak frame | drop |
| 3 | "Ever had ChatGPT forget what you told it earlier? Here's why." | pain + question | pass | pass | pass | FLAG: no B stated, "here's why" is a wrapper | pass | weak | rewrite → #4 |
| 4 | "Long ChatGPT chats get worse. Not because it's tired. Because you've overloaded it." | pain + contrast + you | pass | pass | pass | pass: tired → overloaded | ⚑ hedge "can get worse" | pass: chat scroll overflowing a box | **top** |
| 5 | "When ChatGPT starts typing, it doesn't know how the answer ends." | impossible claim + specificity | pass | pass | FLAG: no "you" | pass | pass | pass: cursor and blank tiles | workable |
| 6 | "Asking ChatGPT a question uses about as much power as one second of your microwave." | belief reversal + specific + you | pass | pass | pass | pass: huge → one second | ⚑ strong hedge needed | pass: microwave timer at 0:01 | **top** (but off-lens) |
| 7 | "Your ChatGPT question is answered on the same chips as hundreds of strangers', at the same time." | hidden detail + you | pass | FLAG: long | pass | pass: mine → shared | ⚑ "many", not "hundreds" | pass | workable |

## 4. Top 3 (different lever stacks)

**A. "It doesn't remember you"** (belief reversal + you + process). Recommended.
- Hook: "ChatGPT doesn't remember your conversation. Every time you hit send, it gets the whole thing again."
- First image: a chat on a phone; on "send" the *entire* scroll of messages folds into one fat packet and flies off along the wire.
- Story: slowed-down journey, repeated three times as the chat grows (packet gets heavier, trip gets slower, early messages start falling off the back). Last dab: "So when it forgets what you said an hour ago, it isn't ignoring you. It never remembered you. Start a new chat." The loop hands back to the send button.
- Shorts title: ChatGPT Doesn't Remember Your Conversation
- Long-form title: What Actually Happens When You Hit Send on ChatGPT (It Doesn't Remember You)
- Thumbnail texts: IT FORGETS YOU · EVERY. SINGLE. TIME. · NO MEMORY

**B. "Long chats go wrong"** (viewer pain + contrast)
- Hook: "Long ChatGPT chats get worse. Not because it's tired. Because you've overloaded it."
- Same video as A, entered through the pain instead of the reversal. Better for search ("chatgpt forgets"); weaker scroll-stop.
- Thumbnail texts: TOO LONG · WHY IT FORGETS · START AGAIN?

**C. "One second of your microwave"** (contrarian number)
- Hook: "Asking ChatGPT a question uses about as much power as one second of your microwave."
- A separate episode (energy myth vs reality). Strong contrast, but a hot-button topic: comments will fight over water, training costs and data centres. Only if every figure is airtight. Note as backlog.

---
## Archived v1 (rejected 1 Dec 2026)
Top 3 were: "You hit send. About a second later, ChatGPT starts typing. Let's slow that second down." / "Every question you ask ChatGPT wakes up a machine that costs about as much as a house." / "ChatGPT isn't typing slowly for effect. It's writing your answer as you watch." Diagnosis: Disinterest. They were clear and concrete but had no believed-A to overturn, except the third, which leans on a topic the user had rejected.
