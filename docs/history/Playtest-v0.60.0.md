# Chillquest · v0.60.0 internal verification

## Release scope

The existing exploration and generation work shipped together in v0.57. Tactical changes followed in v0.58 and combat feedback in v0.59. This pass covers visual and motion design. Build diversity is next and remains separate from presentation changes. Keep region and class expansion on hold until long-session exploration, progression and readability have been reviewed.

## Checks

- Ran 66 automated scripts during development and repeated targeted geometry, placement, campaign and browser checks after visual revisions. Corrected a scenery seed reference that caused a render exception in the first candidate.
- Replayed saved v0.59.0 fights for every class. Identical seed streams gave equal serialized state after 4,000 simulation steps per class.
- Sampled all weapon forms for distinct poses and inventory art. Checked material swatches, bow reset, repeated pose sampling, defensive reactions, gaze, bounded strike geometry and empty frames.
- Checked neighboring grove separation and pause resets, landmark geometry before and after interaction, desktop and portrait inventory and campaign loading. Four paused field samples in desktop Chromium used 61–81 draw calls. These are spot samples, not hardware frame rate measurements.
- Ran four automated campaigns of 12,000 steps each. The heroes covered 11–17 overworld grid cells at 12 world units per cell. One route never approached a planned new grove. Regional prop and verge artwork also covers routes without groves. Tracking a nearby location is only a proxy for seeing an object. An uninterrupted human viewing session is still needed to judge pacing and curiosity.
- Tested the release dialog, version rollover, planned work, patch search, narrow layouts and new game flow. Tested touch in emulated WebKit. No physical iPad run.

## Recheck

```sh
npm ci
node build.cjs
node roadmap.cjs
npm test
node check.cjs motion-title motion-browser
node check.cjs feedback-title feedback-browser
node check.cjs opening33 bosses-browser
node check.cjs updates-title updates-browser
```

Earlier verification records are under docs/history.
