import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { field, memory, site, clear, gap, seeded } from './src/atlas.js'
import { gateAt } from './src/settlements.js'
import { placePin, order, travelStyle } from './src/scout.js'
import { initiative, currentDetour, passDetour, togglePriority, setReserve } from './src/initiative.js'
import { prepareTraffic } from './src/living.js'
import { config, routeFight, matches } from './src/sequences.js'
import { focus, permits } from './src/tactics.js'
import { thinkMovement } from './src/mobility.js'
import { writeFileSync } from 'node:fs'
const capture = (g, name) => {
  if (process.env.ROAD_SCENES) writeFileSync('route29-' + name + '.json', JSON.stringify(g))
}
const copy = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
const look = (g) => initiative(g, G.log, () => assert.fail('Unexpected arrival'))
const tick = (g) => G.step(g, 0.025)
const until = (g, test, limit = 7200) => {
  for (let i = 0; i < limit && !test(g); i++) tick(g)
  assert(test(g), [g.area, g.phase, g.seconds, g.explore.goal?.kind, g.explore.goal?.key].join(' '))
}
Math.random = seeded(56)
const start = G.fresh('vanguard', 13151877)
const h = start.hero
const leg = { x: h.x + 2, z: h.z, kind: 'wander', label: 'Following the road' }
start.explore.goal = leg
start.explore.path = [{ x: leg.x, z: leg.z }]
start.wild = []
const star = copy(start)
const light = { x: h.x + 6, z: h.z, pack: 32, title: 'Falling star', type: 0, until: 18 }
assert(clear(field(star), star.hero, light))
memory(star).event = light
for (const key of [
  'manual',
  'direct',
  'click',
  'all',
  'pin',
  'town',
  'quest',
  'pending',
  'help',
  'seek',
  'safeRoute',
  'retreat',
  'regroup',
  'trip',
  'contract',
  'deep',
  'order',
]) {
  const g = copy(star)
  if (key === 'manual') G.setManual(g, true)
  else if (key === 'quest') g.outing = { step: 0 }
  else if (key === 'pending') g.pendingTown = true
  else if (key === 'direct' || key === 'all' || key === 'click')
    travelStyle(g, { direct: 0, all: 2, click: 3 }[key])
  else if (key === 'pin') assert(placePin(g, leg))
  else if (['deep', 'town', 'trip', 'contract'].includes(key)) g[key] = {}
  else g.explore[key] = { x: 2, z: 1 }
  look(g)
  assert(!currentDetour(g), key)
}
look(star)
assert.equal(currentDetour(star).key, 'star')
const skip = copy(star)
assert(passDetour(skip))
assert.deepEqual(skip.explore.goal, leg)
look(skip)
assert(!currentDetour(skip))
assert.equal(memory(skip).passed.star, true)
const disable = copy(star)
togglePriority(disable, 1)
look(disable)
assert(!currentDetour(disable))
togglePriority(disable, 1)
look(disable)
assert.equal(currentDetour(disable).key, 'star')
assert(placePin(disable, leg))
assert(!currentDetour(disable))
assert(order(disable, leg))
assert(disable.explore.order && !currentDetour(disable))
const late = copy(star)
late.seconds = 16
late.explore.path = []
look(late)
assert(!currentDetour(late))
const unsafe = copy(start)
memory(unsafe).event = { ...light }
unsafe.explore.hazards = [{ x: light.x, z: light.z, area: 0, pack: 32, power: 1e12 }]
look(unsafe)
assert(!currentDetour(unsafe))
const missing = copy(start)
memory(missing).event = { ...light, x: 10000 }
look(missing)
assert(!currentDetour(missing))
console.log(
  'PASS player orders, manual combat, jobs, mode changes, recovery, hazard avoidance, deadlines and skipping once',
)
const original = star.gems
until(star, (g) => memory(g).event.time > 1)
capture(star, 'star')
const resume = copy(star)
assert.deepEqual(currentDetour(resume), currentDetour(star))
until(resume, (g) => memory(g).event.ended === 'won')
assert.equal(resume.gems, original + 6)
assert.deepEqual(resume.explore.goal, leg)
for (let i = 0; i < 18; i++) tick(resume)
assert.equal(resume.gems, original + 6)
console.log('PASS interrupted leg, real starlight timer, save, one payout and rejoining')
const spring = copy(start)
spring.hero.hp = spring.hero.max * 0.35
spring.kit = 0
const s = site(spring, 'shrine')
Object.assign(s, { x: light.x, z: light.z })
look(spring)
assert(!currentDetour(spring))
memory(spring).seen.shrine = true
delete spring.explore.nextLook
look(spring)
assert.equal(currentDetour(spring).key, 'spring')
until(spring, (g) => s.visited)
assert(spring.hero.hp > spring.hero.max * 0.6 && spring.kit === 1)
assert.deepEqual(spring.explore.goal, leg)
const raid = copy(start)
raid.rivals = { hearthmere: { state: 'raid', name: 'Moss', guild: 'hearthmere', area: 0, rank: 2 } }
look(raid)
assert(!currentDetour(raid))
raid.settlements.hearthmere.unlocked = true
const gate = gateAt(0, raid.worldSeed)
Object.assign(raid.hero, { x: gate.x, z: gate.z + 8 })
delete raid.explore.nextLook
look(raid)
assert.equal(currentDetour(raid)?.key, 'gate')
const frail = copy(raid)
frail.hero.hp = frail.hero.max * 0.22
look(frail)
assert(!currentDetour(frail))
raid.kit = 1
assert(setReserve(raid, 2))
assert(!currentDetour(raid))
const stocked = copy(raid)
assert.equal(stocked.priorities.reserve, 2)
look(stocked)
assert(!currentDetour(stocked))
assert.equal(memory(stocked).considered.gate2, 'Saving potions')
stocked.kit = 2
stocked.seconds += 1
look(stocked)
assert.equal(currentDetour(stocked).key, 'gate')
const ambush = copy(start)
const cargo = prepareTraffic(ambush)
cargo.trade = 'danger'
cargo.until = 14
Object.assign(cargo.merchant, { x: light.x, z: light.z })
look(ambush)
assert(!currentDetour(ambush))
cargo.spotted = true
ambush.seconds += 1
look(ambush)
assert.equal(currentDetour(ambush).key, 'rescue')
console.log(
  'PASS discovered springs and towns only, resource checks, saved potion minimum and line of sight',
)

Math.random = seeded(44)
const campaign = G.fresh()
G.setIdle(campaign, true)
campaign.idleQuests = false
campaign.policy = 0
until(campaign, (g) => g.enemies.some((u) => u.namedLeader))
const contact = copy(campaign)
const foe = contact.enemies.find((e) => e.namedLeader)
assert(contact.level >= 2 && foe)
contact.matchups = { elite: 2, nemesis: 1 }
assert(routeFight(contact))
assert.equal(config(contact), contact.plans[1])
config(contact).priority = 'nemesis'
config(contact).forceWhen = 'escape'
config(contact).force = 'pull'
assert.equal(focus(contact, contact.enemies), foe)
assert(matches(contact, foe, 'nemesis'))
assert(!matches(contact, foe, 'smoke'))
contact.hero.forceCD = 0
contact.hero.motion = null
config(contact).moveWhen = 'hold'
config(contact).rules[1] = 'smoke'
assert(!permits(contact, 1, true, null))
assert(!thinkMovement(contact, foe, null, null))
assert.equal(contact.hero.forceCD, 0)
for (const force of ['pull', 'push']) {
  const scene = copy(contact)
  scene.matchups = { elite: 2, nemesis: 1 }
  routeFight(scene)
  const target = scene.enemies.find((e) => e.namedLeader)
  Object.assign(target, {
    x: scene.hero.x + 0.8,
    z: scene.hero.z,
    braced: 0,
    motion: null,
    stun: 0,
    smoke: 0.72,
  })
  config(scene).force = force
  assert(permits(scene, 1, false, null))
  assert(matches(scene, target, 'smoke'))
  const manual = copy(scene)
  G.setManual(manual, true)
  assert(!thinkMovement(manual, manual.enemies[0], null, null))
  const automated = copy(scene)
  automated.cds.fill(4)
  tick(automated)
  tick(automated)
  assert.equal(automated.enemies.find((e) => e.namedLeader)?.smoke, 0)
  assert(automated.hero.forceCD > 0)
  assert(thinkMovement(scene, target, null, null))
  assert(scene.hero.forceCD > 0)
  tick(scene)
  assert.equal(target.smoke, 0)
}
contact.matchups.nemesis = -1
routeFight(contact)
assert.equal(config(contact), contact.plans[2])
console.log(
  'PASS nemesis matchup and fallback, saved target and skill rules, auto Push and Pull, manual override',
)
// Run a real trip to the first encounter. Capture the actual navigation state
// so the browser checks can change orders while the hero is still en route.
let rescued = false,
  wagonSave
for (const seed of [441, 71, 46, 379, 42, 17]) {
  Math.random = seeded(seed)
  const g = G.fresh()
  G.setIdle(g, true)
  let approached = false
  for (let j = 0; j < 36000 && g.area === 0; j++) {
    tick(g)
    const d = currentDetour(g)
    if (!approached && d?.token === 'rescue' && g.phase === 'walk' && gap(d, g.hero) > 4.5) {
      wagonSave = JSON.stringify(g)
      capture(g, 'wagon')
      approached = true
    }
    if (approached && g.caravan) {
      rescued = true
      break
    }
  }
  if (rescued) {
    // A visible pack on the main route can be attacked even with no detour.
    // Exercise a real fork where skipping the side trail misses the caravan.
    const skip = G.resumeCampaign(JSON.parse(wagonSave))
    Math.random = seeded(1)
    skip.kit = 1
    setReserve(skip, 2)
    assert(!currentDetour(skip))
    for(let t=0;t<12000 && !skip.caravan && memory(skip).traffic.trade!=='lost';t++)tick(skip)
    if(memory(skip).traffic.trade!=='lost'){rescued = false;continue}

    console.log('PASS real Wander rescue and trade', seed, g.worldSeed)
    break
  }
}
assert(rescued)
// Compare the same sighting with a single remaining potion. The saved
// campaign and random stream are identical except for the requested limit.
for (const minimum of [0, 2]) {
  Math.random = seeded(1)
  const g = G.resumeCampaign(JSON.parse(wagonSave))
  g.kit = 1
  setReserve(g, minimum)
  // Skipping the rescue can lead into a cave. The caravan updates on the surface.
  until(g, (g) => memory(g).traffic.trade === 'lost' || g.caravan, 12000)
  assert.equal(memory(g).traffic.trade, minimum ? 'lost' : 'selling')
  if (minimum) assert(!g.rivals?.hearthmere)
}
console.log('PASS one-potion fork, Any rescues the wagon, minimum two lets it pass')
