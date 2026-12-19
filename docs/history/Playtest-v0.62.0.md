# Chillquest v0.62.0 · Internal verification

## Scope

Postgame expedition trials are opt-in during campaign replay. Entry still requires physical discovery and proximity. Contract risk includes every selected guard. Standard runs keep the old rules and original item roll sequence. Trial counters share a party clock, with eligibility saved on the active contract. Results settle on the existing guarded vault payout. Earned depth records persist separately from the replay map. The original campaign, its ending and the ordinary replay path have no new requirements.

## Checks

- Ran the full suite of 69 automated simulation and validation scripts. Rechecked the changed paths separately during polish. Release checks include continuity and language rules. Manually reviewed the current changes and schedule. Archived the previous release intact.
- Compared v0.61.0 mid-expedition saves with the prior engine for each class. With the same random seed, continuing the same standard run to completion produced identical serialized states.
- ascent-test.mjs checks campaign eligibility, idle limits, an aborted attempt, a mid-run reload, counters and timing, combinable guards, ordinary fallback loot, focused inscriptions, repeat payouts and replay retention. Its high-power loadouts isolate mechanics and are not representative of the difficulty curve.
- Ran an additional matched comparison with generated high-tier gear, equal-level characters, fixed layouts and the same skills. All four completed ordinary and paired runs. At depth 6, two builds failed the additional triple objective under the default tactics. At depth 10 one missed it. After switching ward timing to cast without an existing shield, all four qualified at both depths. These results cover the same early district. Later districts and naturally developed builds need broader sampling.
- Browser checks cover the trial picker, reward and risk previews, locked combinations, inscription selection, active contract restoration, Quests, mobile widths, update history, feature filters, dungeon navigation, settings, combat and feedback. Software WebGL in desktop Chrome. No physical iPad testing.

## Next

Run a complete v0.63 playtest. Track how frequently players qualify with their existing automation, how long it takes to recognize missed objectives and how often a tactic change is useful. Compare earned gear with curated builds across multiple layouts, classes, party configurations and districts. Include pacing, readability, controls and sustained performance.
