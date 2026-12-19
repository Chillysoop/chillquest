import assert from 'node:assert/strict'
import * as G from './src/game.js'
import * as T from './src/town.js'
import { field, gap, seeded, site, pathfind } from './src/atlas.js'
import { gateAt, towns } from './src/settlements.js'
import { district } from './src/streets.js'
import { placePin } from './src/scout.js'

const dt = 0.025
const reload = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
function until(g, condition, seconds = 240) {
  for (let frame = 0; frame < seconds / dt && !condition(); frame++) {
    if (g.phase === 'offer') G.decide(g, false)
    if (g.phase === 'stop') G.leave(g)
    G.step(g, dt)
  }
  assert(condition(), JSON.stringify([g.area, g.phase, g.hero.x, g.hero.z, g.explore.goal, g.town?.target]))
}
const doors = new Set(),
  firstTurn = new Set(),
  alleys = new Set()
for (let seed = 0; seed < 24; seed++) {
  Math.random = seeded(1055 + seed)
  let g = G.fresh()
  g.baseQuests = false // Isolate street exploration from automatic outings.
  g.policy = seed % 3
  g.explore.seek = true
  until(g, () => !!g.town)
  assert(g.town.foot && !g.town.actor)
  assert(gap(g.hero, gateAt(0, g.worldSeed)) < 0.01)
  assert.equal(Object.keys(T.local(g).seen).length, 0)
  const side = g.explore.track.find((p) => p.z < -15)
  assert(side)
  doors.add(side.x > 24 ? 'orchard' : 'riverbank')
  const m = field(g)
  let prev = 'gate',
    end = null,
    discovered = new Set(),
    firstJunction = true
  for (let j = 0; j < 4500 && g.town; j++) {
    if (j === 73 || j === 543) g = reload(g)
    const identity = g.hero
    const p = { x: g.hero.x, z: g.hero.z }
    G.step(g, dt)
    assert.equal(g.hero, identity)
    assert(gap(g.hero, p) < 0.088, 'one continuous walking speed')
    assert(m.free(g.hero.x, g.hero.z), 'walkable street')
    if (!g.town) break
    assert(!g.town.open && !g.site)
    assert.equal(T.streetView(g), g)
    assert.equal(m.key, field(g).key)
    for (const k of Object.keys(T.local(g).seen)) {
      if (discovered.has(k)) continue
      assert(gap(g.hero, T.place(g, k)) <= 4.69, 'only nearby signs')
      discovered.add(k)
    }
    const n = g.town.node
    if (n === prev) continue
    assert(m.city.nodes[prev].links.includes(n))
    if (prev === 'cross' && firstJunction) {
      firstTurn.add(n)
      firstJunction = false
    }
    if (end) {
      assert.equal(n, end)
      end = null
    }
    if (m.city.nodes[n].end) {
      assert.match(g.town.message, /Turning back/)
      end = prev
      alleys.add(n)
    }
    prev = n
  }
  assert(!g.town && g.phase === 'walk')
  assert(gap(g.hero, gateAt(0, g.worldSeed)) < 0.01)
  assert.equal(discovered.size, 7)
  assert(g.atlas[0].rumor, 'crossed paths with a local')
  const record = g.settlements.hearthmere
  if (!g.policy) assert(!record.roads.westEnd && !record.roads.eastEnd)
  if (g.policy === 2) assert(record.roads.westEnd && record.roads.eastEnd)
  assert(placePin(g, district(0, g.worldSeed).nodes.cross))
  until(g, () => !!g.town)
  assert(g.town.foot)
  assert.equal(Object.keys(T.local(g).seen).length, 7)
  until(g, () => g.hero.z < gateAt(0, g.worldSeed).z - 3)
  const pos = { ...g.hero }
  T.walkTown(g, 'shop')
  G.step(g, dt)
  assert(gap(g.hero, pos) < 0.088)
  until(g, () => g.town.open === 'shop')
  assert(gap(g.hero, T.place(g, 'shop')) < 0.01)
}
assert.equal(doors.size, 2)
assert(firstTurn.size >= 2)
assert.equal(alleys.size, 2)
console.log(
  'PASS 24 street visits, continuous movement, both approaches, discovery range, dead ends, return visits, saves and mid-walk redirects',
)

for (const t of towns) {
  const g = G.fresh()
  G.start(g, t.area)
  const m = field(g)
  for (const [a, b] of m.city.edges) {
    assert(pathfind(m, gateAt(t.area, g.worldSeed), b).length)
    for (let i = 0; i <= 50; i++) assert(m.free(a.x + ((b.x - a.x) * i) / 50, a.z + ((b.z - a.z) * i) / 50))
  }
}
const wild = G.fresh()
wild.policy = 2
G.setIdle(wild, true)
wild.idleQuests = false
// Wilderness dead ends now go in the journal without pausing like dungeon discoveries.
until(wild, () => !wild.deep && wild.log[0]?.msg.startsWith('Fallen tree'), 7400)
// Procedural forks can lead to a different district's dead end first.
const turn = field(wild).localTurns.find((t) => t.kind === 'Fallen tree')
// Moving through a waypoint spends any remaining portion of this frame on the next leg.
const stride = dt * 3.47 + 1e-6
assert(wild.atlas[wild.area].deadEnds.some((point) => gap(point, turn.tip) < 0.01))
assert(gap(wild.hero, turn.tip) < stride)
until(wild, () => wild.explore.goal?.back)
until(wild, () => gap(wild.hero, turn.mouth) < stride)
assert(gap(wild.hero, turn.mouth) < stride)
assert(!wild.deep && !wild.trip && !wild.outing)
console.log('PASS all street grids and wilderness backtracking to the trailhead')
