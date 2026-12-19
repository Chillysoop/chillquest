import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { seeded } from './src/atlas.js'
import { blank } from './src/equipment.js'
import { classRelics, imprintMark, hasClassPower, missingSkills, partnersFor } from './src/class-relics.js'
import { sourceReport } from './src/combinations.js'
import { learn } from './src/skills.js'
import { relics, stamp, fits } from './src/loot.js'
import { focusHunt, progressHunt, focusGoal, huntClasses, imprint } from './src/crafting.js'
import { treasureKeys } from './src/treasures.js'
import { compareBuild } from './src/build-fit.js'
import { applyMark, stacks } from './src/runes.js'
const saved = (x) => JSON.parse(JSON.stringify(x))
const templates = {}
for (const kind of huntClasses) {
  Math.random = seeded(651)
  const g = G.fresh(kind, 441)
  assert(!focusHunt(g, 'farpine'))
  g.level = 16
  g.points = 15
  g.manual = true
  for (const i of [1, 2, 4]) assert(learn(g, i, 0))
  assert.equal(Object.values(relics).filter((v) => v[4] === kind).length, 8)
  for (const k of treasureKeys) assert(!focusHunt(g, k))
  templates[kind] = g
}
function gear(k) {
  const slot = relics[k][1]
  return stamp({ ...blank(slot), id: 230 + slot, empty: false, stats: {}, rolls: {} }, k)
}
for (const [k, [name, slot, , , kind]] of Object.entries(classRelics)) {
  let g = saved(templates[kind])
  g.idle = true
  assert(focusHunt(g, k))
  let it
  for (let n = 0; n < focusGoal; n++) {
    g.huntPoints = 19
    it = progressHunt(g, {}, 5)
    assert(it.hunted)
    if (it.relic === k) break
    assert(!focusHunt(g, kind === 'reaver' ? 'quill' : 'due'))
    assert(focusHunt(g, partnersFor[k][0]))
    g = G.resumeCampaign(saved(g))
    assert.equal(g.focusProgress[k], n + 1)
    assert(focusHunt(g, k))
  }
  assert.equal(it.relic, k)
  assert(it.locked && !g.hunt.focus && g.hunt.kind === kind && g.hunt.slot === slot)
  assert(fits(g,it))
  g = saved(templates[kind])
  const value = compareBuild(g, gear(k), slot)
  assert(Number.isFinite(value.delta))
  for (const key of partnersFor[k]) {
    assert.equal(relics[key][4], kind)
    assert.notEqual(relics[key][1], slot)
  }
  g.phase = 'stop'
  g.site = 'forge'
  g.hero.x = g.trail
  g.gold = 500
  g.gems = 80
  g.recipes = [k]
  g.gear[slot] = {
    ...blank(slot),
    empty: false,
    quality: 2,
    suffix: 'Barbs',
    stats: { bleed: 5 },
    rolls: { bleed: 1 },
  }
  assert(imprint(g, slot, k), name)
  assert(hasClassPower(g, k))
  if (imprintMark[k]) assert(sourceReport(g, { automatic: false }).have.has(imprintMark[k]), k)
}
const sample = saved(templates.ranger)
sample.manual = false
sample.plans[sample.tactic].rules[1] = 'off'
assert.deepEqual(missingSkills(sample, 'sparkpin'), [1])
assert.equal(compareBuild(sample, gear('tripwire'), 4).delta, 0)
sample.manual = true
assert.deepEqual(missingSkills(sample, 'sparkpin'), [])
const trial = (kind, keys, id, opts = {}) => {
  Math.random = seeded(654)
  const g = saved(templates[kind])
  for (const key of keys) {
    const it = gear(key)
    g.gear[it.slot] = it
  }
  if (id === 3) {
    g.slots = g.slots.filter((i) => i !== 1)
    g.build[1].known = false
    assert(learn(g, 3, 0))
  }
  G.recalc(g)
  g.stats.crit = 0
  g.stats.reach = 8
  g.hero.hp = g.hero.max * 0.55
  g.swings = opts.prev ?? 2
  g.enemies = Array.from({ length: opts.number || 1 }, (_, i) => {
    const e = {
      ...g.wild[0],
      id: 701 + i,
      x: (opts.d || 1.4) + i * 1.4,
      z: 0,
      originX: 1.4,
      originZ: 0,
      cd: 90,
      special: 90,
      speed: 0,
      hp: 50000,
      max: 50000,
      elite: !!opts.elite,
      boss: false,
    }
    if (opts.mark) applyMark(g, e, opts.mark, 2)
    return e
  })
  g.wild = []
  g.phase = 'fight'
  if (opts.ward) {
    g.ward = opts.ward
    g.wardTime = 6
  }
  if (opts.delay) g.cds[opts.delay] = 8
  const e = g.enemies[0]
  function cast(i) {
    g.cast = { id: i, targetId: e.id, x: e.x, z: e.z }
    G.step(g, 0.025)
  }
  cast(id)
  const loss = (50000 - e.hp) / g.stats.atk
  return { g, e, cast, loss, side: g.enemies[1] }
}
const r = (...a) => trial('ranger', ...a),
  m = (...a) => trial('reaver', ...a),
  v = (...a) => trial('vanguard', ...a),
  a = (...x) => trial('arcanist', ...x)
assert(r(['farpine'], 0, { d: 5 }).loss > r(['farpine'], 0, { d: 2 }).loss * 1.3)
const volley = r(['swiftwing', 'quill'], 0, { number: 4 })
assert.equal(stacks(volley.e, 'venom'), 2)
assert.equal(volley.g.enemies.filter((e) => e.hp < 50000).length, 3)
assert.equal(stacks(volley.side, 'venom'), 1)
const recoil = r(['recoil'], 0)
assert(recoil.e.chill && recoil.e.motion?.kind === 'push')
assert(!r(['recoil'], 0, { elite: true }).e.motion)
assert.equal(stacks(r(['tripwire'], 1).e, 'bleed'), 2)
assert(Math.abs(r(['sparkpin'], 2, { delay: 1, mark: 'venom', number: 3 }).g.cds[1] - 6) < 0.1)
assert(r(['hedgerow'], 4).g.ward < r([], 4).g.ward)
assert(r(['hedgerow'], 4).e.motion?.kind === 'push')
assert(r(['windlass'], 3).g.haste > 1.9)
const swing = m(['harrow', 'razors'], 0, { prev: 1, number: 2 })
assert.equal(stacks(swing.side, 'bleed'), 1)
assert(swing.side.hp < 50000 && swing.g.hero.hp > swing.g.hero.max * 0.55)
const due = m(['due', 'razors'], 0, { mark: 'bleed', number: 2 })
assert.equal(due.side.hp, 50000)
assert(due.loss > m(['due'], 0).loss)
assert.equal(m(['gaff'], 2, { d: 4 }).e.motion?.kind, 'pull')
const kiln = m(['kiln'], 1, { ward: 40 })
assert.equal(kiln.g.ward, 20)
assert(kiln.loss > m(['kiln'], 1).loss)
assert(m(['marrow'], 3, { mark: 'bleed' }).g.ward > 0)
assert(Math.abs(m(['dirge'], 4, { delay: 3 }).g.cds[3] - 7) < 0.1)
assert(m(['funeral'], 2, { mark: 'void' }).loss > m([], 2, { mark: 'void' }).loss)
assert(v(['tinder'], 1, { mark: 'chill' }).e.seal)
const shield = v(['rampart'], 4)
assert(shield.g.hero.rampartArmed)
shield.e.cd = 0
shield.e.atk = 10
for (let j = 0; j < 90 && !shield.g.hero.rampartCharge; j++) G.step(shield.g, 0.025)
assert(shield.g.hero.rampartCharge)
shield.cast(0)
assert(shield.e.chill)
assert(!shield.g.hero.rampartCharge)
const arc = a(['astral'], 0, { delay: 2 })
assert(arc.e.seal && Math.abs(arc.g.cds[2] - 7) < 0.1)
const prism = a(['refraction'], 2, { delay: 1, number: 3 })
assert(prism.e.chill && Math.abs(prism.g.cds[1] - 7) < 0.1)
assert(a(['thawlight'], 1, { mark: 'chill' }).g.ward > 0)
console.log('PASS class relic combat, tradeoffs, focus, recovery, crafting, pairings and tactics')
