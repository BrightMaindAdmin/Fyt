# History channel (working title TBD)

Started 6 Dec 2026 on branch `claude/history-channel`. Separate channel from Whyre; reuses the Whyre animation pipeline (`remotion/`, iso kit, ElevenLabs voice, sound pass).

## Concept
- **Long-form history.** Each video is one historical moment told from the POV of an ordinary member of the public, not the generals, kings or famous names.
- **The hook is the overlooked detail:** what daily life, logistics, smells, costs, rules and small consequences looked like for someone living through it. Things viewers would never think to ask about.
- **Animated**, using the Whyre motion-graphics skills (isometric scenes, diagrams, maps, flows), not stock footage or AI-generated photoreal imagery.

## Decided (6 Dec 2026)
- **Narration: second person.** "You sell fish on Cheapside." The viewer is the ordinary person.
- **Runtime: 10–14 min**, 16:9. About 1,500–2,000 words voiced.
- **Sourcing:** every claim has a source in `history/episodes/<NN>/SOURCES.md` before the script locks. Composite people ("you") are clearly a device; every event, law, price and place they meet is real and cited.
- **Look: NOT the Whyre style.** Reference: "Comment Quest" (which channel to confirm), but more realistic, possibly trialling 3D. Settled by a style test (ep01 NOTES.md).
- **Episode 1: the Black Death, as a London market trader.**

## Still open
1. Channel name and handle.
2. Which look wins the style test.
3. Era/region scope for episodes 2–5.
4. Shorts strategy: 2–3 vertical cuts per long video, as on Whyre.

## Tools available (checked 6 Dec 2026)
- Remotion (existing), `@remotion/three` 4.0.548 on npm (React Three Fiber inside Remotion) for real 3D.
- Gemini image models through the proxy (`gemini-3-pro-image`, `gemini-3.1-flash-image`) for painted background plates.
- Free 3D asset sites (Poly Haven, Kenney, Quaternius) are **blocked** by the network policy; 3D scenes would be built in code (timber-frame houses, stalls, carts are simple shapes) unless a host is allowed.
- If plates look realistic, YouTube may require the "altered or synthetic content" label. Fine for a recreation, but decide it on purpose.
