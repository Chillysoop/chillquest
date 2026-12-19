# Chillquest v0.68.0 · Release B playtest

This release covers the six Active mode reports. Movement smoothing remains planned for Release C.

| Issue | Verification | Result |
| --- | --- | --- |
| 6. Repeated basic attack | In a fixed 4.5-second combat test the earlier build swung once. The updated build swung five times. Tested all four classes, retargeting, target death, clearing selection, distant targets and movement orders. | Selection repeats basic attacks in range. It does not chase, pick another target, dodge or activate a special skill. |
| 7. Controls tour | Opened the first Active offer, advanced through all seven steps at 375 × 812 and checked the simulation clock, travel and combat settings. Tested Skip, reload, reopening with ?, an already paused game and an ongoing fight. | The tour holds play. Finish preserves the current Active controls. The offer appears once per campaign as open travel begins. |
| 8. Quest acceptance | Accepted a local quest, closed the panel, let the game run, reloaded, checked the journal and returned to the quest giver. | The hero stayed in place. Set out started the journey. Automated trips remain available in Idle. |
| 9. Opening conversation | Compared uninterrupted arrival, selecting the character and redirecting the walk. The uninterrupted approach already worked. | Redirected approaches now reach the same full dialogue card. |
| 10. Keyboard shortcuts | Tested the displaced keys, opened Towns with N and used B for a discovered shop. | W and S no longer trigger those shortcuts. The existing mobility controls remain available. |
| 11. How to play | Opened the help panel from Settings in Active, Chill and Idle. | Each campaign opened its own instructions. |

## Compatibility and scope

- Loaded a v0.67.0 browser campaign and copies in the two other save slots. Checked the saved character, equipment, bag, progression, plans, currency and storage. Verified the Guild record remained intact.
- Compared single-file Content Security Policy directives after normalizing script hashes. Verified the web manifest and reviewed the player-facing release language and history. Checked the roadmap at widths of 320, 390, 820 and 1366 pixels.
- All 77 gameplay checks passed across the main run and targeted reruns. Two tests originally assumed a selected enemy would stop receiving basic attacks. One now clears selection before testing status expiration and the other checks that only basic attacks repeat.
- Browser coverage used desktop Chrome with software rendering, resized viewports and touch emulation. This was a targeted release check. Physical devices and a full campaign clear were outside the test scope.
