# Exploration in Chillquest

The player sets priorities and Rowan handles travel. One outdoor coordinate system covers three regions. The nine place names describe local landmarks and patrols. They share the same navigation mesh, trail memory, fog and walking simulation. The caravan road bends south at the edge of each valley, and players can cross its bends on open ground. The final beacon requires defeating its guardian.

## How a route emerges

The same terrain grid drives the map, travel and combat. Walkable grass surrounds a network of paths, groves, rocks and river crossings. Rowan can leave a path, cut across open ground, turn back after an encounter or search both banks. A* gives a small preference to paths and avoids trees, blocked terrain and deep water.

The terrain generator samples visible paths into short segments. At a junction Rowan can see the exits within 7.5 metres. He records these in a notebook for the current expedition. Each exit has a local cue such as banners or faint tracks. Only the perception check can reveal a new landmark. It checks proximity and obstructions before a site can affect his choices.

Wander chooses at each fork. Rowan may pass a town or an entire cave and take a different river crossing on a later trip. A blocked path sends him back over known ground to the nearest fork with an untried exit. Explore all continues that process even after finding a way out. Direct favors the main road and signs. Accepting a job or placing a marker gives Rowan explicit directions.

When Rowan leaves a trail he considers short walks in nearby directions. He favors clear ground, unseen places and continuing in roughly the same direction. He can find a different path or follow his footprints back. Wilderness sites are placed off the trail network. Their positions play no role in deciding where to search.

Both maps use the same camera transform for drawing and picking. A pin can sit in fog. The displayed route stops near Rowan to avoid disclosing distant crossings. Distant enemies drop out of view and previously visited terrain stays dim.

When a patrol looks overwhelming, Rowan abandons the pin or wandering plan, retreats to a safe point and remembers the enemy position. A nearby traveler he has already seen can become his next destination. When underleveled far from familiar territory, he uses earlier footprints to return to an easier region. An improvement to his attack and defense estimate lets him reassess a dangerous spot.

## Underground

Caves use irregular rock chambers and luminous crystals. Dungeons use straight corridors, masonry and torchlight. Both share a six-room structure with a restorative font on one wing and a crystal seam on the other. On some maps one wing ends in a collapse. On others either route can lead through. Rowan learns this by walking the passages. A named guardian blocks access to the last vault. Returning to the same surface coordinates keeps the connection between the two maps clear. Claiming a vault updates the saved record immediately, even if the player travels before the return animation ends.

## Let the player see trouble coming

Blizzard describes optional wandering between story goals in its [Diablo IV open world update](https://news.blizzard.com/en-us/article/23463858/diablo-iv-quarterly-updatejune-2020). The interesting decision for a player watching an autonomous hero is whether to leave the route, where that detour might lead, and what it will cost.

In Chillquest the camera looks ahead of Rowan. Patrols occupy world coordinates before he reaches them. Nearby enemies can notice him, and his stance changes how he closes the distance, handles a heavy attack and rejoins the road. The minimap shows nearby threats and landmarks, while the campaign map leaves distant stops unidentified. He can change direction to investigate treasure or a spring. At an underground entrance, a countdown leaves time to pass by without making every expedition wait for a decision.

## Make the offer concrete

The [Diablo II quest guide](https://classic.battle.net/diablo2exp/quests/basic.shtml) uses town characters, visual cues and a persistent log to help players discover and track quests. The [Act I quest descriptions](https://classic.battle.net/diablo2exp/quests/act1.shtml) also show how changing the player’s goal can give two trips through dangerous territory different purposes.

At the first bridge, a marker, a satchel and a broken trail of letters introduce the missing courier. Mira’s offer includes a named reward so the player can weigh a detour against reaching the merchant sooner. Accepting removes the barrier and reveals the trail. A declined offer never blocks campaign progress. Returning to the trail gives the player another chance.

There are three objective types across nine stories. Rescue quests bring a companion back along the route. Signal quests light two landmarks in sequence. Recovery quests send Rowan to retrieve an object guarded by a named enemy. The journal records the traveler’s final words and the reward.

## Give the return trip a consequence

The [Diablo IV camp discussion](https://news.blizzard.com/en-us/article/23463858/diablo-iv-quarterly-updatejune-2020) connects the state of a place with the player’s actions. In Chillquest a completed fork gains a fire and flag. Rescued travelers stay with the quest giver. The camp becomes a retry checkpoint for the rest of that trail. The player can recognize success without reading the log.

## Give the first level a purpose

Rowan clears the first patrol with his basic strike and earns the first talent point before meeting Mira. The pause at the fork gives the player time to try a skill. Three open slots for four optional skills keep the build selective. Each branch changes a combat behavior, from a delayed blast to healing on lightning hits. Free refunds encourage testing against different encounters.

Idle mode makes the same decisions with the same point costs and skill limits. It prioritizes area damage, healing, basic attack improvements and lightning where the build permits. Its equipment comparison uses fixed weights for damage, health, defense, critical chance, haste and life steal. It saves crystals at roadside forges and can buy one upgrade at the town forge during a visit. The player can switch back to manual decisions at any time.

## Make a town visit part of the adventure

Hearthmere, Kilnreach and Starwatch occupy the northern part of their outdoor maps. The walking speed, character, camera, terrain, fog and route history continue across the gate. Each district has a street graph. Its edges define the stone paving, map lines and walkable ground. Roadside banners give the hero a choice between two approaches.

Rowan reads nearby signs and remembers them between visits. At each intersection he prefers untried streets. If a lane ends, he returns to the nearest junction that still has somewhere to explore. Wander checks a changing selection of alleys. Explore all checks both. A directed trip uses known streets and can change direction mid-block. The screen stays on the journey until a player opens a service or map.

Two residents move along the market lanes. Passing one can reveal a rumor that influences a later decision to follow a faint trail. Wilderness dead ends sometimes hold crystals. Rowan remembers each turn he has tried on the current trip and each find claimed during the journey. Explicit scouting, local quests, escort routes and underground rooms have their own destinations.

The floor stores the unique ID of its boss and the portal created on that enemy’s death. Secondary keepers cannot unlock it. After combat, the portal can close the run early. It moves next to the vault at payout. A town exit first restores the outdoor entrance, then opens the town visit so a later return cannot reenter the dungeon or duplicate a prize. A supply trip during exploration still preserves the floor.

Each district has two road stones. Walking within five metres lights a stone for the current journey. The town waypoint only offers lit road stones and known settlements. A jump to a stone restores the outdoor district and its encounters. The hero discovers entrances through the same local perception checks used for other landmarks. Ordinary delves and underground contracts both require physical arrival at a discovered door. Reentering a cleared dungeon on purpose advances its layout seed.

Portal travel records the expedition position and draws the chosen settlement using the same regional terrain. Enemies, room state, route markers and countdowns stay in place until the hero returns. The save includes the walking path, discovered streets, active service and remaining automatic stops. On a supply trip, the return portal lands on the approach trail. The saved floor and its occupants resume when the hero reaches the same door.

The market, forge, vault and apothecary check that Rowan has reached the counter before changing gear or currency. Each settlement has its own ID, destination list, visit counter and merchant stock. Shared storage belongs to the player. Reaching a gate unlocks that town and makes it the portal destination. Scouting a gate and seeing its icon are separate from unlocking it. Waypoint travel changes the settlement while retaining the original expedition. Leaving by a settlement gate closes the portal and resumes outdoor travel from that gate.

Each region has a local market, an exclusive piece of equipment, an apothecary specialty and a resident with two jobs. The guard towers, banners and stone match the local palette. The towns share familiar controls while their architecture, shop locations, vendors and stock vary.

The town quests reuse the outdoor navigation grid. They add a set of guarded objectives along local trails and send Rowan back through the gate. While he is away, one suspended expedition holds its original room, patrols, offer, path and return coordinates. A second local job can start when the first one has finished. A supply run can interrupt the outing without losing that saved expedition. The quest reward and completion flag are committed together on arrival.

The Idle planner checks the 40-slot limit between fights. It estimates incoming damage for the closest nearby group on the current expedition, allowing a greater margin against regional guardians. It remembers the group that prompted a visit and looks for an affordable remedy or improvement before traveling. An elective upgrade trip needs at least 45 seconds of field time and 12 defeated foes, followed by at least 32 more defeats between visits. Storage and risk can trigger sooner.

The estimate is a heuristic. Rowan can still lose to an enemy whose special attacks land. The banner explains the current trip, and the battle log records services and purchases. A manual visit, an explicit destination or a speed selection gives control back to the player.

