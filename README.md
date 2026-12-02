# The Singularity (특이점은 온다)

A text-based incremental game about the evolution of intelligence: from the first human thoughts 300,000 years ago, through the Singularity, to a universe that thinks. Its structure follows The Prestige Tree (upgrades and buyables), and every layer adds its own mechanic. Numbers grow into the tens of thousands of digits and, through Cognition, toward tetration, using [break_eternity.js](https://github.com/Patashu/break_eternity.js), which is bundled as `break_eternity.min.js`.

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
- `game.js`: game logic, with no DOM code. Sub-systems are defined with `defSys` and rendered generically by `ui.js`. `format.js`: number formatting. `story.js`: timeline and dialogue. `help.js`: the in-game Help (sub-system lists are generated from the game data). `ui.js` / `style.css`: the interface.
- `dev/opt.js`: balance bot. For each chapter it plays a grid of strategies from the same starting state and keeps the fastest. It prestiges either by gain ratio or at the best gain-per-second point, picks Canon tablets by measuring their real effect, saves up for the next one-time upgrade instead of spending everything on buyables, and starts experiments right after a Revolution. It prints the time per chapter, when each sub-system opened, and calibrated year anchors: `node dev/opt.js`. Latest run (bot, so a person will be slower): 11m / 35m / 2h54m / 1h57m / 2h28m / 2h42m / 2h42m, about 13.5h in total.
  - `START=<ch>` resumes from `dev/state_<ch>.json` (written by earlier runs), `TRACE=<ch> TSTEP=<s> LIMIT=<s>` prints a progress trace, `QUICK=1` tries only the first strategy, `OVR="<js>"` patches constants for tuning experiments (for example `OVR="G.GAIN.scale=40"`), `PICK='{"4":{"digX":[2]}}'` fixes the strategy grid of a chapter.
  - `TUNE=<ch> IDS=du3,du4,... N=3,3,... GAP=<min> [LO=<log10>]` sets the main upgrade costs one at a time: each becomes the cheapest price at which the bot needs at least N prestiges and GAP minutes after the previous upgrade (falling back below a plateau when that price would mean a long stall). It prints log10 costs to copy into `game.js`.
- `dev/audit.js`: after a full run, lists every upgrade and buyable the bot never bought (state_2 … state_8).
- `dev/diag.js <state.json>`: breaks Thought production down into each multiplier and the exponent.
- `dev/serve.js`: a small static server (`node dev/serve.js 8123`).
