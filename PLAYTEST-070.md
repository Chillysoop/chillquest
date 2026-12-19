# Chillquest v0.70.0 · Release D verification

## Difficulty findings

I ran all four classes through both chapters in Idle, using the same two world seeds on Standard and Veteran. Every campaign finished. These are automated simulations, with choices resolved immediately.

| Result | Standard | Veteran |
| --- | ---: | ---: |
| Completed campaigns | 8 of 8 | 8 of 8 |
| Defeats | 0 | 0 |
| Campaigns using no potions | 7 of 8 | 7 of 8 |
| Longest continuous fight | 10.20 s | 12.50 s |
| Underground visits with combat | 208 | 254 |
| Easy / Medium / Challenging | 206 / 2 / 0 | 245 / 9 / 0 |
| Lowest observed remaining health underground | 91.2% | 87.6% |

A visit counts a floor or re-entry with positive combat time. These visits include repeat visits and incomplete routes. They do not represent unique dungeons. The potion check records decreases in carried potions during simulation steps.

The external report of low risk in Veteran reproduced. The exact longest fight varied by seed and class. The previous estimate ignored difficulty and used a separate curve for district, chapter and depth. The new estimate uses enemy life and damage scaling from combat, including floor depth. A controlled comparison exercised all three ratings, including an underpowered hero. No Challenging rating occurred naturally in the Idle sample, so the predictive accuracy of that label remains unverified. I left combat multipliers unchanged.

**Recommendation.** Before rebalancing Veteran, compare automatically equipped and player-managed builds on more seeds. Track whether opponents survive long enough to use their first special attack, then compare forced retreats and resource use by equipment quality.

## Release checks

| Request | How I verified it |
| --- | --- |
| 15 · Names | Checked that each reported duplicate has one remaining definition. Checked Standard and Selected on the difficulty card. Reviewed the Chilled label, points, tooltips and guide for consistent terms. |
| 16 · Progression | Opened the level card with skill and passive points and a trait available. Checked the chip and total, spent a passive point, chose a trait and switched tabs. The total decreased after each action. Closing the panel removed spent choices from the card. |
| 17 · Automation | Changed the same pause controls during play and at setup. Checked descriptions for Story & danger, Milestones and Key levels, then reloaded a campaign and verified the saved pause rules. |
| 18 · Staging | Checked first-district equipment summaries, expanded details and purchase prices. Tested automatic stops, a direct shop order, trading and returning to a previously visited service. Checked faction, caravan, contract and rune availability by district. Opened the forge at successive stages to check components, rune carving and tempering. Previously earned options stay available on return trips. |
| 19 · Difficulty | Started a Veteran campaign after changing presets at phone width. Checked suggestion timing, eligibility, damage reset, dismissal, explicit selection and persistence. Compared the entrance estimates with the runs above. |
| 20 · Guidance and wording | Checked the main objective label in the travel header, singular point wording, the chapter transition, and the corrected Guild requirement. Checked for the removed repeated backtracking log entry. The Guild wording and removed log entry were checked in source. |
| 20 · Readability | Put an order at a settlement and checked the two labels occupied different vertical positions. Tested 48 simultaneous damage values over 15 consecutive frames at two widths. Finished a chapter with lingering damage text and verified it was cleared. |
| 20 · Navigation | Tested Escape from nested inventory, shop, character, help and difficulty panels. Checked the character sheet for an obstructing toast and verified four distinct class portraits in Loot hunt. A clean visit opened the title, the Roadmap opened manually and a version upgrade displayed the update. |

## Compatibility and limits

- All 79 automated rules checks and nine browser suites passed. The release-specific browser checks also ran against the local hosted build.

- Loaded v0.69.0 data into v0.70.0 in Chrome, resumed all three campaign slots, checked equipment, stored items, build choices, currency and identity, and compared the Guild record. The update kept the same storage keys and Content Security Policy directives. Script hashes were normalized for the policy comparison.
- Checked Roadmap language, version history, search and layouts at 320, 390, 820 and 1366 pixels. Reviewed the new release entries for system-level wording and separated future work from shipped features.
- Narrow-screen checks ran in desktop Chrome at phone viewport sizes, including 375 × 812. Physical touch devices were not tested. The external tester’s exact save was unavailable. Isolated cases used reconstructed states. The original timing of combat-text crowding and toast overlap was not independently reproduced.

