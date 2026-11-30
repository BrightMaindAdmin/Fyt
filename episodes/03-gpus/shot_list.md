# Shot list: Ep03, "A student with two gaming cards beat the best AI labs" (how GPUs work)

9:16, 1080x1920, 30 fps. Script v5 (story-led, hook 1) approved 30 Nov 2026; voice v5 (eleven_v3 + tags) approved 30 Nov 2026, 60.4 s.
Times are from `remotion/src/ep03/vo.ts`. No people are drawn (DESIGN §1): "the student" is his PC in a bedroom cutaway; companies are named in plain text, never logos.

## New kit for this episode (`remotion/src/ep03/kit.tsx`)
- `GpuCard`: iso graphics card (PCB slab, cooler shroud, two fans that spin, gold bracket edge); `open` reveals the die: a grid of tiny cores that light amber individually.
- `Cpu`: iso chip with 4 big cores on its top face.
- `Room`: iso bedroom cutaway (two walls, floor, window with night sky, desk, PC tower with side panel showing two cards).
- `Lab`: tall iso building block with lit window grid and a label plate.
- `PhotoTile`: small framed line icon (cat, car, dog, cup, bird, mushroom...) for the ImageNet wall.

## Shots

| # | Time | Line | Visual | Motion | Camera | Caption key |
|---|---|---|---|---|---|---|
| 0 | 0.0–9.4 | [curious] In 2012, a student with two gaming graphics cards in his bedroom [excited] beat the best AI labs on Earth. [lowers voice] What he found still runs every chatbot you use. | **Frame 0:** a GpuCard fills the stage, fans spinning, cores flickering amber through a scan-band window. Hook title in the top band + source tag. "In his bedroom": pull back, the card drops into the PC in a tiny bedroom Room (window, night). "Best AI labs": three giant Labs rise on the right, dwarfing the room. "Beat": amber beam from the PC, the labs' windows go dark one by one, a shake. "What he found…": a wire runs from the PC to a ChatBubble ("Hi! How can I help?") that pops lower right. | continuous scene, no hard cuts (ep02 rule) | push-out 1.0→0.55 on "bedroom", drift; small punch on "beat" | *two gaming graphics cards* / *beat* / *every chatbot* |
| 1 | 9.9–13.3 | The contest: teach a computer to recognise a million photos. | Banner card "IMAGENET CHALLENGE · 2012"; a wall of PhotoTiles floods in row by row, zooming out to thousands; counter "1,000,000 PHOTOS". | whip in from shot 0 | pull-out across the wall | *a million photos* |
| 2 | 13.6–17.2 | The big labs hand-wrote the rules: edges, shapes, textures. | One cat PhotoTile enlarged; a hand-written CodePanel types three rules; on each word an overlay draws on the cat: edges (amber edge lines), shapes (circles/triangles fitted), textures (hatch patches). | rules type on in sync with words | slow push on the cat | *hand-wrote the rules* |
| 3 | 17.5–23.8 | [intrigued] He tried something wilder: a neural network that teaches itself. But that takes hundreds of quadrillions of tiny sums. | The rules panel crumples away; a layered neural network (5 columns of nodes) grows; signals pulse forward and back ("teaches itself"). "But": zoom into one connection, it splits into tiny "×" "+" sums that multiply across the screen; counter to "≈ 470 QUADRILLION SUMS". | network grows left to right; sums multiply exponentially | push into a connection on "But" | *teaches itself* / *quadrillions* |
| 4 | 24.2–27.9 | A normal processor does those sums a few at a time. That could take months. | Cpu with 4 big cores; a queue of sum tokens snakes off screen; tokens go in 4 at a time. "Months": a calendar flips pages fast (JAN→…→MAY). Callout ① *CPU*. | queue crawls; calendar flips on the word | slight orbit | *a few at a time* / *months* |
| 5 | 28.3–32.6 | But a gaming card has hundreds of tiny cores, built to colour millions of pixels at once. | Whip to the GpuCard; scan band opens it: the core grid (16×32 = 512). "Colour millions of pixels": a game frame (iso landscape in pixels) above it lights in one flash, every core amber at once. Callout ② *Shader cores*. | core grid ripples on, then all at once | push in on the grid | *hundreds of tiny cores* / *at once* |
| 6 | 33.0–36.7 | [realising] And a neural network? Same job: millions of identical little sums. | The pixel frame morphs into the neural network's NumberGrid; the same cores light in the same all-at-once flash. | morph on "Same job" | hold + drift | *Same job* |
| 7 | 37.2–40.8 | So he ran it on two gaming cards. Six days later, it was ready. | Back to the Room: two cards slot into the PC, glowing. Window cycles night/day six times; day counter DAY 1…6; Stamp "READY". | day/night cycles on "Six days later" | return to the hook framing (callback) | *two gaming cards* / *six days* |
| 8 | 41.1–43.6 | [excited] It made 40 percent fewer mistakes than the runner-up. | Bar chart, "MISTAKES (TOP-5 ERROR)": runner-up 26.2% tall bone bar, his 15.3% short amber bar; "-40%" bracket slams in. | bars grow; bracket on "40 percent" | punch-in on the bracket | *40 percent fewer* |
| 9 | 44.0–50.5 | Google bought their tiny startup. His teammate co-founded OpenAI. And Nvidia became one of the most valuable companies on Earth. | Three iso slab tiles drop in turn, each on its name, plain-text labels: "GOOGLE BUYS THEIR STARTUP · 2013", "TEAMMATE CO-FOUNDS OPENAI · 2015", "NVIDIA · ONE OF EARTH'S MOST VALUABLE COMPANIES" with a rising amber line chart. | each tile lands with a spring on its word | pans down the stack | *Google* / *OpenAI* / *Nvidia* |
| 10 | 50.9–57.2 | [lowers voice] Because every chatbot you use still runs on his trick: thousands of tiny cores, doing sums at once. | The ChatBubble from shot 0 returns; the scan band opens it: behind it a data-centre rack of GpuCards, rows of thousands of cores lighting all at once (callback to shot 5). | pull back to reveal rows | slow pull-out | *every chatbot* / *at once* |
| 11 | 57.7–60.3 | Comment GPU if that just clicked. | The frame-0 GpuCard alone, centred, fans slowing; "COMMENT *GPU*" big in Anton; close down to dark. | fans slow, fade | still drift | COMMENT *GPU* |

## Blocks
- **Block 0**: shot 0 (cold open).
- **Block 1**: shots 1–4 (the contest and the problem).
- **Block 2**: shots 5–8 (the gaming-card answer and the win).
- **Block 3**: shots 9–11 (what followed, payoff, comment ask).

## Fact-check (script v5, 30 Nov 2026)

| Claim | Lines | Verdict | Source |
|---|---|---|---|
| Two GTX 580 cards, 5–6 days of training | 0, 7 | OK | AlexNet paper |
| Trained in his bedroom at his parents' house | 0 | OK as reported (secondary sources only) | IEEE Spectrum; Wikipedia: AlexNet |
| "Beat the best AI labs on Earth" | 0 | OK as shorthand (top university and corporate computer-vision teams) | ILSVRC 2012 results |
| About a million photos | 1 | OK (≈1,000 images in each of 1,000 categories, 1.2M training images) | AlexNet paper |
| Rival entries hand-designed features (edges, shapes, textures) | 2 | OK (2012 runner-ups used SIFT/Fisher-vector style hand-engineered features) | ILSVRC 2012 |
| Hundreds of quadrillions of sums | 3 | OK, estimate: ≈1.4 GFLOP/image × 3 × 1.2M × 90 epochs ≈ 4.7×10¹⁷ | from the paper |
| A normal processor "could take months" | 4 | OK hedged (GPU implementation reported tens of times faster than CPU) | cuda-convnet / paper |
| Gaming card has hundreds of tiny cores | 5 | OK (GTX 580: 512 CUDA cores) | Nvidia spec |
| 40 percent fewer mistakes | 8 | OK (15.3% vs 26.2% top-5 error = 42% fewer) | AlexNet paper |
| Google bought their startup (DNNresearch, March 2013) | 9 | OK | U of T news; TechCrunch |
| His teammate co-founded OpenAI | 9 | OK (Ilya Sutskever, 2015) | public record |
| Nvidia one of the most valuable companies on Earth | 9 | OK (3rd, ~$3.8T, 17 Nov 2026) | Reuters via The Star; Cointelegraph via RootData |
| Chatbots run on thousands of tiny cores doing sums at once | 10 | OK as framing (GPUs and similar parallel accelerators like TPUs) | — |

Sources:
- [AlexNet paper (CACM)](https://cacm.acm.org/research/imagenet-classification-with-deep-convolutional-neural-networks); [NeurIPS PDF](https://papers.nips.cc/paper/4824-imagenet-classification-with-deep-conversutional-neural-networks.pdf)
- [IEEE Spectrum: AlexNet source code](https://spectrum.ieee.org/alexnet-source-code); [Wikipedia: AlexNet](https://en.wikipedia.org/wiki/AlexNet)
- [U of T: Google acquires DNNresearch](https://www.utoronto.ca/news/google-acquires-u-t-neural-networks-company); [TechCrunch](https://techcrunch.com/2013/03/12/google-scoops-up-neural-networks-startup-dnnresearch-to-boost-its-voice-and-image-search-tech)
- [The Star / Reuters, 11 Nov 2026](https://www.thestar.com.my/tech/tech-news/2026/11/11/microsoft-tops-nvidia039s-market-cap-for-first-time-since-june-2025); [RootData](https://www.rootdata.com/news/834764)
