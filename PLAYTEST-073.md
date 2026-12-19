# Chillquest v0.73.0 · Extended playtesting

## Results

All 16 simulated campaigns completed both chapters across four classes and four world seeds. The test covered about 47.5 hours of simulated campaign time. Automated Chill decisions included spending points, changing equipment and managing spare items. Decision time and unattended time in a real browser will differ.

| Coverage | Result |
| --- | --- |
| Chill | All eight runs finished. Two campaigns recorded defeats and recovered. |
| Idle | All eight runs finished without a defeat. |
| Active | Four half-hour movement tests completed with 3,600 orders and 120 reloads. Separate browser tests covered targeting, attacks, the controls tour and town interactions. |
| Postgame | Four completed saves ran for three more simulated hours each with regular reloads and backup checks. Follow-up trials exercised repeat contracts with different risk limits. |
| Regression tests | 82 gameplay suites and 11 browser suites passed. Additional checks covered tab conflicts, upgrades, input bursts and sustained playback. |

## Defects reproduced and fixed

- **Postgame exploration.** All four completed campaigns eventually paced between two nearby spots after mapping the trail network. All four affected saves resumed travel across the world after the fix. No map reset was needed.
- **Idle contracts.** Fully mapped routes could miss the town visits needed to renew repeat hunts. Tests confirmed repeated town visits and new expeditions and relic hunts. Idle declined a selected hunt above its risk limit until that limit was raised.
- **Conflicting saves.** Closing an older tab could overwrite a newer campaign or recreate a deleted slot. The older tab now stops and can export its progress. Browser testing covered resuming the newer version, exporting and reading the older copy, deletion and leaving other slots alone. This protects local saves in the same browser profile. It does not synchronize devices or merge edits.
- **Movement and target input.** Every order used to write the full save and rebuild unrelated controls. In a paused browser test on a large postgame save, three bursts of 24 movement orders took 170, 134 and 128 ms before the change and 50, 28 and 26 ms after it. Median processing time fell from 134 to 28 ms per burst. The test verified the last order saved when leaving the page. These are synthetic input timings on the test machine. They do not measure display latency or frame rate.
- **Phone controls.** The resume button overlapped the combat switch at 375 pixels wide. The revised layout passed touch and bounds checks at 375, 820 and 1366 pixels during two minutes of continuous 3× playback. Reload succeeded without page errors.

## Compatibility and scope

A campaign created in the previous release resumed with the same hero, appearance, gear, builds, inventory, currency, stash and progress. All three campaign slots and the Guild record survived the upgrade. The single-file download retains the existing security policy. The title, release notes, feature search, previous release history and separate roadmap were checked along with narrow layouts.

Testing used automated simulation and desktop Chrome with touch emulation. Active was tested in focused sessions. A full human-controlled clear, physical phone and tablet performance, Safari behavior and long-term browser memory use remain unverified.

## Recommended follow-up

Measure time spent on decisions in human Chill sessions and check touch comfort on actual devices. Compare Idle survival with human builds at matched difficulty before tuning combat. These results alone do not establish that the campaign needs a global difficulty increase.
