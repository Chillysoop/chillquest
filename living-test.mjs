import * as G from './src/game.js'
import * as T from './src/town.js'
import assert from 'node:assert/strict'
import { field, seeded, gap, memory } from './src/atlas.js'
import { decision } from './src/decisions.js'
import { commerce, traffic, releaseRivals, seenTravelers, rivalHit, townPrices } from './src/living.js'
import { markRaid } from './src/living-ui.js'
import { gateAt, towns } from './src/settlements.js'
import { writeFileSync } from 'node:fs'
const capture = (g, name) => {
  if (process.env.FIELD_SCENES) writeFileSync('field28-' + name + '.json', JSON.stringify(g))
}
const save = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
const until = (g, test, max = 6000) => {
  for (let i = 0; i < max && !test(g); i++) G.step(g, 0.025)
  assert(test(g), JSON.stringify([g.phase, g.area, g.seconds, g.site, g.hero.x, g.hero.z, g.rivals]))
}
const trip = (seed) => {
  Math.random = seeded(seed)
  const g = G.fresh()
  // Fix the escape scenario to a loadout without the new automatic pull.
  g.plans[0].wishes=[1,3,2]
  G.setIdle(g, true)
  g.idleQuests = false
  g.policy = 0
  return g
}
const rival = (g) => g.rivals?.hearthmere
const road = (g) => memory(g).traffic
let g = trip(44)
until(g, (g) => road(g)?.trade === 'danger')
assert(road(g).spotted)
assert(road(g).merchant.traveler)
const away = save(g)
away.seconds = road(g).until + 0.2
traffic(away, 0.025, G.log)
assert.equal(road(away).trade, 'lost')
assert(!away.caravan)
console.log('PASS attack deadline, no rescue for standing by')
until(g, (g) => g.enemies.some((u) => u.namedLeader))
const captain = g.enemies.find((e) => e.namedLeader)
assert(captain && captain.title === rival(g).name)
capture(g, 'fight')
const battle = save(g)
until(g, (g) => g.enemies.some((e) => e.smoke > 0))
capture(g, 'smoke')
const stopped = save(g),
  enemy = stopped.enemies.find((e) => e.namedLeader)
enemy.rooted = 1
stopped.cds.fill(5)
G.step(stopped, 0.025)
assert.equal(enemy.smoke, 0)
until(stopped, (g) => rival(g).state === 'slain')
assert.equal(rival(stopped).escapes, 0)
const won = save(stopped)
assert([...won.gear, ...won.bag, ...won.overflow].some((it) => it.trophy === rival(won).name))
const fallen = save(battle)
G.setIdle(fallen, false)
fallen.hero.hp = 0
fallen.kit = 0
fallen.manual = true
fallen.policy = 3
G.step(fallen, 0.025)
assert.equal(fallen.phase, 'dead')
assert.equal(rival(fallen).victories, 1)
assert.equal(rival(fallen).rank, 2)
assert(!fallen.enemies.some((e) => e.namedLeader))
console.log('PASS escape interrupt, early bounty and defeat memory')
g = save(g)
until(g, (g) => rival(g).state === 'marching')
assert.equal(rival(g).rank, 2)
assert.equal(rival(g).escapes, 1)
assert(rival(g).scar)
assert(!g.enemies.some((e) => e.namedLeader))
const hero = save(g)
G.setIdle(hero, false)
hero.pauses = { trades: true }
until(hero, (g) => g.caravan)
assert.equal(decision(hero), 'stop')
assert.equal(hero.site, 'shop')
assert(hero.shop.length && hero.shop.every((it) => it.discount === 25))
hero.gold += 120
const price = G.price(hero.shop[1])
const before = hero.gold
assert(!G.playStep(hero, 0.025))
const sold = save(hero)
capture(sold, 'sale')
assert(G.buy(sold, 1))
assert.equal(sold.gold, before - price)
G.leave(sold)
assert(!sold.caravan && !G.buy(sold, 2))
assert.equal(road(sold).trade, 'leaving')
until(g, (g) => g.caravan)
assert(!decision(g))
assert(g.handled)
console.log('PASS merchant rescue, Chill pause and reload, actual sale, Idle purchase handling')
until(g, (g) => road(g).duel === 'clash')
const skirmish = save(g)
const nearDuel = save(skirmish)
const lane = road(nearDuel).clans
nearDuel.hero.x = lane[0].x - 1
nearDuel.hero.z = lane[0].z + 3
nearDuel.wild = []
nearDuel.enemies = []
nearDuel.phase = 'walk'
traffic(nearDuel, 0.025, G.log)
assert.equal(seenTravelers(nearDuel).filter((u) => u.kind === 'ranger').length, 2)
capture(nearDuel, 'patrol')
until(g, (g) => road(g).duel === 'won')
const control = g.influence.hearthmere.winner
assert.equal(road(g).winner, control)
until(skirmish, (g) => road(g).duel === 'won')
assert.equal(skirmish.influence.hearthmere.winner, control)
assert(road(g).clans.filter((u) => u.grit > 0).length === 1)
const status = save(g)
status.alliance = control
assert.equal(commerce(status, 'hearthmere'), 15)
console.log('PASS real patrol movement, control, save mid-duel and alliance benefit')
until(g, (g) => rival(g).state === 'raid' && g.wild.some((e) => e.namedLeader))
assert.equal(commerce(g, 'hearthmere'), -1)
const stock = [{ discount: 20 }, {}]
townPrices(g, 'hearthmere', stock)
assert(stock.every((it) => it.discount === 0))
assert(g.wild.some((e) => e.namedLeader))
const known = save(g)
G.setIdle(known, false)
known.settlements.hearthmere.unlocked = false
assert(!markRaid(known, 0))
known.settlements.hearthmere.unlocked = true
known.atlas[0].seen.settlement = true
known.homeId = 'hearthmere'
known.enemies = []
known.phase = 'walk'
known.explore.retreat = null
delete known.pendingLevel
delete known.invitation
delete known.review
capture(known, 'journal')
assert(markRaid(known, 0))
assert(gap(known.explore.pin, gateAt(0, known.worldSeed)) < 5)
console.log('PASS fog-safe siege pin and market disruption')
g = save(g)
const threat = g.wild.find((e) => e.namedLeader)
assert.equal(threat.title, rival(g).name)
assert.equal(threat.kind, captain.kind)
assert.equal(threat.renown, 2)
assert.equal(rivalHit(g, threat, rival(g).scar), 0.72)
assert.equal(rivalHit(g, threat, 'mismatch'), 1)
// Return at the end of an uninterrupted chapter segment, then approach the
// saved captain. Keep only the raiding group in this controlled fight.
g.enemies = []
g.wild = g.wild.filter((e) => e.pack === threat.pack)
g.phase = 'walk'
Object.assign(g.hero, { x: threat.x, z: threat.z + 3, hp: g.hero.max })
g.explore.retreat = null
g.explore.goal = null
g.explore.path = []
g.explore.pin = null
g.cds.fill(0)
// This fixture must leave the leader alive for the rematch and reload checks.
// Earlier fights consume a variable number of critical rolls as tactics change.
g.stats.crit = 0
g.stats.atk = 130
g.stats.hp = g.hero.max = 1600
g.hero.hp = g.hero.max
G.step(g, 0.025)
assert.equal(rival(g).encounters, 2)
capture(g, 'raid')
assert.equal(rival(g).state, 'fighting')
// On a second failed encounter, the existing escort survives. Only the
// captain and the fallen guards should respawn when the raid returns.
const rematch = save(g)
releaseRivals(rematch, G.log)
assert.equal(rival(rematch).rank, 3)
assert.equal(rival(rematch).state, 'marching')
rematch.wild.push(...rematch.enemies.splice(0))
rematch.phase = 'walk'
rematch.hero.x = known.hero.x
rematch.hero.z = known.hero.z
rematch.seconds = rival(rematch).returns + 0.01
G.step(rematch, 0.025)
const troop = [...rematch.wild, ...rematch.enemies].filter((e) => e.pack === threat.pack)
assert.equal(troop.length, 3)
assert.equal(troop.filter((e) => e.namedLeader).length, 1)
assert.equal(troop.find((e) => e.namedLeader).kind, captain.kind)
assert.equal(troop.find((e) => e.namedLeader).renown, 3)
console.log('PASS third encounter keeps one captain and reuses surviving guards')
until(g, (g) => rival(g).state === 'slain')
const items = (g) =>
  [...g.gear, ...g.bag, ...g.storage, ...g.overflow].filter((it) => it.trophy === rival(g).name)
assert.equal(items(g).length, 1)
assert(items(g)[0].quality >= 3)
townPrices(g, 'hearthmere', stock)
assert(stock[0].discount === 20)
g = save(g)
G.retry(g)
for (let j = 0; j < 50; j++) G.step(g, 0.025)
assert(!g.wild.some((e) => e.namedLeader))
assert.equal(items(g).length, 1)
assert.equal(rival(g).state, 'slain')
console.log('PASS second encounter, one trophy, restored market, reload and retry')
