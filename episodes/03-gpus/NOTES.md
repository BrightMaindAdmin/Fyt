# NOTES: ep03 How GPUs work

## Status
- Stage: angle chosen (29 Nov 2026). Next: research (TubeAlfred if enabled, then the deep-research skill for the fact-check), then script for the user's approval.

## Decisions
- Topic: how GPUs work, inserted as ep03 of the AI run (user's choice; GPUs are why modern AI is possible, so it extends ep02's audience).
- **Angle A, hidden origin (chosen by the user over a split test):** title "The AI Boom Started on Two Gaming Graphics Cards"; cold open "The AI boom started on two gaming graphics cards."; thumbnail text "2 GAMING CARDS". Line 0 must make this promise; the payoff explains why a gaming card was the right tool.
- Rejected for this episode: B paradox ("16,000 cores, each simpler than your laptop's processor"), C scale ("millions of sums per frame"), D stakes (Nvidia as most valuable company: ranking changes monthly), E question ("why does AI run on graphics cards?"). B is the best spare for a later test.

## Facts already checked (29 Nov 2026, first pass; confirm in the fact-check)
- AlexNet (2012) trained 5-6 days on two Nvidia GTX 580 3GB gaming cards; split across both because it didn't fit one card's memory. Sources: https://en.wikipedia.org/wiki/AlexNet ; original paper https://helios2.mi.parisdescartes.fr/~lomn/Cours/RNVO/AlexNet12.pdf
- Nvidia marketed the GeForce 256 (1999) as "the world's first GPU"; the term existed earlier (3Dlabs 1997). Sources: https://blogs.nvidia.com/blog/first-gpu-gaming-ai ; https://computer.org/publications/tech-news/chasing-pixels/nvidias-geforce-256
- RTX 4090: 16,384 CUDA cores, each a simple arithmetic lane; slower than a CPU on single-threaded work, far faster on parallel matrix maths (AI's core operation); modern AI work mainly on Tensor Cores.
- Avoid: GPU counts for GPT-4 (rumours only, never confirmed by OpenAI). Llama 3 405B: about 16K H100s (Meta paper) if a scale number is needed.

## Resume here
Start a new session (so TubeAlfred loads if the user enabled it) and say: "Use the whyre-episode skill to continue ep03 (GPUs) from episodes/03-gpus/NOTES.md."
