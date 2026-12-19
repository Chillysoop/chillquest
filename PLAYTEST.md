# Chillquest v0.72.0 · Endgame balance

## What changed

Completed heroes now face endgame opposition at expedition entrances throughout the world. Groups can survive the opening attack, while boss health grows more slowly at higher depths. Bosses can respond to distant attackers. The selected danger changes the follow-up to a completed cast. Interruptions prevent those follow-ups.

The expedition preview separates group and boss scaling and shows the equipment tier bonus. Idle regains contract eligibility when a completed party visits town. The risk limit stays in effect. Ordinary campaign encounters, fresh Ascension starts and the original victory record retain their established rules.

## Comparison

Four Veteran campaigns generated the winning builds. The test used one campaign per class across two world seeds. An earlier set of 96 expeditions provided the comparison. The tuned sample covered 576 automated expedition attempts. Some comparisons intentionally repeat the same starting conditions.

| Maximum-depth Eclipse test | Earlier entrance | Later entrance |
| --- | ---: | ---: |
| Ranger before tuning | 5.45 s | 160.90 s |
| Ranger after tuning | 78.72 s | 70.20 s |
| Vanguard before tuning | 6.25 s | 99.92 s |
| Vanguard after tuning | 53.45 s | 52.30 s |

Values are simulated time in combat, excluding walking, decisions and loading. Same class, equipment, difficulty, danger and random seed within each comparison. Different layouts and combat behavior still affect fight length.

## Build and tactics checks

| Configuration | Expeditions completed |
| --- | ---: |
| Balanced with winning gear | 48 / 48 |
| Evasive with winning gear | 48 / 48 |
| Aggressive with winning gear | 15 / 48 |
| Aggressive with upgraded gear and defensive trait changes | 26 / 48 |
| Balanced with several gear slots empty | 28 / 48 |
| Balanced with fully upgraded gear | 48 / 48 |
| Two-hero parties | 48 / 48 |

The stance and equipment checks used the highest expedition depth on Eclipse, all classes, all danger selections and three combat seeds. The comparison changed several traits and upgrades together. It does not isolate the value of any individual upgrade.

Other checks covered 96 depth, entrance and difficulty combinations, 72 cave and dungeon runs across the map and 64 attempts with Ascension rules applied to completed builds. The Ascension checks isolated combat behavior without replaying full Ascension campaigns.

A Ranger won the fights but missed the combined Ascension objective in eight attempts. Reallocating skill points and changing the automatic casting rule earned credit in all eight repeat attempts. Median combat time fell from 108.8 to 60.3 seconds.

## Release checks

- Existing rules suite passed. The new suite checked every depth and danger combination, reward tiers, interrupts, town visits, risk limits and persistence.
- A v0.71.0 expedition completed with its old payout. New expeditions retained the selected rules and rewards after a mid-combat reload and backup restore.
- The browser upgrade preserved all three campaign slots, the Guild and the existing Content Security Policy. Browser checks covered Idle, Ascension, expedition controls, navigation and updates.
- Reviewed the expedition panel at desktop and phone widths. Roadmap checks passed from 320 to 1366 pixels.

## Limits and next playtest

These are controlled simulations, not estimates of player win rates. Balanced and Evasive remained very dependable on the tested winners. Aggressive was especially risky for ranged builds. Test whether players recognize when to change stance or equipment before increasing global difficulty. Real-device performance and extended play remain priorities for v0.73.


---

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


---

# Chillquest v0.70.0 · Release D verification

## Difficulty findings

I ran all four classes through both chapters in Idle, using the same two world seeds on Standard and Veteran. Every campaign finished. These are automated simulations, with choices resolved immediately.

| Result | Standard | Veteran |
| --- | ---: | ---: |
| Completed campaigns | 8 of 8 | 8 of 8 |
| Defeats | 0 | 0 |
| Campaigns using no potions | 7 of 8 | 7 of 8 |
| Longest continuous fight | 10.20 s | 12.50 s |
| Underground visits with combat | 208 | 254 |
| Easy / Medium / Challenging | 206 / 2 / 0 | 245 / 9 / 0 |
| Lowest observed remaining health underground | 91.2% | 87.6% |

A visit counts a floor or re-entry with positive combat time. These visits include repeat visits and incomplete routes. They do not represent unique dungeons. The potion check records decreases in carried potions during simulation steps.

The external report of low risk in Veteran reproduced. The exact longest fight varied by seed and class. The previous estimate ignored difficulty and used a separate curve for district, chapter and depth. The new estimate uses enemy life and damage scaling from combat, including floor depth. A controlled comparison exercised all three ratings, including an underpowered hero. No Challenging rating occurred naturally in the Idle sample, so the predictive accuracy of that label remains unverified. I left combat multipliers unchanged.

**Recommendation.** Before rebalancing Veteran, compare automatically equipped and player-managed builds on more seeds. Track whether opponents survive long enough to use their first special attack, then compare forced retreats and resource use by equipment quality.

## Release checks

| Request | How I verified it |
| --- | --- |
| 15 · Names | Checked that each reported duplicate has one remaining definition. Checked Standard and Selected on the difficulty card. Reviewed the Chilled label, points, tooltips and guide for consistent terms. |
| 16 · Progression | Opened the level card with skill and passive points and a trait available. Checked the chip and total, spent a passive point, chose a trait and switched tabs. The total decreased after each action. Closing the panel removed spent choices from the card. |
| 17 · Automation | Changed the same pause controls during play and at setup. Checked descriptions for Story & danger, Milestones and Key levels, then reloaded a campaign and verified the saved pause rules. |
| 18 · Staging | Checked first-district equipment summaries, expanded details and purchase prices. Tested automatic stops, a direct shop order, trading and returning to a previously visited service. Checked faction, caravan, contract and rune availability by district. Opened the forge at successive stages to check components, rune carving and tempering. Previously earned options stay available on return trips. |
| 19 · Difficulty | Started a Veteran campaign after changing presets at phone width. Checked suggestion timing, eligibility, damage reset, dismissal, explicit selection and persistence. Compared the entrance estimates with the runs above. |
| 20 · Guidance and wording | Checked the main objective label in the travel header, singular point wording, the chapter transition, and the corrected Guild requirement. Checked for the removed repeated backtracking log entry. The Guild wording and removed log entry were checked in source. |
| 20 · Readability | Put an order at a settlement and checked the two labels occupied different vertical positions. Tested 48 simultaneous damage values over 15 consecutive frames at two widths. Finished a chapter with lingering damage text and verified it was cleared. |
| 20 · Navigation | Tested Escape from nested inventory, shop, character, help and difficulty panels. Checked the character sheet for an obstructing toast and verified four distinct class portraits in Loot hunt. A clean visit opened the title, the Roadmap opened manually and a version upgrade displayed the update. |

## Compatibility and limits

- All 79 automated rules checks and nine browser suites passed. The release-specific browser checks also ran against the local hosted build.

- Loaded v0.69.0 data into v0.70.0 in Chrome, resumed all three campaign slots, checked equipment, stored items, build choices, currency and identity, and compared the Guild record. The update kept the same storage keys and Content Security Policy directives. Script hashes were normalized for the policy comparison.
- Checked Roadmap language, version history, search and layouts at 320, 390, 820 and 1366 pixels. Reviewed the new release entries for system-level wording and separated future work from shipped features.
- Narrow-screen checks ran in desktop Chrome at phone viewport sizes, including 375 × 812. Physical touch devices were not tested. The external tester’s exact save was unavailable. Isolated cases used reconstructed states. The original timing of combat-text crowding and toast overlap was not independently reproduced.



# Chillquest v0.69.0 · Release C movement

## Measured response

These figures use a fixed 60 Hz frame interval. Start measures time from rest to 95% of cruising speed. Stop measures the decrease from 95% to 5% on approach to a pin. Turn measures the time to cover 95% of a 90° change in rendered heading. Timings are rounded to the nearest frame.

| Playback | Rendered start | Rendered stop | Turn |
| --- | ---: | ---: | ---: |
| 1× | 0.23 s | 0.18 s | 0.20 s |
| 3× | 0.22 s | 0.17 s | 0.20 s |

The first frame of a 90° turn covered about 21°. Both 1× and 3× took 12 frames to cover 95% of the turn. A short turn across the angle boundary followed the shorter arc. The simulation uses the existing travel speeds and eases into a walk and out of it at planned destinations. The presentation clock uses elapsed screen time for ordinary turns. Combat actions and forced movement retain their own timing.

## What changed and how it was checked

- **Walking and braking.** Sampled simulated and rendered positions at 30, 60 and 120 Hz, with half, normal, double and triple speed. Verified a gradual start, braking and the exact ordered endpoint. Checked an interrupted journey through save and resume. Temporary walking velocity resets on load.
- **Town movement.** The previous build reset the walking animation on every sampled moving frame in town. The new clock includes time spent walking in settlements. Verified advancing strides and foot contacts at 1× and 3×. Tested entering and revisiting towns, switching destinations, and crossing street junctions.
- **Cornering.** Tested a clear turn and a corner blocked by an obstacle. Verified terrain clearance along a longer route, including the original destination. Town paths retain all named junctions. The camera lead follows measured motion and diminishes as the hero stops.
- **Framing.** Checked controlled browser frames on desktop and a narrow portrait viewport. Adjusted portrait framing to keep the travelling hero clear of the right-hand controls. Rechecked HUD taps, character selection in the world and ground orders.
- **Compatibility.** Loaded v0.68.1 saves in all three slots, checked the Guild record and compared single-file security directives. Reviewed public wording and tested the Roadmap at 320, 390, 820 and 1366 pixels.

## Limitations

Movement changes affect encounter timing. A route can unfold differently with the same seed. In the original automated sample, all nine campaigns reached every settlement. Additional campaigns confirmed that a settlement can still be missed. The regression suite retains those original nine and adds a tenth case for a missed settlement.

The browser checks used desktop Chrome, simulated frame intervals and touch emulation. They measure response over time. Sustained hardware frame rates remain unverified. No physical phone or tablet testing was performed.


# Chillquest v0.68.1 · Quest cards

Quest offers, campaign and side quest entries, local jobs, contracts and quest reward cards use a warm parchment texture and red wax seal. Objective text uses dark teal ink. Reward panels retain rarity colors against a dark backing.

## Checks

- Tested field, journal and local quest cards in Chrome at 320, 375, 820 and 1366 pixels. Checked texture loading, seal decoding, text wrapping and pointer behavior.
- Accepted quests from both the field and town. Opened journal details, checked voice controls and verified the separate departure action.
- Reviewed the player-facing update and ran the release language and roadmap layout checks.
- Loaded v0.68.0 campaigns in all three slots and compared the Guild record. Confirmed the single-file build keeps the existing Content Security Policy directives.

Viewport tests used desktop Chrome. Physical devices and an exhaustive review of every quest were outside this visual patch.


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


# Chillquest v0.66.0 · Studio playtest

## Equipment and storage

Cloaks, bracers and leg armor each occupy an independent slot. The moving cloak changes with equipment. Bracers and leg plates follow the animated limbs. View on hero opens the rotating model from Inventory. Existing set bonuses allow substitutions to free a slot for a different build.

The backpack holds 80 items across two pages. Town chests remain unlimited. New Chill campaigns automatically deposit spare equipment in town. Older saves retain their storage setting. Storage skips equipment flagged as an upgrade for either hero, saved loadouts, pins and locked items. The last batch can be reviewed in town.

## Automated campaign comparisons

| Configuration | Completed | Storage observations |
| --- | --- | --- |
| New Chill defaults | 8 of 8 | Peak 52–72 items, no overflow |
| Chill without storage trips | 8 of 8 | One filled the pack, none needed overflow |
| Paired heroes with spare trips | 4 of 4 | No overflow across both stages |
| Paired heroes with trips disabled | 4 of 4 | Every pair needed overflow later |
| Idle | 8 of 8 | Up to two items held temporarily |
| Found gear only at level-ups | 1 of 4 | Three reached the safety cutoff |
| No equipment changes after the opening district | 0 of 8 | All reached the early death cutoff |

These 44 simulated runs used scripted decisions. The standard groups covered all classes across two seeds. The smaller groups covered one seed each. New Chill defaults produced one death across the eight runs and one to five withdrawals per run. The first 30 simulated minutes peaked at 23–33 items. These samples measure storage pressure and progression under fixed behavior. They do not predict human completion rates.

## Checks and limitations

- The rules suite covered 75 checks including targeted reruns. Wardrobe comparisons tested every class, slot and rarity against the same character with that piece removed. The item sample covered 48,000 rolls and all set-piece types. Character generation checks exercised 1,020 appearance variations.
- An actual v0.65 browser save resumed in v0.66. Additional fixtures covered excess items from a full older pack, both heroes, old and current loadouts, pinned and locked items, set substitutions and dual rings.
- Browser checks covered gear changes from the second page, whole-pack sorting, front and rear model rotation, walking, batch storage and withdrawal. The release review covered patch wording, earlier releases, feature search, desktop and narrow layouts.
- Chrome tests used simulated viewport sizes. Physical tablet performance and human inventory pacing remain unverified.

## Next balance pass

Repeat the found-gear comparison with more seeds and separate the effects of low swap frequency, reduced crafting and a broader item pool. Check when each slot first becomes useful and whether targeted hunts make up for gaps. Keep merchant upgrades worthwhile. Verify paired storage pressure in longer campaigns where more pieces are locked or reserved.


# Chillquest v0.65.0 · Studio playtest

## Class equipment

Every class can build around tradeoffs in attack patterns, positioning, recovery and skill interactions. Focused hunts let players pursue a power while the rest of the item varies. Class filters show compatible equipment and identify missing skills. Idle and item recommendations use the same comparison model. Timing and mark uptime are estimates and can vary with enemy spacing and target selection.

## Verification

- All 74 automated rule checks passed across the main run and targeted reruns. The combat tests covered the new powers, including activation conditions, shield costs, extra targets, cooldown refunds, control immunity, and automatic skill restrictions. Focus tests covered changing targets, progress through a save and recipe compatibility.
- The equipment test rolled 8,000 items per starting class. Each class saw the entire relic pool, including equipment for other heroes. A separate 48,000-item sample yielded 5,214 stat patterns. These checks measure availability and variation. They cannot establish that every build is equally effective.
- Browser checks covered the journal, hunts, updates, item comparisons, equipment, combinations, loot and treasure. Desktop and narrow Chrome layouts were checked, with a correction for a cramped journal header. An original v0.64 save resumed in v0.65 with appearance, equipment, bag, combat plans, progress, currency and chest intact.
- Review included patch language, feature links, history and the separate planned-work section.

## Campaign results

The simulations used two world seeds, instant decisions and scripted equipment choices. They measure game time. Human sessions and physical tablet performance remain untested.

| Play style | Completed | Observation |
| --- | --- | --- |
| Chill with regular upgrades | 8 of 8 | Six heroes died at least once. All recovered. |
| Chill without further equipment changes after the opening district | 0 of 8 | Each reached the two-death stop. |
| Found gear only | 4 of 4 | A campaign stalled after a retreat. After the fix, the same run completed. |
| Idle | 8 of 8 | All completed the follow-up run as well. |
| Companion progression | 4 of 4 | All completed both stages. |
| Regular storage visits | 8 of 8 | No overflow in the opening campaign. |

A regular patrol could block the last route indefinitely. Once safe routes and a further detour have been exhausted, a recovered hero can return to a known patrol in an appropriate area. The retry grants no combat advantage. A separate slow campaign completed in 7,790 simulated seconds, beyond the older test timeout. The regression now uses the same simulation budget as the extended campaign checks.

## Next priorities

1. Reduce late inventory work. In the first 30 minutes of regular Chill, peak inventory ranged from 22 to 31 items. Every longer run eventually reached capacity without proactive storage. Make it easier to review spare equipment while keeping human control of the build.
2. Check focused hunt pacing and how frequently players find competing versions of the same power. Gather visibility and comfort feedback on a physical tablet.
3. Compare the strongest combinations in prolonged fights and across a larger set of worlds before changing balance.


# Chillquest v0.64.0 · Studio playtest

## Release assessment

Gear recommendations now evaluate the hero with and without a proposed swap. The comparison uses the combat stat calculation, then estimates sustained damage, protection, recovery and shields. It also considers preferred powers, equipment effects, set bonuses and component links. Both heroes receive their own verdict.

In Chill, the player still makes the equipment decisions. Idle and automatic equipment use the same recommendation. Close exchanges of strengths for weaknesses get a Tradeoff label and do not trigger an automatic swap. Locked equipment and upgrades for either hero have additional duplicate-review protection.

## How often the choice changes

The controlled test kept each group of eight equippable items identical and varied one build input. It covered 1,920 groups and 15,360 items across all classes. Counts below measure a change in the highest-ranked item, not a success rate or drop odds.

| Input changed | v0.63 | v0.64 |
| --- | ---: | ---: |
| Mastery and capstone | 0 | 197 |
| Skill branch, leaf and rune together | 27 | 420 |
| Combat preset | 203 | 336 |
| Learned skill | 611 | 586 |

The skill-only result went down slightly. This test measures sensitivity. It does not reward a different answer when the same item remains the stronger choice.

## Combat checks

Across **304 pairs of controlled combat trials** the two alternatives used identical starting conditions, attack commands and random seeds. Each comparison averaged eight pairs. The recommended item matched the higher mean damage in all 38 tested comparisons. In the mastery-only control, one item won with the first mastery and the other won with the second. The recommendation reversed with the measured result.

These are targeted offensive checks against a single stationary opponent. They cover basic and spell attacks, critical restrictions, status effects and a mastery switch. They do not validate every enemy, group encounter, shield interaction or defensive estimate. A lock remains useful for equipment saved for a particular fight.

## Campaign checks

40 scripted scenarios across four classes. The suite used two seeds for standard, frozen-equipment, storage and Idle runs. Found-only and later-party scenarios each used one seed. Scripts answered decisions immediately.

| Scenario | Outcome |
| --- | --- |
| Standard Chill | All 8 finished. Four died once. All retreated. |
| No equipment changes after the first district | All 8 reached the two-death cutoff. |
| Found gear only, equipped at level prompts | 3 of 4 finished. One reached the eight-death cutoff. |
| Idle | All 8 finished both chapters with zero deaths. |
| Later party | All 4 finished both chapters. |
| Optional automatic storage | All 8 finished with no overflow. Seven died once. |

First-half-hour Chill pauses ranged from 14 to 20. Standard packs filled after about 42–49 simulated minutes and finished with 28–53 waiting items. Later parties had 58–139 waiting items. The remaining inventory pressure warrants a separate pacing pass. Automatic storage changes travel and encounter order, so the survival difference needs a controlled follow-up.

## Verification

- All 73 scripted checks passed across the main run and targeted reruns. New coverage includes capped resistances, disabled bonuses, manual rules, both ring slots, locked items, companion upgrades, reversible swaps, mastery and tactic changes.
- Earlier sale tests treated gear for empty slots as disposable. The revised tests verify those upgrades are protected, then exercise selling and salvaging actual spares.
- Browser checks covered separate party advice, filters, inventory, shopping, storage, duplicate review, crafting, equipment techniques, controls, combat, menus and release history. Expanded advice fit 320, 390, 820 and 1440 pixel layouts.
- A v0.63.0 browser save resumed in v0.64.0 with its appearance, progression, skills, equipment, currency, storage and tactics intact.
- Browser emulation cannot establish physical iPad performance. Automated campaigns do not replace a human review of pacing.

## Ranked follow-up

1. **v0.65 · Class equipment.** Fill the class-specific relic gaps for Ranger and Reaver. Require each proposed effect to change a meaningful combat decision and verify that the comparison recognizes it.
2. **v0.66 · Campaign pacing.** Reduce routine offers and address the volume of low-value equipment. Check long party trips and compare survival with identical gear and storage choices.
3. **v0.67 · Endgame balance.** Validate defensive advice against sustained hits and bursts. Test area attacks, movement and crowd control on optimized builds.
4. **v0.68 · Extended playtesting.** Review the clarity of close tradeoffs with human players, measure long-session performance and verify saves on real hardware.


---

# Chillquest v0.63.0 · Studio playtest

**Decision**   Ready for a human playtest. Prioritize gear advice and the number of decisions per minute before adding more item types. Keep automatic storage optional until we understand its impact on survival.

## What changed

- Corrected a weapon assignment error that sent the unrestricted portion of main-hand rolls to Vanguard regardless of the current hero. Preserved deliberate cross-class drops and existing items.
- Added All spares as an optional automatic town storage rule. It moves surplus gear into the shared chest without selling it. Existing playthroughs keep their current setting. Idle retains its own trading policy.
- Fixed upgrade protection when the equipped item is locked. Tested both party members, saved kits, pins, locks, pending reviews, keepsakes, reloading during a trip and conservation of every item ID.
- Fixed waiting loot staying in overflow after equipping into an empty slot.
- Corrected early departures during local errands and premature progression while Explore All still had known branches to visit.
- Restored missing conversation portraits and fixed Arcanist color changes under headwear. Prior saves use the corrected appearance with their existing settings.

## Campaign outcomes

40 automated scenarios across four classes and two world seeds. The later party and found-equipment comparisons each used one seed. About 76 hours of simulated gameplay across 52 chapter results, including repeated starting conditions. The scripts answered prompts immediately. Times measure simulated play and exclude player deliberation. These are small, controlled comparisons.

| Play style | Result | What to investigate |
| --- | --- | --- |
| Chill with regular upgrades | 8 of 8 finished. All retreated and 4 died once. About 78–111 minutes to finish. | Preserve the need to invest in gear. The script made 19–28 swaps per run. |
| Chill with equipment frozen after the opening district | All 8 reached the two-death test cutoff. Skill spending continued. | Gear matters. This cutoff does not prove these runs were impossible to finish. |
| Found gear at level prompts, no paid upgrades | 2 of 4 finished. The other 2 reached the eight-death cutoff. | Separate missed upgrade opportunities from item supply in the next test. |
| Chill with All spares | 8 of 8 finished. 6 died at least once, with 11 deaths total. | The reference group had 4 deaths. Travel, encounter order and later equipment also changed, so the cause is unresolved. |
| Idle | 8 of 8 completed both chapters with no deaths. | Verify whether the low risk feels appropriate. Automated decisions do not test the enjoyment of watching. |
| Chill with a later companion | 4 of 4 finished both chapters. | Shared packs ended with 64–149 waiting items without automatic storage. Test a full party with the optional rule next. |

### Attention and storage

In the first 30 simulated minutes, regular Chill produced **16–21 pauses** with a median of 17. Offers accounted for 4–10. The pack peaked at 20–30 items. No baseline run filled during that interval.

All eight regular campaigns eventually filled their packs after roughly 39–49 minutes, despite duplicate reviews at available counters. They finished with 21–58 items in overflow. With All spares enabled, the peak carried count was 34–37, the chest held 35–71 items and every campaign ended with zero overflow. Storage postpones sorting. It does not reduce how much loot the game creates.

## Item depth

The controlled generator sampled 48,000 normal items, balanced across class, progression, slot and quality. It reached all 13 weapon types, 19 rolled stats across 5 groups, 90 combinations of maker, trigger and effect, 12 set positions and 28 relics. There were 5,214 distinct sets of rolled stat names. Another 22,880 targeted boss rolls reached all 66 signatures across 22 pools. These are coverage tests. They do not estimate natural drop frequencies or the number of viable builds.

The regular relic table contains 17 shared entries, 6 specific to Vanguard and 5 specific to Arcanist. Ranger and Reaver each have zero exclusive entries in this table. Both still have distinct weapon types and class mechanics. This is the clearest content gap.

### Do different builds prefer different items?

Each of 1,920 groups contained eight equippable items in the same slot, tier and quality. Each group was ranked repeatedly for the same class and equipment. Only the listed build input changed. This tests the game's recommendation score. Actual damage, survivability and human preferences can differ.

| Input changed | Groups where the highest-ranked item changed |
| --- | ---: |
| Learned skill | 611 |
| Tactics preset | 203 |
| Skill branch, upgrade and rune together | 27 |
| Mastery path and capstone together | 0 |

The comparison used one pair of alternatives per input for each class. A mastery can affect real combat even though it had no influence on the top pick here. This matters because automatic storage also uses upgrade scores. Players should lock situational gear they intend to keep.

## Character customization and controls

- Checked all four classes and three identity presets. Changed one appearance option at a time and compared model geometry and color after backup restoration. All 1,020 checks passed after the hair fix. This verifies model differences, not every possible combination or visibility under every helmet.
- Tested 160 skill progression and restoration cases, including mutually exclusive paths, upgrades, runes, passive choices, mastery, refunds and loadout recovery. These are progression paths, not independently balanced endgame builds.
- Browser checks covered creation, naming, cosmetic changes in play, visible equipment, rings, filters, comparison, loadout restoration, forging, camera controls, manual mobility, touch aiming, direct orders, Idle toggling, speed persistence, combat presentation, the campaign ending, archive and fresh starts.
- An original v0.62.5 browser save resumed in v0.63.0 with class, appearance, equipment, bag, currency, skills, tactics and storage intact. The new rule stayed off. The eight standard Chill runs also exercised 251 simulated reloads.

## Performance and limits

A 70-second local web test in desktop Chrome emulated a touch tablet at triple speed. It advanced about 206 seconds with no page errors. Four requested music clips loaded successfully. Sampled geometry counts ranged from 96 to 139 and textures stayed at 3. A short timing sample reported 99 draw calls, 7 ms median and 8 ms at the 90th percentile. This is a software-rendered diagnostic, not a hardware frame-rate guarantee or a long memory test.

Release notes, search, history and the offline roadmap were checked alongside the player guide. Layout checks included 320, 390, 820 and 1366 pixel widths. Physical iPad performance, listening comfort, long-term save growth, full manual campaigns and human pacing still need hands-on evaluation.

## Ranked update recommendations

1. **Make gear advice respond to mastery and skill choices.** Compare actual skill output, resource use and damage prevention with the proposed swap. Explain the largest tradeoff in a short line. Verify the direction of each recommendation against paired fights, including genuine sidegrades. Avoid changing rank simply to make builds appear different.
2. **Reduce repeat interruptions.** Keep first-time and consequential choices. Group routine offers in the journal after the first presentation. Track time between interruptions and missed opportunities during a human session.
3. **Test long-run inventory and survival together.** Replay matching encounters with identical gear and different storage rules. Check which items get stored before a build change. Add a review of recent deposits and test party storage across more seeds before considering a default change.
4. **Fill gaps in class-specific relics.** Start with Ranger and Reaver effects that change targeting, positioning or ability timing. Verify at least two competitive builds per class with distinct choices. Preserve shared items and cross-class finds.
5. **Validate the experience on real devices.** Run a full manual campaign, a longer tablet soak and a listening session. Check response during crowded fights, control comfort and transitions between exploration and combat.

### Human playtest priorities

Start a fresh Chill campaign. Note the first interruption you would skip, the first gear comparison you distrust and the first time the hero seems to ignore an obvious destination. When the pack starts filling, try All spares and check whether you miss any stored gear. Include one return to a saved build and one manual takeover. These observations will resolve decisions the simulations cannot.



---

# Chillquest v0.62.5 · Studio verification

## Main menu

Compare the artwork with Continue after changing the active save and party leader. Check the original background without playable campaigns, animation preferences and portrait cropping. Verify that the illustrated backgrounds are available offline.

## Idle and speed

Check the speed selection at every setting in both Idle and manual play. Verify that changing speed preserves automation and turning Idle off restores the prior controls. Resume campaigns saved with separate Idle speed settings and confirm the active selection persists.

## Class selection

Heroes retain their class through reload, campaign progression, retries, appearance customization and leadership changes. Existing saves use the active class and keep older records dormant. Companion recruitment remains a one-time choice.

## Scope

Act I retains both chapters and the original resolution. The gauntlet takes place in a separate linear interior connected to the final district. Its combat gates, floor map and pathfinding use the same geometry. Town portals preserve the interior. It preserves optional help, decisions and the archived cinematics. Act II is an illustrated placeholder only. Retired heroes have no launch action. Campaign progress and the separate guild use browser storage. Restoring a completed backup can repopulate the hall.

## Checks

- Verified manual gate limits, leaving and returning, sequential encounters, buying and upgrading equipment, reloading both counters and reading the journal. Reviewed the castle camera, interior map, combat and counters in Chrome.

- Ran the suite of 70 simulation and validation scripts during development. Reran the affected scenarios during combat and UI tuning. Checked the release language automatically and reviewed the roadmap, history and narrow screen wording.
- Tested the gauntlet with a direct endgame fixture across different seeds. Exercised ordered arrivals, defeat and regroup, reload during combat, return to the final fight, automatic play, preserving the ending, duplicate registration, refusing same-hero replay and multiple winners. Test gear is intentionally strong to isolate state transitions.
- Simulated fresh Idle campaigns from creation through both chapters with each individual Ascension mode, adding a companion in the second chapter. Before tuning, burst damage could remove a captain without a visible attack. After tuning, each captain started its pattern on these routes. Each campaign finished. These runs share a seed and do not establish overall difficulty for Chill or manual players.
- Checked a completed two-hero campaign, guild membership after slot deletion, selecting a member, visiting through a town waypoint, starting a level-one Ascension campaign, reload, campaign controls, phone and desktop layouts. Browser checks use desktop Chrome and software WebGL. No physical tablet test.
- Statistics introduced this version cannot be reconstructed for earlier saves. The report marks those campaigns as incomplete for historical metrics. Adventure time uses the simulation clock. A completed campaign backup is portable. The guild has no cloud account or cross-device sync.

## Next

The comprehensive playtest remains v0.63. Sample natural builds and mixed party orders across multiple seeds. Compare last-stage difficulty and readability for Chill, Active and Idle. Measure how often players respond to the new encounter patterns by revising their setup.
