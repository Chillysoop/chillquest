# Chillquest v0.76.0 · Difficulty and encounter balance

Hard and Hardcore share the same encounter tuning. Campaign caves and dungeons now carry difficulty across the chapter transition. Defended roads later in the campaign also put more pressure on strong parties. The enemy adjustments depend on campaign progress and party size. Equipping a stronger item does not make the same enemies stronger. Easy, Medium and postgame expedition combat keep their previous tuning.

## Campaign trials

Each completion required both chapters. These are seeded simulations with scripted choices, save reloads and a fixed retry limit. The game allows continued retries outside Hardcore. Results describe these builds and routes only.

| Difficulty | Play style and decisions | Finished |
| --- | --- | ---: |
| Easy | Chill, opening upgrades only | 4/4 |
| Medium | Chill, regular skills and found gear, no shopping or forging | 4/4 |
| Hard | Chill, regular gear reviews, shops, forge and tactical adjustments | 7/8 |
| Hard | Idle, automated decisions | 8/8 |

All four classes finished on each of these settings. No Easy or Medium hero fell. All seven successful Hard Chill campaigns involved defeats. One Ranger build hit the test limit. A stance change got past the initial obstacle but did not reliably finish the campaign. Three of four alternative skill plans cleared the same seed. The original plan also cleared a different seed. Skill changes affect later encounters, travel and loot, so the results cannot isolate the effect of a single skill.

One matched Hard and Hardcore Idle pair completed without a defeat and logged identical chapter times, levels, kills and inventory totals. Permanent defeat remains a separate Hardcore rule.

## Underground combat

Four matched Hard Idle starts used the same classes and world seeds on v0.75 and v0.76. The routes diverged as fights changed. Each observation is a floor visit with the boss active in combat. A return can produce another observation.

| Matched runs | v0.75 | v0.76 |
| --- | ---: | ---: |
| Boss observations | 93 | 120 |
| Mean time with a boss in combat | 2.42 s | 6.93 s |
| Observations with a visible attack windup in the simulation | 85 | 120 |
| Underground potion decreases | 0 | 6 |
| Lowest sampled lead hero health underground | 91% | 26% |

Across the wider eight-run Hard Idle sample, 208 of 209 boss observations included a windup. The lead hero reached a low of 23% health. There were eight underground potion decreases, one emergency withdrawal and no underground party defeats. Two defeats elsewhere occurred in the same run.

| Projected floor rating | Boss observations | Mean boss time | Lead health dipped below three quarters |
| --- | ---: | ---: | ---: |
| Easy | 75 | 5.68 s | 17 of 75 |
| Medium | 105 | 6.66 s | 56 of 105 |
| Challenging | 29 | 8.24 s | 18 of 29 |

Ratings were sampled at floor entry. They estimate pressure, not defeat odds. Fights lasted longer and sizable health dips became more common in the higher bands. The lowest health reading and most potion use occurred in Medium-rated fights. Ratings cannot anticipate every matchup or successful dodge.

## Regression checks

- Verified that re-engaging a group preserves injuries, that deactivating Hard removes its bonuses and that resuming a fight does not apply them again.
- Checked attack follow-ups with and without a successful counter, automated withdrawal, manual control and click orders. Saved after withdrawing, reloaded and returned by map pin. The same injured boss and floor were present.
- Rechecked town and roaming tests after narrowing the change to Hard and Hardcore. Both passed. Rechecked campaign progression, endgame, difficulty and permanent defeat.
- Resumed a v0.75 browser campaign with equipment, appearance, plans, currency and storage intact. Checked three campaign slots, the Guild, content security policy, release history and difficulty selection across desktop and narrow browser layouts.

## Next playtest

Watch human players respond to guard and follow-up warnings. Compare interrupt timing and the ability to recover from a losing build, especially with ranged heroes. Automated play cannot establish how legible a warning feels or whether a player knows which adjustment to try. Physical device testing and a fresh external playtest remain outstanding.
