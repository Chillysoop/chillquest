# Chillquest v0.64.0 · Studio playtest

## Release assessment

Gear recommendations now evaluate the hero with and without a proposed swap. The comparison uses the combat stat calculation, then estimates sustained damage, protection, recovery and shields. It also considers preferred powers, equipment effects, set bonuses and component links. Both heroes receive their own verdict.

In Chill, the player still makes the equipment decisions. Idle and automatic equipment use the same recommendation. Close exchanges of strengths for weaknesses get a Tradeoff label and do not trigger an automatic swap. Locked equipment and upgrades for either hero have additional duplicate-review protection.

## How often the choice changes

The controlled test kept each group of eight equippable items identical and varied one build input. It covered 1,920 groups and 15,360 items across all classes. Counts below measure a change in the highest-ranked item, not a success rate or drop odds.

| Input changed | v0.63 | v0.64 |
| --- | ---: | ---: |
| Mastery and capstone | 0 | 197 |
| Skill branch, leaf and rune together | 27 | 420 |
| Combat preset | 203 | 336 |
| Learned skill | 611 | 586 |

The skill-only result went down slightly. This test measures sensitivity. It does not reward a different answer when the same item remains the stronger choice.

## Combat checks

Across **304 pairs of controlled combat trials** the two alternatives used identical starting conditions, attack commands and random seeds. Each comparison averaged eight pairs. The recommended item matched the higher mean damage in all 38 tested comparisons. In the mastery-only control, one item won with the first mastery and the other won with the second. The recommendation reversed with the measured result.

These are targeted offensive checks against a single stationary opponent. They cover basic and spell attacks, critical restrictions, status effects and a mastery switch. They do not validate every enemy, group encounter, shield interaction or defensive estimate. A lock remains useful for equipment saved for a particular fight.

## Campaign checks

40 scripted scenarios across four classes. The suite used two seeds for standard, frozen-equipment, storage and Idle runs. Found-only and later-party scenarios each used one seed. Scripts answered decisions immediately.

| Scenario | Outcome |
| --- | --- |
| Standard Chill | All 8 finished. Four died once. All retreated. |
| No equipment changes after the first district | All 8 reached the two-death cutoff. |
| Found gear only, equipped at level prompts | 3 of 4 finished. One reached the eight-death cutoff. |
| Idle | All 8 finished both chapters with zero deaths. |
| Later party | All 4 finished both chapters. |
| Optional automatic storage | All 8 finished with no overflow. Seven died once. |

First-half-hour Chill pauses ranged from 14 to 20. Standard packs filled after about 42–49 simulated minutes and finished with 28–53 waiting items. Later parties had 58–139 waiting items. The remaining inventory pressure warrants a separate pacing pass. Automatic storage changes travel and encounter order, so the survival difference needs a controlled follow-up.

## Verification

- All 73 scripted checks passed across the main run and targeted reruns. New coverage includes capped resistances, disabled bonuses, manual rules, both ring slots, locked items, companion upgrades, reversible swaps, mastery and tactic changes.
- Earlier sale tests treated gear for empty slots as disposable. The revised tests verify those upgrades are protected, then exercise selling and salvaging actual spares.
- Browser checks covered separate party advice, filters, inventory, shopping, storage, duplicate review, crafting, equipment techniques, controls, combat, menus and release history. Expanded advice fit 320, 390, 820 and 1440 pixel layouts.
- A v0.63.0 browser save resumed in v0.64.0 with its appearance, progression, skills, equipment, currency, storage and tactics intact.
- Browser emulation cannot establish physical iPad performance. Automated campaigns do not replace a human review of pacing.

## Ranked follow-up

1. **v0.65 · Class equipment.** Fill the class-specific relic gaps for Ranger and Reaver. Require each proposed effect to change a meaningful combat decision and verify that the comparison recognizes it.
2. **v0.66 · Campaign pacing.** Reduce routine offers and address the volume of low-value equipment. Check long party trips and compare survival with identical gear and storage choices.
3. **v0.67 · Endgame balance.** Validate defensive advice against sustained hits and bursts. Test area attacks, movement and crowd control on optimized builds.
4. **v0.68 · Extended playtesting.** Review the clarity of close tradeoffs with human players, measure long-session performance and verify saves on real hardware.

