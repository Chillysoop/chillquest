import assert from 'node:assert/strict'
import * as G from './src/game.js'
import * as T from './src/town.js'
import { seeded, gap, field, pathfind } from './src/atlas.js'
import { towns, gateAt, backroads, found } from './src/settlements.js'
import { here } from './src/road.js'

const step = (g) => G.step(g, 0.025)
const clone = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
function run(g, check, seconds = 2000) {
  for (let i = 0; i < seconds * 40 && !check(); i++) step(g)
  assert(check(), JSON.stringify([g.phase, g.site, g.hero.x, g.hero.z, g.area, g.outing?.step, g.town?.id]))
}
function walk(g, kind) {
  assert(T.walkTown(g, kind))
  run(g, () => here(g, kind), 100)
  assert.equal(g.town.open, kind)
  g.town.open = null
}
function warp(g, t) {
  assert(T.arriveInTown(g, t.id))
  run(g, () => g.town?.id === t.id, 100)
  assert.equal(g.homeId, t.id)
}
function resume(g) {
  T.walkTown(g, 'portal')
  run(g, () => !g.town, 100)
}
Math.random = seeded(901)
let g = G.fresh()
g.policy = 0
for (const t of towns) {
  assert(!found(g, t))
  assert(!T.arriveInTown(g, t.id))
  assert(!T.unlock(g))
}
G.setIdle(g, true)
for (const t of towns) {
  run(g, () => g.town?.foot && g.area === t.area)
  assert(gap(g.hero, gateAt(t.area, g.worldSeed)) < 0.01)
  assert(found(g, t))
  const other = towns[t.region + 1]
  if (other) assert(!T.arriveInTown(g, other.id))
  assert.equal(g.homeId, t.id)
  if (t.region < 2)
    run(g, () => g.settlements[t.id].jobs.every((job) => job === 'done') && !g.town && !g.outing)
}
assert(towns.every((t) => found(g, t)))
G.setIdle(g, false)
T.requestTown(g)
const arrive = clone(g)
assert(T.walkTown(g, 'waypoint'))
run(g, () => here(g, 'waypoint'))
assert(G.leaveGate(g))
run(g, () => !g.town)
assert.equal(g.area, 6)
assert(gap(g.hero, gateAt(6, g.worldSeed)) < 0.01)
g = clone(arrive)
assert(T.arriveInTown(g, 'hearthmere'))
step(g)
g = clone(g)
run(g, () => g.town.id === 'hearthmere')
const ledgers = {}
for (const t of towns) {
  if (g.town.id !== t.id) warp(g, t)
  walk(g, 'shop')
  const items = T.stock(g)
  if (items[t.slot]) assert.equal(items[t.slot].name, t.signature)
  T.restock(g)
  ledgers[t.id] = T.stock(g).map((it) => it.id)
  walk(g, 'brew')
  assert.equal(T.offers(g)[3].name, t.brew)
}
for (const t of towns) {
  warp(g, t)
  walk(g, 'shop')
  assert.deepEqual(
    T.stock(g).map((it) => it.id),
    ledgers[t.id],
  )
}
resume(g)
assert(gap(g.hero, gateAt(6, g.worldSeed)) < 0.01)
console.log(
  'PASS gated discovery, waypoint reload, market stock, specialty goods, local exits and original return portal',
)

// Pause an underground run, travel between towns, resolve a job, then return.
G.setIdle(g, true)
g.policy = 2
g.idleQuests = false
run(g, () => g.deep && g.phase === 'walk' && g.deep.taken.hall)
G.setIdle(g, false)
const interior = (g) =>
  JSON.stringify([g.area, g.hero.x, g.hero.z, g.wild.filter((e) => e.below), g.deep, g.shop])
const anchor = interior(g)
T.requestTown(g)
warp(g, towns[0])
warp(g, towns[2])
walk(g, 'localJob')
G.declineJob(g, 1)
assert.equal(T.local(g).jobs[1], 'declined')
assert(G.startJob(g, 1))
assert(!G.startJob(g, 0))
run(g, () => g.outing?.escort)
g = clone(g)
T.requestTown(g)
warp(g, towns[1])
walk(g, 'localJob')
assert(!G.startJob(g, 0))
assert(!G.leaveGate(g))
resume(g)
run(g, () => !g.outing && g.town?.open === 'localJob')
assert.equal(g.town.id, 'starwatch')
assert.equal(T.local(g).jobs[1], 'done')
const reward = towns[2].jobs[1].gift
assert.equal([...g.bag, ...g.overflow, ...g.gear].filter((it) => it.name === reward).length, 1)
assert(!G.startJob(g, 1))
resume(g)
assert(!g.deep && !g.town && g.explore.pin && gap(g.hero, g.explore.pin) > 4)
g = clone(g)
run(g, () => !!g.deep, 45)
assert.equal(interior(g), anchor)
console.log('PASS rescue save, decline, cross-town portal, one-time reward and suspended cave')

for (let i = 0; i < 30; i++) {
  for (const t of towns) {
    const w = G.fresh()
    G.start(w, t.area)
    const gate = gateAt(t.area, w.worldSeed)
    assert(pathfind(field(w), w.hero, gate).length)
    for (const index of [0, 1]) {
      let prev = gate
      for (const end of [...backroads(t.area, index), gate]) {
        assert(field(w).free(end.x, end.z))
        assert(pathfind(field(w), prev, end).length)
        prev = end
      }
    }
  }
}
console.log('PASS town and side trail connectivity in 90 maps')
for (let i = 0; i < 4; i++) {
  Math.random = seeded(1549 + i)
  const cycle = G.fresh()
  cycle.policy = i % 2 === 0 ? 0 : 2
  cycle.stance = i % 3
  cycle.idleQuests = i !== 3
  G.setIdle(cycle, true)
  // Allow longer detours only for full survey routes, including a retry.
  run(cycle, () => cycle.phase === 'win', cycle.policy === 2 ? 12000 : 8900)
  for (const t of towns) {
    assert(found(cycle, t))
    assert.deepEqual(cycle.settlements[t.id].jobs, Array(2).fill(i === 3 ? 'available' : 'done'))
  }
  G.advance(cycle)
  assert(towns.every((t) => !found(cycle, t)))
  assert(towns.every((t) => cycle.firstJourney.harbors[t.id].visits > 0))
  assert(towns.every((t) => cycle.settlements[t.id].jobs.every((k) => k === 'available')))
}
console.log('PASS complete Idle campaigns, opt-out, port memories and fresh far-bank waypoints')
