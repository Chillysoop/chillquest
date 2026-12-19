# Chillquest · v0.60.1 · Internal verification

## Scope

Optional equipment techniques, reaction sources, targeting, skill descriptions, gear comparisons and saved builds. Skill automation derives a temporary setup. Manual choices remain per class and per party member. Prior loadouts restore standard behavior. No campaign migration or extra decision pause.

## Combat and progression

The controlled Chill benchmark used the existing campaign driver with the world and simulation seed set to 441. After each gear decision the test constrained the weapon base to the indicated family and recalculated stats before the next simulation tick. The off-hand preference was Second wind when equipped. Other upgrade decisions followed the normal scripted player. All runs finished the first campaign.

| Class | Crossfire | Alternating current | Concentrate |
| --- | --- | --- | --- |
| Vanguard | 8208 s, 1 down | 4734 s, 0 downs | 5748 s, 1 down |
| Arcanist | 5460 s, 1 down | 4761 s, 0 downs | 4963 s, 0 downs |
| Ranger | 7862 s, 2 downs | 6404 s, 0 downs | 6559 s, 0 downs |
| Reaver | 5198 s, 1 down | 5937 s, 1 down | 5697 s, 2 downs |

Times include travel. Combat random draws diverge, changing discovery, loot and routes. These are viability checks. A larger sample with matched encounter layouts is needed to estimate relative strength. Watch recovery frequency on fast weapons and late-game melee group damage.

## Regression coverage

- Replayed a saved v0.60.0 fight per class with manual build control and matching random streams. The full serialized states matched after 4,000 steps per class.
- Tested individual casts, mark placement and consumption, dual cooldown refunds, presentation of modified skill branches, manual orders, default Auto sequencing, full-group conditions, class changes, party leadership and old loadouts in diversity-test.mjs.
- Some full exploration runs exceeded old test deadlines. Longer diagnostics confirmed completion, including an Idle route taking 10,352 simulated seconds. Allowed 12,000 seconds for full-survey tests and retained the traversal and completion assertions. Extended the Wander seed set to include a missed settlement under the changed combat timing.
- Verified browser controls and narrow layouts, previous campaigns, skill swaps, tactical warnings, reduced motion, combat effects, reloads, release history, search, updated downloads and local hosted startup. Physical iPad input and hardware performance remain untested.

## Next

v0.61 covers movement transitions, environmental animation and adaptive audio. Recheck extended build performance during endgame tuning and the broader playtest.
