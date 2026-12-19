# Chillquest v0.79.0 · Opening experience

New guided campaigns start with combat. The hero keeps the experience and equipment earned during the introduction. Manual combat waits for a first attack or target selection. The other presets proceed without a confirmation. Players can still choose a wilderness start. Existing campaigns continue from their saved position.

## Opening pace

Eight matched Chill campaigns per version covered all four classes and two world seeds. Each ran for 30 simulated minutes. Scripts answered prompts immediately, so these times exclude reading and decision time.

| Measure | v0.78 | v0.79 |
| --- | ---: | ---: |
| First enemy defeated | 16–19 s | 3 s |
| First level-up decision | 20–23 s | 26–30 s |
| Median decision pauses | 18 | 18.5 |
| Median level at 30 minutes | 10 | 10 |

Combat starts earlier and the first build choice comes later. Overall interruptions did not decrease in this sample. One v0.79 run included a defeat. No v0.78 run did. The sample is too small to draw conclusions about difficulty.

## Verification

- Tested 108 guided starts across every class and play mode, with Easy, Medium and Hard represented. Reloaded during combat and again after the reward. The introduction completed once, progress persisted and the campaign continued in the selected mode.
- Browser tests covered direct mouse and simulated touch targeting, the keyboard shortcut, the Attack button, automatic attacks, the optional controls tour, pausing and resuming, and the wilderness start. A framing adjustment kept other patrols out of the opening fight.
- Checked the first equipment comparison and its position on narrow screens. Reviewing gear clears the reminder. The first skill prompt explains the current combat setting.
- Resumed a v0.78 browser campaign with appearance, equipment, inventory, currency, storage, plans and progression intact. Verified separate campaign slots, Heroes’ Guild records and the single-file security policy.
- All 88 gameplay test suites passed. Reviewed release language, feature categories and menu layouts at widths from 320 to 1366 pixels.

## Remaining validation

Desktop browser automation emulated a phone viewport and touch input. Physical phone performance and first-time player comprehension remain untested. In a human playtest, check whether players notice the switch to manual combat and can find their first equipment comparison without assistance.
