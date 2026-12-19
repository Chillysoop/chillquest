# Chillquest v0.71.0 · Release E verification

## Idle and postgame

| Area | Check | Result |
| --- | --- | --- |
| Idle | Simulated tab visibility changes in Chrome for each preset and paused Idle. Checked all speed settings and the maximum simulated time in rules tests. | Only running Idle advanced. The return review survived a reload. Gear locked during review stayed locked when control returned to the player. |
| Campaign pacing | Compared full Veteran Idle runs before and after the routing change across all four classes. | The most extreme baseline bypassed a regional objective and left six optional quests unseen. The same runs with updated routing reached both regional objectives and finished with no district quests unseen. |
| Milestones | Resumed a late campaign with a long simulated absence. | Catch-up yielded at a milestone with the remaining time unused. Resuming continues from the saved position. |
| Postgame | Loaded an actual completed v0.70.0 simulation in Chrome. Checked the results action, Continue, restart, backup and Guild persistence. | The same party returned to town with gear, quest state and world seed intact. Postgame progress leaves the Guild record unchanged. |
| Activities | Used postgame states at an eligible waypoint and at a discovered entrance. | Started a contract and an expedition. Eclipse was selectable. These checks cover entry and eligibility. |
| Saving | Compared full state after loading five older campaigns at different points. Measured saves during a quiet 23-second browser session. | Exploration and nearby encounters round-tripped with matching values. Two routine writes landed 10.003 seconds apart. A page-hide event produced another save immediately. |

## Storage measurements

UTF-8 bytes of serialized campaign data with transient effects excluded on both sides. The comparison uses the same state and timestamp. Browser quota accounting can differ.

| Sample | Earlier | Compact |
| --- | ---: | ---: |
| Chapter I in progress | 138,691 | 113,868 |
| Chapter I completion | 516,687 | 308,428 |
| Chapter II early | 285,885 | 220,146 |
| Chapter II in progress | 374,447 | 275,426 |
| Act I completion | 524,992 | 351,818 |

## Regression coverage

- Passed 79 existing rules checks plus the Release E suite. Ten browser suites covered gameplay, menus, progression, movement, HUD, quest presentation, controls and updates.
- Upgraded from the previous HTML in Chrome. The campaign slots and Guild record loaded, and Content Security Policy directives matched. Reviewed release wording and checked Roadmap layouts from 320 to 1366 pixels wide.
- Tested the return panel at 375 × 812 and desktop size. The site preview also passed the return and victory checks.

## Limits

The exact report of seven unseen quests in eleven minutes did not repeat. The shortcut did. Optional content remains skippable, and different seeds or player orders can produce other results. The comparison used one fixed seed per class across two seeds. Hidden time was simulated in Chrome. Physical mobile tab suspension, tab eviction and a full postgame clear on Eclipse remain untested. Closing the page does not earn progress.
