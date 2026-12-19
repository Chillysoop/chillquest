# Chillquest v0.80.0 · Idle intelligence

## What changed

Idle compares each candidate against the eligible heroes’ current builds, including both ring slots. It equips the largest estimated improvement first, then checks the remaining gear again. The same rule applies at the town chest. The estimate considers skill choices and bonuses but cannot predict every fight or guarantee the best combination of all items.

Idle defers swaps that cost health during a fight. It considers imminent hits, shields, potion reserves, cooldowns and the active tactics before retreating. Explicit retreat settings and the existing limits on escape still apply. Reserved gold is excluded from supply-trip planning.

The return review lists changes to equipped gear and counts retreats. Pinned effects take priority among spare finds. Items deposited during the session can still be locked from the review. The hidden-tab limit remains 30 simulated minutes. Closing the game does not earn progress.

## Matched hidden-tab simulations

Each version ran eight 30-minute Idle simulations. Each class ran on Medium and Hard using the same starting seeds across versions. Autonomous decisions can lead to different routes, drops and subsequent fights.

| Measure | v0.79 | v0.80 |
| --- | ---: | ---: |
| Median finishing level | 10 | 10 |
| Total town visits | 64 | 61 |
| Visits to prepare for a threat | 29 | 26 |
| Median enemies defeated | 157.5 | 154 |
| Defeats | 0 | 0 |
| Spares offered for review | 24 | 24 |

This sample shows fewer preparation trips and similar median leveling. It does not establish a survival advantage. A separate test verified that a late potion, a disabled heal and a ready heal led to different retreat decisions.

## Campaigns

All four classes completed both chapters in full automated runs with periodic save and reload checks. The tests used default campaign settings and regular Idle controls. Full campaign timings exclude human decisions and browser rendering.

Four additional Hard runs on the same world seed, one per class, also finished without a defeat. Two matched v0.79 Hard runs also finished undefeated. This flags a possible difficulty issue across versions. More seeds and human play are needed before changing encounter balance. No enemy balance changes were made in this release.

## Regression checks

- All 89 gameplay suites passed across the main run and targeted reruns. Two earlier ring tests assumed first pick for the lead hero or an empty companion slot. The revised tests isolate the locked-slot case and check which worn ring gives the larger upgrade. Separate checks cover shared gear, overflow, vault access, deferred health loss, gold reserves and stored finds.
- Browser checks covered the opening, settings, gear comparisons, duplicate sales, the return review, taking control, postgame access and release history. The review restored after reloading. Active, Chill and paused Idle did not advance in the background.
- A v0.79 campaign resumed with its equipment, appearance, inventory, currency, storage, progression and tactics. The campaign slots, Guild record and single-file security policy passed compatibility checks.
- Tested the layout in desktop browsers with widths down to 320 pixels. Physical phones, tablet performance and human play sessions were outside this automated sample.
