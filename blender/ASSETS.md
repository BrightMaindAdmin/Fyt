# Blender assets

## robots-proof (1 Dec 2026)

No downloaded assets. Everything in `robots-proof/build_scene.py` is built by the script, so nothing needs credit:

| Element | How it's made | Licence |
|---|---|---|
| Probe (Juno-like: hex bus, dish, three long solar arrays, amber status light) | Blender primitives, built in the script | Ours |
| Earth, Mars, Jupiter | Procedural shaders (noise and colour ramps; Jupiter's bands come from a distorted ramp) | Ours |
| Starfield and space background | Voronoi world shader | Ours |
| Sun disc and bloom | Emission sphere and the compositor Glare (Bloom) node | Ours |

Tool: Blender 5.3.0 (GPL; its output belongs to us).

If we upgrade the probe to NASA's Juno model (NASA 3D Resources, public domain) or the planets to Solar System Scope textures (CC BY 4.0, credit required), list each one here with its source URL and licence before it goes into a render.

## Fact check for the beat

- **Sunlight at Jupiter ≈ 1/27 of Earth's.** At the mean 5.2 AU, inverse square gives 1/5.2² = 1/27.0. Jupiter's distance swings between about 4.95 and 5.46 AU, so the real range is roughly 1/25 to 1/30. NASA rounds it to "25 times less" ([NASA Science: Juno](https://science.nasa.gov/mission/juno/)). The scene scales the sun lamp from 6.0 to 6.0/27.
- **Juno's arrays.** There are three arrays, each about 9 m by 2.65 m ([JPL Jupiter Orbit Insertion press kit](https://www.jpl.nasa.gov/news/press_kits/juno/facts/)). Power at Jupiter is about 500 W in most NASA material ([NASA Science](https://science.nasa.gov/mission/juno/), [JPL: Crazy Engineering](https://www.jpl.nasa.gov/videos/crazy-engineering-flying-solar-to-jupiter/)), against about 14 kW at Earth's distance. The JPL press kit gives about 400 W and NASA's paper model about 450 W, so say **"about 500 watts"** or **"a few hundred watts"** on screen, never an exact figure.
