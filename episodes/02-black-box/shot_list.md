# Shot list: Nobody fully knows how AI works, not even its makers

9:16, 1080x1920, 30 fps. Script approved by the user 29 Nov 2026; fact-checked and frozen for voicing the same day (3 line edits, below). Real cut points come from `remotion/src/ep02/vo.ts` once voiced. Visual columns: step 3.

## Shots

| # | Line | Visual | Motion | Camera | Builds on | Caption |
|---|---|---|---|---|---|---|
| 0 | The people who build AI can't fully explain how it works. Here's why. ⚑ | | | | | |
| 1 | Normal software is written line by line. | | | | | |
| 2 | Every rule, typed by a person. | | | | | |
| 3 | AI isn't made like that. | | | | | |
| 4 | It's grown. ⚑ | | | | | |
| 5 | You start with billions of numbers, set at random. ⚑ | | | | | |
| 6 | Show it some text. It guesses the next word. | | | | | |
| 7 | Wrong? Every number gets nudged, just a tiny bit. ⚑ | | | | | |
| 8 | Repeat that across trillions of words. ⚑ | | | | | |
| 9 | Nobody decides what any number means. | | | | | |
| 10 | Training finds that on its own. | | | | | |
| 11 | So what's actually in there? | | | | | |
| 12 | Open it up, and it's just numbers. Billions of them. | | | | | |
| 13 | No rules. No labels. Nothing a person can read. | | | | | |
| 14 | Even a single "neuron" reacts to lots of unrelated things, ⚑ | | | | | |
| 15 | like Korean text, academic citations and web traffic, all at once. ⚑ | | | | | |
| 16 | So researchers built a decoder. | | | | | |
| 17 | It untangles those signals into millions of separate ideas. ⚑ | | | | | |
| 18 | One of them lit up for the Golden Gate Bridge. ⚑ | | | | | |
| 19 | Turn it up, and the AI started saying it was the bridge. ⚑ | | | | | |
| 20 | It's a start. | | | | | |
| 21 | But even on simple questions, they can only trace a fraction of what's going on. ⚑ | | | | | |
| 22 | And how those ideas combine into an answer is still mostly a mystery. | | | | | |
| 23 | So when an AI tells you something, | | | | | |
| 24 | even its makers can't fully trace why. ⚑ | | | | | |
| 25 | Remember: it wasn't built. It was grown. ⚑ | | | | | |

## Build blocks

(step 3)

## Fact-check (29 Nov 2026)

| Claim | Lines | Verdict | Line edit |
|---|---|---|---|
| The people who build AI can't fully explain how it works | 0, 24 | **OK.** Anthropic's CEO (April 2025): people outside the field are often surprised "that we do not understand how our own AI creations work". Anthropic's circuit-tracing work (March 2025): "even on short, simple prompts, our method only captures a fraction of the total computation". | Keep. |
| AI is "grown", not built | 4, 25 | **OK.** Chris Olah (Anthropic co-founder) is "fond of saying" generative AI systems "are grown more than they are built" (quoted in Amodei's essay). Olah: training turns an objective directly into a network; "there was never anything like source code in the middle". | Keep. |
| Training starts from billions of random numbers | 5 | **OK.** Model parameters are randomly initialised; current models have billions (e.g. Llama 3: 8B to 405B parameters). | Keep. |
| Wrong guess → every number nudged a little | 7 | **OK as a simplification.** Gradient descent adjusts all trainable parameters by small amounts each step (some changes are near zero). | Keep. |
| Trillions of words | 8 | **OK.** Llama 3 was pretrained on over 15 trillion tokens (about 11 trillion words). | Keep. |
| A single neuron reacts to unrelated things | 14, 15 | **OK with an edit.** Anthropic, *Towards Monosemanticity* (Oct 2023): one neuron in a small model responds to "academic citations, English dialogue, HTTP requests, and Korean text". "Computer code" was loose: HTTP requests are web traffic. The example is from a small test model; polysemantic neurons are also found in large ones. | "like Korean text, computer code and academic citations" → "like Korean text, academic citations and web traffic". |
| Decoder untangles signals into millions of ideas | 16, 17 | **OK.** *Scaling Monosemanticity* (2024) trained sparse autoencoders ("dictionary learning") on Claude 3 Sonnet with up to about 34 million features. | Keep. |
| A Golden Gate Bridge feature; turned up, the AI said it was the bridge | 18, 19 | **OK.** Amplifying the feature made Claude claim to be the physical bridge ("Golden Gate Claude", public demo May 2024). Caveat (not needed on screen): the feature is clearly bridge-specific mainly at high activation. | Keep. |
| Only a fraction has been decoded | 21 | **Sharpened.** The paper says its features are incomplete; the 2025 tracing work says even on simple prompts it captures only a fraction of the computation. | "But they've only decoded a fraction of what's in there." → "But even on simple questions, they can only trace a fraction of what's going on." |

Sources:
- [Dario Amodei, "The Urgency of Interpretability" (Apr 2025)](https://darioamodei.com/post/the-urgency-of-interpretability); [TechRepublic coverage of the quote](https://www.techrepublic.com/article/news-anthropic-ceo-ai-interoperability/)
- [Anthropic, "Tracing the thoughts of a large language model" (Mar 2025)](https://www.anthropic.com/research/tracing-thoughts-language-model)
- [Anthropic, "Towards Monosemanticity" (Oct 2023)](https://transformer-circuits.pub/2023/monosemantic-features/)
- [Anthropic, "Scaling Monosemanticity" (2024)](https://transformer-circuits.pub/2024/scaling-monosemanticity/); [LessWrong commentary on the bridge feature](https://www.lesswrong.com/posts/zzmhsKx5dBpChKhry/comments-on-anthropic-s-scaling-monosemanticity)
- [Chris Olah on Wikipedia ("grown")](https://en.wikipedia.org/wiki/Chris_Olah); [Olah talk, FAR.AI](https://far.ai/events/sessions/chris-olah-looking-inside-neural-networks-with-mechanistic-interpretability)
- [Meta, Llama 3 (15T+ tokens)](https://ai.meta.com/blog/meta-llama-3/); [The Llama 3 Herd of Models](https://ar5iv.labs.arxiv.org/html/2407.21783)
