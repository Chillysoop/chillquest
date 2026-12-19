// Paired PvE check. Repeat identical attack orders against the same high-health target.
// No test facilities are present in the game build.
import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { callings } from './src/callings.js'
import { blank } from './src/equipment.js'
import { learn } from './src/skills.js'
import { pickSchool } from './src/legacies.js'
import { seeded } from './src/atlas.js'
import { compareBuild } from './src/build-fit.js'
const isolate = process.argv.includes('--mastery')
const ring = (stats) => ({ ...blank(2), empty: false, id: 194, stats })
function make(kind, school, setup) {
  Math.random = seeded(641)
  const g = G.fresh(kind, 441)
  g.level = 16
  g.points = 15
  g.manual = true
  assert(pickSchool(g, school))
  assert(pickSchool(g, isolate ? 2 : 2 + school))
  if (setup === 'spell') {
    assert(learn(g, 1, 0))
    assert(learn(g, 2, 0))
  }
  if (setup === 'noCrit') g.traits = [-1, -1, -1, 1]
  if (setup === 'poison') {
    assert(learn(g, 0, 8 + (kind === 'vanguard' ? 1 : 0)))
  }
  const e = g.wild[0]
  Object.assign(e, {
    x: 1.45,
    z: 0,
    originX: 1.45,
    originZ: 0,
    cd: 90,
    special: 90,
    speed: 0,
    hp: 50000,
    max: 50000,
  })
  g.wild = []
  g.enemies = [e]
  g.phase = 'fight'
  return g
}
function measure(g, gear, seed) {
  Math.random = seeded(seed)
  const h = JSON.parse(JSON.stringify(g))
  h.gear[2] = gear
  G.recalc(h)
  const e = h.enemies[0]
  for (let k = 0; k < 480; k++) {
    const id = [1, 2, 0].find((i) => h.build[i].known && h.cds[i] <= 0)
    h.cast = id == null ? null : { id, targetId: e.id, x: e.x, z: e.z }
    G.step(h, 0.025)
  }
  assert(e.hp < e.max)
  return e.max - e.hp
}
let won = 0,
  total = 0,
  duels = 0
for (const kind of callings) {
  if (isolate && kind !== 'vanguard') continue
  const trials = [
    ['basic', { atk: 3 }, { mastery: 75 }],
    ['spell', { atk: 3 }, { mastery: 75 }],
    ['noCrit', { crit: 45 }, { atk: 3 }],
    ['basic', { crit: 45 }, { atk: 3 }],
  ]
  if (kind === 'vanguard')
    trials.push(['poison', { atk: 2 }, { venom: 90 }], ['basic', { atk: 2 }, { bleed: 90 }])
  if (isolate) trials.splice(0, trials.length, ['basic', { atk: 2 }, { bleed: 90 }])
  for (const [setup, a, b] of trials)
    for (const branch of [0, 1]) {
      const g = make(kind, branch, setup)
      g.gear[2] = ring(a)
      G.recalc(g)
      const candidate = ring(b),
        r = compareBuild(g, candidate, 2)
      let sumA = 0,
        sumB = 0
      for (let i = 0; i < 8; i++) {
        sumA += measure(g, ring(a), 666 + i)
        sumB += measure(g, ring(b), 666 + i)
        duels++
      }
      if (isolate) assert.equal(Math.sign(r.delta), branch ? 1 : -1)
      total++
      const ok = Math.sign(r.delta) === Math.sign(sumB - sumA)
      if (ok) won++
      console.log(ok ? 'agree' : 'review', kind, setup, branch, Math.round(r.delta * 10) / 10, sumA, sumB)
    }
}
console.log({ won, total, duels })
assert(won >= total * 0.9)
