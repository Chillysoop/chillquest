# Chillquest · v0.59.0 internal verification

The release changes combat presentation and the campaign HUD. Target decisions and shield events have no persistent fields. Reopening a save recovers the live target and remaining defense, without replaying a transient block.

- Ran the full automated suite, including contact geometry, threat order, manual selection, targeting priorities and shield state. Repeated focused tests after the layout refinements.
- Replayed v0.58.0 mid-fight saves from every class with the same random streams in both versions. The complete serialized states matched after 4,000 simulation steps per class.
- Reviewed crowded combat, normal and reduced motion, active enemy support casts, moving projectiles, manual control and timed defenses in the standalone build. The narrow display gives the primary timer priority over location information. Secondary floating labels may still pass behind controls near the edges of the viewport.
- Checked version rollover, roadmap and feature search on narrow and wide screens. Verified new campaign entry and return to title over local HTTP. WebKit touch emulation passed across graphics settings. No physical device testing.

## Recheck

```sh
npm ci
node build.cjs
node roadmap.cjs
npm test
node check.cjs feedback-title feedback-browser
node check.cjs opening33 bosses-browser
node check.cjs updates-title updates-browser
```

Earlier playtest reports are archived under docs/history.
