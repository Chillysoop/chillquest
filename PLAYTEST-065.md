# Chillquest v0.65.0 · Studio playtest

## Class equipment

Every class can build around tradeoffs in attack patterns, positioning, recovery and skill interactions. Focused hunts let players pursue a power while the rest of the item varies. Class filters show compatible equipment and identify missing skills. Idle and item recommendations use the same comparison model. Timing and mark uptime are estimates and can vary with enemy spacing and target selection.

## Verification

- All 74 automated rule checks passed across the main run and targeted reruns. The combat tests covered the new powers, including activation conditions, shield costs, extra targets, cooldown refunds, control immunity, and automatic skill restrictions. Focus tests covered changing targets, progress through a save and recipe compatibility.
- The equipment test rolled 8,000 items per starting class. Each class saw the entire relic pool, including equipment for other heroes. A separate 48,000-item sample yielded 5,214 stat patterns. These checks measure availability and variation. They cannot establish that every build is equally effective.
- Browser checks covered the journal, hunts, updates, item comparisons, equipment, combinations, loot and treasure. Desktop and narrow Chrome layouts were checked, with a correction for a cramped journal header. An original v0.64 save resumed in v0.65 with appearance, equipment, bag, combat plans, progress, currency and chest intact.
- Review included patch language, feature links, history and the separate planned-work section.

## Campaign results

The simulations used two world seeds, instant decisions and scripted equipment choices. They measure game time. Human sessions and physical tablet performance remain untested.

| Play style | Completed | Observation |
| --- | --- | --- |
| Chill with regular upgrades | 8 of 8 | Six heroes died at least once. All recovered. |
| Chill without further equipment changes after the opening district | 0 of 8 | Each reached the two-death stop. |
| Found gear only | 4 of 4 | A campaign stalled after a retreat. After the fix, the same run completed. |
| Idle | 8 of 8 | All completed the follow-up run as well. |
| Companion progression | 4 of 4 | All completed both stages. |
| Regular storage visits | 8 of 8 | No overflow in the opening campaign. |

A regular patrol could block the last route indefinitely. Once safe routes and a further detour have been exhausted, a recovered hero can return to a known patrol in an appropriate area. The retry grants no combat advantage. A separate slow campaign completed in 7,790 simulated seconds, beyond the older test timeout. The regression now uses the same simulation budget as the extended campaign checks.

## Next priorities

1. Reduce late inventory work. In the first 30 minutes of regular Chill, peak inventory ranged from 22 to 31 items. Every longer run eventually reached capacity without proactive storage. Make it easier to review spare equipment while keeping human control of the build.
2. Check focused hunt pacing and how frequently players find competing versions of the same power. Gather visibility and comfort feedback on a physical tablet.
3. Compare the strongest combinations in prolonged fights and across a larger set of worlds before changing balance.
