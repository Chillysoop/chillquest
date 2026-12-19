import { entrance } from './entrance-fixture.mjs'
import assert from 'node:assert/strict'
import * as G from './src/game.js'
import * as T from './src/town.js'
import { seeded } from './src/atlas.js'
import { here } from './src/road.js'
import { CLICK } from './src/scout.js'
import { decision, offerMode, cycleOffers } from './src/decisions.js'
import { passes } from './src/loot.js'

const save = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
const tick = (g) => G.playStep(g, 0.025)
function until(g, ok, limit = 22000) {
  for (let i = 0; i < limit && !ok(); i++) {
    if (!tick(g)) break
  }
  assert(
    ok(),
    JSON.stringify([
      g.phase,
      g.site,
      decision(g),
      g.town?.target,
      g.town?.open,
      g.contract?.id,
      g.contract?.stage,
      g.log.slice(0, 2),
    ]),
  )
}
function freeze(g, expected) {
  until(g, () => !!decision(g))
  assert.equal(decision(g), expected)
  const reloaded = save(g)
  const before = JSON.stringify(reloaded)
  for (let n = 0; n < 1800; n++) assert.equal(tick(reloaded), false)
  assert.equal(JSON.stringify(reloaded), before)
  assert.equal(decision(reloaded), expected)
  return reloaded
}
function adventurer() {
  const g = G.fresh()
  g.policy = 0
  g.gear[0].stats.atk += 45
  g.gear[1].stats.def += 58
  G.recalc(g)
  return g
}
Math.random = seeded(441)
let g = adventurer()
g.speed = 3
g = freeze(g, 'level')
assert.equal(g.enemies.length, 0)
assert.equal(g.level, 2)
assert.equal(g.points, 1)
G.continueReview(g)
g = freeze(g, 'offer')
assert.equal(g.wait, 8)
const beforeTrip = save(g)
assert.equal(offerMode(g), 'Ask')
G.decide(g, true)
g = freeze(g, 'reward')
assert.equal(g.quests[0], 'done')
assert.equal(g.review.item, g.bag[0].id)
g.lootFilter = { min: 4, special: true }
assert(passes(g, g.bag[0]))
const coins = g.gold,
  gear = g.review.item
G.continueReview(g)
G.continueReview(g)
assert.equal(g.gold, coins)
assert.equal(g.bag.filter((it) => it.id === gear).length, 1)
g = freeze(g, 'stop')
assert(here(g, 'shop'))
const merchant = save(g)
G.leave(g)
const counters = []
for (let k = 0; k < 2; k++) {
  g = freeze(g, 'trade')
  counters.push(g.town.trade)
  assert(here(g, g.town.trade))
  assert(g.town.guided)
  G.continueReview(g)
}
assert.deepEqual(counters.sort(), ['forge', 'shop'])
g = freeze(g, 'offer')
assert.equal(g.town.invite.index, 0)
assert.equal(g.town.invite.wait, 8)
assert(!T.local(g).raid)
const townOffer = save(g)
const declined = save(g)
T.townChoice(declined, false)
assert.equal(T.local(declined).raid, 'active')
assert(T.townChoice(g, true))
g = freeze(g, 'reward')
assert.equal(g.review.council, 'hearthmere')
assert.equal(g.level, 3)
assert.equal(g.pendingLevel, 2)
assert(G.canChooseTrait(g))
assert.equal(T.local(g).jobs[0], 'done')
assert(!T.local(g).choice)
G.continueReview(g)
assert(!decision(g))
assert(!T.local(g).choice)
assert(!g.pendingLevel)
g = freeze(g, 'offer')
assert.equal(g.town.invite.index, 1)
console.log(
  'PASS no countdown drift across reload, first counters, explicit raids, combined town reward, level and deferred outcome',
)

const full = save(beforeTrip)
while (full.bag.length < 80) G.stash(full, G.item(full, 0, 1))
G.decide(full, true)
freeze(full, 'reward')
assert.equal(full.overflow.at(-1).id, full.review.item)
const inventory = JSON.stringify(full.overflow)
G.continueReview(full)
assert.equal(JSON.stringify(full.overflow), inventory)

for (const manual of [true, false]) {
  for (const kind of ['cave', 'dungeon', 'postern']) {
    const hero = adventurer()
    Object.assign(hero, { phase: 'door', site: kind, wait: 4, manual, policy: manual ? CLICK : 1 })
    freeze(hero, 'door')
    G.door(hero, false)
    assert.equal(hero.phase, 'walk')
    assert(hero.explore.skipped.includes(kind))
    assert(!decision(hero))
  }
}
const walk = save(merchant)
walk.pauses = { trades: false, levels: false, rewards: false, doors: false }
assert(!decision(walk))
until(walk, () => walk.phase === 'walk')
assert.equal(walk.gold, merchant.gold)
assert.deepEqual(walk.gear, merchant.gear)
for (const key of ['chest', 'shrine', 'return', 'find']) {
  Object.assign(walk, { phase: 'discover', site: key, wait: 1 })
  until(walk, () => walk.phase === 'walk')
}
entrance(walk, 'cave')
walk.wait = 1
until(walk, () => !!walk.deep)
const skip = save(beforeTrip)
cycleOffers(skip)
assert.equal(offerMode(skip), 'Skip')
until(skip, () => skip.phase === 'walk')
assert.equal(skip.quests[0], 'declined')
const accept = save(beforeTrip)
cycleOffers(accept)
cycleOffers(accept)
assert.equal(offerMode(accept), 'Accept')
until(accept, () => !!accept.trip)
cycleOffers(accept)
assert.equal(offerMode(accept), 'Ask')
const withoutStops = save(beforeTrip)
withoutStops.pauses = { rewards: false, levels: false, trades: false }
G.decide(withoutStops, true)
until(withoutStops, () => !!withoutStops.town?.invite)
assert.equal(withoutStops.quests[0], 'done')
assert.equal(withoutStops.points, 1)
assert(!withoutStops.town.trade)
assert(T.townChoice(withoutStops, true))
freeze(withoutStops, 'reward')
assert(withoutStops.review.council)
console.log(
  'PASS protected overflow, entrances, ordinary finds, Manual, Click, category controls and automatic offer preferences',
)

// Start an order from the waypoint. Check that only the final payout asks for review.
for (const id of [0, 1, 2, 3]) {
  let hero = adventurer()
  hero.level = 16
  hero.gear[0].stats.atk += 70
  hero.gear[1].stats.def += 90
  G.recalc(hero)
  hero.contractsOpen = true
  hero.homeId = 'hearthmere'
  hero.settlements.hearthmere.unlocked = hero.settlements.hearthmere.seen.waypoint = true
  assert(T.requestTown(hero))
  assert(T.walkTown(hero, 'waypoint'))
  until(hero, () => hero.town?.open === 'waypoint')
  hero.town.open = null
  if (id < 2) entrance(hero, id ? 'dungeon' : 'cave')
  assert(G.startContract(hero, id))
  hero = freeze(hero, 'reward')
  assert(hero.contract?.paid)
  assert(hero.review.contract)
  assert.equal(hero.review.name, hero.contract.item)
  const once = JSON.stringify([hero.bag, hero.gold, hero.gems, hero.contractWins])
  G.continueReview(hero)
  if (id < 2) {
    hero = freeze(hero, 'exit')
    assert(G.exitDungeon(hero, 'entrance'))
  }
  assert((id < 2 ? !hero.town : hero.town) && !hero.contract && !decision(hero))
  G.continueReview(hero)
  assert.equal(JSON.stringify([hero.bag, hero.gold, hero.gems, hero.contractWins]), once)
}
console.log(
  'PASS vault, bounty and treasure hunt final rewards, uninterrupted clues and one payout after reloading',
)

const party = adventurer()
party.cycle = 1
assert.equal(G.party(party).length,1)
party.xp = G.need(party.level) - 1
until(party, () => !!party.pendingLevel)
if (party.enemies.length) assert(!decision(party))
freeze(party, 'level')
assert.equal(party.points, 1)
assert(!party.partner)
G.continueReview(party)
assert(!decision(party))

for (const held of [beforeTrip, townOffer, merchant, g]) {
  const idle = save(held)
  idle.idleQuests = false
  G.setIdle(idle, true)
  for (let i = 0; i < 1000; i++) {
    assert(!decision(idle))
    assert(tick(idle))
  }
  assert(!idle.pendingLevel && !idle.review && !idle.town?.trade)
  if (held === beforeTrip) assert.equal(idle.quests[0], 'declined')
}
const idle = adventurer()
G.setIdle(idle, true)
until(idle, () => idle.settlements.hearthmere.jobs[0] === 'done')
assert(!decision(idle))
assert(!idle.settlements.hearthmere.choice)
assert.equal(idle.points, 0)
assert.equal(idle.quests[0], 'done')
console.log(
  'PASS party gets one shared pause, Idle takes over pending decisions and leaves permanent choices open',
)
