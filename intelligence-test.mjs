import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { gap, seeded } from './src/atlas.js'
import { focus, permits } from './src/tactics.js'
import { coverage, aimGroup } from './src/assessment.js'
import { warning, inside } from './src/battle.js'
import { escapeLane, thinkMovement } from './src/mobility.js'

function fight(kind, points) {
  Math.random = seeded(44)
  const g = G.fresh(kind, 71)
  g.level = 4
  G.recalc(g)
  g.hero.x = g.hero.z = 0
  g.stats.crit = 0
  g.phase = 'fight'
  g.enemies = points.map(([x, z], i) => ({
    ...g.wild[0],
    id: 1001 + i,
    kind: 'bone',
    hp: 6000,
    max: 6000,
    x,
    z,
    originX: x,
    originZ: z,
    cd: 99,
    special: 99,
    interval: 20,
    speed: 0,
    dmg: 8,
    range: 1.5,
    info: null,
  }))
  g.wild = []
  Object.assign(g.plans[0], { moveWhen: 'hold', forceWhen: 'hold', footwork: 'brace' })
  g.plans[0].rules[0] = 'off'
  return g
}
const save = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
const wind = (x, z, r, t) => ({ x, z, r, t, max: 1.2, type: 'Slam' })
for (const kind of ['arcanist', 'ranger', 'vanguard', 'reaver']) {
  const g = fight(kind, [
    [1, 0],
    [2, 0],
    [3, 0],
  ])
  const [near, healer, heavy] = g.enemies
  const p = g.plans[0]
  healer.familyRole = 'mender'
  healer.wind = { ...wind(2, 0, 0.65, 0.65), mend: near.id }
  p.priority = 'threat'
  assert.equal(focus(g, g.enemies), healer)
  heavy.wind = wind(0, 0, 1.5, 0.17)
  assert.equal(focus(g, g.enemies), heavy)
  assert.equal(save(g).plans[0].priority, 'threat')
  p.priority = 'near'
  assert.equal(focus(g, g.enemies), near)
  heavy.wind = null
  Object.assign(p, { force: 'pull', forceWhen: 'counter' })
  assert(thinkMovement(g, near, null, null))
  assert(healer.motion && !healer.wind)
}
for (const kind of ['ranger', 'arcanist'])
  for (const id of [1, 2]) {
    const g = fight(kind, [
      [-1, 0],
      [3, 0],
      [4.6, 0],
    ])
    const [a, b, c] = g.enemies
    const p = g.plans[0]
    g.build[id].known = true
    p.rules[id] = 'pair'
    assert.equal(coverage(g, id, a), 1)
    assert.equal(permits(g, id, true, null, a), false)
    assert.equal(aimGroup(g, id, a, p, { ready: true }), a)
    p.priority = 'strong'
    assert.equal(aimGroup(g, id, a, p, null), a)
    p.priority = 'stance'
    assert.equal(aimGroup(g, id, a, p, null), b)
    G.step(g, 0.025)
    assert(g.cds[id] > 0 && a.hp === a.max && b.hp < b.max && c.hp < c.max)
    const split = fight(kind, [
      [2, 0],
      [-2, 0],
    ])
    split.plans[0].rules[id] = 'pair'
    split.build[id].known = true
    G.step(split, 0.025)
    assert.equal(split.cds[id], 0)
    const manual = fight(kind, [
      [-1, 0],
      [3, 0],
      [4.6, 0],
    ])
    manual.build[id].known = true
    manual.slots[1] = id
    G.setManual(manual, true)
    G.selectTarget(manual, manual.enemies[0].id)
    G.castSkill(manual, 1)
    G.step(manual, 0.025)
    assert(manual.enemies[0].hp < 6000 && manual.enemies[1].hp === 6000)
  }
{
  const g = fight('arcanist', [
    [1.2, 0],
    [2.4, 0],
  ])
  const p = g.plans[0]
  Object.assign(p, { force: 'push', forceWhen: 'adapt' })
  g.build[1].known = true
  p.rules[1] = 'pair'
  G.step(g, 0.025)
  assert(g.cds[1] > 0 && !g.hero.forceCD)
  G.step(g, 0.025)
  assert(g.hero.forceCD > 0)
}
{
  const g = fight('ranger', [[3, 0]])
  const e = g.enemies[0]
  const w = (e.wind = wind(0, 0, 1.2, 0.8))
  const shot = { ...wind(2, 0, 0.48, 1.05), from: { x: -1, z: 0 }, missile: { speed: 7.4, delay: 0 } }
  g.fronts = [shot]
  assert.equal(warning(g).wind, shot)
  const post = { x: 0, z: -5.65 }
  const lane = escapeLane(g, e, shot, post)
  assert(lane)
  const end = { x: lane.distance * lane.dx, z: lane.distance * lane.dz }
  assert(!inside(end, w) && !inside(end, shot) && gap(end, post) <= 6)
  G.setManual(g, true)
  assert(!escapeLane(g, e, shot, post))
}
{
  const g = fight('vanguard', [[2, 0]])
  const e = g.enemies[0]
  g.plans[0].moveWhen = 'adapt'
  e.wind = wind(0.81, 0, 1.31, 0.82)
  G.step(g, 0.025)
  assert(g.hero.x < 0 && !g.hero.stepCD)
  const restored = save(g)
  for (let i = 0; i < 19; i++) G.step(restored, 0.025)
  assert(!inside(restored.hero, e.wind) && !restored.hero.stepCD)
}
{
  const g = fight('arcanist', [
    [1, 0],
    [1.1, 0],
  ])
  const [a, b] = g.enemies
  assert.equal(focus(g, g.enemies), a)
  g.lastEnemy = a.id
  a.x = 1.15
  assert.equal(focus(g, g.enemies), a, 'Keep a similar target during its attack')
  g.plans[0].priority = 'near'
  assert.equal(focus(g, g.enemies), b, 'Explicit nearest always wins')
  // Skill branches affect both the group trigger and the actual line width.
  a.x = 3
  b.x = 5
  b.z = 1.71
  assert.equal(coverage(g, 2, a), 1)
  g.build[2].path = 0
  assert.equal(coverage(g, 2, a), 2)
}
{
  const g = fight('ranger', [
    [2, 0],
    [3, 0],
  ])
  const [a, b] = g.enemies
  Object.assign(g.plans[0], { force: 'pull', forceWhen: 'counter' })
  a.wind = { ...wind(2, 0, 0.5, 0.49), mend: b.id }
  b.wind = wind(0, 0, 1, 0.16)
  assert(thinkMovement(g, a, b, null))
  assert(!b.wind && a.wind, 'The more urgent cast wins regardless of enemy order')
}
console.log(
  'PASS threat selection, orders, saved priorities, group geometry, force timing, overlapping attacks, delayed dodges and manual control',
)
