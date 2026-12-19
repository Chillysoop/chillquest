import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { placePin, pickGoal } from './src/scout.js'
import { notebook } from './src/roam.js'
import { gap, field, seeded, site, untamed } from './src/atlas.js'
import { section } from './src/road.js'
import { strength } from './src/wilds.js'
const load = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
function make(seed) {
  Math.random = seeded(seed)
  const g = G.fresh()
  G.setIdle(g, true)
  g.idleQuests = false
  return g
}
function until(g, test, max = 25000) {
  for (let i = 0; i < max && !test(); i++) {
    const prev = { x: g.hero.x, z: g.hero.z },
      walking = g.phase === 'walk',
      area = g.area,
      nav = g.explore
    G.step(g, 0.025)
    assert.notEqual(g.phase, 'clear')
    if (g.phase === 'walk' && walking && !g.outing && !g.deep && !g.trip) {
      assert(gap(prev, g.hero) < 0.143, 'continuous movement, even at a boundary')
      if (area !== g.area) assert.equal(g.explore, nav, 'same navigator across territory')
    }
  }
  assert(test(), JSON.stringify([g.area, g.phase, g.hero.x, g.hero.z, g.explore.goal]))
}
{
  const g = make(1)
  const map = field(g)
  assert(!g.atlas[0].seen.wild0)
  // An on-screen chest can pull the hero off the road before the first ramble.
  until(g, () => g.phase === 'discover' && g.atlas[0].claimed.wild0)
  const p = site(g, 'wild0')
  assert(gap(p, g.hero) < 0.1)
  assert(map.trails[map.index(p.x, p.z)] > 7)
  until(g, () => g.explore.goal?.kind === 'ramble')
  assert(g.explore.ramble.crumbs.length >= 2)
  for (const patch of map.parts) {
    const wild = patch.sites.filter((s) => untamed(s.kind))
    assert(wild.length >= 4)
    for (const s of wild) assert(map.trails[map.index(s.x, s.z)] >= 7.5)
  }
  console.log('PASS off-road discoveries, no trail required')
}
{
  let g = make(2)
  g.wild = []
  const start = g.hero,
    first = field(g)
  assert(placePin(g, { x: 96, z: 32 }))
  until(g, () => g.hero.x > 17)
  assert(placePin(g, { x: 148, z: 32 }))
  const pin = g.explore.pin
  until(g, () => g.area === 1)
  assert.equal(g.hero, start)
  assert.equal(field(g).cost, first.cost)
  // The new ridges can bend the crossing. Verify the hero stays off the main road.
  assert(Math.abs(g.hero.z) > 6)
  assert(!g.atlas[0].guardian)
  assert(!g.atlas[1].seen.dungeon)
  assert(gap(g.explore.pin, pin) < 0.01)
  g = load(g)
  until(g, () => !g.explore.pin)
  assert(gap(g.hero, pin) < 0.01)
  const fog = g.atlas[0].fog.length
  const other = g.wild.map((e) => e.id)
  assert(placePin(g, { x: 105, z: 31 }))
  until(g, () => !g.explore.pin)
  assert.equal(g.area, 0)
  assert(g.atlas[0].fog.length >= fog)
  assert.deepEqual(
    g.sleeping[1].wild.map((e) => e.id),
    other,
  )
  assert.equal(g.wild.length, 0, 'a cleared encounter cannot respawn on crossing')
  assert(placePin(g, { x: 143, z: 31 }))
  until(g, () => g.area === 1)
  assert.deepEqual(
    g.wild.map((e) => e.id),
    other,
  )
  console.log(
    'PASS field crossing, pin redirects, mid-walk reload, backtracking, preserved fog and enemies',
  )
}
{
  let g = make(3)
  assert(placePin(g, { x: 120, z: 238 }))
  until(g, () => !!g.explore.retreat)
  assert(!g.explore.pin && g.area > 0)
  assert.equal(g.downs, 0)
  const risk = g.explore.hazards[0],
    start = gap(g.hero, risk)
  const dangerPower = strength(g)
  const clone = load(g)
  assert.deepEqual(g.explore.retreat, clone.explore.retreat)
  g = clone
  until(g, () => !g.explore.retreat)
  assert(gap(g.hero, risk) > start + 5)
  assert(g.explore.hazards.length)
  until(g, () => g.area < risk.area)
  assert(g.explore.safeRoute || g.explore.help || g.explore.goal)
  until(
    g,
    () =>
      strength(g) > dangerPower * 1.12 &&
      !g.explore.hazards.some((p) => p.area === risk.area && p.pack === risk.pack),
  )
  assert(!g.downs)
  until(g, () => g.phase === 'win', 350000)
  assert(g.atlas[8].guardian)
  console.log(
    'PASS hazard recognition, retreat save, safer region, power reassessment and campaign recovery',
  )
}
{
  const g = make(15)
  const npc = site(g, 'quest')
  g.wild = []
  Object.assign(g.hero, { x: npc.x, z: npc.z })
  g.explore.track = [{ x: npc.x, z: npc.z }]
  g.atlas[0].seen.quest = true
  const m = field(g)
  const patrol = make(10).wild[0]
  g.wild = [{ ...patrol, hp: 4000, max: 4000, dmg: 900, x: 30, z: -1, originX: 30, originZ: -1 }]
  assert(placePin(g, { x: 29, z: -1 }))
  until(g, () => !!g.explore.retreat)
  until(g, () => g.phase === 'offer')
  assert.equal(g.quests[0], 'offered')
  assert(!g.enemies.length && g.downs === 0)
  console.log('PASS retreats to a previously spotted quest giver')
}
{
  // Recreate an exhausted travel journal after a fight interrupted a detour.
  const g = make(17)
  g.policy = 0
  g.stops = []
  const n = g.explore,
    r = notebook(n)
  const end = { kind: 'exit', x: 396, z: 240, visited: false }
  g.sleeping = { 8: { stops: [end] } }
  g.atlas[8] = { seen: {}, guardian: true }
  r.at = 'fork'
  r.nodes = {
    fork: { key: 'fork', x: g.hero.x, z: g.hero.z, exits: [], walkedOut: true },
    final: { key: 'final', x: 396, z: 240, exits: [], walkedOut: true },
  }
  assert.notEqual(pickGoal(g).x, end.x, 'No hidden exit knowledge')
  assert(!r.finishAt)
  g.atlas[8].seen.exit = true
  g.atlas[8].guardian = false
  assert.notEqual(pickGoal(g).x, end.x, 'A spotted exit stays closed while the guardian lives')
  g.atlas[8].guardian = true
  assert.equal(pickGoal(g).x, end.x)
  assert.equal(r.finishAt, 'final')
  console.log('PASS remembered the final beacon across regions after exhausting known forks')
}
