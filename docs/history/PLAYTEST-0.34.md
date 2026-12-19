> **Archived version 0.34.0** · These notes describe previous releases. See the [current guide](../../README.md) for controls, audio and play instructions.

# Chillquest 0.34.0 · Playtest notes

## First session

Try **Match portrait** in the character editor. Rotate the figure, zoom in and change the hair or markings. In the field, press **Z** to inspect the moving model. Press it again to see more of the surrounding area.

1. Start a Chill Ranger. Try a different hairstyle and fur color, rotate the preview and hide the equipment. Check that your hero wears the same look on the first trail, with gear restored.
2. Swap an item, then press H and customize the hero to inspect it up close. Try another class between fights and switch back. Check your outfit, learned skills and tactics.
3. Try one combat intervention with C, a right-click move order, a left-click target and the 1 key. Press C to resume auto combat and choose Wander on the map. Look for a fight that makes you reconsider a skill or piece of gear.
4. Before the backpack fills, compare selling spares at a merchant with using Store all at a town chest. Save, download a backup and restore a copy into a free slot. Check your appearance, gear and decision history.

## 0.34.0 · Playable heroes

Automated checks cover all 12 portrait presets in the editor, 504 head combinations including 86 with helmets, and 192 outfits. The model tests inspect coordinates, normals, color values and mesh indices. They also check that changing hairstyles, accessories, each of the 12 gear slots and each weapon form changes the model.

The browser checks include a new campaign, a custom hero, changing camera distance, canceling and applying changes, switching party leaders and reloading with equipment. Tests used desktop Chrome with simulated narrow screens. Every pose and possible equipment combination has not been inspected by eye. Physical phones and lower-end hardware still need testing.

## 0.33.0 · Earlier release checks

These were automated tests in the simulation and desktop Chrome, including narrow layouts. Feedback on comfort, perceived challenge and clarity still needs human play. No physical phone was tested.

- **Creator and equipment.** Checked all 12 class and identity portraits, class-specific looks, the live preview, cancel and apply, two same-class heroes, chapter transitions and leadership swaps. The wardrobe test inspects 240 class, slot and quality combinations, all 13 weapon types, 79 compatible relic cases, 12 class and set combinations and 264 boss equipment cases. It checks geometry and state. It cannot establish the fit of every possible pose and outfit.
- **Chill.** The four scripted Chapter I journeys on seed 441 ended in victory at levels 17–20 with 3–5 withdrawals each. Individual routes varied from 316 to 446 kills. The Arcanist returned to the regroup screen three times and the Ranger once. No difficulty change was made for this release.
- **Loot pressure.** Across four classes and two seeds, routine decisions left 52–99 held drops at the end. Selling duplicates at each stop still left 48–105. In eight comparable runs the player also used the town chest two or three times, typically at 32 of 40 occupied slots. All eight finished with no waiting items. Merchant review now shows actual space recovered and points players toward storage. Chill leaves those choices to the player.
- **Build checks.** Four automated Idle journeys reached levels 18–21 with 54 combat reloads across the group. Three deliberately under-equipped Chill runs recorded 27 deaths and 28 retreats in the first two areas. This was a stress test with upgrades withheld. An expired Mirror Veil could incorrectly apply bleed to a later shield. A tactic could check a different target from the one it attacked. Both have regression coverage.
- **Saves.** Tested backup and restore, corrupted or truncated data, unavailable storage, all slots full, title pauses, custom names, stored class tactics and Chapter II gear. A save stays tied to a browser and file location until exported. Restore only writes an empty slot.
- **Presentation.** Checked desktop and narrow layouts, both illustrated endings, scene lighting, the ferry crossing, title effects and the local audio mixer. Tests cover transitions and settings. Listening levels on different speakers and performance on lower-end graphics hardware still need a human check.

## Earlier checks for 0.32.0 · The return trip

**First playtest recommendation.** Start a fresh Chill Ranger with Wander and Auto. Leave the first roadside setting alone. Stop reading here if you want to find the ferry story without clues.

## Three things to try

1. **Make one build decision.** After your first skill choice, find a piece that changes a mark source and pin its effect. Before equipping an alternative, use the comparison to predict what your hero will do. Check the relevant skill and saved tactic. When you reach a merchant, open Review duplicates and check which items it protects. Cancel before trying the sale.
2. **Return to a clue.** Watch the old ferry landing near Hearthmere. After leaving it, save and return to the title. Check whether Since you looked gives you a useful next step without revealing an unknown location. When you find the Undertow Bell, try the old landing with it equipped. The story should also work if you found the Bell first.
3. **Try a quieter route.** Change Settings → Roadside stops to First visit or useful stock. Look for a skipped stop in the route log. Would you have used that counter to improve something? If the answer is yes, change back to Every visit. Continue making your own spending and skill decisions in Chill.

## Automated Chill runs

These simulations used seed 441, regular gear and skill choices and explicit decisions at prompts. They exclude human reading and decision time. Each Chapter I hero finished all nine guardian fights. The mixed pair continued the Vanguard campaign through Chapter II.

| Chapter and hero | Simulated time | Withdrawals | Escapes | Defeats | Held loot at finish |
| --- | ---: | ---: | ---: | ---: | ---: |
| I · Vanguard | 68m 55s | 3 | 0 | 0 | 93 |
| I · Arcanist | 48m 18s | 5 | 3 | 0 | 64 |
| I · Ranger | 54m 30s | 3 | 1 | 0 | 80 |
| I · Reaver | 88m 20s | 3 | 0 | 0 | 99 |
| II · Vanguard and Ranger | 52m 54s | 5 | 0 | 0 | 212 |

**Watch inventory pressure.** This scripted player used the ordinary upgrade routine without regularly clearing the new duplicate tray. The large held queues make a useful stress case. Watch whether a human finds the review early and can clear enough space without losing a future build. A single seed cannot establish typical difficulty or loss rates.

**Roadside comparison.** A paired 15-minute Vanguard run on the same seed reached level 6, 61 kills, two town trade prompts and three purchases under both policies. Every visit produced four roadside pauses and five upgrades. First visit or useful stock produced three pauses and three upgrades. One fewer pause also meant two fewer upgrades in this sample. The quieter rule is optional.

## Targeted checks

- **Ferry and town stories.** Both town decisions, discovery orders, missing Bell fallback, the returning rival and Runa’s response to the original item being sold, stored or changed.
- **Skills and loot.** Mark sources, direct hits and pulses, poison patch limits, Ranger techniques and loadouts, protected sales, duplicate confirmation, transfers and imprint eligibility.
- **Forge comparison.** In matched Vanguard fights at guardians six and nine, a transferred life-steal roll improved from 3% to 4% compared with reforging. Builds with eleven other Rare +1 pieces withdrew at both gates with either roll. The Epic +4 builds won both ways. The transfer shortened the two fights from 16.8 to 15.7 seconds and from 25.7 to 23.8 seconds. This is one example per setup.
- **Sepulcher of Ash.** Twelve seeds and two approaches gave 24 connected floors with fog and reachable objectives. Six runs used boosted gear to isolate navigation, mid-run reloads, boss kills and portal returns. These runs say little about the difficulty of the flooded route.
- **Device coverage.** Desktop Chrome with narrow viewports exercises menu layout and controls. Physical iPhone input, Safari file handling and the feel of interruptions still need a human playtest.

Run **npm run test:return** to repeat the four feature suites. Run **node chill-test.mjs 441** for the class comparison and **node chill-test.mjs 441 vanguard ranger** for the mixed party. For the paired opening, set **CHILL_STOPS** to **every** or **useful** before running **node chill-test.mjs 441 vanguard**.

---

## Earlier tests · 0.31.0 loot and replayability

**Ready for a first human playtest.** Start a fresh Chill campaign with Wander and Auto combat. Leave the world seed blank. Try a second campaign in a different slot with the same class. The useful question is whether a find changes your next decision. You can see what favors a drop in **Inventory → Treasures** without seeing its probability.

## What to watch in the first session

1. **Opening minutes.** Can you find the unequipped signet, decide which ring to replace and recognize its effect in combat? The hero knows only Basic attack. Try using the signet to choose the first skill rather than picking the largest stat increase.
2. **First choice.** Let an offer or level-up sit. Save, return to the title and resume. Check whether you can tell what is waiting for you. Record the first automatic pause you wish you could skip.
3. **First dungeon.** Wait for a discovered entrance. Inspect the Boss guide, assign a tactic and enter. Compare the reward with your equipped item before taking the portal. The boss can drop a regular Rare. A missing signature is a reason to revisit.
4. **First setback.** If your hero retreats, try one change at a time. Compare a tactic change, a skill change or a forge visit. If the hero advances without any of these, note what made the difference.
5. **Sound and clarity.** Listen through a travel loop, a boss transition and a loot pickup. Check whether the impact flash or a drop label obscures a warning. Try Music on Low and Off. Automated checks cannot judge listening fatigue.
6. **When the pack fills.** Use Held loot to inspect a find. Lock it, press Take next, then sell, salvage or store a carried piece. Check that the reserved item appeared. Store all at a town chest if you want a clean pack.

## Difficulty results

I ran the same four classes and six starting random sequences with two sets of player decisions. Both used Chill, Wander, Auto combat and the default pauses. The routine script buys the best available improvement, forges weapon and armor and compares carried gear at prompts. The second script spends skill points but compares carried finds only at level-ups, never buys gear and skips the forge. Both use a fixed build plan. Neither visits the chest to optimize overflow. The comparison changes several habits together, so it cannot isolate the effect of forging alone.

| Class | Regular upgrades · clears | Emergency escapes | Deaths | Found gear only · clears | Emergency escapes | Deaths |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Vanguard | 6 / 6 | 4 | 0 | 6 / 6 | 21 | 13 |
| Arcanist | 6 / 6 | 7 | 0 | 5 / 6 | 20 | 16 |
| Ranger | 6 / 6 | 8 | 0 | 5 / 6 | 35 | 30 |
| Reaver | 6 / 6 | 5 | 2 | 4 / 6 | 22 | 20 |
| **Total** | **24 / 24** | **24** | **2** | **20 / 24** | **98** | **79** |

**Regular upgrades.** Fifteen runs had at least one emergency escape. Both deaths were the Reaver on seed 71. Across all 24 runs the script recorded 216 guardian clears, 320 dungeon entries and 320 exits, 9,461 kills, 499 gear swaps, 323 purchases and 371 forge upgrades. Eighty earlier withdrawals from danger are counted separately from emergency escapes. Time ranged from 41 to 100 simulated minutes per run, excluding time spent making choices.

**Found gear only.** All 24 heroes needed an emergency escape at least once. Nineteen died at least once. Four reached the test limit of eight deaths. The Arcanist on 17 and Ranger on 379 had cleared five guardians. The Reaver on 42 and 379 had cleared eight. These were repeated retries with the same strategy, so a failed run does not establish that the encounter is unwinnable. All 329 dungeon entries had matching exits.

**No upgrades.** In a separate 24-run test, each class fell at level 4–6 with no skill points spent and no gear changes. The game stayed stopped after defeat and reload. All 24 cleared the first guardian after training, equipping and retrying.

**Two heroes.** A Vanguard with an Arcanist and a Ranger with another Ranger both completed the two chapters on 441. Their second chapters recorded 28 and 37 linked attacks. Each started solo and recruited only in Chapter II.

## Findings and changes

| Observation | Action and verification |
| --- | --- |
| Restoring Hearthmere’s crossing could move a trail marker. A Reaver kept aiming for the old position indefinitely. | Reconcile remembered exits once when the crossing changes. The original route on 441 completed in 6,023 simulated seconds. A saved-state regression checks forward movement and that no new forks are disclosed. |
| A fresh off-class drop could take the first inventory slot. A test then tried to equip it. | Kept the class restriction. The opening log points to the signet and Equip sits beside the item heading. The test selects the actual signet and checks the equipped ID. |
| Every routine script ended with 52–135 held items. The script never emptied the chest queue. | Added Held loot, comparison, locking, pickup priority and notifications for overflow. Verified a real gear and world treasure double drop with a full pack, restored both items and tested a transfer at phone width. |
| A town test expected an early dungeon and another test assumed a discovered shrine. | Traced the hero through three caves before the first dungeon. Allowed longer travel and checked the retreat detour both before and after shrine discovery. |
| A higher attack bonus let the old tests win with either tactic. | Kept the observation and added a tighter gear comparison below. The change applies to test equipment only. |

## Controlled boss comparisons

The level 8 Vanguard on 3033 had the same equipment and position in each pair. With a +15 attack adjustment in the test, prioritizing elites at Cantor Ysra resulted in defeat after 101 seconds. Lowest health won in 42 seconds with 141 HP. Keeping elite priority and interrupting casts won in 35 seconds with 153 HP. Against the Brass Castellan, Plague wire lost after 101 seconds. Cold current won in 76 seconds with 113 HP.

With the stronger original test weapons, elite priority and Lowest health both beat Ysra in 96 and 30 seconds. Plague wire and Cold current both beat the Castellan in 95 and 56 seconds. Strong equipment can bypass some intended tactical pressure.

## Loot, media and regression coverage

- On a fixed map, 36 fresh campaigns had 36 distinct opening sequences across 36 simulated kills each, all six starting infusions and 36 different first boss item results including rolled stats. Reloading the same checkpoint preserved the next sequence.
- Sampled 360,000 field rolls and 1.2 million dungeon table rolls. The boss suite exercised 26,400 item rolls across 22 bosses and found all 66 signature pieces. Tests cover all six combat infusions, faster Mythic triggers and duplicate effects.
- Ran 37 simulation scripts and 33 Chrome scenarios during this pass, including the title, save slots, class switching, controls, quests, retreat, shops, dungeons, portals and rewards. The journal, inventory and loot controls were checked down to 320 CSS pixels. Tests use emulated browser viewports.
- Chrome decoded two local ElevenLabs tracks and eight effects. Tests observed the correct playing track for travel and a boss encounter, retained sound preferences across reload, checked the animated Sprite Fusion chest and observed both Sprite Fusion effect sheets being drawn.

## Recommended next steps

1. **Test pause frequency before adding more features.** The upgraded script answered 72–119 prompts per Chapter I, roughly one per 41 seconds of play. Separate decisions you enjoyed from stops you dismissed immediately. If repeat vendors are a problem, add a first-visit or meaningful-upgrades rule. Keep real choices paused.
2. **Test loot triage in town.** Try the new held queue with manual decisions. If cleanup dominates a visit, prioritize a preview of duplicate and low-value items and a player-confirmed bulk salvage action. Keep locks and saved builds protected.
3. **Tune the late guardians using human builds.** Test an ordinary mix of shopping and field finds between these two scripts. If upgrades erase all tactical pressure, strengthen the specific counters at the sixth and ninth guardians. A global damage increase risks trapping the less-equipped builds.
4. **Check replay appeal and audio over two sessions.** Compare the same class twice. Note when a new drop first persuades you to change a skill or tactic and when the short travel or boss loop starts to feel repetitive.

## Reproducing the checks

Run `npm ci`, `npm run build`, `npm test` and `npm run test:browser` from the source folder. Use `node loot-test.mjs` for distributions and save integrity and `node challenge-test.mjs --sample` for the untrained controls. The campaign tests seed the random sequence, which is different from entering a map number in the game. Sequence 71 declines every third offer and skips every second entrance. Travel choices can diverge after the initial seed.

```powershell
foreach ($style in 0,1) {
  $env:CHILL_FOUND_ONLY = "$style"
  foreach ($seed in 17,42,46,71,379,441) {
    node chill-test.mjs $seed
  }
}
Remove-Item Env:CHILL_FOUND_ONLY
npm run test:chill-party
```

---

# Historical checks · 0.30.0 and earlier

The following observations describe earlier builds. Use the section above for current loot behavior, test settings and results.

## Chillquest 0.30.0 · Dungeon bosses

**Try a counter.** Open the Boss guide at Ivory Chapel. Set one tactic to Lowest health. Assign it to Cantor Ysra, then enter. Look for the shield falling as her escorts die. At Sepulcher of Ash, check the armor tip, the 65% and 27% ticks and the loot pool. After the fight, check the named drop in the guide and inventory.

## Controlled fights

Level 8 Vanguard, seed 3033, auto combat. Each comparison starts with the same stats, companions, enemy positions and random sequence. A test fixture puts the hero in the actual guardian chamber with its escorts. The script changes one setting or spends the same two points on Chain Spark and one of its runes. Times are simulated game seconds, rounded.

| Boss | Change | Outcome |
| --- | --- | --- |
| Cantor Ysra | Bosses & elites, Manual only for Control | Defeat after 109s |
| Cantor Ysra | Target Lowest health instead | Victory in 29s, 139 HP remaining |
| Cantor Ysra | Keep boss priority and set Pull to Interrupt casts | Victory in 38s, 112 HP remaining |
| Brass Castellan | Plague Wire | Defeat after 87s |
| Brass Castellan | Cold Current | Victory in 57s, 131 HP remaining |

These are reproducible examples of counterplay. Gear, movement, luck and other build choices can change the result. Run `node bosses-test.mjs` for the encounter suite and `node check.cjs opening33 bosses-browser` after building for the browser checks.

**Try a portal** — Enter a dungeon in Chill. Defeat the crowned boss and look for the blue portal. Click **Return portal** after the fight, then **Keep exploring**. At the vault, save and reload. Choose **Town** and use the blue portal in the square to check that you return outdoors. With no town discovered, only the entrance should be available.

**Try it** — Start a Chill campaign. Use Explore all on M. Look for a blue stone on the road and watch the log for the waypoint lighting up. Discover a cave or dungeon. Pass by or clear it, then visit a discovered town. At the town waypoint pick a lit road stone. Check that you land outdoors. Press M and use Walk to for a known entrance in that district.

**Supply trip** — Start a longer delve, clear a room and press P between fights. Return through the blue portal. Watch the last stretch outside and check the discovered rooms on M once your hero reenters. At the vault, choose whether to bank your bonus or risk it on another floor.

## Automated checks

| Scenario | Result |
| --- | --- |
| Boss identities | All 18 entrances have unique residents. None repeat during a five-floor delve. Checked all 22 bosses, every phase and 50 attack definitions. Each has an exclusive move. |
| Signature loot | Rolled 24 seeds per boss, checked multiple rolls of each of 44 items, innate stats, conditional powers, collection tracking and a reload. |
| Tactics and guide | Checked individual assignments, fallback and manual control. Chrome opened the guide on desktop and phone, restored a saved selection, reopened a mid-cast fight and checked the marked reward in Quests. |
| Dungeon bosses | Both types of entrance across nine districts had exactly one floor boss. The portal was unusable before the kill. A new floor required a new victory. |
| Portal choices | Tested early departure, continued exploration, the vault, a locked town, both destinations, a reload at the choice and a return from town. The vault paid once. |
| Underground challenges | All three forged writ routes included a boss. Checked post-reward travel on vault contracts and automatic travel to town with a full pack. |
| 1,200 seeded floors across nine districts, two site types and five depths | Every room was reachable before and after opening the treasury and Echo passages. Each seed regenerated the same floor. |
| Geometry sample | 13 to 35 rooms before secrets, 1,196 distinct sets of connected endpoints, 886 initial layouts with loops |
| Explore all on 120 floors with combat removed | The hero walked to every room, including both secret rooms. Each run had a 450-second simulation limit. |
| Three- and five-floor runs with combat | The test hero cleared all vaults. Banking awarded the bonus once. Save and reload preserved the vault decision. The final floor banked automatically. |
| Defeat on the second floor of a new visit | The unbanked bonus was lost. Retrying resumed on the surface. |
| Idle vault decisions | A healthy party with potions continued. A hero with no potions cashed out. |
| Desktop and phone in headless Chrome | Checked the town waypoint and outdoor landing at both widths. On desktop, pinned a known dungeon, walked to the entrance and began a five-floor delve. Also tested challenge selection, floor map zoom, dragging and markers. |
| Wilderness routes | The geography checks covered 864 road stones in 432 districts. All were reachable and outside entrance discovery range. A round trip between the first and last district preserved hidden sites, vault progress and the ability to revisit the final beacon. |
| Travel restrictions | Undiscovered stones and attempts to launch underground jobs from town were rejected. The hero had to reach the door before choosing a depth. |
| Dungeon supply trips | After reloading in town, the return portal led outdoors. Walking to the entrance restored the same floor, rooms and fog. |

The multi-floor tests use a high-level character in the first district to isolate navigation, transitions and payouts. They do not establish balance for an early-game five-floor attempt. The browser tests use saved fixtures and simulated viewports.

## Campaign checks

A scripted Chill player using simulation seed 441 and the default one-floor entrance option finished Chapter I with all four classes. These results use automatic travel and combat with scripted build and purchase decisions.

| Class | Entrances | Portal exits | Enemies defeated | Emergency escapes | Deaths |
| --- | ---: | ---: | ---: | ---: | ---: |
| Vanguard | 14 | 14 | 377 | 1 | 0 |
| Arcanist | 15 | 15 | 413 | 1 | 0 |
| Ranger | 15 | 15 | 393 | 0 | 0 |
| Reaver | 16 | 16 | 440 | 0 | 0 |

The same builds finished eight additional Chapter I campaigns across seeds 17 and 71. Seed 71 skips alternate entrances and declines every third offer. Across all 12 runs the scripted player opened 149 vaults and recorded one death. These runs included regular shopping, forging, skill upgrades and equipment swaps. A well-equipped hero can overwhelm some defenses. The controlled fights above isolate the choices that matter on a weaker build.

The Explore all simulation opened all 18 ordinary vaults in one journey. Four Idle campaigns completed both chapters with mixed and same-class parties in Chapter II. Eight Wander simulations checked local exploration, missed sites, backtracking and a reload on the return path. The automated route checks allow more simulated time for the larger floors.

Run `node portal-test.mjs` for boss and exit logic. After building, use `node check.cjs opening32 portal-browser` to test both destinations in Chrome.

Run `node labyrinth-test.mjs` for the generator and gameplay checks. Run `npm run build` followed by `node check.cjs opening30 labyrinth-browser` for the browser checks.

---

# Earlier playtest · Chillquest 0.27.0 · Wander priorities and nemesis tactics

**First run** — Try New game → Chill → Vanguard. Leave Wander and Auto enabled. Press M, open Detours and watch for a mint diamond on the map when a caravan comes into view. The menu explains why the hero changed course. Try Skip once during the approach. World seed 123078504 replays the terrain from the preview. The hero may take a different turn and miss the wagon.

## Chapter I comparison

The same scripted player completed both builds on random number generator seeds 17, 441, 71, 46, 379 and 42 with all four classes. These are simulation seeds. The World seed field controls the landscape only. The player spent earned points, equipped upgrades, bought and forged gear, chose quests and answered the usual Chill prompts. The new build used all four detours and the standard combat presets.

| Measurement | 0.26.0 | 0.27.0 |
| --- | ---: | ---: |
| Completed campaigns | 24 / 24 | 24 / 24 |
| Caravans rescued out of those spotted | 24 / 108 | 108 / 108 |
| Cargoes lost | 84 | 0 |
| Falling stars collected out of those encountered | 27 / 49 | 46 / 46 |
| Named captains encountered | 20 | 71 |
| Captains encountered again | 4 | 19 |
| Captains defeated | 18 | 68 |
| Heroes escaping at least one fight | 19 | 11 |
| Total mid-fight escapes | 29 | 20 |
| Withdrawals before combat | 76 | 74 |
| Heroes defeated | 4 | 5 |
| Save and reload checks | 856 | 904 |
| Mean simulated minutes | 64.7 | 69.6 |

**Balance finding** — The upgraded heroes rescued every spotted wagon and gathered every star in this sample. They had more opportunities to shop and fight captains. Later routes, experience and drops changed, so the numbers cannot isolate one cause for changes in difficulty. The extra stops added about five minutes of game time per run. These simulations exclude time a human spends making decisions. The next human playtest should check how often those extra sales feel worthwhile.

**Potion minimum** — A second set of 24 campaigns with the minimum set to three had identical recorded outcomes. A controlled replay made the tradeoff visible. The game was saved during a real Wander approach to Albin’s wagon. Both branches used the same random stream and began with one potion. With Any, the hero rescued Albin and reached the sale. With a minimum of two, the hero returned to the original walk and the cargo was lost. The setting governs voluntary detours. It cannot prevent an encounter on the hero’s route.

**Two chapters** — Seed 441 completed the Hollow Marches with a Vanguard and Arcanist and again with two Rangers. Both parties visited all nine districts and finished Chapter II without a defeat.

## Controls and persistence

- Saved and reloaded during a falling star, collected six crystals once and resumed the interrupted trail. Checked a missed deadline, a remembered hazard, depleted supplies and an undiscovered gate.
- Verified that orders, travel pins, manual combat, jobs, retreat and a pending town visit override optional detours. Seven Wander journeys checked perception, missed sites, continuous walking and backtracking.
- Tested the nemesis preset, the normal elite fallback, the escape condition and automatic Push and Pull against a captain in smoke. Manual control left both actions to the player.
- Chrome opened the map and Detours, changed and saved a potion minimum and switch, skipped the current approach, saved a nemesis tactic and watched a sale. Widths included 320, 390, 844 and 1440 pixels.
- The preview uses a saved Wander encounter switched from Idle to Chill and a separate controlled falling star. It shows game rendering and controls. The campaign comparison used fresh starts.

Run `node initiative-test.mjs` and `node check.cjs opening29 initiative-browser` after building. For a four-class comparison use `node chill-test.mjs 441` and repeat with `CHILL_RESERVE` set to `3`. The historical results below refer to earlier builds.

---

# Chillquest 0.26.0 · Roads, trade and recurring enemies

**Try a first run.** Choose New game → Chill → Vanguard. World seed **13151877** puts a caravan on the first road. Choose Direct in the travel controls. Watch for the striped wagon and a named captain. If the captain escapes, press Q to check the learned resistance. Discover the settlement to reveal the gate pin. Leave the seed blank on the next playthrough to compare the landscape.

## Scripted Chill campaigns

Four classes each played six Chapter I runs using random number generator seeds 17, 441, 71, 46, 379 and 42. Those test seeds control the simulation, including the choice of world seed. A player script chose equipment, talents, upgrades and jobs at the usual Chill pauses with Wander and Auto combat enabled. The second group also switched the first trait to armor, targeted healers first and used potions at 60% health after a regroup or defeat.

| Measurement | Regular upgrades | Adjust after trouble |
| --- | ---: | ---: |
| Campaigns completed | 24 / 24 | 24 / 24 |
| Heroes escaping a fight | 19 | 19 |
| Mid-fight escapes | 29 | 27 |
| Withdrawals before combat | 76 | 74 |
| Heroes defeated at least once | 4 | 4 |
| Total defeats | 4 | 4 |
| Save and reload checks | 856 | 858 |
| Vanguard defeats | 0 | 1 |
| Arcanist defeats | 1 | 1 |
| Ranger defeats | 2 | 1 |
| Reaver defeats | 1 | 1 |

The second strategy led to two fewer escapes and the same number of defeats. Six seeds per class give a limited picture of difficulty. Different decisions can change later encounters and item rolls. These automated runs leave the readability of ambushes, trade offers and retreat cues for human playtesting.

**Two chapters.** Seed 441 reached the end with a Vanguard and Arcanist, then with two Rangers. In Chapter II the parties reached all nine districts and opened 18 and 40 link windows respectively. The tests included 27 and 32 reloads in Chapter II and a check that the partner stops moving at victory.

## World checks

| Feature | What the tests exercised |
| --- | --- |
| Procedural geography | 24 world seeds across both chapters, totaling 432 districts. A four-direction search from the start reached every tested town node, landmark, cave, dungeon entrance and trail end. Pathfinder checks covered river crossings. Replaying the same seed with a different class or reloading reproduced the terrain. |
| Caravan | The hero reached a real ambush. One branch missed the deadline. Another cleared the raiders and earned a 25% sale. Checks covered a paused purchase, a reload, leaving and automatic trading. |
| Patrols | Saved mid-duel, resumed to the same winner and checked the alliance discount. A nearby camera position showed the patrols trading shots. |
| Returning enemies | Interrupted a smoke escape, allowed a separate escape, tested a defeat and checked the new resistance. A later raid kept one captain and the surviving guards. The market recovered and the trophy paid once after a kill, reload and retry. |
| Browser controls | Chrome exercised the seed field, mode changes, map, journal, saved pin, discounted sale and 320-pixel layout. A recorded withdrawal tested the regroup controls. A known shrine was reset to test the optional detour button. |

**Fresh Chill start in Chrome.** From the opening menu, a Vanguard on world 13151877 switched to Direct, spent the first point, passed the trail merchant and completed two jobs in Hearthmere. At 144 seconds of game time, Garr the Knotted escaped and Oona offered the caravan sale. Different builds can kill the captain before the escape.

**Idle route coverage.** Three Direct runs recorded 222, 198 and 199 kills. Two cleared all nine guardians below the old 200-kill threshold. The test now checks all nine guardians, an encounter with each regional captain and an average of at least 20 kills per district. The three runs that accepted all side quests kept the original minimum of 245 kills.

The preview uses a series of saved game states to show the ambush, escape, patrol, journal and gate fight. The gate fixture isolates the raiding party and boosts the hero so the reward check is deterministic. The campaign measurements above use earned stats and normal encounters.

**Reproduce the checks** with `npm test`, `npm run test:browser` and `npm run test:chill-party`. Run `node chill-test.mjs 441` for one four-class sample. Set the environment variable `CHILL_ADAPT` to `1` for the second strategy. Run `node geography-test.mjs 24` and `node living-test.mjs` to isolate the new world tests.

---

# Chillquest 0.25.0 · Combat, exploration and Chill difficulty

**First run.** Start a Chill campaign, then use M → Wander to pick an instinct. Press K to save a movement style. A Ranger with Kite and a Vanguard with Circle are easy to tell apart in a pack. Try spending a point at level 2. At Bramblecrown, watch for Rime bark, then see what happens when the hero lands a storm hit or strikes from close range.

## Chapter I · Scripted Chill campaigns

The comparison covers four classes on seeds 17, 441, 71, 46, 379 and 42. Both sets used Wander, Auto combat and the normal Chill decision pauses. A scripted player spent earned points and gold, compared equipment, forged upgrades and made quest decisions. In the second set, the player also switched the first trait to armor, chose Healers first and set potions to 60% after a regroup or defeat.

| Measurement | Regular upgrades | Adjust after trouble |
| --- | ---: | ---: |
| Campaigns completed | 24 / 24 | 24 / 24 |
| Heroes escaping a fight | 17 | 17 |
| Emergency escapes | 27 | 21 |
| Heroes defeated at least once | 5 | 2 |
| Total defeats | 7 | 2 |
| Withdrawals before combat | 78 | 76 |
| Save and reload checks | 860 | 843 |
| Vanguard defeats | 0 | 0 |
| Arcanist defeats | 5 | 2 |
| Ranger defeats | 1 | 0 |
| Reaver defeats | 1 | 0 |

The new guards reward a counter, but difficulty did not rise across the board. The 0.24.0 baseline had 36 escapes and ten defeats with regular upgrades. Arcanists still accounted for most defeats in 0.25.0. These are automated results. The same seed can produce different later drops or encounters when an earlier decision changes. The tests cannot establish how readable the fights are to a new player.

**Two chapters.** On seed 441 a Vanguard recruited an Arcanist and a Ranger recruited another Ranger after The Last Beacon. Both pairs cleared the nine districts of the Hollow Marches. They opened 33 and 36 link windows, respectively. The Chapter II runs included 29 and 30 reloads.

## What the new tests cover

| Roadmap | Checks |
| --- | --- |
| 27 · Combat | Thirteen weapon forms and seven attack styles, heavy strikes, saved knockback, immunity for elites, finish effects, breakable scenery, ore persistence, bounded sound effects and steady aiming. |
| 28 · Exploration | Different choices at the same fork, ten recent decisions, a pin overriding a route, and saved instincts. On seed 24171, Prospector, Delver and Cautious each finished Chapter I in Idle at 1/40-second simulation steps. They made 198, 106 and 86 trail decisions respectively. |
| 29 · Guardian defenses | Phase timing, the alternative counter, the elemental hit, bonus threshold, expiry, mode change, reload and a real basic attack on each guardian. |

A controlled Arcanist hit compared +14% and +15% of the matching element after loading the same encounter. With the higher bonus, the basic hit broke the guard and opened a three-second window. The damage figures include the extra point of elemental bonus.

| Guardian | Guarded hit | Breaking hit |
| --- | ---: | ---: |
| Bramblecrown | 11 | 23 |
| The Gilded King | 12 | 25 |
| Astral Colossus | 12 | 25 |

**Chrome checks.** The new scenarios cover the Wander panel, saved tactics and settings at 320 and 1440 pixels, axe, fire and chain lightning effects, Web Audio source starts and a live guardian phase change. The damage test checks white ordinary hits, larger yellow critical hits and red incoming damage at desktop and phone sizes. Sound playback was checked through browser events and generated samples. A listening test and a first-time human playthrough remain useful.

**Regression fixes.** Explore all now investigates a visible entrance or cache before taking a competing turn. A seeded campaign verified all 18 vaults. Off-class weapon rolls use the destination class’s weapon pool, so a solo hero of any class can find Ashcleaver.

## Reproduce the new checks

Use Node.js 24 and Chrome. Set CHROME_PATH if Chrome is installed elsewhere. The source archive contains the test scripts. Browser tests open a separate local profile.

```powershell
npm ci
npm run build
node combat-test.mjs
node check.cjs opening27 combat-browser
node check.cjs hits27 numbers
npm run test:chill-party
foreach ($mode in @('', '1')) {
  $env:CHILL_ADAPT = $mode
  foreach ($seed in @(17,441,71,46,379,42)) { node chill-test.mjs $seed }
}
Remove-Item Env:CHILL_ADAPT -ErrorAction SilentlyContinue
```

Use `npm test` and `npm run test:browser` for the full simulation and browser suites. The following sections preserve the results for earlier builds.

---

# Chillquest 0.24.0 · Roadmap playtest

**Where to start.** Choose New game → Chill. Reach level 2 and spend a point with T. Use K to change your target priority. When a tougher gate forces a retreat, inspect the enemy, switch a tactic or head to a known detour. After The Last Beacon, enter the Hollow Marches. Use H to recruit Ash, then J to try Cover fire. The second hero is optional.

## What changed

- Three party presets save a formation, an ally target rule and a pair of attacks. Free roam keeps independent decisions. Cover fire works with basic attacks. Crossfire uses the leader’s fire skill and the ally’s storm skill.
- Blue arcs show the ally’s target. A green countdown ring marks the opening for a linked hit. When the chosen reply lands in time, the damage number includes the bonus and a separate label confirms it.
- Quests shows the remaining time on a roaming bounty. An expired diamond clears during combat. One payment clears every mark from that watch. Contract proof requires its own named target.

## Chapter I · Chill

A scripted player ran every class on six world seeds with Wander, Auto combat and Chill’s normal decision pauses. It spent points, checked equipment and made purchases using earned resources. A second run on each class and seed also switched the early trait to armor, prioritized healers and set the potion threshold to 60% after a regroup or defeat.

| Chapter I measurement | Regular upgrades | Adjust after trouble |
| --- | ---: | ---: |
| Completed | 24 / 24 | 24 / 24 |
| Heroes who escaped mid-fight | 19 | 19 |
| Emergency escapes | 36 | 21 |
| Heroes defeated at least once | 6 | 2 |
| Total defeats | 10 | 2 |
| Pre-combat retreats | 77 | 78 |
| Save and reload checks | 855 | 847 |

The revised build still made upgraded heroes back out of fights. Changing tactics reduced repeat escapes and deaths in this sample. The same choice can alter encounter order and future drops. These figures describe these seeds and the scripted decisions.

**Two full Chill journeys continued past The Last Beacon.** On seed 441 a Vanguard recruited an Arcanist, and a Ranger recruited another Ranger. Both parties completed all nine districts in the Hollow Marches. They withdrew from five and six dangerous patrols respectively before combat. Their fire and storm orders opened 23 and 65 link windows. Both heroes’ skill trees and equipment were compared at each player decision to catch unscheduled changes. The tests reloaded 28 and 31 times during Chapter II.

## Chapter II · Party behavior

Four seeded Idle campaigns started in Chapter I with Explore all, completed the chapter, recruited Ash and finished the Hollow Marches. Each campaign resumed from serialized state in both chapters. These runs exercised travel and combat at a fixed simulation step. The separate Chrome checks used the actual menus and save slots.

| Seed | Leader and ally | Formation and priority | Links opened | Follow-ups landed |
| ---: | --- | --- | ---: | ---: |
| 843 | Vanguard and Ranger | Rear guard · Focus fire | 14 | 6 |
| 844 | Arcanist and Reaver | Pincer · Protect leader | 51 | 4 |
| 845 | Ranger and Arcanist | Side by side · Split targets | 39 | 10 |
| 846 | Reaver and Reaver | Pincer · Focus fire | 23 | 5 |

All four used basic attacks for the link. The 25 successful replies across 127 windows illustrate why a link is an opportunity. A target must survive the first hit and stay alive until the ally gets in range and strikes. These four runs use different classes and different maps, so they cannot rank formations. No party wiped in this sample.

The controlled tests also linked real fire and storm skills on all four classes, including two Reavers and a reordered skill bar. A paired comparison with the same random rolls produced a 17-damage ordinary hit and a 23-damage linked hit after rounding. The tests checked a wrong skill, a different foe, an expired window, a cooldown, manual targeting, a disabled spell, switching leaders and a reload between attacks. Movement checks included a wall on the actual map, a pending area attack, a lingering hazard and a moving flank.

## Roadmap coverage

| Cards | What the checks exercise | Main test files |
| --- | --- | --- |
| 01–03 | Combat sequences, interrupts, guardian phases, passive paths and saved choices | phase-test, phase-browser, mobility-test |
| 04 | Moving packs, expiration, single payment, reward proof and contract resumption | phase-test, contracts-test |
| 05–08 | Six legendary effects, echo passages, professions, protection of locked gear and all ten expedition depths | phase-test, phase-browser |
| 09–10 | Equipment visuals, four class starts, Ranger shots, Reaver attacks, changing classes | equipment-browser, phase-browser, phase-test |
| 11–13 | 16,000 loot rolls, keeper rematches, ten specialization choices, saved reactions and imprint preservation | treasure-test, expansion-test |
| 14–17 | Both sides interacting with water and oil, dungeon routes, three writ outcomes and four expedition dangers | expansion-test, expansion-browser |
| 18–23 | Three transformative sets, nine elite pairings, mastery changes, guardian trophies, temper risks and three timed events | expansion-test, expansion-browser, phase-test |
| 24–26 | Party controls, movement, targets, linked attacks, manual overrides and campaign saves | squad-test, squad-campaign, squad-browser |

**Verification.** All 29 simulation test files and 26 browser scenarios passed. A separate Chrome check used all six roadmap tabs, all filters and the four first-hunt comparisons at widths of 320, 390, 820 and 1366 pixels. The game browser tests used desktop and mobile-size viewports, with saved fixtures for later encounters.

## Reproduce the checks

Use Node.js and Chrome in the extracted source directory. Set CHROME_PATH if Chrome is installed in a different location. The browser checks use isolated headless browser profiles. Run the game build first.

```powershell
npm ci
npm run build
npm test
npm run test:chill-party
npm run test:browser
node roadmap.cjs
node roadmap-test.cjs
```

To repeat the 48 Chill campaigns, run the seed commands in the previous test below. The automated player follows scripted build and shopping decisions. The results do not measure enjoyment, readability during a live session or performance on a physical phone.

---

# Earlier comparison · Chillquest 0.23.1

**Upgrades still pay off.** On the original 12 class and seed combinations, no upgraded hero in 0.23.0 needed to break contact after engaging a district guardian. In 0.23.1, eleven did. Three died at least once. All twelve eventually cleared the first chapter.

The first two captains keep their original difficulty. From Bramblecrown onward, tougher captains can strike from range and the regional guardians have time to use their phase attacks. Healers and lantern bearers give you a reason to change targeting. Each fight has fixed stats for its district and world difficulty. Improving your hero does not strengthen the enemy.

## Does changing the build help?

I ran each of four classes on six world seeds, then repeated the same 24 combinations with a different response to trouble. Both strategies spent earned points, compared equipment, shopped and forged at the same types of stops. The hero always traveled in Wander with Auto combat at the default 1× speed.

| First chapter | Regular upgrades | Adjust after retreat or defeat |
| --- | ---: | ---: |
| Campaigns completed | 24 / 24 | 24 / 24 |
| Heroes who broke contact in combat | 19 | 19 |
| Times heroes broke contact in combat | 36 | 23 |
| Heroes defeated at least once | 6 | 3 |
| Total defeats | 10 | 4 |
| Pre-combat retreats from dangerous patrols | 77 | 78 |
| In-memory save and reload checks | 849 | 849 |

**What changed in the second set.** At the first emergency retreat or defeat, the scripted player equipped the armor trait in the level-three row, selected **Healers first** and set the potion threshold to 60%. It kept these choices for the rest of the journey. These are player actions available in the normal game. The Chill AI leaves those decisions to you.

| Class | Campaigns with a mid-fight retreat | Defeats with regular upgrades | Defeats after adjusting |
| --- | ---: | ---: | ---: |
| Vanguard | 4 / 6 | 0 | 0 |
| Arcanist | 5 / 6 | 6 | 3 |
| Ranger | 6 / 6 | 3 | 1 |
| Reaver | 4 / 6 | 1 | 0 |

**What to try.** Start with the Vanguard if you want more room to experiment. For the sharpest test, try the Arcanist. On seed 17 the Arcanist died four times with the usual upgrades and survived without a death after changing tactics. On seed 71 that adjustment led to two deaths where the first strategy had none. A different plan can change the route, timing and later drops. This small, automated sample cannot establish the best build or predict an individual player's experience.

## What happens after a retreat?

A threat spotted before combat can still send the hero looking for easier work or chasing an outrider. The new **Regroup** choice appears after the hero escapes a losing fight at a tougher gate and reaches safety. A wounded enemy stays wounded. Check resistance and target priority, change equipment and skills, visit a discovered town or head to a nearby discovery if a safe path exists. The game waits for your decision unless you opted into automatic retries. The same group allows only one emergency escape.

I checked a real retreat from the Astral Colossus in the standalone game with headless Chrome. The hero finished the withdrawal, paused and remained paused across a reload. The tactics, inventory and skills panels worked from safety. Separate branches tested a previously spotted treasure, a trip to town and re-engaging the wounded boss. The choice card was checked at 1440×900, 390×844, 320×640 and 820×390. Physical phones were outside the test scope.

## Reproduce the comparison

The tests used the live simulation at 40 steps per simulated second. No injected equipment, gold, experience, teleports or automatic training were used in the 48 full first-chapter runs. The separate gates test uses controlled scenarios to isolate retreat rules. No balance changes were made to Chapter II, Idle or Active encounters.

From the source folder in PowerShell with Node.js 24 and Chrome installed, run the following.

```powershell
npm ci
npm run build
node gates-test.mjs
$env:CHILL_ADAPT = ''
foreach ($seed in 17,441,71,46,379,42) { node chill-test.mjs $seed }
$env:CHILL_ADAPT = '1'
foreach ($seed in 17,441,71,46,379,42) { node chill-test.mjs $seed }
$env:CHILL_ADAPT = ''
node check.cjs opening25 gate-browser
```

---

# Earlier baseline · Chillquest 0.23.0

The following results describe the opening-menu release before the difficulty changes.

**Ready for a first player session.** Start a new Chill campaign at 1× with the default Vanguard. Let the hero reach level 2, spend the talent, then compare your two starting items. Try saving at a quest offer and making a copy before you answer it. Each slot should remember the path you took.

## Findings

- **Upgrades mattered.** All 24 heroes who kept their starting gear and saved every point fell before defeating the first guardian, at levels 4–6. After a reload and a full simulated minute with no response, each was still defeated. Spending earned points, equipping items already collected and choosing Retry let every hero clear that guardian on the next attempt.
- **The upgraded route was forgiving.** All 12 first journeys reached The Last Beacon without a death. They visited all nine districts, defeated 107 district guardians and recorded 3,989 kills. One Ranger went around an optional guardian. Every run defeated the final guardian, unlocked the next journey and retained it across reload.
- **Interruptions were frequent.** The 12 journeys totaled 35,999 simulated seconds, about ten hours at 1×. There were 900 choice pauses, averaging one every 40 seconds of movement and combat. These can come in clusters. Browsing menus and thinking time are excluded.
- **What to watch for.** Upgrading regularly may make the later fights too safe. If shopping breaks the flow, try **Settings → Customize → Shops & forges → Pass by**. You can visit counters yourself. **Quest rewards → Collect** also reduces pauses. Earned town decisions still get a review. The tested defaults keep both pauses on.

| Pause | Count |
| --- | ---: |
| Roadside merchants and forges | 214 |
| Caves and dungeons | 178 |
| Reward reviews | 168 |
| Separate level-up prompts | 163 |
| Quest offers | 119 |
| First visits to town counters | 58 |

A reward and a level-up can share one prompt. The scripts made 237 equipment swaps from the pack, 122 purchases, 190 forge upgrades and 27 town decisions. They accepted 150 entrances. The engine did not change equipped items or the skill tree between player choices.

## Complete first journeys

All started at level 1 with one basic attack. The tests left travel on Wander, automatic combat on, speed at 1× and all optional assistance off.

| Seed | Class | Level at finish | Kills | Guardians | Active time | Choice pauses | Reloads |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 441 | Vanguard | 17 | 325 | 9 | 44m 55s | 74 | 32 |
| 441 | Arcanist | 18 | 379 | 9 | 59m 35s | 83 | 34 |
| 441 | Ranger | 17 | 343 | 8 | 46m 47s | 69 | 32 |
| 441 | Reaver | 17 | 333 | 9 | 45m 35s | 71 | 32 |
| 17 | Vanguard | 18 | 379 | 9 | 60m 00s | 73 | 32 |
| 17 | Arcanist | 17 | 333 | 9 | 50m 22s | 76 | 32 |
| 17 | Ranger | 18 | 347 | 9 | 55m 57s | 82 | 33 |
| 17 | Reaver | 18 | 328 | 9 | 49m 02s | 80 | 34 |
| 71 | Vanguard | 16 | 323 | 9 | 47m 00s | 76 | 33 |
| 71 | Arcanist | 15 | 280 | 9 | 39m 06s | 64 | 30 |
| 71 | Ranger | 16 | 320 | 9 | 54m 14s | 73 | 33 |
| 71 | Reaver | 16 | 299 | 9 | 47m 26s | 79 | 33 |

## How the checks worked

**Engine runs.** Scripts played the live decision-aware game loop at 40 steps per simulated second. At pauses, a scripted player chose talents, passives, traits, mastery and equipment, bought affordable upgrades and improved weapon and armor at forges. Seeds 441 and 17 accepted every quest offer and entrance. Seed 71 skipped every third offer and every other entrance. No boosts, debug movement or injected currency were used in those journeys or the defeat sample.

At every decision the script attempted ten more steps and compared the entire paused state. It serialized and restored campaigns 390 times, including combat in each district and pending prompts. These were in-memory save round trips. The browser tests below exercised actual local storage.

**Browser checks.** Headless Chrome ran the standalone Three.js build with a fresh, isolated profile. A new game went through the title screen, automatic movement and combat at 1×, the first level-up, a player-selected skill and equipment change, the tactics screen, then 3× travel to a quest offer, its reward and a shop. Reloads checked the pause, character, gold and reward state. Separate checks exercised defeat and retry, town storage, forging, automatic visits, quest decisions and switching modes.

**Save and mode checks.** The title screen was checked at desktop and phone viewport sizes. Tests covered naming, creating and loading all three slots, copying and deleting, cancelling a deletion, refusing to overwrite a full library, idle time at the menu, a damaged save and a browser with storage disabled. All 84 combinations formed by varying one control at a time across the three presets survived a save round trip. Additional cases exercised independent auto training, level review, manual equipment with auto trade, locks and automatic retries in manual combat.

**Scope.** These are automated tests. The scripts follow a consistent upgrade strategy. They do not measure how intuitive the choices feel, how often a new player will die, or performance on a physical phone. The full-length runs covered Chapter I and entry into Chapter II. Browser checks used simulated viewport sizes and temporary browser profiles. They left personal campaigns untouched.

## Repeat the playtest from source

With Node.js 24 and Chrome installed, run the following in the extracted source folder. Set CHROME_PATH if Chrome is installed elsewhere.

```
npm ci
npm run build
node participation-test.mjs
node challenge-test.mjs --sample
node chill-test.mjs 441
node chill-test.mjs 17
node chill-test.mjs 71
node check.cjs title24 welcome
node check.cjs chill24 chill-browser
node check.cjs pause24 pauses-browser
node check.cjs regroup24 regroup-browser
node check.cjs town24 hearthmere
```

