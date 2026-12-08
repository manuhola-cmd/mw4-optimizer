# Battlefield 6: taking it out of Beta

Draft FPS estimate in `js/games/bf6.js` (`bf6Estimate`, `bf6Pick`). It follows the COD approach: start from the
shared GPU score and CPU cap in `js/data/hardware.js`, scale by game-specific factors, then fix those factors with
real results from #share-your-results. Right now it's built from reviewer benchmarks only, so the game stays
"(Beta)" and the estimate says it isn't tested on real PCs yet.

## How the estimate works

```
GPU fps = GPU score × 1.07 × resolution × min(2.0, tier × upscaler) × 0.9 (multiplayer)
          × 0.82 on Intel Arc, × 0.92 on 8 GB cards at 1440p+
CPU fps = Warzone CPU cap × CPU tier factor × RAM factor
estimate = min(GPU fps, CPU fps)
```

The app tries each tier from best-looking (High) to Max FPS and picks the first that holds the goal (your Hz, or
~70% of it on Visuals first), same idea as COD.

## What each number is based on

| Factor                          | Value                               | Source                                                                                                     | Status    |
| ------------------------------- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------- | --------- |
| GPU score → BF6 High 1440p      | ×1.07                               | TechSpot: 5060 Ti 16GB 94, 5070 Ti ~150, 9070 XT ~150, 9060 XT 84 (9800X3D, campaign, native)              | Reviewer  |
| Resolution                      | 1080p ×1.42, 4K ×0.55               | TechSpot 5060 Ti: Overkill 1080p ~100 vs 1440p ~70; 4K High ~50 vs 1440p 94                                | Reviewer  |
| Ultrawide resolutions           | by pixel count                      | none                                                                                                       | **GUESS** |
| Tier "max" (mostly Low)         | ×1.26                               | TechSpot 5060 Ti 1440p: Low 118 vs High 94                                                                 | Reviewer  |
| Tiers "balanced", "competitive" | ×1.12, ×1.20                        | in between High and Low                                                                                    | **GUESS** |
| Upscaler                        | Q ×1.40, B ×1.57, P ×1.75, UP ×2.09 | TechSpot 5060 Ti / 9060 XT at Overkill                                                                     | Reviewer  |
| Tier × upscaler cap             | ×2.0                                | lighter settings leave the upscaler less to save                                                           | **GUESS** |
| Multiplayer vs campaign         | ×0.90                               | PC Gamer says "about the same"; reviews tested the campaign                                                | **GUESS** |
| Intel Arc                       | ×0.82                               | TechSpot: B580 66 vs 5060 Ti ~100 at 1080p Overkill                                                        | Reviewer  |
| 8 GB at 1440p+                  | ×0.92                               | TechSpot: 4060 Ti 8GB 36% slower at 1440p High, but we already drop textures to Medium                     | **GUESS** |
| CPU cap, High tier              | Warzone cap ×1.00                   | TechSpot bot match (Empire State, 5090, 1080p Overkill): 9800X3D 192, 7600X3D 151, 5800X3D 124, 5800X ~102 | Reviewer  |
| CPU cap, Max tier               | ×1.15                               | TechSpot: mid CPUs ~140 Overkill → ~160 Low; i3-12100F +36%                                                | Reviewer  |
| CPU cap, middle tiers           | ×1.05, ×1.10                        | in between                                                                                                 | **GUESS** |
| Laptops                         | same as desktop scores              | none                                                                                                       | **GUESS** |

Weak spots to watch:

- **CPU in real 64-player Conquest.** The CPU data is a bot match. Real Breakthrough/Conquest on a full server is
  probably heavier, and that's where most mid-range PCs will be limited. This is the most important thing to test.
- **AMD vs NVIDIA.** The 9060 XT came in 11% under the 5060 Ti in BF6 though the COD scores are close, but the
  9070 XT matched the 5070 Ti. Not adjusted until we see real results.
- **RTX 4060 at 1080p High** was ~70 in TechSpot, lower than the model would say at native High. Could be VRAM. Needs
  a real test.

## Community data needed

Ask in #share-your-results. Each result is only useful with all of this:

1. GPU, CPU, RAM (GB, DDR4/DDR5, speed), resolution, monitor Hz.
2. The settings the app gave them (tier name shown in the app), or what they changed.
3. Mode and map: Conquest or Breakthrough, full 64-player server, map name.
4. Average FPS over a few minutes of a real match (not the menu or firing range), and if they can, the 1% low.
5. GPU usage in a big fight: 95–100% means GPU-limited; lower means CPU-limited. The in-game performance overlay
   shows both.

Most useful results, in order:

| #   | What                                                                               | Fixes                                         |
| --- | ---------------------------------------------------------------------------------- | --------------------------------------------- |
| 1   | Sofrito's 5060 Ti 16GB + 7800X3D, 1080p, the app's settings, Conquest               | the main anchor (×1.07 and the ×0.9 MP guess) |
| 2   | Any mid CPU (5600X, 12400F, 14400F, 9700F) in a full Conquest match, GPU under 95% | CPU cap in real matches                       |
| 3   | Same PC on Max FPS vs High tier                                                    | the tier factors                              |
| 4   | A 1440p result on a mid card (5060, 4060 Ti, 9060 XT)                              | resolution + 8 GB guess                       |
| 5   | Any AMD card                                                                       | whether AMD needs its own factor              |
| 6   | Ultrawide, Intel Arc, laptops                                                      | those guesses                                 |

## When to drop "(Beta)"

Same bar as COD: at least the main anchor (#1) plus 3–4 other PCs, with the app within about 10% of what people
measure. Then:

- set the factors from the results and remove the **GUESS** marks that were fixed,
- rename to "Battlefield 6", change the fpsSub text to "Estimate: send me your real FPS",
- add the tested card(s) to a "tested on a real PC" list like `CALIBRATED` in `cod.js`,
- update the README.

## Discord post (ready to paste)

> **Battlefield 6 FPS test 🎯** I'm calibrating the BF6 estimates in Dialed In. If you play BF6, put the app's
> settings in, play one full Conquest match, and post: GPU, CPU, RAM, resolution/Hz, map, average FPS (and 1% low if
> you have it), and your GPU usage in a big fight (in-game performance overlay). Mid-range CPUs especially 🙏

> **Test de FPS en Battlefield 6 🎯** Estoy calibrando los FPS de BF6 en Dialed In. Si juegas BF6, pon los settings
> del app, juega una partida completa de Conquest y pon: GPU, CPU, RAM, resolución/Hz, mapa, FPS promedio (y el 1%
> low si lo tienes) y el uso de la tarjeta en una pelea grande (overlay de rendimiento del juego). Sobre todo CPUs de
> gama media 🙏

## Sources

- TechSpot, Battlefield 6 Benchmark: 43 GPUs Tested: https://www.techspot.com/review/3042-battlefield-6-benchmark/
- TechSpot, Battlefield 6 CPU Benchmark: 33 CPUs: https://www.techspot.com/review/3043-battlefield-6-cpu-benchmark/
- PC Gamer, Battlefield 6 performance: https://www.pcgamer.com/hardware/battlefield-6-this-is-what-a-well-optimised-game-looks-like-in-2025
- GameGPU, 9800X3D + 5080 real matches: https://en.gamegpu.com/news/igry/battlefield-6-demonstriruet-370-fps-na-x3d-protsessorakh-v-realnykh-matchakh
