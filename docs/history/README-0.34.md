> **Archived version 0.34.0** · These notes describe previous releases. See the [current guide](../../README.md) for controls, audio and play instructions.

# Chillquest

A single-player Three.js action RPG. Build your heroes and watch them explore. Run the standalone HTML file in a browser with WebGL 2.

## Playing Chillquest 0.34.0

Extract **Chillquest-play.zip** and open **Chillquest.html** in desktop Chrome or Edge. Keep the file in the same folder for local saves. The game runs offline.

1. Choose **New game**. Pick the Lion Vanguard for close combat, Owl Arcanist for elemental magic, Fox Ranger for shots and traps, or Wolf Reaver for cleaves and life steal. Each begins with one basic attack.
2. Name your hero and choose Male, Female or Nonbinary. All options have the same access to every style and talent. Explore **Features**, **Outfit** and **Colors**. Drag to rotate or use the arrows. Try **Zoom** for facial details, **Walk** for movement and **Hide gear** for a view of clothing under armor. Hiding gear affects the preview only.
3. Choose **Campaign setup**. Chill is selected by default. Choose your mode and use **Customize participation** to adjust it. You can give the save a separate campaign name and choose a world seed. **Back** keeps the design until you leave the new game flow.

**Match portrait** loads the illustrated colors, hair, face and outfit for your class and identity. You can keep customizing from there. The portrait stays illustrated while your moving 3D hero shows the changes. In an existing campaign, press **H** and choose **Customize**. Apply the changes to keep them, or cancel to return to your previous look.

Press **Z** in the field or use **Settings → Camera distance** for a closer view. Press **Z** again to return to the standard view. In the editor, try **Star hat** under Hair. Helmets take precedence over hairstyles. **Hide gear** lets you see underneath without unequipping anything.

All twelve equipment slots have visible models. Small rings, charms and belt details are easiest to see in the editor. Gear changes immediately with a swap, including changes made by Idle. Colors, marks, clothing and hair are cosmetic.

Press **H → Customize** to revisit the editor. Each hero remembers a separate outfit for every class and one identity across classes. In Chapter II you can customize Ash separately, even when both heroes share a class. The name Ash is reserved for that companion. Examples in this guide use the default hero name Rowan.

**Taking your campaign with you.** Before moving or replacing the HTML, choose **Settings → Download backup** or **Saved games → Backup**. Keep the downloaded JSON file. Open the new game file, choose **Saved games → Restore backup**, review the campaign and confirm an empty slot. Each backup contains one campaign, including both heroes, their appearances, quests and stash. You can export a temporary session even if browser storage is unavailable.

**Sight and sound.** Use **Settings** to adjust music, sound effects, ambience and the battle camera. The title and character lineup respect your device’s reduced motion setting. The game starts sound after a browser interaction.

| Preset | Travel and combat | Your role |
| --- | --- | --- |
| Idle | Wander and auto combat at ½× | Heroes train, equip, trade, forge, accept jobs, enter caves and retry. You can lock prized gear and set preferences. |
| Chill | Wander and auto combat at 1× | Choose skills, equipment, upgrades, spending, side quests and dungeon entrances. Review rewards and regroup after defeat. |
| Active | Click to move and manual combat at 1× | Right-click to move, left-click a target, then press 1 to attack. Use 2–4 as you learn new abilities. You make the same build and story choices as in Chill. |

**Make it yours.** Open **Settings → Customize** to change any of the eleven controls during play. Each campaign remembers the last settings you applied for each preset. **Reset preset** previews its original settings. Use **Apply changes** to commit or **Back** to cancel. A saved build, a chosen outcome or a purchase made before you switched stays in the campaign.

- To spend less time in menus, set **Shops & forges → Pass by** and **Quest rewards → Collect**. You keep control of gold, skills and equipment. Visit a discovered counter yourself to buy or upgrade.
- For a player-directed adventure with automatic battles, choose **Active** and set **Combat → Auto**. Your hero fights around your last order.
- For a hands-off build that waits for story choices, choose **Idle** and set **Side quests → Ask me**. You can also combine **Auto train** with **Level-ups → Pause** to review each new skill.
- **Auto trade & forge** may buy, sell unlocked spares and spend materials on worn gear. With manual equipment, purchases go into the pack. Use Inventory to lock anything you want to protect.
- **Full Idle** on the HUD toggles full automation. Switch it back off to resume your prior controls. Only fully automated play makes discretionary town returns and catches up in a hidden tab. A custom mode that needs your input stays in the foreground. The end of a chapter still waits for you.

**Save before a big decision.** Use **Settings → Save & main menu** or click the Chillquest logo. Choose **Saved games → Copy** next to your campaign to branch into a free slot. Each copy has its own chest, quests, choices, settings and progress. **Continue** opens the most recently saved slot, including a new copy. Load a specific campaign from **Saved games**. While the title screen is open, no hero moves or gains progress.

## The return trip · New in 0.32.0

**1. Answer the second rope**  
World · Hearthmere  
Look for two ropes at the old ferry. One has no bell. Keep the Undertow Bell from the belfry in Thornwatch Crypt, wear it and walk back. If the original is gone after that victory, Nell can lend a clapper. Pick up the tally at the raised berth. Fen can read it back at the ferry desk. This story leaves both council choices intact.

**2. See what a swap changes**  
Inventory · Skills · Tactics  
Check which mark an item supplies and which learned attack can use it. Removing the last source can leave a saved tactic waiting. An absorbed hit through Thornhide can poison an attacker, then a direct Ember Nova can trigger Flashover. An Ember infusion pulse cannot spend that mark.

**3. Keep a wishlist for your build**  
Inventory · Loot pins  
Pin up to three effects, missing set slots or bases for learned recipes. Look across both heroes, the pack, held gear and the town chest. Pins protect matches from automatic sales. Set a map pin separately if you want to go somewhere.

**4. Pick up the thread**  
Quests · Since you looked  
Review up to three changes since opening Quests. A place, a notable item and a lead each take one row. Inspect where the gear ended up, or follow the story. The latest notes remain under Recent notes. The campaign records only events that took place during play.

**5. Pass routine stops**  
Settings · Roadside stops  
First visit or useful stock keeps the first encounter with each service, pinned matches, affordable planned upgrades and times when the pack needs room. Manual orders and town visits stay intact. Every visit remains the default in Chill.

**6. Sort spares at the counter**  
Shop or forge · Review duplicates  
Check which ordinary duplicates are offered and why another piece stays. Exclude rows or cancel before confirming the total. A shop pays gold. A forge pays crystals. The review never reaches into storage.

**7. Grow a spore patch**  
Combat · Spore Crown  
Lose 10% direct damage to grow poisonous patches from direct kills on poisoned victims. Enemies crossing the patch pick up venom. A direct fire attack can then spend it. The party can sustain three patches. Secondary kills cannot start an endless chain.

**8. Read a captain’s torn order**  
Quests · Loose threads  
The first captain who gets away leaves an order. Bring it to an innkeeper at a town apothecary. Read the captain’s defenses and consider Nemesis first. The order follows that rival through the rematch and remembers the outcome.

**9. Leave a keepsake with Runa**  
Kilnreach · Forge  
If you rescue Runa, visit the forge. She remembers a piece of gear from that day, even if you have stored, changed or sold it. Let her put a bronze replica over the anvil. The original stays yours if you still own it.

**10. Study Glowmaw**  
Ranger · Skills  
Learn a Briar shot rune. After defeating Glowmaw, replace that rune with Spore volley to open against groups or Last fang to finish wounded targets. A second victory unlocks both options. Use one at a time and restore the original rune whenever you want between fights.

**11. Transfer a prized roll**  
Forge · Named relics  
Choose Transfer roll on an equipped relic. The donor must be an unmodified ordinary piece for that slot from the pack or held loot. Its prefix or suffix must be in the top quarter of its range and beat a standard reforge. Locked pieces and saved builds are protected. Compare the exact effect with a normal reforge. Confirming consumes the donor. The relic keeps its power, slot budget and normal tier limits. Each relic accepts one transfer.

**12. Read the guardian’s survey**  
The forged writ · Sepulcher of Ash  
After the last guardian, walk to the dungeon in Kilnreach’s district. Open Entrance challenges. The flooded side vault offers two star ore behind storm wardens. The dry service stair bypasses the hall patrol. Enter normally to leave the seal alone. All three approaches keep the boss and its victory portal.

**Bounties.** The keeper clue names possible rewards without exposing their odds.

**Infusions.** Briar can apply venom for a direct Ember Nova to trigger Flashover. A direct storm skill can discharge cuts for Red lightning. A pulse from an elemental infusion does neither.

**Forge eligibility.** A signature with an innate boss trait cannot take a new imprint. Reforging the prefix also locks the suffix against imprinting. An ordinary Rare dropped by a boss can still qualify. Existing gear keeps any imprint it already carries.

## Exploring the world

### Discovering dungeons and wilderness waypoints

**Find the entrance on foot.** Explore until the hero spots a cave or dungeon. At its door, choose **Enter · 1**, **3 floors**, **5 floors** or **Pass by**. Automatic decisions normally choose one floor. After unlocking a hunt or expedition, choose **Entrance challenges** at the matching door. Each new visit generates a fresh layout.

**Inside**, press **M** for the floor map. Fit shows the whole surveyed route. Use 2× or 3× around the hero, then drag to pan. The gold line traces the hero's steps. Click explored ground on either map to take a detour. Click to move sets a lasting order. Wander can skip branches, while Explore all checks remaining turns before collecting the vault. A marker cannot reveal unseen ground.

**Find the Sun and Moon sluices** on different branches. Step up to each wheel in either order to stop the moving furnace in the relic chamber. Check the passages by the wheels for the newly opened treasury. A dead end can become a route later. The Echo shortcut is independent and can take you straight toward the guardian. Look for healing springs, star ore seams and nests near pools of oil or water.

**Read the Boss guide.** At the entrance, click the boss’s name. Check the health thresholds, attack order, counterplay and signature gear before you choose a depth. Reopen the guide from the floor map (**M**) or Quests (**Q**). The arrows cycle through known bosses. No undiscovered entrances are marked.

**Save a counter for one boss.** Edit a preset in Tactics (**K**), then pick it under **Auto tactic for this boss**. It takes priority over your general matchup in Auto. Selecting **Usual boss tactic** clears that assignment. Each hero keeps individual choices. In Manual, you give the orders.

| Encounter | What to try |
| --- | --- |
| Cantor Ysra in Ivory Chapel | The choir protects her as long as an escort lives. Set **Lowest health**, or choose **Interrupt casts** under Control and use Pull to cancel Ivory hymn. |
| The Brass Castellan in Sepulcher of Ash | At 65% life the armor hardens. A Vanguard can put **Cold Current** on Chain Spark. Dodge back inside Molten shell after the push. |
| The Cracked Bell in Bellfoundry Vault | Repeated hits of one damage type lose power. Weave basic attacks between spells and plan for an extra toll in phase two. |
| Solenne in The Sunless Court | Start close, then switch to ranged attacks when Eclipse begins. A void seal bypasses either defense. |

**Watch the health bar.** The ticks mark phase changes. Look for the next attack or a live countdown. From level 2, Push or Pull during a windup cancels the attack and briefly exposes the boss. The guide explains how to avoid each move.

**Start with a signet.** Open **Inventory** and look for the blue ✦ on a ring in your pack. Choose a ring slot and press **Equip**. You still start with just Basic attack. The signet adds an effect on every fifth basic attack. Its infusion comes from the starting district and can change between campaigns on the same map. A number on an item’s attack effect describes its combat behavior.

**Find your next upgrade.** Open **Inventory → Treasures**. The journal shows the local infusion and tracks six Mythic world treasures across your campaign. Expand **Where to look for gear** for enemy clues. Knights favor armor, for instance. All kinds of enemies can carry gear for a different class. Lock a piece for another build, or store it in the shared town chest.

| Infusion | Effect | A combination to try |
| --- | --- | --- |
| Ember | Fire burst | Increase fire damage. The burst leaves venom intact. |
| Rime | Chill and a shield | Take Shatter or a bonus while shielded. |
| Tempest | Chain lightning | Increase storm damage. The pulse leaves cuts intact. |
| Briar | Poison and healing | Follow venom with a direct Ember Nova for Flashover. |
| Eclipse | Void seals and a shorter movement cooldown | Pair with fire or a build that uses Dash frequently. |
| Thorn | Bleed and haste | Hit a bleeding target with Chain Spark for Red lightning. |

Different infusions can fire on the same attack. Each type triggers at most once that swing. The six world treasures can drop alongside the usual reward. They and the new Mythic boss pieces trigger every third basic attack. The campaign remembers its treasure rolls when you reload.

**When your pack fills up**, use **Inventory → Held loot** to compare finds and lock anything you want to keep. **Take next** reserves the next slot that opens when you sell, salvage or store a piece. If a slot is already open, choose **Take now**. At a town chest, **Store all** banks both lists.

**Hunt a signature piece.** Each of the 18 ordinary entrances has its own resident. Deeper floors rotate through other bosses from that region. Three challenge bosses and the Bell Keeper have their own rewards too. Each of these 22 bosses awards gear, which can be a normal Rare or one of three signature pieces. The **Boss guide** shows their innate stat, conditional damage bonus and any infusion. All classes can use them. The guide remembers discoveries after you sell the item. Deeper floors and entrance challenges favor signature gear. Keeper hunts and the vault pay separately.

**Every floor has a boss.** Look for the crown and the boss health bar. When the boss falls, a blue return portal opens. After combat, click the portal or **Return portal**. Choose **Keep exploring** to collect anything you missed. Leaving before the vault skips the reward and forfeits any unbanked ore. An unfinished challenge ends without its prize.

**When you open the vault**, the portal moves beside the chest. Chill pauses for your choice. **Entrance** brings you outside the same door. **Town** takes you to the last settlement you visited or discovered. You need to discover one first. Your return point in town is outside the dungeon. Idle returns to the entrance or heads to town with a full pack. Disabling dungeon pauses selects the entrance automatically.

**On longer delves**, bank your ore and choose a destination or descend for another floor. The next boss guards its own portal.

**At a vault**, keep the gear, gold, XP and crystals. A multi-floor run also offers a bonus. Take it now or risk the whole unbanked sum. The final floor banks it automatically. Defeat or abandoning a delve forfeits any outstanding bonus. The table shows cumulative amounts, with enemy life and damage measured against floor one.

| Floor | Star ore at stake | Enemy life | Enemy damage |
| --- | ---: | ---: | ---: |
| 1 | 2 | Base | Base |
| 2 | 6 | +29% | +17% |
| 3 | 12 | +66% | +37% |
| 4 | 20 | +115% | +60% |
| 5 | 30 | +177% | +87% |

Chill and Active pause at these choices by default. Idle and automated dungeon decisions continue only when each hero has over 60% health and at least one potion, with fewer than 40 items across the pack and overflow.

**Wilderness waypoints.** Each district has a Lowroad and a Highroad stone. Walk within five metres of a blue stone to light it for this journey. At a town waypoint, choose a lit stone to travel to the road. Once outdoors, press **M** and choose **Walk to** for an entrance you have already seen in this district. You can also keep exploring or place your own pin. The hero still has to walk the last stretch and face anything along the way.

**Supply trips.** If you visit town partway through a delve, the blue return portal brings you to the approach trail. Your hero walks back through the entrance and resumes the same floor with its fog, enemies and collected loot intact. Finish the trip before using a different wilderness waypoint.

### Wander priorities and nemesis tactics in 0.27.0

**Press M and choose Wander → Detours.** With Auto combat, the hero can interrupt an ordinary walk, deal with a nearby event and rejoin the original trail on foot. A mint diamond on the map and the label under the location name show where the hero is going. Open Detours during the approach to see why. **Skip once** resumes the walk without changing future preferences. The game saves the interrupted route and all four switches.

| Detour | What the hero considers |
| --- | --- |
| Caravans | Approach a spotted ambush if there is time to help. After a rescue, seek the merchant if your settings allow trading. |
| Falling stars | Move into the golden ring and stay until the star has collected three seconds of light. You receive six crystals. |
| Recovery | When below 58% health or out of potions, look for a nearby spring, grove or healing spot the hero has seen and can still use. |
| Town defense | Return to a known gate under siege in the current district if the hero is close enough and healthy enough to fight. |

All four start on for seeded campaigns. **Minimum potions** is a requirement for starting a rescue or siege detour. Set it to Any, 1, 2 or 3. The hero still checks health, time, known hazards and visible enemies. Cautious heroes require more health. This setting leaves your combat potion threshold alone.

**You stay in control.** A travel pin, an accepted job, a return to town or an emergency retreat takes priority. Direct, Explore all, Click to move and Manual combat do not start these detours. You can still run into an ambush on your route or collect a reward by walking through it. Turning off a detour only changes whether the hero goes out of their way. Default Chill still asks you to make purchases, upgrades and story choices.

**Build a captain hunter.** Press K, select a preset, choose **Nemesis first** and set **Control** to **Stop escapes**. Pull has longer reach. Push works best in a crowd. Both unlock at level 2. Save the preset, open **Edit sequence** and set the **Nemesis** matchup to that preset. Save the sequence. A named captain now takes priority over the ordinary Elite or Boss assignment. Choose **Usual matchup** to restore the ordinary rule.

During an escape attempt the captain has a brief smoke effect. The hero tries to interrupt it when the captain is in range and vulnerable to control. A sequence can spend your control move first, so check its steps. **Target escaping** is also available for skill rules and sequence steps. **Fighting a nemesis** lets you trigger a step when the target is a named captain.

### Roads, caravans and nemeses in 0.26.0

**Start a new campaign.** Leave **World seed** blank for a fresh map, or enter up to nine digits to replay a landscape. Check the number in **M** or **Q**. A seed repeats terrain, towns, crossings, side roads and entrances. Loot, encounters and hero decisions can differ. The campaign keeps its nine districts, major rivers and guardian order. Older campaigns keep their existing map. The new road encounters require a seeded campaign.

**Look for a striped wagon.** Try world **13151877** with a Vanguard and choose **Direct** to follow the main road. When the ambush begins, drive off the raiders within 18 seconds of game time. Approach the wagon once the road is safe for a single sale at 25% off. A distant travel pin takes priority over stopping to shop. Chill pauses for the sale with its default settings. Idle handles it automatically.

**Watch the patrols.** Two factions contest a stretch of road. Standing and an alliance help a patrol win. A local or allied winner fires on nearby enemies and grants a minimum market discount of 10% for local control or 15% for your ally. A siege suspends discounts until someone deals with the threat. Travelers move in the district you are exploring. Active ambushes and returning enemies use campaign time, so leaving the road can cost you the cargo. Pausing for a decision stops the clock.

**Press Q for Road news.** Each region can produce a named captain. At half health, a first-rank captain tries to escape in smoke. Stun, root, pull or finish the captain before the smoke clears. A captain who escapes or wins returns with a new move, a higher rank and 28% resistance to the last damage type you used. Ranks stop at four. Switch your damage type or save an interrupt in **K**. The journal tracks the rivalry and bounty across saves.

**Protect a settlement.** Once you have discovered a threatened town, choose **Pin gate road** in the journal when free to travel. If you are already inside, walk out through the gate. Defeating the captain restores normal market prices and earns local standing, gold and a piece of Epic or better gear. Each captain pays once.

### Combat and exploration in 0.25.0

- **M → Wander → Instinct** changes how the hero weighs the next fork. Curious tries new turns. Prospector follows faint tracks and seeks visible caches. Delver favors side passages and visible entrances. Cautious prefers roads, shorter detours and towns. The last ten trail decisions influence future choices. Low health with no potions discourages long detours. A pin takes priority. Direct and Explore all keep their own navigation rules.
- **K → Footwork** saves a movement style for each tactics preset. Starting at level 2, Adapt responds to the situation. Circle tries to stay in range, Kite backs away between attacks, Pursue closes on wounded enemies and Stand your ground holds position within reach. Emergency dodges still take priority. Manual combat leaves movement to you.
- **Heavy weapons** can push ordinary foes. Try a critical basic hit or every third basic swing with Ashcleaver or Sunmaul near a wall. Enemy pairs can approach from opposite sides. Ranged enemies can step away when pressed.
- **Scenery** breaks in the path of attacks, fire and slams. A blue vessel can release one star ore above ground and another underground per district. Broken props and collected rewards survive saving.
- New campaigns start with **Music** on Low and **Sound effects** on. Open **Settings** to change either independently. Music shifts from the trail to a boss theme during a boss fight. Pausing or returning to the title fades the music out. **Battle camera** widens the view for large packs and guardians, then briefly closes in on a major defeat. Choose Steady to keep the same framing. Manual combat, Click to move and the default with reduced motion use steady framing.

### Your first Chill run

Heroes explore, fight and collect loot between decisions. You decide what to equip, which skills and traits to learn, when to upgrade gear and how to fight. Auto cast uses the abilities you chose. It never spends points. If you want a more active role, use the movement and combat controls below.

**Spend talent points before the first Rune Golem.** Each level gives you a point and a small health increase. Each point you spend adds 2 base attack and 6 maximum HP, on top of the skill or specialization you choose. Refunding a point removes those bonuses until you spend it again. Keep comparing drops in Inventory. The first two road captains hit harder and can strike at range.

**The road gets harder at Bramblecrown.** The first two captains keep their old tuning. From Bramblecrown through The Last Beacon, Chapter I road captains and regional guardians in Chill have fixed, tougher encounters. Gear, levels and retries never make the same encounter scale up to match you. Later captains can counter ranged attackers. A lantern bearer shields nearby allies, while a healer can restore the guardian. Press **K** and choose **Lantern bearers** or **Healers first** when an escort is causing trouble.

| Opponent | Resist | Attack with | Watch for |
| --- | --- | --- | --- |
| Bramblecrown | Frost | Storm | Dodge the second part of the root slam. |
| The Gilded King | Fire | Frost | Get out of the line of fire and away from the shockwave. |
| Astral Colossus | Storm | Fire | Save movement for the blink and falling stars. |

**Watch for the second phase.** In the first Chapter I journey on Chill, each regional guardian raises a guard once. For six seconds it absorbs 44% of incoming damage. A counter breaks the guard and gives 18% extra damage for three seconds, including the breaking hit. Waiting out the guard gives no bonus. A matching elemental hit works, as does a basic hit if your character sheet shows at least +15% for that element. Each guardian has another opening.

| Guard | Element | Alternative |
| --- | --- | --- |
| Bramblecrown’s Rime bark | Storm | Hit from 2.5 m or closer. |
| The Gilded King’s Gilt plate | Frost | Land a critical hit. |
| Astral Colossus’s Star veil | Fire | Hit while the Colossus is casting. |

**Regroup on safe ground.** During these fights, the default retreat thresholds are 17% in Aggressive, 29% in Balanced and 38% in Evasive, including shields. Your **K → Retreat below** setting takes priority. The hero needs an escape route and can only break contact once with that group. If a heal or potion is ready, or victory is close, the hero can stay in the fight. Manual combat and Click to move leave withdrawal to you.

After a successful escape, Chill pauses on safe ground. Review your build, change tactics, return to a discovered town, or take a safer detour if the hero spotted one. The surviving enemies keep their wounds. **Return to fight** walks back to the encounter. For fewer pauses, set **Settings → Customize → Retreats & defeats → Retry**. This also enables automatic retries after defeat.

**A defeat pauses Chill.** Your loot, gold and XP stay with you. The Regroup screen shows unspent points and offers a comparison with a promising item in your pack. You can equip gear, restore a saved loadout, adjust skills, traits or tactics, and switch between fallen heroes. Close the build menu to return to Regroup. Choose **Retry from checkpoint** when ready. You can retry the same build. Closing Regroup leaves the journey stopped, even after a reload. Select **Review build** to return.

**Idle starts at half speed.** The AI takes over both builds, including talent choices, traits, gear swaps, buying, selling, forging and automatic retries. Press **I** and select a piece of gear to **Lock** it. Locks work before and during Idle. Choosing a speed or restoring a loadout returns to Chill. Choices made during Idle persist.

**Inventory → Loadouts** saves two builds per class for each hero. You can save a partial outfit with at least one item equipped. Save both builds to compare their stats side by side at your current level. Each set remembers the actual items, your skill tree, reaction choices, class mastery, traits and which tactics preset to use. Editing a preset updates how it plays in every set that uses it. Restoring keeps later equipment upgrades, preserves cooldowns and returns extra points. To use a stored piece, restore from Inventory while standing at a vault. If an item is missing or equipped by your ally the set stays unchanged.

### What to try in 0.22.0

**Build a Plague Bomber.** Start as Vanguard, or press **H** before the first encounter to switch to Ranger. As Vanguard, spend two points on Adder fang and Ember Nova. As Ranger, learn Thorn tip and Cinder trap. In **K → Edit sequence**, pick **Plague Bomber**. Set Ordinary pack to the preset you are editing and Boss to Boss guard. Save the sequence. Your hero attacks twice, looks for two venom doses, tries to pull the target, casts fire and dashes away. Watch the step label and damage numbers. Large guardians resist displacement.

**Program your own opener.** Each of the three saved tactics presets takes up to eight ordered steps. Use the arrows to move steps up. Choose whether to repeat or run once. Select a skill or movement and a condition for each step. Disabled and unknown skills are skipped. A timeout keeps the hero fighting when the target changes or a condition is impossible. Reserve a spell to keep ordinary rules from spending it while a sequence is running. Step conditions take priority over normal cast rules. The editor also saves changes already made on the tactics page when you enter it.

- Executioner watches for casts, exposure, a weak target and an escape. Storm trap uses water, control and oil. These examples change behavior only. You must still learn the required skills and runes.
- Assign a preset for each encounter type. A boss takes priority over an elite, then a pack. The home preset returns after combat. Manual combat bypasses the sequence. A second hero keeps independent settings.
- Set a preferred distance and how many potions to reserve for bosses. Distance stays within weapon reach. The retreat threshold tells a hero to make space and try to disengage on a safe outdoor route. A click order still limits movement. Heal and potion opportunities, ally health and the remaining enemies affect escape decisions.

**Pick a calling.** All heroes start with one attack and can learn three more. The two new classes use the same four-slot controls and elemental rules. Ranger’s bow pierces an extra target. Build around Cinder trap, bleeding Thunderbolt, a movement reset from Trail balm or the poison of Bramble cloak. Reaver’s scythe cleaves and heals every third swing. Combine Grave pyre seals, Blood chain shields, Feast healing and Bone cage cuts. Each has three weapon forms, two schools, four mastery finishers and ten rune choices. Their equipment drops in solo campaigns too.

**Spend passive points.** Open **T → Talent paths** or **Traits → Talent paths**. Earn one passive point every two levels, up to sixteen. Learn three steps down a path and then choose one of two finishers. Mix Hunt, Tempest, Refuge and Blight. Reset for free between fights or after a defeat. The choices travel with each class and loadout. Idle spends points as they become available.

**Watch the enemy.** Target healers to stop a Sap singer or Star cantor. Move out of firepots, break through the Iron shield’s defenders or stay inside the safe center of a Veil seer’s ring. At about two thirds and one third health, the regional guardians add a ring followed by a central blast, a moving line of fire, or a spread of falling stars. The circles shrink toward impact. Auto can move clear. A manually controlled hero needs orders.

**Follow the watches.** Beyond the first district, each 75 seconds of simulated field time can mark a new roaming pack. Find the gold diamond and defeat one marked enemy that watch for two star ore and a guild writ. Watch changes affect daylight and which item category is discounted when a shop restocks. The journal shows the current watch, bounty and sale. Previously generated stock keeps its price.

**Learn two trades.** Elites and bosses supply ore. Bosses also award a writ. Visit a merchant’s **Merchant guild** to exchange writs for ore, crystals or gold. At a forge, select equipped gear and open **Runesmith**. The first enchantment permanently chooses one stat on that item. Rank up each profession after three and eight transactions. Higher ranks improve exchange rates or allow stronger enchantments. At Runesmith rank 2, inscribe one of six legendary effects on an Epic or Mythic without an existing inscription. Identical effects do not stack. Rank 3 lowers the ore cost. Idle uses these services on unlocked items within its budget.

**Find an echo passage.** Ordinary caves and dungeons can reveal three stones in the hall. Read the carving in the indicated direction. Use ground orders to touch each stone, or let Wander or Explore all handle it. A mistake resets the order. Solving opens a real shortcut to a reliquary. Take one star ore, then check **Q** for a bonus objective before opening the vault. The challenge can require both side chambers, a timed clear or a potion-free finish. Contracts use their own objectives.

**Raise the stakes.** Open **Q → World** or **Settings → World** between encounters. Veteran increases health, damage, gold and inscription odds. Eclipse unlocks after the final guardian. The default remains Chill. The tier persists across the campaign and can be changed again outside encounters and contracts. After the final guardian, choose **Entrance challenges → Expeditions** at a cave or dungeon. Each of the ten depths scales enemy health by 27% and damage by 13.5% over the last. First clears give two crystals per depth and unlock the next. From depth 2 each clear guarantees an inscription and star ore equal to the selected depth. Idle respects the increased risk when choosing a contract.

### Reaction specializations and terrain

For a first build, spend two points on **Adder fang** for Basic attack and **Ember Nova**. In **Skills → Synergies**, choose **Wildfire Relay**. Open **K → Tactics** and set Nova to **Specialized reaction ready**. Your Vanguard now poisons the target, detonates the venom and spreads fresh poison across the survivors. Try **Banked Fire** on a guardian. Save the two versions in separate loadouts.

**Chill** keeps your choices until you change them between fights. Reaction specializations and class mastery cost no talent points. **Idle** picks its own reactions using your gear and preset and fills unchosen mastery nodes. Your Chill reaction choices return when Idle ends. Idle leaves risky tempering and the permanent writ decision for you.

### Reaction specializations

The **Classic** option keeps the original reaction. The table below shows the alternatives. Each row is independent. Marks can come from either hero, equipment or runes. The hero triggering a hit determines its specialization. For Fever, the owner of each timed mark determines its tick.

| Reaction | First choice | Second choice |
| --- | --- | --- |
| Flashover | Banked Fire burns one dose for 90% attack on its host. | Wildfire Relay burns all doses for 30% attack each in 2.8 m and spreads one dose to nearby survivors. |
| Red lightning | Blood Current deals 38% attack per cut to one enemy and heals 3% maximum health per cut, capped at 9% per cast. | Chain Hemorrhage deals 25% attack per cut and reaches three neighbors within 5 m. Each gets a fresh cut. |
| Shatter | Deep Fracture requires a basic hit and deals 125% attack to one chilled victim. | Ice Storm triggers on a basic hit, fire or crit and hits up to five targets for 40% frost damage each. |
| Collapse | Implosion pulls ordinary enemies within 4 m and gives up 35% of the detonation damage. | Rupture delays the explosion by 1.1 seconds and hits a fixed circle of radius 2.6 m for 160% damage. |
| Fever | Black Bile increases venom to 225% and leaves bleed at normal strength. | Red Harvest trades both damage bonuses for 2% health on a tick, once per second. |

Transferred marks settle after the entire cast. They can trigger on a later attack. A void seal that expires naturally still uses its normal effect.

### Class mastery and equipment

Open **Masteries** from **Skills** or **Traits**. Pick a school at level 5 and a single capstone at 9. Changing schools clears the previous capstone.

| Class | School | Capstones |
| --- | --- | --- |
| Vanguard | Ironbound trades speed for armor. | Bastion heals on blocking. Icebreaker chills every third basic hit. |
| Vanguard | Blood Knight trades armor for bleed. | Open wounds cuts on basic hits. Executioner deals extra damage to wounded enemies. |
| Arcanist | Starweaver trades armor for spell damage. | Afterglow leaves fire fields. Polarity places void seals with storm spells. |
| Arcanist | Mistbinder trades fire damage for frost and ward strength. | Rime step chills with warded basic hits. Still waters protects a warded caster from dungeon surfaces. |
| Ranger | Wildfire scout trades armor for venom and fire. | Poacher inflicts cuts. Tracker leaves void seals with bolts. |
| Ranger | Snow stalker trades storm damage for speed and stronger shields. | Cold snap chills every third shot. Safe trail protects shielded heroes from oil and water. |
| Reaver | Gravekeeper trades speed for armor and void damage. | Soul gate heals on block. Grave frost chills with shielded swings. |
| Reaver | Executioner trades armor for critical damage. | Scorched tomb leaves burning ground. Final cut deals bonus damage to wounded enemies. |

**Four pieces** grant an additional effect. Cinder Court poisons survivors of direct fire hits. Wintertide grants a shield and nearby chill every fifth basic hit. Sky Choir strikes up to three foes with lightning every fourth basic hit.

**Guardian trophies** have a separate power beyond the random maker, part and on-hit effect. Each of nine district guardians has two possible signature drops and can also award its region’s crown treasure instead. The three crown treasures are Crown of the First Tree, Ashes of Noon and Midnight Atlas. These powers stay on the item. They are separate from the 28 learnable relic recipes.

**Tempering** is available at a forge for unlocked, equipped Rare or better items. Choose +5 attack, +10% spell power or +6 armor per rank. A rank costs 40 gold and 5 crystals, then 60 and 8, then 80 and 11. Success odds fall from 85% to 65% to 45%. Failure costs those materials and removes one existing temper rank. Returning to rank zero allows you to switch stats. Reloading does not reroll the same attempt.

### Terrain and exploration

- Fire spells light **lamp oil** for 3 seconds. A slick can burn only once per visit. Storm spells charge **water** for 2.5 seconds. Water can recharge. Both hurt heroes and enemies during combat. Electricity also slows foes and interrupts lantern protection.
- Use **Standing in oil or water**, **Target on matching terrain** and **Into fire or lightning** in Tactics. Balanced and Evasive heroes try to walk clear before casting. In Manual, use **D** to push or pull enemies into danger. An enemy’s Ignite or Conduct warning gives you time to interrupt or move.
- Walk back to a cleared entrance to explore a new layout. Check the sluice branches for a hidden treasury with Epic gear and four crystals. Water swells in Briarwood. The second region has a moving furnace. In the third, a patrol can unlock a cross-passage when defeated. The minimap preserves the fog on unexplored passages.
- Later elites can be Leeching, Glacial or Frenzied and resist fire, frost or storm. Leeching restores health when damage gets through your guard. Glacial slows you. Frenzied deals 45% more damage under half health. A shove or pull can briefly break the extra resistance.
- Beyond the starting district, watch for a **Falling star**, **Caravan ambush** or **Gilded stray**. Spend three seconds near the star, clear the pack or kill the stray within 18 seconds for crystals, supplies or Epic equipment. The clock starts on encounter. A missed event can stay missed.

### The forged writ

Read the writ in **Q** after discovering Kilnreach. Walk to the dungeon in its district and choose **Entrance challenges → The forged writ**. Finish the Hearthmere Trading Guild commission to call Lio as a witness. He accompanies you past the watch and weakens the Gilded Sentinel. Steal the seal to face the Sentinel at full strength, or challenge the Keeper of the Toll directly. You can also leave the choice open and look for Lio later.

Recovering the writ commits your route once. Testimony unlocks Witness Mantle and a patrol shield. Theft unlocks Smuggler’s Clasp and a hostile collector. A challenge unlocks Watch Plate and a friendly patrol volley. Your next qualifying road fight in the district shows the consequence. The merchant’s new stock and the decision persist.

### Expeditions

After the last guardian, walk to a cave or dungeon. Choose **Entrance challenges → Expeditions** to set the danger, depth and reward for that location. The chosen reward family grants a Mythic Sky Choir, Wintertide or Cinder Court piece with a matching bonus, or a Mythic trophy from the district guardian.

| Danger | Risk | Rule |
| --- | --- | --- |
| High water | 1 | The hall floods and wardens can charge the water. |
| Furnace run | 1 | A moving furnace sweeps the den. |
| Drought | 2 | Potions are disabled and foes hit 25% harder. |
| The Unbound | 2 | Master the other three dangers first. Fight a guardian that swaps blinks for charges at half health. No potions. The reward is a guardian trophy or, on a lucky find, a crown treasure. |

Walk back to a lair to start another expedition. Choose **Settings → Idle contract type → Expedition** to automate a saved plan within your risk limit. Idle follows the existing limit of one contract per journey. An expedition costs no entry item.

### When the game pauses

**Chill waits for your choice.** There is no deadline, even at 3× speed. You can open menus to compare gear or plan a build. Closing a menu returns to the question. The game saves the pending decision and the current speed. A reload brings you back to it.

| Encounter | What happens by default |
| --- | --- |
| Traveler or local quest | Accept or decline. Declining a town’s first job can trigger a raid. The offer warns you before you decide. |
| Quest or contract complete | Your reward is already yours. **Compare item** selects it in Inventory even with a loot filter. Equip it, lock it or leave it in the pack, then choose **Continue**. A full pack holds extra items for storage. |
| Permanent town decision | **Choose a town outcome** shows both paths and their effects. **Decide later** continues the game and leaves the decision in **Q**. |
| Merchant or forge | Browse, buy, sell or craft, then choose **Move on**. Chill stops at roadside merchants and forges and at each new market or forge counter the hero reaches while exploring town. Passing a sign or walking to another destination keeps the hero moving. |
| Boss portal | After a clear, choose Entrance or Town. Intermediate floors also offer Descend. The Caves and dungeons setting controls this pause. |
| Cave, dungeon or hidden entrance | Choose one, three or five floors, take an available entrance challenge or pass by. You can pin a skipped entrance later. |
| Level-up | Finish the fight and any retreat first. Choose **Skills** or a newly available trait, or **Continue** to save the point. Both heroes share one pause. Points earned with a quest reward appear on the same card. |

Ordinary drops, caches, healing springs, clues and intermediate contract stages keep moving. Open the apothecary, stash or waypoint when you need it. Travel orders and attacks wait until you answer. Space and Escape never choose an answer for you.

**Settings → Decision pauses** lets you switch side quest offers between **Ask**, **Skip** and **Accept**. Skip bypasses local offers without triggering a raid. You can also pass shops, enter dungeons, collect rewards or keep leveling without stopping. None of those options spends your points or gold. A newly earned town decision still gets a review.

**Idle** follows its own quest, town, contract and equipment preferences without these pauses. A town set to **Ask me** leaves its decision in **Q**. Menus, manual pause and the end of a chapter still stop play.

**Press ?** or choose **Settings → Start guide** for a seven-step walkthrough in your current adventure. Try a temporary minimap ping, a lasting ground order and Manual combat. You can skip any step, close the guide or choose **Auto + Wander** at the end.

## Heroes and progression

- **H opens Heroes.** Switch to any of the four classes between fights, including immediately after starting a new game. Your level and XP stay with you. The four classes keep independent skills, traits, appearance and tactics. Incompatible equipment goes back into the pack or overflow. A new class gets basic gear where needed. In Chill, equip any replacements yourself or restore a saved loadout.
- **K opens Tactics.** Rename any of three presets and set target priority, potion threshold, stance and an Auto rule for every skill. Save edits the selected preset. Save & activate switches to it. Changing the stance or potion setting on the HUD also edits your current preset. Unlearned skills keep their rules and cannot fire. Refunds and switching presets preserve cooldowns.
- **I opens Inventory.** All four classes can find each other’s equipment from the start. The initials Va, Ar, Ra and Re mark gear for other classes. Pick a merchant to sell it, drop it and return to the spot to collect it, or open the shared stash in a town. Select **Store other class** to move those pieces together. The stash has class and slot filters. Idle will only equip compatible pieces. Use the star to protect an item from automatic replacement, salvage, dropping and sale. Dropped gear from temporary maps goes to the chest when you leave. Remaining ground items move to the chest at the next chapter.
- **Skills → Traits** offers a free choice at levels 3, 6 and 10. Pick a trade-off or clear it by selecting it again. Change traits between fights. Idle fills undecided rows. It favors defensive choices for Evasive and the defense, sustain and recovery item preferences.
- **Chapter II** opens after The Last Beacon. Choose **Enter the Marches** to continue into nine new districts with different trail loops, terrain colors, cave positions and seal keepers. The same three towns have six new jobs. Nine new travelers offer roadside quests. Each hidden March seal gives a relic and grants 7% extra damage and 5% damage reduction against the local guardian. Up to three seals count per region. **Q** shows regional progress. The next expedition resets the map, quests and seals.
- **Recruit Ash** in Chapter II, either on arrival or later through **H**. Choose any class, including a duplicate of the leader’s. Ash joins at the party level with starter gear, one basic attack and every talent point unspent in Chill. Idle trains Ash immediately. Recruitment lasts for the save. Both heroes share XP, a 40-slot backpack, overflow, crafting materials, currency and the global chest. Each has their own gear, potions, cooldowns, skills, traits and tactics. Equip either hero directly from the pack. **Lead with** switches which hero receives orders, edits builds and shops. The companion follows and uses Auto, including when the leader plays in Manual. If the leader falls, a surviving ally takes over. A fallen companion gets back up after combat.
- **J opens Party tactics** after recruitment. You can also open it from Heroes or Tactics. Choose a preset, edit it and press **Save & activate**. Reset restores that preset’s starting settings in the editor. Your changes take effect when you save.
- **Waypoint contracts** become available as you discover town waypoints. Visit one to choose a treasure hunt, bounty or unlocked faction commission. The final guardian unlocks two repeatable vault contracts at their respective entrances. Press **Q** to track a contract.

## Playing with a second hero

Try **Cover fire** immediately after Ash joins. It pairs your basic attacks and keeps Ash behind the leader when there is room. **Free roam** preserves each hero’s personal tactics. **Crossfire** works best after the leader has learned their fire skill and the ally has learned their storm skill. An unlearned skill stays inactive until learned. Switching leaders or classes uses the new pair’s corresponding attacks.

| Party order | What to watch |
| --- | --- |
| Formation | Trail follows loosely. Side by side spreads the heroes out. Rear guard stays back within attack range. Pincer circles behind a close enemy. Allies can break formation to dodge or pass obstacles. Normal following takes over in town and on side trails. |
| Ally target | Independent follows personal tactics. Focus fire follows the leader’s priority or your manual selection. Protect leader attacks the nearest threat to the leader. Split targets seeks a second foe. Blue arcs show the ally’s target. |
| Linked attack | Choose a basic, fire or storm attack on each hero. The first surviving foe struck by the opener gets a green ring. The ally temporarily prioritizes that foe. The chosen reply within 2.5 seconds deals 35% extra damage once. A new link can open every five seconds. |

Linking respects cooldowns, skill conditions and sequences. The ally may briefly hold a spell for an imminent Auto opener, for at most 1.25 seconds. Manual leaders decide when to cast. A fallen target, a leader switch or a new party plan ends the window. **Linked +35%** appears with the hit. A shared order never spends talent points or changes equipment.

## Random gear and legendary powers

Press **I** and select an item. Each newly generated piece of equipment rolls its own stats, maker, part and on-hit power. These rolls apply to field drops, hunts, merchants, contracts, quests, faction rewards and forged gear. A named item keeps its signature effect or faction bonuses. Its other rolls can differ on every copy. The equipped starter kit stays fixed. Loading the campaign keeps existing items as rolled.

**Read the card.** The first line is the slot’s base stat. Other lines show the category, amount and normal range. Attack, Defense, Spells, Ailments and Utility have separate colors. A gold **✦** means a Greater roll above the usual maximum. Each bonus on a Rare or better piece can roll Greater. Other bonuses include weapon properties, components, class and faction bonuses and upgrades.

| Quality | Random bonus stats after the base | What to look for |
| --- | --- | --- |
| Common | 1 | A small extra stat and a working trigger |
| Fine | 1 | A named suffix you can reforge |
| Rare | 2 | A prefix and suffix, with the option to imprint a power |
| Epic | 3 | A third bonus from a different category when possible |
| Mythic | 4 | Two additional rolls and a chance at multiple Greater stats |

**New stats.** Bonus crit damage adds percentage points to the usual 200% critical hit. Mastery increases direct fire and storm skill hits. Cooldown recovery increases the rate at which learned skills recharge. At 25% recovery a 10-second skill takes 8 seconds. Ward strength changes the shield granted by Frost Ward and Mirror Veil.

### Makers and parts

Local makers are more common in their own region. Every maker can appear in every region. The small colored stripe at the top of each item icon identifies its maker.

| Maker | Home | How its trigger works |
| --- | --- | --- |
| Tidewheel | Hearthmere | Builds a charge on qualifying hits. At the listed count it triggers with certainty and recovers for 4 seconds. |
| Embersteel | Kilnreach | Rolls the listed chance, strikes for an extra 35% of attack as fire on activation and recovers for 5 seconds. |
| Nightglass | Starwatch | Rolls the listed chance and recovers in 2 seconds. |

A **Relay** works on any direct hit. A **Spindle** needs a basic hit. A **Prism** needs an Ember Nova, Starfall, Chain Spark or Storm Ray hit. A **Fang** needs an elite or boss. A **Lodestone** needs a target already carrying a mark. Narrower triggers get better odds or shorter charge counts. For example, an Embersteel Spindle with Nettle bite can poison a target with a basic attack, then a Nova set to Reaction ready can trigger Flashover.

All five rarities can roll any of six powers. **Nettle bite** poisons, **Razor cut** bleeds, **Cold snap** chills and **Nightfall** places a void seal. **Springwater** restores 3% of maximum health and **Quickening** removes one second from both offensive spell cooldowns. One effect can fire per direct hit. Copies of the same effect share a recovery timer on each hero. A hit from a triggered power cannot activate another one.

### The relic journal

Open **I → Relic journal**. The journal records all 28 named powers, their discovery counts and learned recipes. Travelers offer hints. Tracking a power keeps it visible in Inventory without removing fog or giving the hero a route to an undiscovered site.

| Keeper | Where to search | Signature drops |
| --- | --- | --- |
| Bell Keeper | Optional belfry in Thornwatch Crypt, Briarwood | Undertow Bell, Bloodletter |
| Glowmaw | Briarwood caves | Pilgrim’s Wake, Thornhide |
| The Brass Castellan | Ember Vale dungeons | Grave Pact, Furnace Crown |
| The Ash Burrower | Ember Vale caves | Anvil of Dawn, Addercoil |
| Keeper of Echoes | Starfall dungeons | Winter’s Debt, Hoarfrost Prism |
| Shardtooth | Starfall caves | Stormheart, Eclipse Lens |

**First hunt.** Look for a side chamber off the hall of Thornwatch Crypt. A wanderer can miss the turn. Explore all searches more thoroughly. The first ordinary victory over the Bell Keeper awards the Undertow Bell. It pulls ordinary enemies toward a fixed point before Ember Nova or Starfall lands 0.8 seconds later. The delay can let a charging guardian escape. The power remains inactive until you learn the spell.

**Repeat hunts.** Defeat a keeper or clear its lair. Track a relic in the **Relic journal**. Walk back to the keeper’s lair, open **Entrance challenges** and choose **Hunt keeper** for the item you want. Clear the four objectives, including the vault. The hunt favors the targeted piece, though its companion relic can also drop. Rewards are Epic or Mythic. Other classes’ items can drop too. Anvil of Dawn requires a Vanguard and Hoarfrost Prism an Arcanist. New journeys keep your collection. Reopen access to the region before hunting there again.

**Idle.** Track one item and select **Settings → Idle contract type → Tracked relic** with **Up to risk 2**. The normal limit of one automated contract per journey applies. Chill leaves gear, skill and forge choices to you.

### Imprinting a Rare

At a forge, salvage a named relic to learn its power. Equip an unlocked Rare with a matching slot and select **Imprint power**. For 48 gold and 8 crystals you permanently replace its suffix with a compatible power. The preview shows what will be lost. The host keeps its identity, maker, trigger, other stats, component and rank. Set pieces, signature items, faction gear and existing relics cannot be hosts. Idle never imprints. Ordinary reforging preserves the replaced stat’s roll percentile and Greater status.

## Loot hunts and reforging

**Press I → Loot hunt** and pick a class and one of twelve slots. You can hunt for a future ally and leave the reward in a town chest. Each foe earns one point, an elite earns four and a boss or outrider earns six. Both heroes contribute. Switching targets or pausing keeps your points.

**Every 20 points** earn an extra item for that class and slot. It rolls Rare or better, one tier above the area where you finish the hunt. It could be a set piece or a named relic. Regular drops continue. Hunt rewards always pass your filters and Idle keeps them safe from sale. If your pack fills, check overflow.

**In Chill**, your target repeats until you stop it. **In Idle**, an explicit choice takes priority. Otherwise Idle looks for an empty or weak unlocked slot across both heroes, then checks again after each reward.

**At a forge**, select an unlocked piece of equipped gear and choose **Replace bonus**. Choose an eligible bonus, then preview a replacement. For example, trade Storm resistance for Bleed damage. Check the exact stat and price before committing. The primary stat, other bonuses, rank, component, set and relic power stay intact.

After the first change you can edit only that bonus on that item. Each subsequent change costs eight more gold. Manually reforging returns you to Chill. Lock gear to keep Idle from modifying it.

## Choosing equipment

Open **I → Character sheet** to see attack speed, reach, defenses, elemental bonuses, set progress and active relic effects. Select a backpack item to preview the changes. When comparing rings, choose **Ring I** or **Ring II** to see what each swap costs. A green number shows a benefit, including a shorter attack interval.

Each hero starts with a weapon, chest armor, a ring and boots. The other eight slots hold an off hand, helmet, gloves, belt, shoulders, amulet, second ring and relic. Loadouts remember which slots you left empty.

| Class | Weapon | Basic reach | What changes |
| --- | --- | --- | --- |
| Vanguard | Blade | 1.77 m | Standard attack speed |
| Vanguard | Galefoil | 1.53 m | Faster attacks and 4 extra points of critical chance |
| Vanguard | Sunmaul | 2.24 m | Slower attacks with +5 attack and +5% fire damage |
| Vanguard | Ashcleaver | 2.06 m | Heavy axe with +8% bleed and +2 critical chance |
| Arcanist | Focus staff | 5.8 m | Standard casting speed |
| Arcanist | Wispwand | 5.1 m | Faster darts and +6% storm damage |
| Arcanist | Moon orb | 6.8 m | Slower darts with +3 attack and +9% frost damage |
| Ranger | Longbow | 6.1 m | Balanced draw speed |
| Ranger | Yew bow | 5.1 m | Quick draw and +5% venom |
| Ranger | Hornbow | 6.9 m | Heavy shots with +5 attack and +3% critical chance |
| Reaver | Sickle | 2 m | Balanced swing speed |
| Reaver | Chain hook | 1.7 m | Quick swings and +10% bleed |
| Reaver | Warscythe | 2.53 m | Wide reach with +5 attack and +7% void damage |

**Elements** add damage to basic attacks and strengthen matching skills. Foes take 25% less damage from their own element and 25% more from its counter. Try frost against fire imps, storm against frost slimes and fire against storm wisps. Armor and resistance both help against elemental hits. Each resistance caps at 75%.

**Item sets** work for all classes. Equip two different pieces for the first bonus and all four for both. A second identical ring counts once toward the set. Look for green diamonds on drops, or select a matching slot at a forge and spend 70 gold and 10 crystals for a Rare piece of your chosen set.

| Set | Pieces | Two pieces | Four pieces |
| --- | --- | --- | --- |
| Cinder Court | Helmet, gloves, belt, shoulders | +18% fire damage and +10% fire resist | +5 attack and +3% life steal |
| Wintertide | Chest, boots, off hand, amulet | +32 health and +12% frost resist | +25% frost damage and +6 armor |
| Sky Choir | Ring, off hand, gloves, relic | +16% storm damage and +10% storm resist | +10% haste and +8% critical chance |

**Item names** give clues about bonuses. Ordinary Fine gear can roll a suffix. Rare and higher gear can also roll a prefix. A named relic has a legendary effect independent of its rarity and can occupy different slots depending on the item. A named power can appear alongside a maker and an independent trigger.

**Inventory → Loot filter** changes enemy drop alerts and what appears in the backpack. Set a minimum rarity, choose a maker, require Greater rolls, require a class match, show upgrades or focus on sets and named relics. Every drop still goes into the pack or overflow. Hidden items take space, and Idle can still use them. Locked items and hunt rewards always show. Choose **Show everything** to reset the filter.

## Hollow Marches

- **Hearthmere** gains lanterns and Reed in Willowstride. Restore the garden for River mint at 5 gold.
- **Kilnreach** adds Cinder to Bellows Edge. Finish both jobs and save two crystals on each rank upgrade there.
- **Starwatch** adds Northstar to Starfall Signet. Finish both jobs for free component recovery there.
- **Guardians** change their attacks. Dodge the Mire Lord’s charge, move the party away from the Keeper of Echoes’ second target and step into the Queen’s safe center during Eclipse. Leave the center for Starburst.

## First trip

Open **Chillquest.html** in a browser with WebGL 2. The standalone file contains the game, fonts, artwork and dependencies. It runs locally without a server or network connection.

1. Try the two items in **Inventory**. Menus pause the simulation.
2. Watch Rowan fight his first group with **Basic attack**. When he reaches level 2, choose a skill by pressing **T** or selecting a spare slot. Press **K** to customize the two new mobility buttons.
3. Near the first bridge, Mira asks you to find Pip. Accept to open Fern Hollow. Follow the envelopes, defeat Brambleback and escort Pip home to unlock the camp. Declining leaves Rowan free to explore.
4. If Rowan follows the banners, watch for Hearthmere’s twin towers as he passes under the arch and crosses the canal. Click Nell’s sign to hear her offers. Compare gear at the next merchant. Later, stop at the forge to upgrade, craft or salvage. Choose **Move on** to leave each stop.
5. Crystal shards and broken pillars can lead to underground passages. Rowan can miss either entrance on his first trip. Choose **Explore all** to search every fork. When he finds an entrance, Chill waits for you to choose **Enter** or **Pass by**. Choose **Pass by** to skip that entrance for this visit.
6. Cross the valleys on foot or walk off the road to explore. There are no stage transitions between the three regions. Defeat the final guardian at The Last Beacon. Continue into the Hollow Marches to unlock a second hero.

## Orders and combat

Travel and combat are independent. Press **R** to cycle travel modes. Press **M** to pick one from the map. Click **Combat** above Idle or press **C** to switch between Auto and Manual.

- **Auto combat** uses Rowan’s stance and learned abilities. Click or right-click the ground to enter Click to move and place a persistent turquoise order. Rowan travels to it, engages nearby patrols within six meters and returns to the pin after combat. A new order interrupts a chase. Space pauses so you can aim an order.
- **Manual combat** leaves skill use and dodging to you. Right-click to move, left-click a visible enemy to target, and press **1–4** or click a filled slot. Slot 1 approaches the selected enemy and strikes once. Chain Spark starts with the selected target. If you have no target, directed attacks use the nearest engaged enemy. Ember Nova hits around Rowan. Second Wind and Frost Ward can be used outside battle. Potions still follow your chosen threshold. Turn them off in the potion menu if desired.
- **On touch** tap an enemy to select it in Manual, tap the ground to move and tap a filled slot to use it. Empty slots open the skill trees.
- **Orders in the world** snap to passable ground. Walk up to a chest, gate, traveler or entrance to interact. A quest acceptance starts the quest route. Give an order to interrupt it and hold, or switch to a roaming mode to continue the route. Side trails constrain the pin to the trail corridor. In town, orders snap to the nearest street. Use the discovered signs for services. Aim at a dungeon room or unlocked vault to claim it.
- **Direct, Wander and Explore all** continue traveling after a temporary minimap pin. The danger system can override such pins. In Click to move Rowan respects your position even in dangerous territory. A move order can leave enemies behind, and the pin remains after arrival. Select another movement mode to resume roaming.

## Discovering settlements

Rowan can follow banners along the riverbank or through the orchard. He walks under the gate, crosses the bridge and explores the streets with the same camera and map. Reaching the gate unlocks the settlement. Individual signs appear as he gets close, and the map remembers each discovery. Select **Towns → Search for signs** to prioritize banners. Rowan has to find a sign or remember a fork where he saw one. On a return visit to that trail, **Towns → Walk to gate** sends him back on foot.

At a junction, Rowan looks for a street he has yet to try. He can turn down a blind alley, pause at a locked gate and double back. Residents walk between stalls and may mention a crystal find. The route and the people he passes depend on his choices at each crossing. Click a nearby sign to stop at that counter, or press **M** to revisit a known place. He walks out on his own after exploring. **Leave by gate** ends the stroll early.

| Settlement | Trail | Local contacts | Specialties |
| --- | --- | --- | --- |
| Hearthmere | Briarwood Trail | Nell, Tess, Rue and Bram | Willowstride boots and River mint |
| Kilnreach | Amber Crossing | Orsa, Holt, Pella and Varr | Bellows Edge and Ember salts |
| Starwatch | Moonlit Pass | Vela, Jori, Lyra and Senn | Starfall Signet and Moonwater |

Select **Towns** or press **W** to see all three waypoints. Each unlocked town can receive a portal from the field. In a square, click the purple waypoint stone and select another unlocked town. The original return portal stays open across every hop. Press **P** for a shortcut to the most recently discovered or visited town. If Rowan is fighting, the portal waits until the fight ends. Press **P** again to cancel it. Choosing a destination takes control back from Idle mode.

When you travel by magic, choose **Return to trail**, the blue portal, **Adventure** or **P** to return to the trail. If you left a dungeon, the hero walks from the approach trail to the entrance before resuming the floor. Choose **Leave by gate** to continue on foot from the settlement. Leaving closes your return portal and ends any unfinished excursion. Previously visited terrain, encounters and claimed loot stay on the map.

## Town quests

Talk to the local resident marked **!** in each square. Each starts with two quests. Declined work can be reconsidered. Once accepted, Rowan leaves the gate, follows a local path, fights its guardians, completes the objectives and returns on foot. Escort quests bring a companion back to the gates. Returning earns named equipment, gold and XP once per quest. Press **Q** to see the town quests, nine roadside stories and decisions waiting for you.

The original expedition stays suspended during an outing, even if you arrived from another town or a dungeon. You can make a supply run and return to the outing. Finish it before starting another local quest. If Rowan falls, he can regroup and try again.

### Decisions that change the world

Complete the first local job to earn a decision. A gold dot on **Quests** means someone is waiting for an answer. Open **Q** anywhere or speak to the keeper. Leave it open for as long as you like. Selecting an outcome makes it permanent for the campaign.

| Settlement | Open a route | Help the town |
| --- | --- | --- |
| Hearthmere | Restore the west crossing. Take the Floodgate Steps into Thornwatch Crypt. | Tess stocks the Epic Tideweave belt and sells Reed for 14 gold at Willow Market. |
| Kilnreach | Lower the Cinder Lift into the Sepulcher of Ash. | Ask Orsa for **A Hammer in the Dark**. Find Runa’s apron, kill the Chain Warden and escort her home. Every forge gains Sunsteel (+5 attack, +18% bleed damage) and Witchglass (+6% haste, +18% void damage). |
| Starwatch | Reveal the Moon Stair into Rimewatch Prison. | Post sentries. Both heroes take 20% less damage from elites and bosses in Starfall. |

**Finding the entrance.** Walk south from the town gate and look for a glowing arch. A hero exploring nearby can discover the passage. You can also open **Q** on the surface and pin it. These entrances bypass the first rooms of the existing dungeon. Each has an extra Epic item. If you already cleared the vault, visit the arch to claim the item. Each surface entrance and its special passage reward count once per journey. Walk to the main entrance again to earn fresh vault loot.

**Raids.** If you explicitly decline the first local job, a stronger patrol occupies the road outside the gate. Slay the leader for 40 gold and 4 crystals, or accept the job again and finish it to drive the raiders off. You can still make the town decision after reconsidering. Simply walking past the town leaves the job alone.

**Idle.** In Settings, each town defaults to **Ask me**. Your party can continue exploring while the decision waits in Quests. Choose a different plan if you want Idle to commit to that outcome when the job is done. If the decision is already open and Idle is running, selecting a plan applies it immediately.

## Factions and alliances

Press **L** or open **Q → Factions**. Select a crest to compare all three factions. Standing is shared by the party and persists across journeys. Your hero can reach the highest rank in all three. The ledger keeps undiscovered towns off the map.

**A quick way to reach Honored.** Finish a regional trail quest (+5), a local job (+15) and the town decision (+5). At the waypoint take the new commission (+25). On returning with the reward you have 50 standing. You can also earn standing from raid leaders (+10), treasure hunts (+15), bounties (+20) and each vault posting (+5 once per town per journey). The same deed pays once. Reloading a campaign counts recorded completed work once.

| Standing | Rank | What opens |
| --- | --- | --- |
| 0 | Stranger | Earn the town’s trust through local work. |
| 20 | Friendly | The town market stocks an Epic item. Its waypoint offers a four-stage Risk 2 commission. |
| 50 | Honored | The local forge offers an Epic recipe for 65 gold and 8 crystals. A discovered town invites you to ally. |
| 100 | Revered | Recraft the commission’s Mythic reward for 100 gold and 14 crystals. That faction’s patrol deals 50% more damage. |

**Commissions.** Bring the quest back to town for a Mythic item, gold, crystals, XP and standing. Use **Q → Pause commission** to return to the waypoint. You can resume there within the same journey. A fresh journey renews the postings. Faction equipment works for either class. Reforging a random stat preserves the faction bonus.

| Faction | Commission | Market → Epic forge → Mythic |
| --- | --- | --- |
| Hearthmere Trading Guild | **The missing witness**. Rescue Lio at a wreck, recover the ledger, face Senn and bring Lio home. | Wharfwalker Boots → Coinspinner Ring → The Last Dividend |
| Kilnreach Ironbound | **Heat of the first forge**. Quench a live furnace heart for a shield worth 30% of each hero’s health, defeat Bront and deliver the heart. | Rivetguard Gloves → Crucible Harness → Heart of the Kiln |
| Starwatch Sentinels | **A sky without stars**. Light two watchfires to call a ranger, face Oriel together and return the lens. | Nightglass Hood → Beacon Mantle → Moonlit Orrery |

**Choosing an ally.** Chill pauses when an alliance becomes available outside combat. You can continue undecided and return later with **L**. **Review alliance** shows the consequences. Only **Confirm alliance** signs the pledge. You can choose **one permanent ally per campaign**, including Chapter II. Idle leaves the choice to you, even if it qualifies for every faction.

| Ally | Party benefit | Rival | Hunter |
| --- | --- | --- | --- |
| Trading Guild | +30 gold on each new field contract | Ironbound | Mara Halfpenny charges |
| Ironbound | Upgrades at every forge cost one fewer crystal when the cost exceeds one | Sentinels | Torv Blacktongue pulls |
| Sentinels | Take 10% less damage from elites and bosses | Trading Guild | Nix of the Hollow Moon blinks |

Your ally’s faction recipes cost 20 gold less. The rival’s cost 20 gold more. All three factions still offer their full rewards. A patrol covers you on main roads without using a party slot. It stays behind when you leave the road. A hostile band sends a hunter after you as you travel the open world. Defeating the hunter pays 60 gold, 5 crystals and up to 10 standing with your ally once per journey.

## Contracts, buried treasure and bounties

Visit a settlement waypoint between expeditions. **Q → Visit waypoint** takes you back to the board for your current town after you discover its waypoint. Pick a posting, or choose **Travel** to see the other settlements. Chill accepts only the contracts you select.

| Town | Treasure hunt · Risk 1 | Wanted · Risk 2 | Bounty equipment |
| --- | --- | --- | --- |
| Hearthmere | The drowned payroll | Gristle Jack charges. Dodge sideways or expose him with bleed. | Turnpike Grips with Reed |
| Kilnreach | The glassmaker’s hoard | Vessa Coalhand pulls heroes in. Break her guard with venom. | Cinderchain with Cinder |
| Starwatch | The lost meridian | Hollow Finch blinks. Step clear of the landing zone and use void. | Nightfall Mantle with Northstar |

**Treasure hunts.** Follow the first clue to a landmark. Read it to locate the search area. Your hero checks up to three patches of disturbed earth and follows any coins left behind. Return the cache to the gate for gold, crystals, XP and an Epic item. Set an Inventory loot hunt before accepting to target a specific slot and class, including a future ally. The reward stays fixed if you change your target later. Ordinary loot hunt progress continues independently.

**Bounties.** Inspect the evidence, clear the lookout camp and hunt the named elite. After winning, collect proof at the hideout and bring it back to the gate. Each bounty awards socketed Epic gear, XP, crystals and gold. Defeating a different elite or simply reaching the hideout cannot complete the hunt.

**Your town decisions matter.** Opening a hidden passage provides survey directions to the exact dig site. Choosing the other town outcome adds 40 gold to its bounty. The board shows the bonus before you accept.

**Travel and saves.** Each objective appears in the world and on the map. In Click mode use **Q → Move to objective** or give orders directly. Press **R** to resume automated travel. In Manual combat you still choose your attacks. **Q → Pause hunt** returns you to the board. You can resume there after a defeat or a break. The game saves your stage, clues and reward, including proof or treasure already recovered. Each of the nine field contracts pays once per journey. The next journey refreshes these postings.

**Repeatable vaults.** After the final guardian, open **Entrance challenges** at a cave. Take **Lantern patrol** to recover a wick, relight the spring lantern, defeat the keeper and open the vault. At a dungeon, **The dry vault** disables potions. Take an impression, align the seal, defeat the keeper and break the vault seal. Each vault guarantees the displayed Mythic relic for the class leading when you accepted. Reloading preserves a run. **Leave vault** or defeat resets it.

**Idle contracts** default to Off. In Settings, select a risk limit and choose Any, Treasure hunt, Bounty, Vault, Commission, Tracked relic or Expedition. Underground contracts require a visit to the matching entrance. Idle will attempt one eligible contract per journey. Bounties and commissions need risk 2. Choose Commission to have Idle seek that work once Friendly. An expedition you started by hand can also be played in Idle.

## Town services

Select a building, its sign or a discovered destination on the street map. Rowan walks to the counter and opens the service. Close the panel to choose another stop.

| Destination | Services |
| --- | --- |
| Market | Buy gear or open Inventory to sell spare items. Stock persists between visits. Unlocking a new area updates the selection. Spend 15 gold for an early restock. |
| Apothecary | Restore health for 8 gold, refill your three potion charges for 12 or buy Oakskin for 24. Oakskin reduces damage by 25% for the next encounter. |
| Forge | Improve worn equipment, craft a new piece or open Inventory to salvage spare gear for crystals. |
| Shared stash | Move spare gear between storage and the backpack. **Store all** leaves worn equipment in place. Select a slot to rank stored items by the same score Rowan uses in Idle mode. **All** restores the full list. |

The backpack has 40 slots. Extra drops wait safely until you clear space. When the pack reaches about 32 items, consider returning to a discovered town and using **Store all** at the chest. Review duplicates at a merchant if you prefer gold. Stored items carry over to later journeys in the same save. Each new campaign has its own chest.

After a defeat, **Regroup in town** lets you select an unlocked waypoint and visit merchants or a forge before returning to your checkpoint. A failed local job or field contract offers a return to town. A failed underground challenge returns you to its entrance. After victory, **Visit town** lets you sort loot before starting another journey. Roadside merchants and forges remain available during their own encounters.

## Exploration

Briarwood, the Ember Vale and Starfall share one continuous landscape. The old caravan road winds south twice. Rowan can leave it, skirt a river, find another crossing and enter a different region from the side. Exploration does not reset his health, refill his potions or respawn cleared groups at a border.

**Tap or click the minimap** to send Rowan to a point. Click again to redirect him. Choose **Clear pin** or right-click the minimap to let him wander again. Use **M** or **Adventure** to open the larger map. Drag to pan, scroll or use the zoom buttons, choose **World** for the whole continent or **Center** to find Rowan. You can pin unexplored ground. The game selects a reachable spot near a blocked point. Underground markers require explored ground. Active jobs, town walks and immediate retreats use their own navigation.

Fog hides unexplored terrain. The gold line traces recent travel. Explored ground stays dim when Rowan leaves, and distant enemies disappear. Turquoise rings mark untried turns. Red crosses mark dead ends.

**Danger** can override a temporary pin on open ground. Rowan weighs the enemies he can see against the party’s health, armor, damage and supplies. Guardians have more health, strike more often and can attack at range. Ordinary attacks cost at most 44% of maximum health per hit at the tougher Chill gates, or 48% at other guardian encounters. Watch the warning zones for heavier blows. Life steal counts only damage dealt and can restore up to 10% of maximum health per second.

**A red circle** marks a dangerous patrol. Rowan retreats along a known route when possible. He looks for safer work, including travelers, hidden caches and ruins he has already spotted. If the region is too difficult, he can retrace his steps toward an easier one.

**Battle plans** give the party 30% more damage and 25% less damage taken against one fortified patrol or guardian group. Watch for an outrider breaking away from its escort. Defeat it, gain a level, defeat five enemies or improve estimated party strength by 12% with a build change to earn the advantage. The hero can then turn back. Manual combat and Click to move let you take the risk yourself.

**Breaking contact** is a last resort if the party is losing an open-world fight. Outside the tougher Chill gates, Aggressive holds on to 14% health, Balanced to 23% and Evasive to 32%, including shields. A healthy ally, an imminent heal or an almost defeated enemy can keep the party fighting. With a clear retreat route, the heroes can break away once from those enemies. Survivors recover up to 34% of maximum health on reaching safety. Escaping earns no experience. Ordinary patrols keep their wounds. The first two road captains repair after 45 seconds out of combat. Return quickly or use the time to upgrade.

| Style | Behavior |
| --- | --- |
| Click to move | Hold the order point. Click the ground in Auto or right-click in either combat mode. |
| Wander | The default. Follow clues, try side paths and double back at dead ends. Rowan can pass a traveler, a town or a dungeon without ever seeing it. |
| Explore all | Retrace known trails to check every untried turn, including both underground wings. This takes longer. |
| Direct | Favor the main road, local signs and nearby travelers. Skip optional ruins and pick up treasure within reach. |

In open country Rowan can stumble on a forager’s hollow, a moonwell, a lost caravan, a wisp circle, a sunstone seam or a forgotten altar. These finds have no paths leading to them. Explore all checks the known trail network and searches some of the surrounding wilderness. It can still miss unmarked places.

Alongside these finds, each district has four hidden chests, a cave and a dungeon. Look for blue crystal shards or broken pillars near the entrances. Underground, Rowan tries a passage without knowing where it leads. Some galleries loop around, while others force him to retrace his steps. He fights a named guardian and opens a vault for gear, gold, crystals and XP. He returns to the surface at the same entrance. A cave or dungeon counts when the vault opens.

Pin a previously passed entrance or traveler to revisit it. A new journey after victory rolls fresh terrain and resets discoveries.

## Controls

| Control | What happens |
| --- | --- |
| ? | Open or close the controls walkthrough. |
| Space | Pause or resume travel outside a pending decision. |
| H | Choose a class. In Chapter II recruit Ash or switch leaders. |
| K | Save, edit and activate combat tactics. |
| R | Cycle Direct, Wander, Explore all and Click to move. |
| C | Toggle Manual and Auto combat. |
| Right click | Move and hold at the new order point. |
| Left click | Target an enemy in Manual or move in Auto. |
| 1–4 in Manual | Cast the corresponding equipped skill. |
| E in Manual | Dash or Blink toward the pointer. You can also select the move, then click or tap the ground. Escape cancels aiming. |
| D in Manual | Push nearby enemies or Pull the selected enemy. With no selection, Pull uses the current target priority. |
| 1 · Aggressive in Auto | Prioritize wounded enemies. Attack faster and accept more damage. |
| 2 · Balanced in Auto | Engage nearby enemies, take less damage and dodge heavy attacks. |
| 3 · Evasive in Auto | Retreat between attacks, reposition faster and dodge heavy attacks. |
| I | Compare drops, check stats and equip gear. Sell at a merchant or salvage at a forge. When the pack fills, return to town to store gear. |
| W | View settlement waypoints or walk to the local waypoint once discovered. |
| P | Visit the last unlocked town, cancel a queued trip or use the return portal. |
| T | Learn, specialize or refund skills. In Auto you can also select a bottom-bar skill to inspect its tree. |
| M | Open the street map while visiting. In the field, open the world map to change exploration style, pan, zoom or set a destination. |
| L | Check faction standing, commissions and gear. Review or confirm a permanent alliance. |
| Q | Read objectives, rewards, declined offers and outcomes. Pin a traveler to reconsider a declined offer. |
| S | Walk to the market in town or browse stock at a roadside merchant. |
| F | Walk to the forge in town or use a roadside forge during a stop. |
| Escape | Close a menu or toggle pause. |

Select the potion to change the healing threshold. Defeating a guardian refills all three charges. Select the recent events in the lower left to open the battle log. On small screens the full campaign map is available from **Adventure**.

**Floating numbers** show normal hits in white and critical hits in larger yellow digits with a sparkle. Damage Rowan takes is red, healing is green and shield blocks are blue. Each number appears over the hit even when the target falls. The numbers stay readable when you speed up the game.

## Mobility and elite attacks

Rowan starts with Basic attack, Arc Dart, Briar shot or Reap depending on class. At level 2, two extra slots unlock for free. Each hero can equip one movement action and one control action in **K → Mobility**. Vanguard and Reaver start with Dash and Pull. Arcanist and Ranger start with Blink and Push. Each tactics preset remembers your choices. Switching presets preserves the remaining time on each slot.

| Action | Cooldown | What to watch for |
| --- | --- | --- |
| Dash | 4.4 s | Rush up to 5.2 m. Each enemy you cross takes a bleed stack once. Follow with a storm skill for Red lightning. |
| Blink | 5.4 s | Teleport up to 5.8 m. Enemies within 2.6 m of your departure point gain chill. Break it with fire or a direct critical hit. |
| Push | 6 s | Knock enemies within 3.35 m back up to 3.6 m. A wall impact stuns for almost a second and exposes elites for 2.5 s. |
| Pull | 6.6 s | Drag a target from up to 7.6 m away into melee range. Pull a caster out of a pack or interrupt its attack. |

**Auto** uses Adaptive timing by default. For a Vanguard, try Dash with Close the gap and Pull with Interrupt casts. For an Arcanist, try Blink with Keep distance and Push with In a crowd. Save for dodging reserves movement for incoming attacks. Manual only disables that button in Auto. The companion uses their own preset.

**Manual** starts with **C**. Aim **E** at open ground or select the movement icon to preview a landing point. Both moves stop at terrain. In Click to move, a manual landing becomes your guard point when there is no outstanding route. In Auto the hero fights around the existing pin. Use **D** during an enemy windup to interrupt it. A brief period of resistance prevents consecutive throws.

| Elite | Attack | Counter |
| --- | --- | --- |
| Ironhorn | Ram follows a marked lane and knocks heroes away on contact. | Step sideways, then Dash through the attacker to cause bleed. |
| Galeheart | Gust pushes everyone caught in the expanding circle. | Blink away and leave chill behind. |
| Weaver | Undertow pulls heroes caught in its circle toward the caster. | Move out or interrupt the cast. Inflict venom. |
| Riftwalker | Rift step teleports to the marked circle and strikes on arrival. | Leave the landing spot and apply a void seal. |

These elites normally take 25% less damage. Applying their weakness exposes them while the mark lasts. Push or Pull also grants 1.8 s of exposure. Exposed elites take 20% more damage than an ordinary target. Use **Exposed elites** as a target priority or **Target exposed** as a skill condition. Heavy enemies move a shorter distance when displaced. Guardians resist Push and Pull, so keep a move ready for their own charges, blasts and teleports.

## Skill runes and reactions

Press **T**, choose a skill, then pick one of its two runes for one talent point. Every learned skill can carry a rune, including your starting attack. This choice works with either branch and every specialization. **Refund rune** lets you change that choice and keep your branch, mastery ranks and cooldown. Loadouts save the selected runes. Older builds start with empty rune choices.

**Skills → Synergies** shows which reactions the party can trigger. Select a suggestion to visit the matching skill. The small symbols on your skill buttons match the ones below enemy health bars. Numbers on those symbols count stacks. Bleed appears in pink, venom in green and void in purple. A shrinking ring shows a void seal’s remaining time. Critical hits stay yellow.

| Mark | What it does | How to use it |
| --- | --- | --- |
| Bleed | Each cut deals 12% of attack per second for 3 seconds. Bloodthorn’s critical hits also cause cuts. | Hit with storm to trigger Red lightning. |
| Venom | Each dose deals 10% of attack per second for 4 seconds. | Hit with fire to trigger Flashover. |
| Chill | Slows attacks and movement by 55% for 3 seconds. | Break it with fire or a direct critical hit for Shatter. |
| Void | A seal bursts after 3 seconds for 55% of attack. Adding another seal keeps the existing timer. | Trigger Collapse early with fire or storm. |

Each hero can maintain three cuts and three doses on each enemy. Both heroes can consume all the stacks. Reapplying at the limit refreshes a stack without delaying its next damage tick. The hero who triggers a reaction supplies its attack power and damage bonuses. A seal that expires uses its original caster’s stats.

| Classic reaction | Result |
| --- | --- |
| Flashover | All doses explode in a 2.8 m radius for 45% attack each, boosted by venom and fire. |
| Red lightning | All cuts discharge into the victim and the nearest other enemy within 5 m for 38% attack each, boosted by bleed and storm. |
| Shatter | Chill breaks for 65% attack as frost damage. |
| Collapse | The seal detonates for 55% attack as void damage plus 25% per other mark type present on impact. |
| Fever | While a victim is bleeding and poisoned, both effects deal 50% more damage per tick. Fever preserves both marks. |

Direct fire skills are **Ember Nova**, **Starfall**, **Cinder trap** and **Grave pyre**. Direct storm skills are **Chain Spark**, **Storm Ray**, **Thunderbolt** and **Blood chain**. A direct skill hit checks existing marks, consumes the relevant ones, then applies its own rune. Several reactions can trigger together. Infusion pulses, damage ticks and repeated blasts deal secondary damage. They cannot detonate marks. Briar, Rime, Eclipse and Thorn pulses can supply a mark for a later hit.

### Three builds to try

- **Vanguard, two points** — Put **Adder fang** on Basic attack and learn **Ember Nova**. Set Nova to **Reaction ready** in **K → Tactics**. Your hero poisons an enemy before blowing up the pack. Add **Iron rain** to Nova and learn **Chain Spark** for a second discharge.
- **Arcanist, four points** — Put **Night ink** on Arc Dart. Learn **Starfall** with **Falling glass** and add **Storm Ray**. A dart sets a seal, Starfall detonates it and cuts survivors, then the ray spends those cuts.
- **Chapter II, mixed party** — Give one hero venom and the other bleed. Use **Most marks** to focus both heroes. Hold fire and storm to let Fever run, or set one spell to **Reaction ready** for bursts. In Manual the companion still follows Auto rules.

**Most marks** prioritizes different mark types, using distance to break ties. **Reaction ready** checks the priority target for venom, chill or void before fire, and for bleed or void before storm. You can also require a specific mark. A rule can leave a skill unused if nobody can apply that mark. Idle chooses runes after filling the skill bar. Its choices reflect known abilities, existing marks, gear and the active tactics preset.

## Building Rowan

As a Vanguard, Basic attack is always equipped. Fill the other three slots from **Ember Nova**, **Chain Spark**, **Second Wind** and **Frost Ward**. Every level grants one point. Learning a new skill costs one point. Each tree, including Basic attack, offers two branches with two possible specializations apiece. Choose one branch and one specialization, then spend up to five extra points on mastery. **Refund tree** returns every point in that tree at no cost.

- To clear crowds, take **Ember Nova → Shockwave → Aftershock**. The larger blast repeats after a short delay.
- For bosses, try **Chain Spark → Thunderbolt → Giant slayer**. The first target takes an extra hit and elite targets take double lightning damage.
- For a defensive build, pair **Basic attack → Sentinel → Siphon** with **Frost Ward → Glacier → Crystal shell**.

As an Arcanist, start with **Arc Dart**. Choose three of **Starfall**, **Storm Ray**, **Bloom** and **Mirror Veil**. In Manual, target an enemy before casting Starfall or Storm Ray. Use **Storm Ray → Needle → Overload** to focus on a boss. **Mirror Veil → Stasis → Flash freeze** interrupts nearby heavy attacks.

**At the first ford**, lure a lantern bearer into the shallows and cast Chain Spark or Storm Ray. Charged water stuns the bearer and damages anyone standing in the pool for two seconds. Watch the line on the ground to sidestep burrowers. Bramblecrown gains a charge and faster pursuit at half health.

**At the forge**, insert one component into any unlocked piece of equipped gear. Each settlement unlocks two recipes. Reed adds haste, Cinder adds attack and Northstar adds critical chance. Hearthmere’s Nightshade adds 25% venom damage, Kilnreach’s Garnet adds 25% bleed damage and Starwatch’s Darkglass adds 25% void damage. Each component costs 24 gold and 5 crystals to make. Recovery costs two crystals. Salvaging a relic teaches its recipe and returns its component. Completing The Silent Ferry lets you choose a new shortcut or cheaper Reed at Tess’s market. Find all 28 relic effects and sources in the companion roadmap.

## Idle mode and saves

Turn on **Full Idle** to play at half speed. Idle enables Auto combat and switches Click to move to Wander. Your heroes pick their skills and specializations, fill open trait choices and equip compatible upgrades. Use **K** to set a preferred tactics preset, item effect and skill learning order. Change **Settings → Side quests while idle** to skip jobs. Idle stops at the end of a journey for the chapter and party decision.

- **Sales** happen only at merchants. Idle keeps a best spare per class restriction and slot. It can sell other Common, Fine or Rare pieces in the pack or overflow. Stars protect gear from sale, salvage, dropping, automatic swaps and forging. Idle never sells set pieces, named relics, ranked or socketed gear, Epic or Mythic gear, saved loadout pieces or items in storage. **Settings → Idle sales → Keep all** disables selling.
- **Vaults** are shared across settlements. Check each hero’s **Upgrades** tab at a vault. Equip directly to exchange the old piece without needing pack space. Idle checks the vault for upgrades during town visits and stores leftovers on full-pack trips.
- **Upgrades** are limited to one purchase per hero at a merchant and one rank upgrade, one component and one first-time bonus replacement per hero at a forge. Settings can reserve gold. Idle also considers visiting town when nearby enemies are dangerous.
- **Taking control** with a world order, manual combat, a speed button or a build change ends Idle. Opening Inventory, locking gear and saving a set leave Idle on. Menus pause the simulation. Use the star next to a stored item to protect it in the vault.

**Each of three local slots saves automatically.** Keep the same HTML path, browser and profile to resume. Use **Settings → Save now** for an immediate save. The game saves when choices appear, when you act, while you travel and when you leave the page. It remembers a manual pause, an unanswered offer and a defeat. **New game** uses an empty slot. If all three are occupied you can load a campaign or confirm deletion of one slot. An existing v3 campaign appears in slot 1. As in the previous build, startup clears only the two retired v1 and v2 prototype keys. Clearing browser data can erase all three. If browser storage is unavailable the game labels the session temporary.

**The next journey** keeps faction standing, your alliance, discovered waypoints, town decisions, unresolved raids and Runa’s rescue progress. The two regular jobs in each town refresh, the wilderness changes and dungeon rewards become available again. A decision you earned but left open stays in the journal.

A running, fully automated session catches up when a hidden tab becomes visible, up to 30 minutes of game time per absence. At ½× speed that covers one hour away. Menus and manual pause suspend progress. Closing the game stops progress. There is no cloud save.

## Build and test

Use a current Node.js release. The build was tested on Node 24.

```
npm ci
npm run build
npm test
node balance.mjs 17 0
node regroup-test.mjs --sample
node challenge-test.mjs --sample
node gates-test.mjs
node chill-test.mjs 17
node chill-test.mjs 71
node chill-test.mjs 441
node loot-test.mjs
npm run test:browser
```

The standalone game includes both ElevenLabs tracks, eight ElevenLabs effects, the animated Sprite Fusion chest and two Sprite Fusion effects. No account or API key is needed to play or rebuild. See **art.md** for media credits. You can rebuild the effect sheets from their included source with `npm run bake:vfx`.

See **PLAYTEST.md** for the first chapter results. The challenge test uses the same pause rules as live play, and the Chill test makes explicit choices at each stop. The participation test covers each setting on all three presets.

The regroup sample runs all four classes on six seeds without spending any points or changing equipment. It checks that defeat stops the simulation, reloads each fallen hero, makes explicit gear and skill changes and retries the fight.

The balance script uses a seed and starting class (0 for Vanguard, 1 for Arcanist). It simulates one first journey and continues it solo, with the same class and with the other class. The release sample uses seeds 17, 46 and 71 for both starters.

Live play and the decision tests use `G.playStep` to stop on the exact step that raises a prompt. Scripted route tests use `G.step` to simulate the underlying world without player input.

The build writes `dist/Chillquest.html`. Run `node roadmap.cjs` after building to generate `dist/Chillquest-roadmap.html`. Run `node roadmap-test.cjs` to check the roadmap tabs and first hunt comparisons in Chrome. The simulation tests use reproducible seeds and check route choices, discovery distance, missed landmarks and backtracking. Browser tests use separate headless Chrome sessions and write screenshots to the project directory. Set `CHROME_PATH` to the executable if needed. The interactive checks follow the first trail, then use saved simulation states to check later encounters and play through the final boss.

## Project layout

| File | Purpose |
| --- | --- |
| src/game.js | Travel, encounters, combat, hero decisions, loot, progression and saves |
| src/shore.js, src/shore-art.js and src/shore-ui.js | Ferry, rival and keepsake stories, scenery and clues |
| src/combinations.js | Skill, gear and tactic interactions for both heroes |
| src/wishlist.js, src/trade.js and src/trade-ui.js | Loot pins, duplicate review, imprint rules and roll transfers |
| src/homecoming.js | Campaign notes and read state |
| src/opening.js and src/title-art.js | Title, saved games and new campaign setup |
| src/participation.js and src/library.js | Mode settings and isolated save slots |
| src/drops.js and src/loot-journal.js | Campaign loot, infusions, regional gear and collection |
| src/vfx.js, src/spritefusion and assets/chill | Local effects, animation and audio |
| src/impact.js, src/combat-art.js and src/sound.js | Weapon motion, scenery, enemy reactions, camera and sound |
| src/instinct.js and src/roam.js | Recent discoveries and choices at visible forks |
| combat-test.mjs and combat-browser.cjs | Attacks, counters, settings, movement, travel preferences and three full Wander journeys |
| src/gates.js and gates-test.mjs | Chill guardian tuning, escorts and retreat safeguards |
| src/decisions.js | Chill pause preferences, pending decisions and reward details |
| src/settlements.js, src/streets.js and src/town.js | Settlement definitions, local quests, waypoint travel, services, shared storage and Idle town decisions |
| phase-test.mjs and phase-browser.cjs | Four classes, combat sequences, travel puzzles, trade, difficulty, boss mechanics and ten expedition depths |
| regroup-test.mjs and regroup-browser.cjs | Unattended defeats, character growth, rebuilding after a loss, Idle retries, saving and phone layouts |
| src/pressure.js | Encounter strength, outriders, safe destinations, battle plans and emergency retreats |
| src/treasures.js and src/treasure-ui.js | Keeper rewards, return contracts, journal and stat ranges |
| treasure-test.mjs and treasure-browser.cjs | Gear generation, trigger combinations, powers, return hunts and forge controls |
| src/crafting.js | Imprints, shared loot hunts, class and slot rewards, bonus replacements and Idle choices |
| hunt-test.mjs and hunt-browser.cjs | Retreats, save recovery, reward rolls, item locks, forge previews and responsive menus |
| src/mobility.js | Hero movement, elite variants, collision, interruption, displacement and Auto positioning |
| mobility-test.mjs and mobility-browser.cjs | Motion and reload tests, controls, targeting, warning zones and responsive layouts |
| src/runes.js and src/specialties.js | Skill runes, timed marks, reaction specializations and Idle choices |
| src/legacies.js | Class mastery, set effects, guardian trophies, elite powers and tempering |
| src/labyrinth.js and src/atlas.js | Seeded dungeon plans, switches, shortcuts, geometry and navigation |
| src/terrain.js | Interactive dungeon surfaces, movement and cast timing |
| src/expeditions.js and src/expansion-ui.js | Writ routes, danger selection, reward families and character panels |
| rune-test.mjs and rune-browser.cjs | Per-skill combat tests, shared effects, mark rules, save and UI checks |
| src/skills.js and src/tactics.js | Class trees, talent spending, saved plans and Auto conditions |
| src/equipment.js and equipment-art.cjs | Gear slots, weapon forms, set bonuses, elemental matchups, item rolls and icons |
| equipment-test.mjs and equipment-browser.cjs | Gear effects, saved gear, inventory, crafting and controls walkthrough checks |
| src/battle.js and src/loot.js | Enemy telegraphs, terrain effects, equipment pools, drops and components |
| src/squad.js and src/squad-ui.js | Party presets, positioning, shared targets, link timing and the editor |
| squad-test.mjs, squad-campaign.mjs and squad-browser.cjs | Combat checks, four two-chapter Idle journeys, save and reload, and desktop and mobile controls |
| npm run test:chill-party | Two scripted Chill journeys, through both chapters with a mixed party and two Rangers |
| custom.mjs, march-smoke.mjs and builds.cjs | Two-chapter simulations, party and gear checks, Marches connectivity and browser UI tests |
| src/initiative.js and src/initiative-ui.js | Wander preferences, danger checks, potion minimum and route recovery |
| src/bosses.js and src/boss-guide.js | Encounter definitions, attack patterns, defensive rules, signature gear and the field guide |
| bosses-test.mjs and bosses-browser.cjs | Matched tactics and rune tests, all attack rotations and rewards, guide, class presets and mid-fight saves |
| portal-test.mjs and portal-browser.cjs | Floor bosses, early exits, destinations, save and reload, portal choices and Idle returns |
| labyrinth-test.mjs and labyrinth-browser.cjs | Seed coverage, autonomous routing, choices, banking, road stones, walks to discovered entrances, save points and map controls |
| initiative-test.mjs and initiative-browser.cjs | Situational decisions, interrupted journeys, new combat rules and desktop and phone controls |
| src/living.js and src/living-ui.js | Caravans, control of trade routes, returning captains, market prices and Road news |
| geography-test.mjs, living-test.mjs and living-browser.cjs | Seeded map connectivity, timed encounters, repeat visits, sales, saved rivalries and siege pins |
| src/atlas.js, src/roam.js, src/wilds.js and src/scout.js | Surface and underground maps, A* pathfinding, route choices, markers and exploration memory |
| src/loadouts.js and src/marches.js | Saved builds, sales protection, Chapter II stories, settlement restoration and rewards |
| src/road.js and src/quests.js | Base terrain, quest locations, objectives, rewards and dialogue |
| src/world.js and src/numbers.js | Three.js scenery, character rigs, combat effects, floating numbers and camera |
| src/minimap.js and src/cartography.js | World map, minimap, fog of war, active route and patrols |
| src/factions.js and src/faction-ui.js | Reputation, pledge terms, commissions, faction rewards and the ledger |
| factions-test.mjs and factions-browser.cjs | Standing, automatic travel, rewards, patrols, hunters, permanence and desktop and mobile checks |
| src/contracts.js, contracts-test.mjs and contracts-browser.cjs | Regional postings, field routes, saved steps, rewards, Idle selection and browser tests |
| pauses-test.mjs and pauses-browser.cjs | Saved questions, post-combat choices, paid rewards, Idle handoff and desktop and phone layouts |
| choices-test.mjs and choices-browser.cjs | All six settlement outcomes, raids, quest saves, Idle campaigns and mobile controls |
| src/main.js and src/menus.js | Controls, HUD, menus, sound effects and browser storage |
| src/index.html and src/style.css | Page shell and responsive layout |
| assets/ and art.md | Portrait and icon atlas with generation notes |
| ROADMAP.md and roadmap.cjs | Campaign roadmap, first hunt preview, feature comparisons, playable milestones and the offline roadmap renderer |
| DESIGN.md | Exploration and progression design notes |
| build.cjs | Self-contained HTML build |
| test.mjs, explore.mjs, town-test.mjs, settlements.mjs, streets.mjs, roaming.mjs, continent.mjs, orders.mjs, orders.cjs, numbers.cjs, openworld.cjs, check.cjs, run.cjs, survey.cjs, hearthmere.cjs, waypoints.cjs and finale.cjs | Simulation and browser tests |

The environment and characters use generated geometry. The game bundles Jersey 10 and Nunito Sans via Fontsource. The font licenses and the Three.js MIT license are embedded at the end of the HTML file.
