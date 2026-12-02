# The Singularity (특이점은 온다)

A text-based incremental game about the evolution of intelligence: from the first human thoughts 300,000 years ago, through the Singularity, to a universe that thinks. Its structure follows The Prestige Tree (upgrades and buyables), and every layer adds its own mechanic. Numbers grow into the tens of thousands of digits and, through Cognition, toward tetration, using [break_eternity.js](https://github.com/Patashu/break_eternity.js), which is bundled in `lib/`.

**Play:** open `index.html`. The game saves automatically and keeps progressing while closed. It is available in English and Korean, with English, Korean (만·억·조) or scientific number notation.

| # | Layer | Years | Core mechanic | Sub-systems opened during the chapter |
|---|-------|-------|---------------|----------------------------------------|
| 1 | Tribe | 300,000 BCE → 3200 BCE | Split people between foraging (growth) and thinking (Thoughts) | — |
| 2 | Canon (Knowledge) | → 1440 | Permanent discoveries take effect only on the limited Canon tablets | Treasury (Gold, Wonders) |
| 3 | Experiments (Science) | → 1880 | Six challenges, five completions each; goals rise ×1.55 in orders of magnitude | Industry (Energy), Patents |
| 4 | Network (Data) | → 2012 | Metcalfe's law, Moore's law, inventions that raise the Thoughts exponent | Software (Code), Users (logistic growth) |
| 5 | Training (Compute) | → 2029 | Chinchilla-style loss curve; the best model raises the Thoughts exponent | Research Lab, Datasets, Chip Fabs |
| 6 | Mind (Intelligence) | → 2045 | I′ = r·Iᵅ with upgrades paid in Intelligence; Alignment | Nanotechnology, Mind Uploads, Simulations |
| 7 | Cosmos | → 2300 | Probes build at a steady rate, so the radius grows quadratically; distance slowdown and barriers | Colonies, Contact |

The game ends when the sphere reaches the edge of the observable universe. The Timeline tells the story through short dialogues between Nara, Kesh, and later NARA. History up to 2026 is real; after that the timeline follows Ray Kurzweil's projections.

## Development
Main concepts are from my ideas, and Claude helped me for UI designs and coding.
