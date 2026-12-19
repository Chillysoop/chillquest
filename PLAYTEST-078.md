# Chillquest v0.78.0 · Equipment decisions

## What changed

Inventory now separates estimated upgrades from other ways to change a build. The shortlist checks both heroes, both ring slots, held gear and filtered items. A locked item or equipment slot is excluded. The player still chooses each swap. The estimate cannot account for every enemy or play style.

Equipment comparisons show gained and lost bonuses before a purchase or swap. Manual duplicate review protects close tradeoffs and alternative active techniques. Each row shows the payout and expands to compare the spare being kept. Rare items can be excluded together.

## Comparison with v0.77

The same merchant inventory produced 38 eligible duplicates in each build. Measured from the top to the bottom of the review panel with the item rows collapsed in v0.78, the scrollable content changed as follows.

| Browser viewport | v0.77 | v0.78 | Reduction |
| --- | ---: | ---: | ---: |
| 1366 × 812 | 5,653 px | 3,192 px | 44% |
| 375 × 812 | 8,815 px | 3,463 px | 61% |

These measurements describe the panel height, not the time a person spends choosing gear. The scripted sale retained all Rare pieces and credited the exact payout for the remaining selections.

## Playtest results

- All four scripted Hard Chill campaigns finished both chapters with regular equipment and tactics decisions. Each had at least one defeat. No campaign reached full inventory in this sample. The scripts used the existing automated test policy for gear choices and exercised manual duplicate review at counters.
- Browser checks covered the upgrade reminder, full and filtered packs, held items, equipment for both heroes, locked rings, comparison without equipping, saved swaps, pinning, and shop and forge review. Checked widths down to 320 px.
- A v0.77 campaign resumed with its appearance, gear, inventory, progress, plans, currency and storage. Separate campaign slots, the Heroes’ Guild record and the content security policy passed compatibility checks.
- One Idle simulation exceeded its original time limit. With the same seed, v0.77 and v0.78 reached the same point at the cutoff and finished about 49 simulated seconds later. The test now allows more time. All 87 rules suites passed across the main run and targeted reruns.
- Equipment checks exposed an early comparison warning and pin action hidden inside collapsed details. Both now stay visible. Browser trials for advanced equipment controls were moved to the appropriate unlock stage.

## Next validation

Measure how quickly new players notice build alternatives and understand the first gear comparison. Check whether they can distinguish a higher estimate from a better match for their tactics. These tests used automated desktop browsers with responsive layouts. Human decision time and physical phone or tablet performance remain unmeasured.

