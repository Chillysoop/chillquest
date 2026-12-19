# Chillquest · v0.58.0 internal verification

Target selection, cast eligibility and movement timing were evaluated with matching initial states in the archived v0.57.0 build and the release candidate. No changes to skill damage, cooldown duration or enemy statistics.

- The targeted geometry benchmark used 16 single-step decisions across both ranged classes. The prior default spent 10 of 16 group casts on fewer than two enemies. The candidate held 4 and hit a group with all 12 casts it made.
- In a deliberately symmetric overlap stress test across all classes, the candidate escaped 32 of 32 paired warnings compared with 0 of 32 in the baseline. This demonstrates the steering correction in this fixture only.
- The regression suite covers conflicting presets, manual aim, changes in upgrade geometry, movement reserves, ability sequencing, partner focus and actual post-save orders. Existing matched boss difficulty checks passed after preserving the aggressive stance commitment to attacks. Earlier combats changed the critical-hit sequence. Disabled random critical strikes in the isolated rematch setup so the target survives to exercise the existing persistence assertions. All original win and loss assertions remain.
- Eight simulated half-hour Chill sessions sampled two seeds and all classes. One session had a cluster of five defeats under repeated automatic retries. A replay with targeting changes recorded four, and the existing adaptive build policy recorded two. Progress continued. Watch for excessive interruptions during human play. These samples are not estimates of player win rates.
- Loaded v0.57.0 campaigns during combat for every class. Verified presets, active enemies, cooldowns, equipment, progression, controls and continued simulation. Tested narrow and desktop tactics layouts, preset persistence, update search and history, Chromium and WebKit touch emulation. Physical device performance remains unverified.

# Chillquest · v0.57.0 internal verification

- Compared campaign topology across both chapters, checked path clearance in both directions, reload stability, old save terrain, discovery persistence and map coverage in terrain-test.mjs. The initial extra trail layout extended full exploration beyond the existing regression budgets. Reduced path density by region and repeated those tests without changing their limits.
- Started and progressed saves with the previous release across all playable classes, resumed them in this version and verified progress, inventory, network and collision data. Compared geography before and after campaign decisions.
- Inspected the rendered environments in Chromium. Adjusted separation around interactions, the camera-relative approach and discovery from either side. Verified the restored map can issue a return order. Checked touch input at all graphics settings in Chromium and WebKit on Windows. Physical device performance remains unverified.
- Eight simulated half-hour Chill samples across all classes and two seeds reached no full backpacks. Automated choices do not measure player decision time.
- Tested update dismissal and history, feature search, anonymous local hosted build and menu interaction. The browser fixture uses generated saves and synthetic input.

# Chillquest · v0.55.1 internal verification

Campaign continuity, backup restoration, optional progress and repeat play are covered by continuity-test.mjs. The release checks cover the live catalog, archived wording, negative search cases and narrow layouts. Earlier technical records follow.

# Chillquest · v0.55.0 playtest

## Settlement choices and follow-up quests

All 61 simulation and rules scripts passed during the v0.55 release run. The focused tests were also run separately as the presentation and quest logic changed. The Ranger completed the original 18 quest stages with district-tier equipment on seed 441. The layout checks examined 30 villages across five seeds.

The new quest tests ran the protection and trade outcomes for each of six travelers. They started from the equivalent of a completed v0.51 village, postponed and resumed conversations, and reloaded between stages. Tests checked the destination speaker, assignment, return, settlement inventory, purchase persistence, one-time gifts and local restock price. Additional checks covered an Idle choice, carrying decisions into Chapter II, the watch cooldown, and a smaller dungeon patrol with the boss preserved.

These were controlled progression checks. They used a boosted Ranger, cleared unrelated enemies, disabled training pauses and started characters at the relevant settlements. They verify that the branches work. They do not measure combat balance or how frequently a wandering hero discovers a chain. The thirty-minute pacing results below belong to the previous build.

## Interface and hosting

Chromium touch emulation covered the village decision at 320×568, 390×844, 844×390 and 1024×768. The browser test verified a saved vote, a clue for an undiscovered destination, a journal target after discovery, an NPC conversation, an import at the market and a saved freight lift. The new portraits were generated from the character models. The release popup, search, class picker, help, shop and on-demand audio checks also passed. No physical iPad was used.

## Previous release · v0.51.0

## Village progression

Five seeds across two chapters produced 30 village plans. Each had three walkable doorways, two separate combat sites and a clear path between the square and each front door. The tests check the standing position of each resident separately from the hero’s stopping point.

On seed 441, a Ranger completed all 18 stages, reloaded after each acceptance and bought an item at each of the six merchants after unlocking the discount. The shop test confirms the item stayed sold after reloading and leaving. The first pass used boosted stats to isolate quest progress. The second used a prepared Ranger with district-tier gear and automated training. Both started in the village with unrelated enemies removed. These tests do not predict how often a wandering hero will find a village or how difficult every class will find it.

Run `node fronts-test.mjs` and `node fronts-test.mjs --regional` for these two setups. The touch browser check in `node village-browser.cjs` opens the second assignment, verifies the previous clue, accepts the quest and opens a specialty shop in a separate save.

## Thirty minutes in Chill

Eight simulations covered all four classes on seeds 441 and 71. Decisions were answered immediately and heroes received regular upgrades. The runs had 14, 14, 14, 20, 17, 17, 15 and 15 pauses. That averages 15.75 per 30 minutes, down from 28.75 in v0.47 but above the 10–15 target. Inventory peaked at 25–31 of 40 slots. Four retreats and one death occurred across the eight runs. These samples do not measure a full human session or the interruption cost of completing every side quest.

## Regression tests

All 60 simulation and rules scripts passed across the release run and a targeted rerun. The cast test initially found that the new residents were missing from the portrait atlas. The atlas was rebuilt from 99 character models and the cast test passed. The village checks were rerun after separating the residents from the arrival points.

## Browser checks

The hosted build was tested on a local server with a fresh profile. Tests covered the update popup, all 76 feature entries, filters, starting a character, a story choice, combat weight, help and on-demand audio. The tablet viewport and touch checks use browser emulation. There was no physical iPad test. Draw calls and triangle counts in the crowded scene describe render workload, not frame rates on a player’s device.

## Previous release · v0.47.0

## Release checks

The test pass covered 59 simulation and rules scripts and 57 browser scenarios. Failed checks were investigated and rerun during development. The older tests now account for Chapter II cinematics, the new level pause option, route variation, the actual portal position and the illustrated Spore Crown effect. The journal now names the missing postrunner. A title overlap was intercepting portal taps. The updated portal test clicks the rendered arch before testing both destinations and save recovery.

## Thirty minutes in Chill

All four classes ran on seeds 441 and 71. The harness answers choices immediately. For the same starting classes and seeds, the previous settings produced 261 decisions over eight runs. Key levels produced 230. Different upgrade timing can change subsequent encounters and drops. The busiest new run had 32 decisions. Packs peaked at 22–31 items in the new runs. None reached capacity. Five runs included retreats, and one included a death.

In eight additional attempts, the player stopped changing equipment after district one. Seven heroes died twice by district three, the eighth by district six. With regular upgrades the four full seed 441 comparisons all finished Chapter I. A full campaign without clearing spare gear at a counter can still accumulate substantial overflow. The no-cleanup runs finished with 40–47 held items. No overflow is deleted. Use the stash and duplicate review tools. Off-class storage now handles held items while protecting both party members and saved equipment sets.

## Rendering, controls and audio

Local Chromium and WebKit touch emulation at 1024 × 768 selected the same point in all three presets. Tested six regional landmarks as well as both kinds of main entrance in the Three.js view. In a staged fight with one boss and 16 guards, Low drew 266,210 triangles against 455,650 in High. Both used 77 draw calls. The combat overlay retained its resolution. The 70-second browser playback test covered 207 in-game seconds and played four music loops without a page error. This was a short session. It cannot establish long-session memory stability or physical iPad frame times.

Music tests decoded all 12 arrangements and 201 voice lines, checked common timing and verified the release of silent music buffers. The two new arrangements use the Adagio from Corelli’s La Follia, Op. 5 No. 12 (Rome, 1700). The browser version loads music and voices on demand. The offline edition embeds the recordings. No new voice acting was recorded. Perceived listening comfort remains a human check.

## Remaining device verification

On physical iPad hardware, use Settings → Device performance for timing, check touch orders near enemies at all detail levels, and repeat a crowded boss fight after a long roaming session. The readout measures command processing after a touch release. It does not measure display latency or collect analytics.

## v0.46.0 playtest

The release pass covered 58 simulation and rules scripts and 15 browser scenarios. The additional Chapter II browser check covered the optional conversation and save, both dungeon guides, four cinematic replays and persisted graphics settings. All 12 NPC responses passed save and reload checks. The roadmap was tested at four viewport sizes. The in-game and standalone builds include all 11 patch headings and 66 feature titles.

The browser pass found that basic attack icons differed between the action bar and other panels. All four classes now share their class-specific artwork across panels. A separate audio fixture lacked the enemy list needed by the new movement audio. Both failed checks passed on rerun. Audio checks covered 201 spoken lines, 111 combat takes and ten music tracks. These checks verify decoding, rotation and playback behavior. They do not evaluate listening comfort.

Chrome software rendering measured 77 draw calls in a staged scene with one boss and 16 guards, down from 251 in the baseline. A lower draw count does not establish a frame rate on real hardware. Physical iPad frame times, touch response and long-session memory remain unverified.

## v0.45.0 playtest

The v0.45 pass ran 57 simulation and rules scripts. The new dungeon passed both decisions and Idle play, including leaving before collecting the vault, returning and completing it. The rescue branch ran with all eight crew combinations through a saved guide choice, rescue, vault and return. A separate check verifies the one-use interruption at the summit.

Chrome checks included loading v3 campaign fixtures, character creation, combat, the title update, dismissal, town entries, guide choices, backup and restore, and simulated WebGL failure. With the standard camera, the gate used 76 draw calls, the bridge 64, and the Brass Castellan 27. An artificial 17-enemy group reached 251 calls. These are scene snapshots on software-rendered Chrome. Physical tablet performance and long-session memory still need testing.

## Previous measurements from v0.44.0

## Thirty minutes on the road

Run chill-test.mjs with CHILL_MINUTES set to 30. Pass a seed (441 or 71) and an optional class. The harness accepts prompts immediately. It tracks peak spare gear, first full bag, overflow, upgrades, decisions, retreats and deaths. A minute means sixty seconds of game time.

In a fresh Chill campaign, watch for washed-up cargo in the first district. Check the colors of the grass, the broken shipment and the fight nearby. After the first guard, look for a shield bearer or mirror hide. Change target priority or rotate damage types. Check that a fixed reward keeps the game moving while a council decision waits. Pause to expand all build reminders.

After the crossing, walk to Reedhaven, Saltbridge or Glassfall to light a new waypoint. Read the local job board before and after a rescue. Visit the dungeon in the Bell Orchard, the Pale Viaduct or Nightglass Reach and verify the local brew price and gate lanterns after returning.

## Matched comparison

The same eight 30-minute simulations ran against v0.43.0 and v0.44.0 with the default Chill settings for each build. Each pair below shows the earlier result followed by the new one. Peak load counts bag slots and overflow. The simulated player bought and equipped improvements at prompts without bulk-selling spares. Prompt counts include deaths. These runs skip time spent deciding.

| Class | Seed | Peak load | Prompts |
|---|---:|---:|---:|
| Arcanist | 441 | 52 → 32 | 50 → 33 |
| Ranger | 441 | 46 → 37 | 45 → 42 |
| Reaver | 441 | 38 → 31 | 38 → 31 |
| Vanguard | 441 | 47 → 24 | 43 → 31 |
| Arcanist | 71 | 25 → 20 | 31 → 32 |
| Ranger | 71 | 33 → 20 | 43 → 32 |
| Reaver | 71 | 32 → 24 | 38 → 30 |
| Vanguard | 71 | 37 → 22 | 39 → 30 |

Three bags filled in the earlier runs. None filled in the new runs. All eight new runs included a retreat or escape. Two included a defeat. Changes to drop timing or enemy behavior can change which routes and rewards a hero sees on the same seed.

## What catches the hero’s eye

In Wander and Explore all, watch a fight near a cache or a caravan. After clearing the patrol, the hero should come back for the chest before heading to a new town or ruin. Try a pin during the approach to take over. In a mine, check that both sluices turn on arrival and the treasury opens once. Gear dropped by hand should stay put.

Start with a fresh **Chill** campaign at **1×**. Keep **Start at Hearthmere** checked and use your preferred class. Leave the world seed blank for a surprise or enter **441** to compare the landscape across runs. Loot and encounters can still differ.

## The first crossing

- Meet Nell at Hearthmere. Compare her portrait with her model at the dock. Compare the neighbors’ faces, tokens and tools. Follow Pip from rescue to return.
- Open Nell’s river book in Heroes or Quests. Change class and check which calling appears first. Encounter a masked enemy, retreat, reload and check the sketch in The broken tokens.
- Look for spore buds, long ears, extended teeth and the blue quills of a ranged wisp. Check Past encounters after meeting a dungeon boss. Open River lore.

## Combat audio

- Listen to several attacks with the same weapon. The three variations should rotate without an immediate repeat. Change weapons between encounters and listen to the next basic attack.
- Try a heal, a shield and a movement skill. Check that a rejected cast makes no casting sound and a chain attack only plays once. Turn Sound effects off, then back on during a fight.
- Check that a rare drop and several simultaneous hits stay comfortable at your usual exploration volume. Listen for a smooth transition into boss music and quieter effects during speech.

## Quest clarity

- Meet Mira and accept the search for Pip. In Quests, check the current task, open What happened? to replay her request, then open Local rumor for a separate loot clue.
- Explore the old landing before visiting Thornwatch Crypt. Look for the next action, then check how it changes when you store, equip or sell the Undertow Bell. Return to the landing wearing it or borrow Nell’s clapper after defeating the Bell Keeper.
- Walk onto the raised dock, take the ticket to Hearthmere and find Fen. Try the reverse order by rescuing her first. Check that the lantern stays lit.
- At the Ivory Chapel and the King’s Cellar, read each choice aloud. Can you predict who needs help and what the easier fight will cost?

## Voice, skills and music

1. Pause during Ada’s letter. Resume, replay the line, then choose Meet Nell. Listen for overlapping dialogue. Answer Nell and check the speaker beside a quest quote.
2. Set Voice acting to Off in Settings. Replay a scene under Quests and check that subtitles and other audio still work. Save and resume to check the setting.
3. Compare the first skill on the hotbar to its icon in Skills and Tactics. At level two check the movement icons too.
4. Leave Hearthmere and listen over several minutes. The melody should pass between softer instruments, switch in a fight and settle back onto the same beat.

## Gear prices and sorting

Compare the coin on a backpack item with the merchant’s payout. In a town chest, try each sort in both directions, filter by slot, then store and take gear. Confirm the selected items move and the two lists keep their own order after a reload.

## First session

1. **Meet Nell.** Try a distinctive hairstyle or marking in the creator, then watch your hero walk through the gate. Reply to Nell and follow the lead toward Mira. Is it clear where you’re going and why? Did any hint cover the action?
2. **Watch a fight.** Hover over a dotted word, then press G. Check whether the definition helps you choose. Let the first fight play out on Auto. At level 2, spend a talent point. Compare a drop in Inventory and decide whether to equip it. What changed in the next fight? Can you tell a critical hit from incoming damage?
3. **Take a detour.** Tap the minimap to open the larger map, place a pin and watch what happens on arrival. Try **Wander → Prospector** below the minimap. Right-click the ground to hold a spot. Press **C** for Manual, left-click a foe and use **1** to attack. Restore **Auto** and **Wander**. Press **?** if you lose track of the controls.
4. **Visit home.** Lock an item. Choose **Inventory → Go sell**, talk to Tess, then use **Sell items** to sell a spare. If you found Pip, visit Bram from Quests. Can you use his offer on a piece of unupgraded gear? Compare a safe upgrade with the tempering preview on eligible gear. Leave by the portal and check where you resume.
5. **Come back later.** After another trip outside, revisit someone you spoke to. Did their response reflect your earlier answer? Check **Quests** for the next objective. If you reach a ruin, compare its entrance rating with the fight inside.
6. **Test a save.** Download a backup in **Settings**, then choose **Save & main menu**. Restore the JSON through **Saved games → Restore backup** into an empty slot. Check your hero, gear, conversations and current objective. Keep the original slot.

Try a second start. Tell Nell **I’ll search on my own**. Leave Wander on, without a pin. Compare that route to the first.

## The Last Ferry

- Start at Hearthmere. Pause the letter, continue, then choose Nell’s lead or search on your own. Can you say who is missing and why you left?
- At the Old Gate choose a signal. Reload, open Q, and replay that scene. The answer should already be set. Listen for the reply after the Gilded King.
- Take a detour. Check that the main quest stays current and scenes wait until the fighting ends. Try Idle and check the archive afterward.
- Finish at the Last Beacon. Check who catches the rope, then cross the river and look for Fenn. Chapter I should still be in the journal.

## Story dungeons

- Walk to Ivory Chapel in Foxglove Hollow or the King’s Cellar in the Old Gate. Use Enter. Check whether the NPC’s two answers make the tradeoff clear. Follow the room labels and watch the way ahead open.
- Use a backup to try the other answer. Compare the chapel choir or the floor around the ovens. Interrupt Ysra during a cast. When a portal opens, keep going to the vault. Can you find the ending in Quests later?
- Revisit the same entrance after completion and check the new layout. A contract should still follow its own route.

## On a longer run

- In **Tactics → Edit sequence**, save a short opening using learned skills. Set a different preset for bosses. Did the hero follow it? After a retreat, did you know what to change before trying again?
- Let the pack fill once. Check that **Pack full · Go sell** is easy to spot and that held loot can be reviewed. Try **Visit stash → Store all** in town.
- Listen as the road gives way to a dungeon, a fight and a boss. The score adapts Corelli’s *La Follia*, Op. 5 No. 12 (1700), using four synchronized layers. Check the transitions, the volume of hits and menu sounds, and the separate **Music**, **Sound effects** and **Ambient sounds** settings.
- On a copy of the campaign, lock a favorite item and try **Full Idle**. Check what changed when you return. Idle can spend gold, sell spares and assign skills.

## What to record

For a confusing moment, note what you expected, what happened and the last action you took. Include the device, browser, class, level, mode, world seed and location. A screenshot or exported campaign helps reproduce a stuck route or missed decision.

Automated phone and tablet checks use browser device emulation on desktop. Touch comfort, readability, sound and performance on physical phones and tablets still need hands-on testing.

## Try two builds

1. Open **Inventory → Combat weight** on a new hero. Check that the total is 6. Choose Dash and Push in Tactics from level 2.
2. At a forge, open **Improve**, pick your starter boots and choose a light fit. Watch the Dash cooldown and how far an enemy can push you. Revisit the forge and switch the same boots to heavy. Try to catch two enemies in a line. Does the front one bump the second? Can you see when a large enemy holds its ground?
3. Check a swap preview, reload a save and inspect the boots. Did the fit persist? Try returning to the original fit. Check your gold, upgrade level and travel speed.

A controlled push against an ordinary foe on clear ground moved it 3.06 m in light gear, 3.60 m in medium and 4.68 m in heavy. The same incoming hit moved the hero 4.44 m, 3.55 m and 2.31 m respectively. Dash took 3.52, 4.40 and 5.10 seconds to recharge.

## v0.37 opening playtest results

Eight 30-minute Chill simulations covered the four classes on seeds 441 and 71. They followed Nell’s lead, answered prompts immediately, chose gear by score, accepted quests and entered ruins. Each made one planned trip to see Bram. Real sessions will take longer to reach these milestones.

| Event | Time in the simulation |
| --- | --- |
| Level 2 | 21–23 seconds |
| Meeting Mira | 28–32 seconds |
| First dungeon boss | 2 minutes 40 seconds to 5 minutes 21 seconds |

All eight retreated. One Ranger died once. The runs ended at levels 11–12 and averaged 5.1 roadside stops. In a separate set of four full Chill runs on seed 441, each class beat all nine guardians. The heroes withdrew two to five times each. Those runs used automated choices for upgrades and rewards.

## Focused checks from source

Use Node.js 24 and Chrome. Set `CHROME_PATH` if Chrome is installed outside the default Windows location. Browser checks use a separate profile and write screenshots to the working folder.

```sh
npm ci
npm run build
node tales-test.mjs
node check.cjs tales-title tales-browser
node weight-test.mjs
node contact-test.mjs
node check.cjs weight-title weight-browser
node check.cjs updates-title updates-browser
node hearth-test.mjs
node opening36-test.mjs
node check.cjs terms36 glossary-browser
node check.cjs journey36 journey36-browser
node streets.mjs
node skirmish-test.mjs
node check.cjs firstVisit hearth-browser
node check.cjs smith forge035-browser
node check.cjs journey run
```

Earlier playtest reports are archived in the source under `docs/history`.
