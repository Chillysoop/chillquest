import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { field, gap, seeded } from './src/atlas.js'
import { packCampaign, unpackCampaign } from './src/backup.js'
import { advanceMotion, shove, startForce, sweep } from './src/mobility.js'
import { enemyMass } from './src/weight.js'

Math.random = seeded(441)
const reload = g => unpackCampaign(packCampaign(g))
const close = (a, b) => assert(Math.abs(a - b) < 1e-6, a + ' vs ' + b)
const impacts = g => g.fx.filter(f => f.contact).length
function encounter(...others) {
  const g = G.fresh('vanguard', 441)
  g.level = 3
  G.setManual(g, true)
  g.phase = 'fight'
  g.enemies = [{ x: 1.8 }, ...others].map((overrides, i) => ({
    ...g.wild[0], id: 1000 + i, z: 0, size: 1, kind: 'bone', speed: 0, cd: 99,
    special: 99, ...overrides,
  }))
  g.wild = []
  return g
}

// Put the far body first in the list and take the whole shove in one frame.
// The nearer body gets the impulse and cannot pass it to a third.
{
  const g = encounter({ x: 6.85 }, { x: 4.7 })
  const [first, last, next] = g.enemies
  const hp = g.enemies.map(e => e.hp)
  assert(startForce(g, first, 'push'))
  advanceMotion(g, first, 0.5)
  assert.equal(impacts(g), 1)
  assert(!first.motion && next.motion.carry && !last.motion)
  close(first.x, 4.7 - 1.82)
  assert(next.braced > 0 && next.stun > 0 && next.stun < 0.25)
  advanceMotion(g, next, 0.5)
  close(next.x, 6.85 - 1.82)
  assert(!last.motion && !last.stun)
  assert.equal(impacts(g), 1)
  assert.deepEqual(g.enemies.map(e => e.hp), hp)
  assert.equal(g.kills, 0)
}

function transfer(size, z = 0) {
  const g = encounter({ x: 4.7 + (size - 1) * 0.91, size, z })
  const [u, v] = g.enemies
  assert(shove(g, u, g.hero, false, 3.6))
  advanceMotion(g, u, 0.5)
  assert(!u.motion && v.motion?.carry)
  if (z > 0) assert(v.motion.z > z, 'An off-center strike should redirect the second body')
  return gap(v, v.motion)
}
const light = transfer(0.8)
const medium = transfer(1)
assert(light > medium && medium > transfer(1.1))
assert(light <= 1.65 && transfer(1, 1) < medium)

for (const props of [
  { kind: 'warden' }, { kind: 'stone', size: 1.3 }, { familyRole: 'shield' },
  { elite: true }, { boss: true }, { braced: 0.1 }, { rooted: 0.1 },
  { wind: { t: 0.5, type: 'Mend' } },
]) {
  const g = encounter({ x: 4.7, ...props })
  const [u, guard] = g.enemies
  if (guard.kind === 'stone') assert(enemyMass(guard) > 1.4 * enemyMass(u))
  const before = structuredClone(guard)
  assert(shove(g, u, g.hero, false, 3.6))
  advanceMotion(g, u, 0.5)
  assert.equal(impacts(g), 1)
  assert(!u.motion)
  close(gap(u, guard), (u.size + guard.size) * 0.91)
  assert.deepEqual(guard, before)
}

// A body cannot shield a projected wall and still grant the longer wall stun.
// Preserve the pre-existing stun and stop the second body short of terrain.
{
  const g = encounter({ x: -11.95 })
  const [u, v] = g.enemies
  g.hero.x = -6
  u.x = -8
  u.stun = 0.55
  assert(shove(g, u, g.hero, false, 6))
  assert(u.motion.wall)
  advanceMotion(g, u, 0.5)
  assert(v.motion.carry)
  close(u.stun, 0.55)
  assert(!g.fx.some(f => f.kind === 'wall'))
  const boundary = sweep(g, v, { x: -15, z: 0 })
  advanceMotion(g, v, 0.5)
  assert(field(g).free(v.x, v.z))
  assert(gap(v, boundary) < 0.12)
}

// Group pushes move both recipients. Separating neighbors, the dead, and
// other creatures still wandering the district must not create obstacles.
{
  const g = encounter({ x: 3.26 })
  const [u, v] = g.enemies
  assert(startForce(g, u, 'push'))
  const ends = [u.motion.x, v.motion.x]
  for (const e of [u, v]) advanceMotion(g, e, 0.5)
  assert.deepEqual([u.x, v.x], ends)
  assert.equal(impacts(g), 0)
}
{
  const g = encounter({ x: 1.1 }, { x: 4.3, hp: 0 }, { x: 4.5, z: 1.77 }, { x: 1.85, z: -1.72 })
  const [u] = g.enemies
  g.wild.push({ ...u, x: 4.4, id: 99 })
  assert(shove(g, u, g.hero, false, 3.6))
  const end = u.motion.x
  advanceMotion(g, u, 0.5)
  close(u.x, end)
  assert.equal(impacts(g), 0)
}
console.log('PASS swept contact, momentum transfer, absorption, immunity, walls and simultaneous Push')

// Run the actual combat loop and cross a portable save on each side of contact.
{
  let g = encounter({ x: 4.95 })
  assert(startForce(g, g.enemies[0], 'push'))
  G.step(g, 0.025)
  assert(g.enemies[0].motion && !g.enemies[1].motion)
  const replay = reload(g)
  for (let i = 0; i < 10 && !impacts(replay); i++) G.step(replay, 0.025)
  assert.equal(impacts(replay), 1)
  for (let i = 0; i < 10 && !impacts(g); i++) G.step(g, 0.025)
  assert(g.enemies[1].motion.carry)
  g = reload(g)
  for (let i = 0; i < 20; i++) {
    G.step(g, 0.025)
    G.step(replay, 0.025)
  }
  assert.equal(impacts(g), 0)
  for (const [i, e] of g.enemies.entries()) {
    assert(!e.motion)
    close(e.x, replay.enemies[i].x)
    close(e.z, replay.enemies[i].z)
    assert.equal(e.hp, replay.enemies[i].hp)
  }
}
console.log('PASS portable saves before and after contact, no repeated transfer or damage')
