# Chillquest v0.63.0 · Studio playtest

**Decision**   Ready for a human playtest. Prioritize gear advice and the number of decisions per minute before adding more item types. Keep automatic storage optional until we understand its impact on survival.

## What changed

- Corrected a weapon assignment error that sent the unrestricted portion of main-hand rolls to Vanguard regardless of the current hero. Preserved deliberate cross-class drops and existing items.
- Added All spares as an optional automatic town storage rule. It moves surplus gear into the shared chest without selling it. Existing playthroughs keep their current setting. Idle retains its own trading policy.
- Fixed upgrade protection when the equipped item is locked. Tested both party members, saved kits, pins, locks, pending reviews, keepsakes, reloading during a trip and conservation of every item ID.
- Fixed waiting loot staying in overflow after equipping into an empty slot.
- Corrected early departures during local errands and premature progression while Explore All still had known branches to visit.
- Restored missing conversation portraits and fixed Arcanist color changes under headwear. Prior saves use the corrected appearance with their existing settings.

## Campaign outcomes

40 automated scenarios across four classes and two world seeds. The later party and found-equipment comparisons each used one seed. About 76 hours of simulated gameplay across 52 chapter results, including repeated starting conditions. The scripts answered prompts immediately. Times measure simulated play and exclude player deliberation. These are small, controlled comparisons.

| Play style | Result | What to investigate |
| --- | --- | --- |
| Chill with regular upgrades | 8 of 8 finished. All retreated and 4 died once. About 78–111 minutes to finish. | Preserve the need to invest in gear. The script made 19–28 swaps per run. |
| Chill with equipment frozen after the opening district | All 8 reached the two-death test cutoff. Skill spending continued. | Gear matters. This cutoff does not prove these runs were impossible to finish. |
| Found gear at level prompts, no paid upgrades | 2 of 4 finished. The other 2 reached the eight-death cutoff. | Separate missed upgrade opportunities from item supply in the next test. |
| Chill with All spares | 8 of 8 finished. 6 died at least once, with 11 deaths total. | The reference group had 4 deaths. Travel, encounter order and later equipment also changed, so the cause is unresolved. |
| Idle | 8 of 8 completed both chapters with no deaths. | Verify whether the low risk feels appropriate. Automated decisions do not test the enjoyment of watching. |
| Chill with a later companion | 4 of 4 finished both chapters. | Shared packs ended with 64–149 waiting items without automatic storage. Test a full party with the optional rule next. |

### Attention and storage

In the first 30 simulated minutes, regular Chill produced **16–21 pauses** with a median of 17. Offers accounted for 4–10. The pack peaked at 20–30 items. No baseline run filled during that interval.

All eight regular campaigns eventually filled their packs after roughly 39–49 minutes, despite duplicate reviews at available counters. They finished with 21–58 items in overflow. With All spares enabled, the peak carried count was 34–37, the chest held 35–71 items and every campaign ended with zero overflow. Storage postpones sorting. It does not reduce how much loot the game creates.

## Item depth

The controlled generator sampled 48,000 normal items, balanced across class, progression, slot and quality. It reached all 13 weapon types, 19 rolled stats across 5 groups, 90 combinations of maker, trigger and effect, 12 set positions and 28 relics. There were 5,214 distinct sets of rolled stat names. Another 22,880 targeted boss rolls reached all 66 signatures across 22 pools. These are coverage tests. They do not estimate natural drop frequencies or the number of viable builds.

The regular relic table contains 17 shared entries, 6 specific to Vanguard and 5 specific to Arcanist. Ranger and Reaver each have zero exclusive entries in this table. Both still have distinct weapon types and class mechanics. This is the clearest content gap.

### Do different builds prefer different items?

Each of 1,920 groups contained eight equippable items in the same slot, tier and quality. Each group was ranked repeatedly for the same class and equipment. Only the listed build input changed. This tests the game's recommendation score. Actual damage, survivability and human preferences can differ.

| Input changed | Groups where the highest-ranked item changed |
| --- | ---: |
| Learned skill | 611 |
| Tactics preset | 203 |
| Skill branch, upgrade and rune together | 27 |
| Mastery path and capstone together | 0 |

The comparison used one pair of alternatives per input for each class. A mastery can affect real combat even though it had no influence on the top pick here. This matters because automatic storage also uses upgrade scores. Players should lock situational gear they intend to keep.

## Character customization and controls

- Checked all four classes and three identity presets. Changed one appearance option at a time and compared model geometry and color after backup restoration. All 1,020 checks passed after the hair fix. This verifies model differences, not every possible combination or visibility under every helmet.
- Tested 160 skill progression and restoration cases, including mutually exclusive paths, upgrades, runes, passive choices, mastery, refunds and loadout recovery. These are progression paths, not independently balanced endgame builds.
- Browser checks covered creation, naming, cosmetic changes in play, visible equipment, rings, filters, comparison, loadout restoration, forging, camera controls, manual mobility, touch aiming, direct orders, Idle toggling, speed persistence, combat presentation, the campaign ending, archive and fresh starts.
- An original v0.62.5 browser save resumed in v0.63.0 with class, appearance, equipment, bag, currency, skills, tactics and storage intact. The new rule stayed off. The eight standard Chill runs also exercised 251 simulated reloads.

## Performance and limits

A 70-second local web test in desktop Chrome emulated a touch tablet at triple speed. It advanced about 206 seconds with no page errors. Four requested music clips loaded successfully. Sampled geometry counts ranged from 96 to 139 and textures stayed at 3. A short timing sample reported 99 draw calls, 7 ms median and 8 ms at the 90th percentile. This is a software-rendered diagnostic, not a hardware frame-rate guarantee or a long memory test.

Release notes, search, history and the offline roadmap were checked alongside the player guide. Layout checks included 320, 390, 820 and 1366 pixel widths. Physical iPad performance, listening comfort, long-term save growth, full manual campaigns and human pacing still need hands-on evaluation.

## Ranked update recommendations

1. **Make gear advice respond to mastery and skill choices.** Compare actual skill output, resource use and damage prevention with the proposed swap. Explain the largest tradeoff in a short line. Verify the direction of each recommendation against paired fights, including genuine sidegrades. Avoid changing rank simply to make builds appear different.
2. **Reduce repeat interruptions.** Keep first-time and consequential choices. Group routine offers in the journal after the first presentation. Track time between interruptions and missed opportunities during a human session.
3. **Test long-run inventory and survival together.** Replay matching encounters with identical gear and different storage rules. Check which items get stored before a build change. Add a review of recent deposits and test party storage across more seeds before considering a default change.
4. **Fill gaps in class-specific relics.** Start with Ranger and Reaver effects that change targeting, positioning or ability timing. Verify at least two competitive builds per class with distinct choices. Preserve shared items and cross-class finds.
5. **Validate the experience on real devices.** Run a full manual campaign, a longer tablet soak and a listening session. Check response during crowded fights, control comfort and transitions between exploration and combat.

### Human playtest priorities

Start a fresh Chill campaign. Note the first interruption you would skip, the first gear comparison you distrust and the first time the hero seems to ignore an obvious destination. When the pack starts filling, try All spares and check whether you miss any stored gear. Include one return to a saved build and one manual takeover. These observations will resolve decisions the simulations cannot.

