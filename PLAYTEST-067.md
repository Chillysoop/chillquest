# Chillquest v0.67.0 · Release A playtest

## Verification

| Report | Reproduction and check |
| --- | --- |
| Unintended movement | In the previous build, opening the additional upgrades changed Wander to Click to move and created a ground order. Mouse and emulated touch now expand the disclosure without either change. Context clicks on 74 visible overlay elements left the travel state intact. An intentional ground click still issued an order. |
| Space after Continue | Reproduced the main menu regaining focus after Continue. The game now receives focus. Checked a held Space key and a second press with the menu button deliberately focused. The first press paused once and the second resumed. |
| Main objective | The route was unreliable when a temporary marker had been removed. The automatic marker could mask the problem. Exercised 16 routes across eight seeds with and without the marker, including a stale saved road leg and mid-route reloads. The route tests isolated navigation from combat. Checked explicit pin, retreat and declined-offer handling. A separate live-speed session exercised combat, leveling and a roadside decision. |
| NPCs | Reproduced the gap between the character and the old interaction area. Compared a mouse click and an emulated touch outside the old area with the result of selecting the label. All reached the same town interaction. This sampled a quest giver, not every NPC. |
| Phone header | Reproduced overlap at 375 × 812. Measured title, location and status against the profile, playback, minimap, travel modes and upgrades at 320, 375 and 390 pixels wide. The minimap cleared the title block by 11 pixels in all three checks. |

## Regression and compatibility

The rule suite passed 76 checks. After the route refinement, affected checks ran again. The browser passes covered the HUD, pause behavior, opening, town services, world events, travel, new release popup and history. A broad objective initially bypassed a roadside offer in Direct. Routing now distinguishes a specific quest stop from ordinary road travel. The older pause test also expected preference labels that had already changed before this release.

A v0.66 campaign was created through the old game in Chrome, then loaded into v0.67 on the same origin. Two additional slots used copies with distinct identities. A populated Guild record was recognized and retained byte for byte. The single-file build kept all CSP directives with updated script hashes. The roadmap passed the language checks and a manual review. The release and guide layouts were checked at 320, 390, 820 and 1366 pixels.

These are automated checks and visual inspection in Chrome. No physical phone or tablet was tested. This pass targets the reported play blockers. It does not retest the entire campaign or ship changes planned for Releases B–E.
