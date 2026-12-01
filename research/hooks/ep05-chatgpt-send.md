# Hook lab: ep05, what happens after you hit send on ChatGPT (1 Dec 2026)

**Promise:** by the end you'll know where your message physically goes, what does the work, and why the answer arrives one word at a time.

⚑ Facts each hook relies on (all go to fact-check before voicing):
- F1: the first words usually appear within about a second for standard (non-reasoning) models; this varies with load and model.
- F2: these models run on multi-GPU servers; an 8-GPU server costs very roughly $250-400K. UK average house ≈ £270-290K (ONS). The exact hardware behind ChatGPT isn't published, so say "machines like".
- F3: the answer is generated a token at a time and streamed as it's made (the UI smooths it a little).
- F4: providers batch many users' requests on the same chips (standard practice; OpenAI's specifics aren't published).
- F5: one typical text query is about 0.3 Wh (Epoch AI 2025; Altman 2025). The old "10× a Google search" figure is outdated.
- F6: consumer ChatGPT's data-centre location isn't published, so no "crossed an ocean" claims.

## 12 hooks, scored (0-2 each: Stop · Concrete · You · Visual · True · Payable; any 0 = weak)

| # | Type | Hook (first line) | S | C | Y | V | T | P | Total | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Slowed-down clock | "You hit send. About a second later, ChatGPT starts typing. Let's slow that second down." | 2 | 2 | 2 | 2 | 2 | 2 | **12** | strong |
| 2 | Slowed-down clock | "There's one second between hitting send and the first word. Here's everything in it." | 2 | 2 | 1 | 1 | 2 | 2 | 10 | strong |
| 3 | Comparison gap | "A Google search and a ChatGPT answer look the same. One uses ten times the power." | 2 | 2 | 1 | 2 | **0** | 2 | 9 | **out** (F5: outdated figure) |
| 4 | Comparison gap | "Your question and a stranger's answer are being worked out on the same chip, right now." | 2 | 1 | 2 | 1 | 1 | 1 | 8 | workable |
| 5 | Impossible claim | "When ChatGPT starts typing, it hasn't written the rest of its answer yet." | 2 | 1 | 1 | 2 | 2 | 2 | 10 | strong |
| 6 | Impossible claim | "Every word ChatGPT types is a guess." | 2 | 1 | 0 | 1 | 1 | 2 | 7 | weak (0; also the next-word topic you rejected) |
| 7 | Belief reversal | "ChatGPT isn't typing slowly for effect. It's writing your answer as you watch." | 2 | 1 | 2 | 2 | 2 | 2 | **11** | strong |
| 8 | Naive start | "To answer you, ChatGPT first chops your message into little pieces." | 1 | 1 | 2 | 2 | 2 | 1 | 9 | workable |
| 9 | What happens in between | "You hit send. Words appear. In between, your message went to a building full of chips." | 2 | 1 | 2 | 2 | 2 | 2 | 11 | strong |
| 10 | Stakes / scale | "Every question you ask ChatGPT wakes up a machine that costs about as much as a house." | 2 | 2 | 2 | 2 | 1 | 2 | **11** | strong (hedge "machines like") |
| 11 | Hidden detail | "That blinking cursor on ChatGPT isn't decoration. Watch what it's waiting for." | 2 | 1 | 1 | 2 | 2 | 1 | 9 | workable |
| 12 | Stakes for you | "Hitting send on ChatGPT costs someone money. Here's where it goes." | 2 | 1 | 2 | 1 | 2 | 1 | 9 | workable |

Three-layer check on the top 3: all can show the hook in the first frame on mute (stopwatch, house next to server, cursor with blank tiles).

## Top 3 (pick one)

**A. The slowed-down second** (type: clock; evidence: Broch Builds 3,975×)
- Hook: "You hit send. About a second later, ChatGPT starts typing. Let's slow that second down."
- First image: phone with the send button lit; stopwatch at 0.000 s; the amber wire leaves the phone.
- Shorts title: What Happens in the Second After You Hit Send on ChatGPT
- Long-form title: What Happens After You Hit Send on ChatGPT (How AI Answers, Slowed Down)
- Thumbnail texts (Test & Compare): ONE SECOND · SLOWED DOWN · WHERE IT GOES
- Body: a clock and stops (phone → network → data centre → GPU server → tokens stream back). The plant: "notice the cursor", paid off as token-by-token. Loop: end on the next word arriving at 1.0 s, which hands back to "You hit send".

**B. The house-priced machine** (type: stakes/scale; evidence: impossible-claim cousin, shirusekaii 23×)
- Hook: "Every question you ask ChatGPT wakes up a machine that costs about as much as a house."
- First image: iso house and iso server rack side by side, same-size price tags.
- Shorts title: Your ChatGPT Question Runs on a Machine Worth a House
- Long-form title: The Machine That Answers Your ChatGPT Question (How AI Works)
- Thumbnail texts: COSTS A HOUSE · FOR ONE QUESTION? · 8 CHIPS
- Payoff twist: you share it. Batching means thousands of people's questions run on it at once (F4), which is why it's free to you.

**C. It hasn't written it yet** (type: belief reversal)
- Hook: "ChatGPT isn't typing slowly for effect. It's writing your answer as you watch."
- First image: chat bubble with the cursor, future words as empty dotted tiles.
- Shorts title: ChatGPT Isn't Pretending to Type
- Long-form title: Why ChatGPT Types One Word at a Time (How AI Answers)
- Thumbnail texts: NOT AN EFFECT · NOT WRITTEN YET · WATCH IT THINK
- Risk: it drifts towards the next-word-prediction topic you rejected as not gripping.

**Recommendation: A.** It's the strongest evidence-backed format, it scores 12/12, and it carries B's house-priced machine and C's typing reveal inside it as two of its stops. That gives you three hooks' worth of surprises in one video.
