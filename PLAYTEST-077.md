# Chillquest v0.77.0 · Boss mechanics and counterplay

## What changed

Dungeon bosses have individual counter conditions and emblems. The party can earn timed damage openings through positioning, status effects, defense or an interrupt. Boss-specific follow-ups replace shared elemental follow-ups in later Hard and Hardcore campaign dungeons. Postgame expeditions retain their selected hazard modifiers.

Road captains use distinct attack pairs. Guardian phase attacks vary across the campaign, and a timing error that disrupted commander rotations has been fixed. Some enemies still share models, attack shapes and basic actions.

The combat display separates the attack timer from the defense state, keeps urgent hazards visible and highlights a usable manual interrupt. Automatic target priorities, skill rules and action sequences recognize broken shields. Delayed ground attacks retain their warning when the hero is inside the affected area.

## Campaign trials

Each complete campaign required both chapters. The scripts used saved campaigns, accelerated decisions and a fixed retry limit. The results describe these runs only.

| Difficulty | Play style and preparation | Finished |
| --- | --- | ---: |
| Easy | Chill, opening upgrades only | 4/4 |
| Medium | Chill, regular skills and found equipment | 4/4 |
| Hard | Chill, opening upgrades only | 0/4 |
| Hard | Chill, gear review, forge, shops and tactics | 8/8 |
| Hard | Idle, automated decisions | 8/8 |

All four classes finished with developed builds. Seven of the eight developed Hard Chill runs included a defeat. No Easy run ended in a defeat. On Hard the low-interaction trials exhausted the retry limit. A scripted build can make choices immediately, which understates human decision time.

Across eight Hard Idle campaigns, 214 of 215 underground boss observations included a windup. Mean time in combat with a boss was 5.51 seconds, compared with 6.53 seconds on the same starting seeds in v0.76. Routes and loot diverged. The sample included one emergency underground withdrawal, eight underground potion decreases and no party defeats. These are observations per visit and can include returns. Human judgment is still needed on whether attack windows are long enough at high speed.

## Verification

- Checked all 22 dungeon boss identities for distinct rotations, working counter opportunities and follow-up coverage. Exercised all 12 captain combinations, six guardian phase patterns and the repeating attack pairs for all three gauntlet commanders.
- Verified that manual interrupts respect selection, range, cooldown and immunity. Tested actual keyboard interruption during a paused windup, the resulting damage opening, saved timer continuity and the automatic interrupt rule.
- Checked overlapping attack warnings, delayed ground damage, exposed-target tactics, multiple viewport widths and the compact Map button. Tested loading a v0.76 campaign, keeping three save slots and retaining Guild data and the existing content security policy.
- The initial regression run flagged exploration coverage and a faction trial. The exploration rerun passed all ten campaigns after the captain changes. The original faction hero fell before the intended encounter. Replaying that same saved state and random stream on v0.76 produced the same defeat at the same time. The faction trial now isolates each campaign seed and spends the high-level test hero’s skill points. The revised trial passed, including reload and reward checks. The original untrained party remains vulnerable to crowded patrols.

## Follow-up

Review the time spent comparing upgrades and selling spare equipment. In the next human playtest, check fast combat readability, recovery from overlapping patrols and how often players notice openings. Physical phones and tablets were not tested.
