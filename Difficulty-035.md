# Chill difficulty and encounters

The test asks whether new equipment matters even when the player keeps investing skill points. Each road has fixed enemy stats. The game never scales them to the hero’s gear score, level or death count. The first road remains an introduction. The second captain hits harder across presets. Chill also strengthens regular patrols after the first district and adds pressure at later gates.

## Campaign results

The automated test used one hero at a time and the standard Chill decisions. It spent skill points in both runs. The regular run equipped improvements, bought items and used forges. The comparison equipped found items at level-ups in the opening district, skipped paid upgrades throughout, and stopped changing gear after the first district. That run ends at the second death.

| Seed | Regular runs won | Regular deaths by class | Districts visited by the second death with gear frozen |
| --- | --- | --- | --- |
| 441 | 4 of 4 | 0, 1, 0, 0 | 6, 3, 3, 6 |
| 71 | 4 of 4 | 0, 2, 3, 0 | 3, 3, 4, 3 |
| 182 | Comparison only | — | 3, 6, 3, 3 |

Class order is Vanguard, Arcanist, Ranger, Reaver. All eight regular campaigns reached the end after visiting nine districts. Each backed away from at least one dangerous patrol. Eight of twelve heroes with early gear died twice by their third district. All twelve did so by their sixth. These are small, scripted samples. The two-death limit does not establish that a build could never win.

A separate six-seed test held both gear and skill points. All 24 heroes fell before clearing the first gate, then cleared it after upgrading and retrying. The encounter tests also check that a moving quill can miss after a reload, runners break contact and return, a brood produces a bounded group without extra loot, and five overlapping enemies separate.

## Reproduce from the work directory in PowerShell

```powershell
node skirmish-test.mjs
node challenge-test.mjs --sample
node chill-test.mjs 441
node chill-test.mjs 71
$env:CHILL_FREEZE_GEAR = '1'
node chill-test.mjs 441
node chill-test.mjs 71
node chill-test.mjs 182
Remove-Item Env:CHILL_FREEZE_GEAR
```

In a human playtest, watch whether the first retreat suggests a useful equipment or tactics change. Check that the cyan lane gives enough time to sidestep a frost quill and that melee heroes can still reach runners in narrow terrain.
