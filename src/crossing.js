// A named adversary keeps its face even when a different dungeon puts a
// different combat template underneath it. The template still drives combat.
export const masks={
  glow:['imp','Glowmaw gulps down the green lamps that mark the safe bank. At night you can see them burning through its mushroom cap.'],
  root:['stone','A ram once held a door open with its horns while families climbed out. The Rootbound braces the same way to keep the doors shut.'],
  fox:['imp','The fox that guided the first ferry left little fires on the dry bank. Vesper sets hers where the ground gives way.'],
  choir:['bone','Ysra collected the last breaths of the drowned in her organ pipes. Each time the bellows fill, another singer stands up.'],
  jaw:['bone','A tow wolf used to cut tangled ropes with its teeth. Sawtooth learned the trick on the lines that hold the boats at night.'],
  king:['warden','The Copper King cast his mane from the coins hidden in loaves bound for the gate. The oven smoke has stained the tips black.'],
  ash:['imp','A rabbit dug air holes for children buried under a mill. This copy digs under the kilns and blows sparks into the grain.'],
  brass:['stone','The smiths gave their gatekeeper a pair of furnace pipes. Something deep inside still works the pedals long after the fire goes out.'],
  coil:['bone','Orrin caught a call in a spool of copper wire. A wet footprint can carry it across a whole room.'],
  chime:['stone','A bell fell on the night watch. The ram underneath still rises at dusk with half the belfry on its head.'],
  tide:['warden','The bride tied a strip of her veil to each rescue boat. The thing wearing her crown reels those boats back underwater.'],
  ink:['bone','Vael struck a name off the passenger list for every voice taken. The black feathers in the mask are the pens that did it.'],
  glass:['bone','A glassblower made a wolf to guard the pass. The whistle in its teeth is the wind finding a crack.'],
  echo:['imp','The Keeper sits behind a wall and calls out in the voices of stranded children. You can hear it pause to listen for a reply.'],
  well:['stone','The miners hung a light above the shaft so every crew could find the lift. The light started moving on its own.'],
  court:['warden','Solenne wore a ring of mirrors to catch the dawn. On the day the beacon failed, every mirror showed a different moon.'],
  silence:['imp','The Siren took the antlers from the ferry’s figurehead. Her call can make a watchman forget what the warning bell means.'],
  stars:['warden','The sailors hammered a brass pin into the sky chart for each safe crossing. Asterion wears the whole chart on its back.'],
  sentinel:['bone','A watchman taught a wolf to recognize forged toll stamps. The Sentinel hunts anyone carrying a genuine one.'],
  toll:['stone','When the tollhouse flooded, the collector kept ringing for payment. The plates on this ram still bear his seal.'],
  unbound:['warden','Every voice trapped in the vault tried to answer at once. Their echoes pulled the stones into one huge body.'],
  bell:['stone','The keeper holds a bell under the river. The toll travels up through the soles of your boots before you hear it.'],
}
export const formsOfEcho={
  slime:['Sprout slime','A frog’s call caught in river mud. Even the little leaves on its back open when it takes a breath. Pink buds mean it can shed a brood.'],
  imp:['Briar imp','Thorns have grown around the echo of a running hare. Watch its ears fold back when it darts away.'],
  wisp:['Sentry wisp','A moth carries a scrap of the old owl call between its wings. On some, the scales harden into blue quills it can fire from a distance.'],
  bone:['Hollow knight','A wolf’s echo pulls a suit of empty armor together. The longest teeth belong to pack hunters. Watch the flanks.'],
  stone:['Rune golem','Look for the curve of a ram’s horns in the stone. Each step drives the broken brass token farther into its chest.'],
  warden:['Gate warden','At each crossing, a great mask commands the smaller echoes. Some wear the lion’s mane. A crown tells you who holds the road.'],
}
export const bonds={
  vanguard:['Lion','The lion braced the landing against the flood. When a timber cracked, a dockhand felt the strain in her own shoulders and took half the weight. Vanguards still plant their feet the way she did.'],
  arcanist:['Owl','An owl saw families waving from the roofs. A lamplighter borrowed her eyes and lit a spark over each house. Arcanists learn to place a flame as carefully as a lantern.'],
  ranger:['Fox','A fox could smell dry earth beneath the reeds. A scout walked the route in her shape and marked each safe turn with an arrow. Rangers still carry a spare shaft for the way home.'],
  reaver:['Wolf','A wolf swam the flooded channel with a towrope in his jaws. The ferryman shared his breath until they reached shore. Reavers learned to draw strength back along that same line.'],
}
export function noteEncounter(g,e){
  if(e.bossKey || !Object.hasOwn(formsOfEcho,e.kind))return
  const seen=g.riverBook??={}
  seen[e.kind]=true
}

