import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { site, memory, field, gap, clear, underground, seeded } from './src/atlas.js'
import { nav, observe, order, placePin, reactToSight } from './src/scout.js'
import { frameSight, inView } from './src/sight.js'

function setup(policy = 2) {
  Math.random = seeded(70)
  const g = G.fresh('vanguard', 441)
  g.policy = policy
  g.manual = false
  const e = g.wild[0]
  g.wild = [e]
  Object.assign(e, {
    id: 900,
    pack: 'roamer',
    x: 9.45,
    originX: 9.45,
    z: 0,
    originZ: 0,
    hp: 5,
    max: 5,
    dmg: 1,
  })
  g.stops.forEach((s) => (s.visited = true))
  g.explore.goal = { kind: 'wander', x: -5, z: 0 }
  return g
}
const tick = (g) => G.step(g, 0.025)
function until(g, ok, limit = 500) {
  for (let i = 0; i < limit && !ok(); i++) tick(g)
  assert(ok(), JSON.stringify([g.phase, nav(g).goal, g.hero.x, g.hero.z]))
}
const reload = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))

for (const mode of [1, 2]) {
  let g = setup(mode)
  const gate = site(g, 'settlement'),
    h = g.hero,
    chest = site(g, 'cache0')
  gate.visited = chest.visited = false
  Object.assign(h, { x: gate.x, z: gate.z + 8 })
  Object.assign(chest, { x: h.x - 6, z: h.z })
  Object.assign(g.wild[0], { x: h.x + 9.45, originX: h.x + 9.45, z: h.z, originZ: h.z })
  g.explore.goal = { kind: 'settlement', x: gate.x, z: gate.z }
  tick(g)
  assert.equal(g.explore.goal.kind, 'intercept')
  assert(!g.enemies.length && !memory(g).claimed.cache0 && !g.town)
  assert(h.x > gate.x && h.x < gate.x + 0.1)
  g = reload(g)
  until(g, () => g.phase === 'fight')
  assert(!memory(g).claimed.cache0)
  until(g, () => g.phase === 'walk' && !g.enemies.length)
  assert(!inView(g, chest))
  g = reload(g)
  tick(g)
  assert.equal(g.explore.goal.kind, 'cache0')
  until(g, () => memory(g).claimed.cache0)
  assert(gap(g.hero, chest) < 0.1 && !g.town)
  until(g, () => g.town)
  assert.equal(g.town.id, 'hearthmere')
  assert.equal(g.log.filter((p) => p.msg.startsWith('Buried chest')).length, 1)
}
console.log(
  'PASS Wander and Explore all clear a patrol, remember an offscreen chest after reload, then enter Hearthmere',
)

{
  const g = setup()
  const d = (g.deep = underground(g, 'cave'))
  g.wild = []
  d.surfaces = []
  for (const v of d.rooms.filter((s) => s.bit)) {
    until(g, () => g.phase === 'walk')
    const sign = v.bit === 1 ? 1 : -1
    Object.assign(g.hero, { x: v.x, z: v.z + sign * 8 })
    d.goal = { kind: 'wander', x: v.x, z: v.z + sign * 13 }
    d.path = [{ x: v.x, z: d.goal.z }]
    until(g, () => d.goal?.kind === v.kind, 12)
    assert(!(d.valves & v.bit))
    until(g, () => d.valves & v.bit)
    assert(gap(g.hero, v) < 0.1)
    assert(d.taken[v.kind])
  }
  assert.equal(d.valves, 3)
  assert.equal(d.rooms.filter((s) => s.kind === 'archive').length, 1)
}
console.log('PASS both sluices redirect a moving hero, open only on arrival and reveal one treasury')
{
  const g = setup()
  frameSight(g, 0, 0, 1400, 800, 110, 0.56, 1.16)
  reactToSight(g)
  assert.equal(g.explore.goal.kind, 'wander')
  g.seconds += 0.2
  frameSight(g, 0, 0, 1400, 800, 55, 0.56, 0.54)
  reactToSight(g)
  assert.equal(g.explore.goal.kind, 'intercept')
  G.setManual(g, true)
  assert.equal(g.explore.goal.kind, 'wander')
  assert(order(g, { x: 1, z: 0 }))
  reactToSight(g)
  assert.equal(g.explore.pin.kind, 'pin')
}
for (const change of [
  (g) => (g.policy = 0),
  (g) => (g.manual = true),
  (g) => (g.hero.hp = 10),
  (g) => (g.explore.hazards = [{ x: 8, z: 0 }]),
  (g) => (g.explore.retreat = { x: -4, z: 0 }),
  (g) => placePin(g, { x: 3, z: 0 }),
  (g) => (g.wild[0].dmg = 100000),
  (g) => (g.wild[0].returningHome = true),
  (g) => (g.explore.regroup = true),
]) {
  const g = setup()
  change(g)
  const before = JSON.stringify(g.explore.goal)
  reactToSight(g)
  assert.equal(JSON.stringify(g.explore.goal), before)
}
{
  const g = setup(),
    e = g.wild[0]
  const d = (g.deep = underground(g, 'cave'))
  Object.assign(g.hero, { x: 53, z: 79 })
  Object.assign(e, { below: true, x: 61, z: 87 })
  assert(inView(g, e) && !clear(field(g), g.hero, e))
  observe(g)
  reactToSight(g)
  assert.notEqual(d.goal?.kind, 'intercept')
}
{
  const g = setup()
  reactToSight(g)
  const e = g.wild[0]
  e.x = 21
  g.seconds += 0.2
  reactToSight(g)
  assert.equal(g.explore.goal.kind, 'wander')
  e.x = 9.45
  g.seconds += 0.2
  reactToSight(g)
  assert.equal(g.explore.goal.kind, 'wander')
}
console.log('PASS camera, walls, risk, lost targets, player orders and retreats')
