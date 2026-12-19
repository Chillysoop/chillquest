# Chillquest v0.83.0 · Guided opening

## What changed

The default campaign introduces combat, gear comparison, attack warnings, stances and skills as the hero travels. Each fight counts toward the campaign. Players can defer equipment and skill choices. Idle continues without waiting for those decisions. The wilderness start still skips guidance.

The current campaign stays on its original timeline. New starts use the extended opening. An older save already in the introduction finishes the shorter version. No changes were made to feedback storage or submission settings.

## Measured pacing

The timed sample covered 108 guided starts across all classes, play modes and nine world seeds. Easy, Medium and Hard were represented. The scripts automatically answered decisions. Active also included a brief input wait before each later fight. The initial manual control check was outside the timer.

| Mode | Completed | Simulated time to town |
|---|---:|---:|
| Idle | 36 / 36 | 30–42 s |
| Chill | 36 / 36 | 36–47 s |
| Active | 36 / 36 | 38–55 s |

Eight additional Chill runs each covered 30 simulated minutes. The first combat reward came about three seconds in. The first level-up came after 21–24 seconds and the first town decision after 42–47 seconds. Each run reached level 10 or 11. One recorded a defeat. Player reading and decision time will lengthen these sessions.

## Verification

- Resumed the game during combat warnings, between encounters and at decision pauses. Confirmed rewards and progression carried into normal play. Verified that manual input can wait without taking damage before selecting a target.
- Exercised the optional start, normal progression, postponed choices and the automatic path in Chrome. Checked the guided interface at 320, 375, 820 and 1,366 pixel widths. Verified enemy selection with touch and mouse.
- Reopened a v0.82 campaign with all three slot keys and Guild records preserved. Checked the offline content security policy, feedback form, title screen, feature search, update history and downloaded guide.
- The original long-session test stopped on the newly added equipment decision. Updated its scripted player to compare gear and continue, then reran all eight sessions.

These are automated checks. External players have yet to assess the pacing and the usefulness of each prompt. Physical phone and tablet behavior remains unverified. The next playtest review should compare new campaigns with returning players separately.
