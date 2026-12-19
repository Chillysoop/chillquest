# Chillquest v0.84.0 · Combat and equipment verification

## What the external measurements mean

- The attack skill takes 6.4 seconds before Focus. With 4 Focus the starting timer is 6.4 / 1.04 or about 6.15 seconds. The selected area and repeat upgrades leave this unchanged.
- A critical basic hit with Conduct or a Quickening trigger during the cooldown removes one second. In separate controlled tests, either trigger produced the reported 5.40 and 5.15 second timings. These are cooldowns after refunds. Time between attacks can also include movement, targeting and tactic delays. The tester’s exact source remains unknown without their build or a trace.
- Equipment automation is independent of combat automation. In 12 seeded Chill starts on each build with eight purchases and 30 seconds of simulation, default settings produced zero automatic swaps. Enabling Auto equip produced swaps in all 12 starts on each build. Half included a reload. The new game log recorded replacements and empty-slot fills. Earlier messages could be pushed out of the short HUD history in a single tick. No proof of a bypass of manual equipment settings.

## Checks

- Repeated the combat and equipment tests against the archived v0.83.0 source and the release candidate. Tested live refund updates on hover and the skill header. Refund history is session-only and resets on a reload. Ongoing timers still save normally.
- Compared the stat contributions with the calculated totals for all four classes across Easy, Medium and Hard. Checked 22 expandable stat rows, cancelling bonuses, and a 375 by 812 browser viewport. Tested the training numerator and cap.
- Verified a later-district backpack card shows three stats and a verdict. Expanded Details to inspect the full item. Verified the shop price stays at the top and checked early-game progression, shop and forge layouts.
- Checked the merchant preference after save and resume. The control run paused at a roadside shop, town shop and town forge. The new preference stopped only at the forge.
- Debug mode is opt-in through ?debug=1. Filter the browser console for [Chillquest]. Timestamps are simulation seconds. Cast values show committed cooldowns for hero skills. Hit events include damage, with absorbed or applied amounts where relevant. Heal events show actual recovery after caps. Shield grants show resulting shield strength, blocks show damage absorbed. Gear triggers include a unit and source. Static stat modifiers belong on the character sheet. No debug records are uploaded or included in saves.
- Confirmed logging stays off without the query flag. Exercised all requested event types with representative effects. This is not exhaustive coverage of every possible item interaction.
- Upgraded all three campaign slots and the Guild from v0.83.0 in Chromium and checked the unchanged content security policy directives. Reviewed player release wording, feature search, archived notes, and narrow layouts. No physical phone test or external player save was available.

## Reproduction

Run node audit84.mjs for the simulation checks. A path to an extracted v0.83.0 source directory as the first argument runs the baseline comparison. Run node check.cjs review84 audit84-browser after building for browser checks. Run node upgrade84.cjs with the previous HTML file as its argument for migration checks.

