import assert from 'node:assert/strict'
import * as G from './src/game.js'
import * as T from './src/town.js'
import { field, seeded, pathfind, gap, memory } from './src/atlas.js'
import { order, travelStyle } from './src/scout.js'
import { here } from './src/road.js'
import { berth, landing, towns } from './src/settlements.js'
import { endRival } from './src/living.js'
import { markRaid } from './src/living-ui.js'
import { markRead, homeNotes } from './src/homecoming.js'
import {
  borrowClapper,
  canBorrow,
  displayReplica,
  identifyTally,
  markWharf,
  rivalOf,
  witnessRescue,
} from './src/shore.js'
import { itemStory, shoreJournal, atCounter } from './src/shore-ui.js'
const reload = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
const capture = (g, name) => {
  if (process.env.SHORE_SCENES) console.log('SCENE ' + JSON.stringify([name, g]))
}
const btn = (k, s) => '[' + k + ' ' + s + ']'
const journal = (g) => shoreJournal(g, btn)
const until = (g, test, max = 5000) => {
  for (let i = 0; i < max && !test(); i++) G.step(g, 0.025)
  assert(
    test(),
    JSON.stringify([
      g.phase,
      g.town?.node,
      g.hero.x,
      g.hero.z,
      g.explore.pin,
      g.explore.goal,
      g.shore,
      g.log.slice(0, 3),
    ]),
  )
}
function wearBell(g) {
  const it = G.keeperPrize(g, 0, null, true)
  assert.equal(it.relic, 'undertow')
  G.stash(g, it)
  if (g.shore?.sawCycle != null) assert.match(journal(g), /Equip the Undertow Bell from your pack/)
  else assert.equal(journal(g), '')
  g.keeperKills = { 0: 1 }
  assert(G.equipFromPack(g, 0))
}
function counter(g, k) {
  assert(T.walkTown(g, k))
  until(g, () => here(g, k) && g.town.open === k)
  g.town.open = null
}
function town(g, id) {
  g.settlements[id].unlocked = true
  assert(T.requestTown(g, null, id))
}
function outdoors(g) {
  assert(T.walkTown(g, 'portal'))
  until(g, () => !g.town)
}
for (const choice of ['supply', 'crossing'])
  for (const bellFirst of [false, true]) {
    Math.random = seeded(1234)
    let g = G.fresh('vanguard', bellFirst ? 47 : 123)
    g.wild = []
    g.settlements.hearthmere.choice = choice
    assert(!field(g).free(berth.x, berth.z))
    if (bellFirst) wearBell(g)
    assert.equal(journal(g), '')
    assert.equal(markWharf(g), false)
    assert(order(g, { x: 19, z: -5 }))
    until(g, () => !g.explore.pin)
    assert.match(journal(g), bellFirst ? /wearing the Undertow Bell/ : /Bell Keeper in Thornwatch Crypt/)
    assert.match(journal(g), /wet hand/)
    assert(!journal(g).includes('Pin landing') || bellFirst)
    if(!bellFirst)capture(g, 'missingBell')
    assert(!g.shore.answered)
    assert(!memory(g).seen.dungeon && !memory(g).seen.settlement)
    assert(!g.settlements.hearthmere.unlocked)
    if (!bellFirst) wearBell(g)
    assert(g.shore.linked)
    assert.match(itemStory(g, g.gear[9]), /empty bell rope/)
    g = reload(g)
    const gear = g.gear[9]
    capture(g, 'rope')
    markRead(g)
    g.explore.retreat = { kind: 'withdraw' }
    assert(!markWharf(g))
    delete g.explore.retreat
    assert(markWharf(g))
    until(g, () => g.shore.answered && !g.explore.pin)
    assert.equal(g.shore.tally, undefined)
    assert.equal(g.gear[9].id, gear.id)
    assert(field(g).free(berth.x, berth.z))
    assert(pathfind(field(g), landing, berth).length)
    assert(!field(g).free(berth.x - 1, berth.z))
    assert.equal(field(g).free(14, -12), choice === 'crossing')
    assert.equal(g.settlements.hearthmere.choice, choice)
    assert.equal(homeNotes(g).length, 1)
    assert.equal(homeNotes(g)[0].key, 'bell-answer')
    assert.match(journal(g), /pick up the wooden ticket/)
    capture(g, 'answer')
    g = reload(g)
    g.gear[9] = G.item(g, 9, 1, 1)
    for (let i = 0; i < 80; i++) G.step(g, 0.025)
    assert(!g.shore.tally && gap(g.hero, landing) < 0.2)
    assert(markWharf(g))
    until(g, () => g.shore.tally)
    assert(!identifyTally(g, G.log))
    town(g, 'hearthmere')
    counter(g, 'localJob')
    assert(!identifyTally(g, G.log))
    assert.match(atCounter(g, btn, 'localJob'), /One Last Passenger/)
    g.settlements.hearthmere.jobs[1] = 'done'
    assert(identifyTally(g, G.log))
    assert(!identifyTally(g, G.log))
    g = reload(g)
    assert(g.shore.lit)
    assert.match(journal(g), /Fen hangs a second lantern/)
    assert.equal(g.settlements.hearthmere.choice, choice)
    outdoors(g)
    capture(g, 'lights')
    g.phase = 'win'
    G.advance(g)
    assert(g.shore.lit && field(g).free(berth.x, berth.z))
    assert(!markWharf(g))
  }
console.log(
  'PASS real foot travel, both discovery orders and choices, permanent alcove, tally, Fen and new journey fog',
)
{
  Math.random = seeded(223)
  let g = G.fresh('ranger', 765)
  g.wild = []
  Object.assign(g.hero, landing)
  G.step(g, 0.025)
  assert(!canBorrow(g))
  const bell = G.keeperPrize(g, 0, null, true)
  G.stash(g, bell)
  assert.match(journal(g), /Equip the Undertow Bell from your pack/)
  g.keeperKills = { 0: 1 }
  g.storage.push(g.bag.shift())
  assert(!canBorrow(g))
  assert.match(journal(g), /town chest/)
  g.storage.pop()
  assert(canBorrow(g))
  assert.match(journal(g), /Ask Nell for the clapper/)
  assert(!borrowClapper(g, G.log))
  town(g, 'hearthmere')
  counter(g, 'localJob')
  assert(borrowClapper(g, G.log))
  assert.match(journal(g), /clapper works automatically/)
  assert(!borrowClapper(g, G.log))
  outdoors(g)
  g = reload(g)
  travelStyle(g, 2)
  until(g, () => g.shore.tally, 120)
  assert(!g.shore.loan && g.shore.answered)
  assert.match(journal(g), /ribbon|passenger/)
}
console.log(
  'PASS no free Bell, stored item respected, clapper only at Nell, natural exploration of open berth',
)
{
  Math.random = seeded(44)
  let g = G.fresh()
  // Fix the escape scenario to a loadout without the new automatic pull.
  g.plans[0].wishes=[1,3,2]
  G.setIdle(g, true)
  g.idleQuests = false
  g.policy = 0
  until(g, () => g.tornOrder)
  g = reload(g)
  const r = rivalOf(g)
  assert.equal(r.escapes, 1)
  assert(journal(g).includes(r.name))
  until(g, () => r.state === 'raid' && g.wild.some((e) => e.namedLeader))
  G.setIdle(g, false)
  g.enemies = []
  g.phase = 'walk'
  g.explore.retreat = null
  delete g.review
  delete g.pendingLevel
  g.settlements.hearthmere.unlocked = false
  assert(!journal(g).includes('Pin gate'))
  assert(!markRaid(g, 0))
  town(g, 'hearthmere')
  counter(g, 'brew')
  assert.equal(g.tornOrder.contact, 'hearthmere')
  assert.match(atCounter(g, btn, 'brew'), /Nemesis first/)
  assert(journal(g).includes(r.scar))
  capture(g, 'order')
  outdoors(g)
  g = reload(g)
  delete g.atlas[0].seen.settlement
  assert(!journal(g).includes('Pin gate'))
  g.atlas[0].seen.settlement = true
  assert(journal(g).includes('Pin gate'))
  const captain = g.wild.find((e) => e.namedLeader)
  g.wild = g.wild.filter((e) => e.pack === captain.pack)
  Object.assign(g.hero, { x: captain.x, z: captain.z + 3 })
  g.stats.atk = 180
  g.stats.hp = g.hero.max = g.hero.hp = 1800
  g.cds.fill(0)
  until(g, () => rivalOf(g).state === 'slain' && !g.enemies.length)
  const gold = g.gold
  assert.equal(endRival(g, captain, G.log), undefined)
  assert.equal(g.gold, gold)
  assert(!g.tornOrder.closed)
  town(g, 'hearthmere')
  counter(g, 'brew')
  assert(g.tornOrder.closed)
  assert.match(journal(reload(g)), /hangs over the hearth/)
}
console.log(
  'PASS torn order persists from real escape to siege to victory, one payout and one inn reunion',
)
{
  Math.random = seeded(59)
  let g = G.fresh('ranger', 67)
  const v = g.settlements.kilnreach
  v.earned = true
  town(g, 'kilnreach')
  const alternate = reload(g)
  assert(G.decideTown(alternate, towns[1], 'lift'))
  witnessRescue(alternate, G.log)
  assert(!alternate.keepsake)
  assert(G.decideTown(g, towns[1], 'smith'))
  counter(g, 'localJob')
  const weapon = g.gear[0]
  g.hero.hp = g.hero.max = g.stats.hp = 6000
  g.stats.atk = 160
  assert(G.startJob(g, 2))
  until(g, () => g.outing?.escort)
  assert.equal(g.outing.witness.id, weapon.id)
  assert(!g.keepsake)
  g.gear[0] = G.item(g, 0, 1, 1)
  g.storage.push(weapon)
  until(g, () => v.smith)
  assert.equal(g.keepsake.id, weapon.id)
  assert(!displayReplica(g, G.log))
  assert.match(itemStory(g, weapon), /Worn when Runa/)
  counter(g, 'forge')
  assert.match(atCounter(g, btn, 'forge'), /Display a replica/)
  capture(g, 'forge')
  assert.match(atCounter(g, btn, 'forge'), /Safe in the chest/)
  weapon.name = 'A new name'
  assert.match(atCounter(g, btn, 'forge'), /changed it since the rescue/)
  g.storage.pop()
  g = reload(g)
  const count = () => [
    g.seq,
    g.gold,
    g.bag.length,
    g.storage.length,
    g.overflow.length,
    g.gear.length,
    g.gems,
  ]
  const before = count()
  assert.match(atCounter(g, btn, 'forge'), /Parted with it/)
  assert(displayReplica(g, G.log))
  assert(!displayReplica(g, G.log))
  g = reload(g)
  assert.deepEqual(count(), before)
  assert.match(journal(g), /bronze copy/)
  capture(g, 'replica')
}
console.log(
  'PASS Runa rescue, original item identity, sale, storage, changed name, sculpture once, other branch untouched',
)
