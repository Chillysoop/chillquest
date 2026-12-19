import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { compareBuild } from './src/build-fit.js'
import { advice } from './src/gear-advice.js'
import { gain, partnerView, valueAt, destination, passes, improvesGear } from './src/loot.js'
import { blank } from './src/equipment.js'
import { learn } from './src/skills.js'
import { seeded } from './src/atlas.js'
import { callings } from './src/callings.js'
import { pickSchool } from './src/legacies.js'
import { duplicates } from './src/loadouts.js'
import { applyPlan } from './src/tactics.js'

Math.random = seeded(64)
const fresh = (kind) => {
  const g = G.fresh(kind, 441)
  g.level = 16
  g.points = 15
  g.gear[2] = blank(2)
  g.gear[10] = blank(10)
  G.recalc(g)
  return g
}
const part = (stats, id = 819, slot = 2) => ({ ...blank(slot), id, empty: false, stats })
for (const kind of callings) {
  const g = fresh(kind)
  const check = (stats) => gain(g, part(stats))
  assert.equal(check({ mastery: 28 }), 0)
  assert.equal(check({ warding: 20 }), 0)
  assert(learn(g, 1, 0))
  assert(learn(g, 4, 0))
  G.recalc(g)
  assert(check({ mastery: 28 }) > 0 && check({ warding: 20 }) > 0)
  g.plans[g.tactic].rules[1] = 'off'
  assert.equal(check({ mastery: 28 }), 0)
  g.manual = true
  assert(check({ mastery: 28 }) > 0)
  g.manual = false
  g.traits = [-1, -1, -1, 1]
  G.recalc(g)
  assert.equal(check({ crit: 50, ferocity: 60 }), 0)
  g.traits[3] = 0
  G.recalc(g)
  assert.equal(check({ leech: 20 }), 0)
  g.traits = []
  g.gear[3] = part({ fireRes: 75, crit: 110 }, 223, 3)
  G.recalc(g)
  assert.equal(check({ fireRes: 20, crit: 20 }), 0)
  const first = part({ atk: 21 }, 234),
    other = part({ atk: 10 }, 235, 10)
  g.gear[2] = first
  g.gear[10] = other
  G.recalc(g)
  const ring = part({ atk: 15 })
  assert.equal(destination(g, ring), 10)
  assert(gain(g, ring) > 0)
  other.locked = true
  assert.equal(destination(g, ring), 2)
  assert(gain(g, ring) < 0)
  assert(improvesGear(g, ring))
  other.locked = false
  const before = JSON.stringify(g)
  const outcome = compareBuild(g, ring, 10)
  assert.equal(JSON.stringify(g), before)
  g.gear[10] = ring
  G.recalc(g)
  assert.deepEqual(g.stats, outcome.b.stats)
  assert(Math.abs(valueAt(g, other, 10) + outcome.delta) < 1e-6)
  assert.match(advice(g, other, 10), /Keep equipped/)
  g.cycle = 1
  assert(G.recruit(g, kind === 'ranger' ? 'reaver' : 'ranger'))
  const v = G.party(g)[1]
  v.gear[2] = blank(2)
  v.gear[10] = blank(10)
  G.recalc(v)
  const p = part({ atk: 1 }, 225)
  g.lootFilter.upgrade = true
  assert(gain(g, p) < 0)
  assert(gain(v, p) > 0)
  assert.equal(gain(v, p), gain(partnerView(g), p))
  assert(passes(g, p))
  g.bag = [p, part({ atk: 2 }, 226)]
  assert(!duplicates(g).some((x) => x.it.id === p.id))
}
console.log(
  'PASS active skills, manual rules, capped and disabled stats, lock protection, ring choice, actual equip, reversible swaps, party filters',
)
let reviews = 0
for (const kind of callings) {
  const g = fresh(kind)
  assert(learn(g, 1, 0))
  assert(learn(g, 1, 1))
  assert(learn(g, 1, 3))
  assert(learn(g, 1, 8))
  for (let branch = 0; branch < 2; branch++)
    for (let leaf = 0; leaf < 2; leaf++) {
      assert(pickSchool(g, branch))
      assert(pickSchool(g, 2 + leaf))
      for (let preset = 0; preset < 3; preset++) {
        applyPlan(g, preset)
        G.recalc(g)
        const item = part({ crit: 12, atk: 10 })
        const before = JSON.stringify(g)
        const cmp = compareBuild(g, item, 2)
        assert.equal(gain(g, item), cmp.delta)
        assert(cmp.delta > 0)
        assert.match(advice(g, item, 2), /Upgrade/)
        assert.equal(JSON.stringify(g), before)
        reviews++
      }
    }
}
console.log('PASS mastery, leaf and tactics combinations', reviews)
{
  const g = fresh('vanguard')
  g.gear[2] = part({ def: 10 }, 100)
  let tie
  for (let n = 1; n < 101; n++) {
    const item = part({ atk: n / 10 })
    const r = compareBuild(g, item, 2)
    if (r.sidegrade) {
      tie = item
      break
    }
  }
  assert(tie)
  assert.equal(valueAt(g, tie, 2), 0)
  assert.match(advice(g, tie, 2), /Tradeoff/)
}
console.log('PASS tradeoff threshold')
