# Chillquest v0.88.0 · Loot economy and progression balance

## What changed

Idle rotates automatic hunts through weaker slots. Once all eligible slots are equipped, ordinary enemies stop advancing automatic hunts. Choosing a slot or a class power restores full progress from kills. Idle uses existing town visits to store eligible spares. The emergency deposit remains available if the pack fills.

Main stats on newly rolled gear grow faster through the middle tiers. Later opening-chapter boss rewards gain equipment tiers. Routine restocks in that chapter stop at Epic. Gear comparisons count duplicate powers once and put less weight on preferred relics. Later road groups have more health on Medium and Hard and hit harder on Hard. Saved items retain their rolls. Field drop rates and experience awards were left alone.

## Matched simulations

The old build came from the v0.87.0 source archive. Each version ran the same 24 opening scenarios and eight longer ones. These are simulations with different routes and fight counts after tuning. They measure play patterns, not drop probabilities.

The opening sample used 30-minute budgets across all classes. It included simulated Chill and Idle on Medium with two seeds, plus Idle on Easy and Hard with one seed each. No backpack filled on either version. The simulated Chill group recorded ten retreats and one defeat per version.

The longer runs used Idle for each class on Medium and Hard, one seed per difficulty and up to 120 minutes per run. They stopped at the first chapter boundary.

| Across the eight longer runs | v0.87.0 | v0.88.0 |
|---|---:|---:|
| Runs reaching pack capacity | 8 | 0 |
| Highest pack occupancy | 80 | 68 |
| Longest same-slot streak among automatic hunt rewards | 27 | 1 |
| Equipment finds recorded | 910 | 741 |
| Immediate upgrade candidates | 171 | 153 |
| Automatic hunt rewards | 273 | 126 |
| Immediate upgrade candidates from those hunts | 31 | 28 |
| Hard retreats | 8 | 12 |
| Chapter clears within the budget | 7 | 8 |

Finds count gear recorded at pickup. Purchases equipped directly are outside that count. Each build scored candidates against currently equipped gear at pickup, so comparisons also reflect the change in scoring. A positive score does not establish that a person would want the item.

## Checks

- Tested empty slots, automatic rotation, locked gear, manual targeting, class powers, stored progress, shop stock, boss tiers and stable encounter scaling. Checked protection during routine deposits and the emergency fallback.
- Resumed an actual v0.87.0 browser save, compared inventory and campaign state, and checked all three save slots, Guild records and content security directives.
- Checked the automatic and player-selected explanations on a 375-pixel viewport, saved the target, and checked legacy targets for every class. Checked title updates, feature search, history and guide layouts.
- The original ten Wander simulations all discovered every settlement after tuning. Added another seed and kept the earlier scenarios and assertions. The expanded set demonstrated both complete and incomplete discovery.

## Next balance review

The automatic hunts produced fewer redundant rewards but also fewer upgrades in absolute terms. Later in the first chapter, Medium candidates rose from 18 to 20 while Hard fell from 12 to 6. All four Hard heroes finished without a defeat on both builds. Test additional seeds and human builds before increasing enemy strength further. Track which later rewards people actually keep, how soon storage fills over multiple chapters and how often players change their build. These measurements do not establish full-campaign balance, human play experience or physical device performance.

## Reproducing the sample

Use a recent Node release with module hooks. Run `node matrix88.cjs` and `node matrix88.cjs --long` in each source tree, copying the two sampler files into the earlier tree first. The sampler stays outside the shipped game.

