# Shot list: The AI boom started on two gaming graphics cards (how GPUs work)

9:16, 1080x1920, 30 fps. Script v3 approved by the user 29 Nov 2026 (build-it-from-scratch chain, angle A). Fact-checked and frozen for voicing; no line edits needed. Visual columns: step 3.

## Shots

| # | Line | Visual | Motion | Camera | Builds on | Caption |
|---|---|---|---|---|---|---|
| 0 | The AI boom started on two gaming graphics cards. To see why, let's build one from scratch. ⚑ | | | | | |
| 1 | Your computer's main chip, the CPU, has a few brilliant cores. Ask it to run a game, and it chokes. | | | | | |
| 2 | Every frame is two million pixels, each needing its own little sum, sixty times a second. ⚑ | | | | | |
| 3 | One at a time, your game becomes a slideshow. | | | | | |
| 4 | So you swap brilliance for numbers: thousands of simple cores, each doing one sum at the same moment. The shader cores. ⚑ | | | | | |
| 5 | But thousands of cores grabbing data at once jam like a stadium emptying through one door. | | | | | |
| 6 | So you give them their own memory, on a road hundreds of lanes wide. The video memory. ⚑ | | | | | |
| 7 | Congratulations: you've built a graphics card. And you've accidentally built something else. | | | | | |
| 8 | In 2012, researchers tried teaching an AI to recognise photos. | | | | | |
| 9 | Inside, that's just multiplying giant grids of numbers: identical little sums, exactly like pixels. ⚑ | | | | | |
| 10 | So they ran it on two gaming graphics cards. ⚑ | | | | | |
| 11 | In under a week, it beat every rival by a mile. ⚑ | | | | | |
| 12 | That moment kicked off the AI boom. ⚑ | | | | | |
| 13 | Today's biggest AIs train on tens of thousands of them. ⚑ | | | | | |
| 14 | So the chatbot on your phone mostly runs on a trick invented for video games. ⚑ | | | | | |
| 15 | Send this to the gamer who thinks their graphics card is just for games. | | | | | |

## Fact-check (29 Nov 2026)

| Claim | Lines | Verdict | Edit |
|---|---|---|---|
| The AI boom started on two gaming graphics cards | 0, 10 | **OK.** AlexNet (2012) trained on two Nvidia GTX 580 3GB consumer gaming cards; Nvidia's CEO traces deep learning's start to them. | Keep. |
| A frame is two million pixels, 60 times a second | 2 | **OK.** 1920×1080 = 2,073,600 pixels; 60 fps is the common target. | Keep. |
| Thousands of simple cores ("shader cores") | 4 | **OK.** RTX 4090: 16,384 CUDA (shader) cores, each a simple arithmetic lane, slower than a CPU core on single-threaded work. | Keep. |
| Video memory "a road hundreds of lanes wide" | 6 | **OK, literally.** RTX 4090: 384-bit GDDR6X bus, ~1,008 GB/s; a typical dual-channel DDR5 desktop is 128-bit, ~96 GB/s (~10×). | Keep. |
| An AI is multiplying grids of numbers | 9 | **OK.** Neural network training is dominated by matrix multiplication, a highly parallel workload. | Keep. |
| Under a week; beat every rival by a mile | 11 | **OK.** Trained in 5–6 days; ILSVRC-2012 top-5 error 15.3% vs 26.2% for the second-best entry. | Keep. |
| That moment kicked off the AI boom | 12 | **OK as framing.** AlexNet is "widely credited with igniting the deep learning revolution" (other factors contributed). | Keep. |
| Biggest AIs train on tens of thousands of them | 13 | **OK.** Llama 3.1 405B: over 16,000 H100s. | Keep. |
| Chatbots mostly run on GPUs | 14 | **OK with the hedge.** Most AI serving is on Nvidia GPUs; some on other accelerators (e.g. Google TPUs), hence "mostly". | Keep. |

Sources:
- [AlexNet paper (CACM)](https://cacm.acm.org/research/imagenet-classification-with-deep-convolutional-neural-networks); [Wikipedia: AlexNet](https://en.wikipedia.org/wiki/AlexNet); [Wikipedia: Alex Krizhevsky](https://en.wikipedia.org/wiki/Alex_Krizhevsky)
- [Tom's Hardware: Huang on the two GTX 580s](https://www.tomshardware.com/tech-industry/artificial-intelligence/two-gtx-580s-in-sli-are-responsible-for-the-ai-we-have-today-nvidias-huang-revealed-that-the-invention-of-deep-learning-began-with-two-flagship-fermi-gpus-in-2012)
- [TechPowerUp: RTX 4090 review (384-bit, 1008 GB/s, 16,384 cores)](https://techpowerup.com/review/nvidia-geforce-rtx-4090-founders-edition)
- [Meta: Llama 3.1 (16K+ H100s)](https://ai.meta.com/blog/meta-llama-3-1/)
