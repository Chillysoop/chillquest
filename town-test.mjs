import assert from 'node:assert/strict'
import * as G from './src/game.js'
import * as T from './src/town.js'
import { seeded } from './src/atlas.js'
import { here } from './src/road.js'
Math.random = seeded(887216)
const step = (g) => G.step(g, 0.025)
function until(g, test, seconds = 950) {
  for (let n = 0; n < seconds * 40 && !test(); n++) step(g)
  assert(test(), JSON.stringify([g.phase, g.site, g.town?.target, g.town?.queue, g.area, g.hero.x]))
}
const copy = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
function visit(g, kind) {
  assert(T.walkTown(g, kind))
  until(g, () => g.town?.open === kind, 100)
  assert(here(g, kind))
  g.town.open = null
}
function back(g) {
  assert(T.walkTown(g, 'portal'))
  until(g, () => !g.town, 100)
}
function expedition(g) {
  const fields = [
    'area',
    'hero',
    'seconds',
    'explore',
    'site',
    'phase',
    'wait',
    'trail',
    'deep',
    'trip',
    'wild',
    'stops',
    'quests',
    'atlas',
    'shop',
    'cds',
    'kit',
    'ward',
  ]
  return JSON.stringify(
    fields.map((k) =>
      k === 'atlas' ? Object.values(g.atlas).map((m) => [m.seed, m.visits, m.claimed, m.last]) : g[k],
    ),
  )
}
function excursion(g) {
  const original = expedition(g),
    floor = g.deep,
    wasPaid = g.site === 'portal'
  assert(T.requestTown(g))
  assert.equal(g.phase, 'town')
  assert(!g.idle)
  assert(!G.buy(g, 0))
  assert(!G.forge(g, g.gear[0]))
  assert(!T.remedy(g, 2))
  assert(!T.storeItems(g, 'depositAll'))
  T.walkTown(g, 'stash')
  step(g)
  const restored = copy(g)
  until(restored, () => here(restored, 'stash'), 100)
  for (const u of [restored, g]) {
    back(u)
    if (!floor) {
      assert.equal(expedition(u), original)
      continue
    }
    assert(!u.deep && !u.town)
    if (wasPaid) {
      assert(u.atlas[u.area].claimed[floor.kind])
      continue
    }
    assert(u.explore.pin && u.phase === 'walk')
    until(u, () => !!u.deep, 45)
    assert.equal(u.deep.seed, floor.seed)
    assert.deepEqual(u.deep.taken, floor.taken)
    assert.deepEqual(u.deep.fog, floor.fog)
  }
}
// A discovered waypoint stays available after reloading.
function returningHero() {
  const g = G.fresh()
  Object.assign(g.settlements.hearthmere, { visits: 1, unlocked: true })
  g.policy = 2
  g.homeId = 'hearthmere'
  return copy(g)
}
let g = G.fresh()
assert(!g.homeId)
assert(!T.requestTown(g))
assert(g.stops.some((s) => s.kind === 'settlement'))
g = returningHero()
assert.equal(g.homeId, 'hearthmere')
excursion(g)
until(g, () => g.phase === 'fight')
T.requestTown(g)
assert(g.pendingTown && !g.town)
T.requestTown(g)
assert(!g.pendingTown)
T.requestTown(g)
until(g, () => !!g.town)
assert(!g.enemies.length && !g.pendingTown)
back(g)
until(g, () => g.phase === 'offer')
excursion(g)
G.decide(g, true)
until(g, () => g.trip?.depth > 3 && g.phase === 'walk')
excursion(g)
until(g, () => g.phase === 'stop')
assert(here(g, 'shop'))
excursion(g)
assert(here(g, 'shop'))
console.log('PASS queued and canceled portal, quest, roadside stock and mid-walk reload')
G.setIdle(g, true)
for (const kind of ['cave', 'dungeon']) {
  // The route may visit several cave districts before finding a dungeon.
  until(g, () => g.phase === 'door' && g.site === kind, 2000)
  excursion(g)
  G.door(g, true)
  G.setIdle(g, true)
  until(g, () => g.phase === 'walk' && g.deep?.taken.hall)
  excursion(g)
  G.setIdle(g, true)
  until(g, () => g.site === 'portal')
  excursion(g)
  G.setIdle(g, true)
}
until(g, () => g.area !== 0 && !g.town && !g.deep && g.phase === 'walk')
excursion(g)
console.log('PASS portal preserves both underground routes, rooms, rewards and overland travel')
g = returningHero()
g.gold = 1000
T.requestTown(g)
visit(g, 'shop')
const ids = T.stock(g).map((it) => it.id)
assert(G.buy(g, 0))
assert(!G.buy(g, 0))
assert.equal(g.bag[0].id, ids[0])
back(g)
T.requestTown(g)
visit(g, 'shop')
assert.equal(T.stock(g)[0], null)
assert.equal(T.stock(g)[1].id, ids[1])
T.restock(g)
assert.notEqual(T.stock(g)[0].id, ids[0])
visit(g, 'forge')
assert(!G.buy(g, 1))
assert(G.forge(g, g.gear[1]))
assert.equal(g.gear[1].rank, 1)
visit(g, 'brew')
assert(!T.remedy(g, 0))
assert(!T.remedy(g, 1))
assert(T.remedy(g, 2))
assert(!T.remedy(g, 2))
visit(g, 'stash')
assert(T.storeItems(g, 'deposit', 0))
assert.equal(g.storage[0].id, ids[0])
while (T.loadCount(g) < 83) G.stash(g, G.item(g, 0))
assert.equal(g.bag.length, 80)
assert.equal(g.overflow.length, 3)
assert(!T.storeItems(g, 'withdraw', 0))
assert(T.storeItems(g, 'deposit', 0))
assert.equal(g.overflow.length, 2)
assert.equal(g.bag.length, 80)
assert(T.storeItems(g, 'depositAll'))
assert.equal(T.loadCount(g), 0)
assert.equal(g.storage.length, 84)
assert.equal(new Set(g.storage.map((it) => it.id)).size, 84)
g = copy(g)
assert(T.storeItems(g, 'withdraw', 0))
back(g)
assert(!T.storeItems(g, 'withdraw', 0))
assert(g.tonic)
until(g, () => g.phase === 'fight')
until(g, () => g.phase === 'walk')
assert(!g.tonic)
G.advance(g)
assert.equal(g.storage.length, 83)
console.log('PASS persistent stock, service proximity, upgrade, tonic and 80-slot backpack with overflow')
g = returningHero()
G.setIdle(g, true)
// All locked. Even a completely protected pack must clear without selling anything.
while (T.loadCount(g) < 82) G.stash(g, G.item(g, 2))
for (const it of [...g.bag, ...g.overflow]) it.locked = true
T.local(g).tier = 1
T.local(g).stock = Array(4).fill(null)
step(g)
assert.equal(g.town.reason.what, 'full')
g = copy(g)
until(g, () => !g.town, 100)
assert(g.storage.length === 82 && g.idle && g.storage.every((it) => it.locked))
assert(T.loadCount(g) < 2)
g = returningHero()
g.kills = 33
g.seconds = 100
g.gold = 700
g.gems = 30
G.setIdle(g, true)
T.local(g).tier = 1
T.local(g).stock = [G.item(g, 0, 4, 12), null, null, null]
const wanted = T.local(g).stock[0].id
step(g)
assert.equal(g.town.reason.what, 'gear')
until(g, () => !g.town, 100)
assert.equal(g.gear[0].id, wanted)
assert(g.gear.some((it) => it.rank === 1))
for (let i = 0; i < 40; i++) step(g)
assert(!g.town)
g = returningHero()
G.setIdle(g, true)
assert(!T.danger(g))
g.gold = 1000
g.kit = 0
// New starter gear can roll haste. Exercise a patrol that still merits preparation.
g.wild[0].dmg = 65
step(g)
assert.equal(g.town.reason.what, 'risk')
until(g, () => !g.town, 100)
assert(g.tonic && g.kit === 3)
assert(!T.danger(g))
assert.equal(g.townAI.visits, 1)
g = returningHero()
G.setIdle(g, true)
g.hero.hp = 1
step(g)
assert(g.town.auto)
T.walkTown(g, 'stash')
assert(!g.idle && !g.town.auto)
until(g, () => g.town.open === 'stash')
G.setIdle(g, true)
until(g, () => !g.town, 100)
assert(g.idle)
console.log('PASS Idle upgrade, full bag, dangerous patrol, no repeat trip and manual takeover')
Math.random = seeded(55216)
g = G.fresh()
g.policy = 2
G.setIdle(g, true)
const counts = {}
for (let i = 0; i < 400000 && g.phase !== 'win'; i++) {
  const visiting = !!g.town
  step(g)
  if (!visiting && g.town) {
    const reason = g.town.reason.what
    counts[reason] = (counts[reason] || 0) + 1
  }
}
assert.equal(g.phase, 'win')
console.log('Town visits', counts)
assert(counts.gear && counts.discovery === 3 && counts.job === 6)
// A planned supply visit now banks spares before the pack fills.
assert(g.storage.length>0 && !counts.full && !g.overflow.length)
assert(T.requestTown(g))
back(g)
assert.equal(g.phase, 'win')
const fallen = returningHero()
fallen.hero.hp = 0
fallen.phase = 'dead'
assert(T.requestTown(fallen))
assert.equal(fallen.hero.hp, fallen.hero.max)
back(fallen)
assert.equal(fallen.phase, 'walk')
console.log('PASS full Idle journey', counts, 'stored', g.storage.length)
