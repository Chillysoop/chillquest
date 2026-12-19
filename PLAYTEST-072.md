# Chillquest v0.72.0 · Endgame balance

## What changed

Completed heroes now face endgame opposition at expedition entrances throughout the world. Groups can survive the opening attack, while boss health grows more slowly at higher depths. Bosses can respond to distant attackers. The selected danger changes the follow-up to a completed cast. Interruptions prevent those follow-ups.

The expedition preview separates group and boss scaling and shows the equipment tier bonus. Idle regains contract eligibility when a completed party visits town. The risk limit stays in effect. Ordinary campaign encounters, fresh Ascension starts and the original victory record retain their established rules.

## Comparison

Four Veteran campaigns generated the winning builds. The test used one campaign per class across two world seeds. An earlier set of 96 expeditions provided the comparison. The tuned sample covered 576 automated expedition attempts. Some comparisons intentionally repeat the same starting conditions.

| Maximum-depth Eclipse test | Earlier entrance | Later entrance |
| --- | ---: | ---: |
| Ranger before tuning | 5.45 s | 160.90 s |
| Ranger after tuning | 78.72 s | 70.20 s |
| Vanguard before tuning | 6.25 s | 99.92 s |
| Vanguard after tuning | 53.45 s | 52.30 s |

Values are simulated time in combat, excluding walking, decisions and loading. Same class, equipment, difficulty, danger and random seed within each comparison. Different layouts and combat behavior still affect fight length.

## Build and tactics checks

| Configuration | Expeditions completed |
| --- | ---: |
| Balanced with winning gear | 48 / 48 |
| Evasive with winning gear | 48 / 48 |
| Aggressive with winning gear | 15 / 48 |
| Aggressive with upgraded gear and defensive trait changes | 26 / 48 |
| Balanced with several gear slots empty | 28 / 48 |
| Balanced with fully upgraded gear | 48 / 48 |
| Two-hero parties | 48 / 48 |

The stance and equipment checks used the highest expedition depth on Eclipse, all classes, all danger selections and three combat seeds. The comparison changed several traits and upgrades together. It does not isolate the value of any individual upgrade.

Other checks covered 96 depth, entrance and difficulty combinations, 72 cave and dungeon runs across the map and 64 attempts with Ascension rules applied to completed builds. The Ascension checks isolated combat behavior without replaying full Ascension campaigns.

A Ranger won the fights but missed the combined Ascension objective in eight attempts. Reallocating skill points and changing the automatic casting rule earned credit in all eight repeat attempts. Median combat time fell from 108.8 to 60.3 seconds.

## Release checks

- Existing rules suite passed. The new suite checked every depth and danger combination, reward tiers, interrupts, town visits, risk limits and persistence.
- A v0.71.0 expedition completed with its old payout. New expeditions retained the selected rules and rewards after a mid-combat reload and backup restore.
- The browser upgrade preserved all three campaign slots, the Guild and the existing Content Security Policy. Browser checks covered Idle, Ascension, expedition controls, navigation and updates.
- Reviewed the expedition panel at desktop and phone widths. Roadmap checks passed from 320 to 1366 pixels.

## Limits and next playtest

These are controlled simulations, not estimates of player win rates. Balanced and Evasive remained very dependable on the tested winners. Aggressive was especially risky for ranged builds. Test whether players recognize when to change stance or equipment before increasing global difficulty. Real-device performance and extended play remain priorities for v0.73.
