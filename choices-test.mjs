import assert from 'node:assert/strict'
import * as G from './src/game.js'
import * as T from './src/town.js'
import { here } from './src/road.js'
import { seeded, site, memory, field, inspectTrail, gap } from './src/atlas.js'
import { placePin, itinerary } from './src/scout.js'
import { socket, knows } from './src/loot.js'
import {
  towns,
  localStories,
  canDecide,
  townDecision,
  decisions,
  passagePoint,
  raidPoint,
  watchProtects,
} from './src/settlements.js'
const save = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
function until(g, test) {
  for (let i = 0; i < 30000 && !test() && g.phase !== 'dead'; i++) G.step(g, 0.025)
  assert(
    test(),
    JSON.stringify({
      area: g.area,
      phase: g.phase,
      site: g.site,
      pos: [g.hero.x, g.hero.z],
      goal: g.explore.goal,
      outing: g.outing?.step,
      deep: g.deep?.taken,
      target: g.town?.target,
      latest: g.log.slice(0, 4),
    }),
  )
}
function hero(t) {
  const g = G.fresh()
  g.level = 20
  g.points = 19
  g.gold = 2200
  g.gems = 45
  g.gear[0].stats.atk += 100
  g.gear[1].stats.def += 170
  G.setIdle(g, true)
  G.setIdle(g, false)
  G.start(g, t.area)
  g.policy = 1
  g.homeId = t.id
  const v = g.settlements[t.id]
  v.unlocked = true
  v.visits = 1
  v.seen.localJob = true
  return g
}
function go(g, k) {
  assert(T.walkTown(g, k))
  if (k === 'portal') return
  until(g, () => here(g, k))
  g.town.open = null
}
function job(g, t, i) {
  go(g, 'localJob')
  assert(G.startJob(g, i))
  until(g, () => g.outing?.step === 1)
  g = save(g)
  until(g, () => g.town && g.settlements[t.id].jobs[i] === 'done')
  return save(g)
}
Math.random = seeded(32584)
const [town, kiln, star] = towns
for (const t of towns) {
  let g = hero(t)
  const [a, b] = decisions[t.id].options
  assert(!G.decideTown(g, t, a[0]))
  assert(T.requestTown(g))
  g = job(g, t, 0)
  assert(canDecide(g, t))
  G.setIdle(g, true)
  assert(canDecide(g, t))
  G.setIdle(g, false)
  assert(G.decideTown(g, t, b[0]))
  g = save(g)
  assert(!G.decideTown(g, t, a[0]))
  if (t === town) {
    go(g, 'shop')
    const stock = T.stock(g)
    const i = stock.findIndex((it) => it?.name === 'Tideweave')
    assert(i >= 0)
    assert(G.buy(g, i))
    assert(!T.stock(save(g))[i])
    T.restock(g)
    assert.equal(T.stock(g)[i].name, 'Tideweave')
  }
  if (t === kiln) {
    assert(!knows(g, 6))
    assert.equal(localStories(g, t).length, 3)
    g = job(g, t, 2)
    assert(knows(g, 6) && knows(g, 7))
    go(g, 'forge')
    assert(socket(g, 0, 6))
    assert(socket(g, 1, 7))
    assert.equal(save(g).gear[1].stone, 7)
  }
  if (t === star) {
    assert(watchProtects(g, { elite: true }))
    assert(watchProtects(g, { boss: true }))
    assert(!watchProtects(g, {}))
  }
  go(g, 'portal')
  until(g, () => !g.town)
  g.phase = 'win'
  G.advance(g)
  g = save(g)
  assert.equal(townDecision(g, t), b[0])
  assert(!canDecide(g, t))
  if (t === kiln) assert(knows(g, 7) && g.settlements.kilnreach.jobs[2] === 'done')
  assert(!watchProtects(g, { boss: true }))
  console.log('PASS', t.name, b[0], 'including save on the trail, after the choice and on the next journey')
}
for (const t of towns) {
  for (const prior of [false, true]) {
    let g = hero(t)
    const v = g.settlements[t.id]
    v.jobs[0] = 'done'
    if (prior) {
      memory(g).claimed.dungeon = true
      site(g, 'dungeon').visited = true
    }
    assert(G.decideTown(g, t, decisions[t.id].options[0][0]))
    assert(site(g, 'postern'))
    assert(placePin(g, passagePoint(t)))
    until(g, () => (prior ? !!memory(g).claimed.postern : g.deep?.via === 'postern'))
    g = save(g)
    if (!prior) {
      assert.equal(g.deep.kind, 'dungeon')
      assert(!g.wild.some((e) => e.pack === 'under-hall'))
      until(g, () => !g.deep)
    }
    assert(memory(g).claimed.dungeon && memory(g).claimed.postern)
    const key = ['Ferryman’s Compass', 'Cindergrip', 'Moonlit Astrolabe'][t.region]
    assert.equal(g.bag.filter((it) => it.name === key).length, 1)
    G.start(g, t.area)
    assert(site(g, 'dungeon').visited && site(g, 'postern').visited)
    assert.equal(save(g).bag.filter((it) => it.name === key).length, 1)
  }
  console.log('PASS', t.name, 'shortcut and one reliquary on either route')
}
{
  let g = hero(town)
  assert(T.requestTown(g))
  go(g, 'localJob')
  G.declineJob(g, 0)
  assert.equal(T.local(g).raid, 'active')
  go(g, 'portal')
  until(g, () => !g.town)
  assert(placePin(g, raidPoint(town)))
  until(g, () => g.wild.some((e) => e.pack === 'raiders'))
  g = save(g)
  until(g, () => g.settlements.hearthmere.raid === 'cleared')
  G.start(g, 0)
  assert(!g.wild.some((e) => e.pack === 'raiders'))
  g = hero(town)
  assert(G.abandon(g, town, 0))
  assert(T.requestTown(g))
  g = job(g, town, 0)
  assert.equal(T.local(g).raid, 'relieved')
  console.log('PASS raid persists until leader dies or player reconsiders')
}
{
  let g = hero(kiln)
  g.settlements.hearthmere.preference = 'supply'
  g.settlements.kilnreach.preference = 'smith'
  g.settlements.starwatch.preference = 'watch'
  for (const t of towns) g.settlements[t.id].earned = true
  g = save(g)
  assert(towns.every((t) => canDecide(g, t)))
  G.setIdle(g, true)
  assert.deepEqual(
    towns.map((t) => townDecision(g, t)),
    ['supply', 'smith', 'watch'],
  )
  G.setIdle(g, false)
  G.setIdle(g, true)
  assert.equal(g.settlements.kilnreach.jobs.length, 3)
  assert(towns.every((t) => !townDecision(G.fresh(), t)))
  console.log('PASS optional Idle plans and clean new campaign')
}

// Exercise both sets of town decisions with Explore All. Wander can
// bypass an entire town on the way to the final guardian.
for (const [seed, route] of [
  [17, 0],
  [46, 1],
]) {
  Math.random = seeded(seed)
  let g = G.fresh()
  for (const t of towns) g.settlements[t.id].preference = decisions[t.id].options[route][0]
  g.policy = 2
  G.setIdle(g, true)
  // The full-survey route includes Idle's half-speed decisions and optional detours.
  for (let tick = 0; tick < 480000 && g.phase !== 'win'; tick++) {
    G.step(g, 0.025)
    if (tick % 25000 === 0) g = save(g)
  }
  assert.equal(g.phase, 'win')
  for (const t of towns) {
    assert.equal(townDecision(g, t), decisions[t.id].options[route][0])
    if (!route) assert(g.atlas[t.area].claimed.postern)
  }
  if (route) assert(g.settlements.kilnreach.smith)
  console.log('PASS Idle campaign with periodic reloads', seed)
}

// A town choice can move a marker along a previously walked road.
// Reproduce the Reaver's saved route after returning to Hearthmere.
{
  let g = G.fresh('reaver', 470897395)
  const old = field(g)
  const fork = old.junctions.find((p) => p.x === 19 && Math.abs(p.z) < 1)
  const node = inspectTrail(old, fork)
  const left = node.exits.find((e) => e.x === 15)
  assert(left)
  Object.assign(g.hero, { x: left.x, z: left.z })
  const n = g.explore
  n.roam = {
    at: node.key,
    nodes: { [node.key]: node },
    back: false,
    visits: 1,
    turns: 1,
    ends: [],
    retrace: [],
    backs: 0,
  }
  g.settlements.hearthmere.choice = 'crossing'
  g = save(g)
  const map = field(g)
  assert(!map.network[left.key])
  const next = itinerary(g)
  const updated = g.explore.roam.nodes[node.key]
  assert(updated.exits.every((e) => map.network[e.key]))
  assert.equal(Object.keys(g.explore.roam.nodes).length, 1)
  assert(gap(g.hero, next) > 0.5)
  const start = { ...g.hero }
  for (let i = 0; i < 25; i++) G.playStep(g, 0.025)
  assert(gap(g.hero, start) > 1)
  console.log('PASS restored crossing repairs stale directions without discovering extra forks')
}
