import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import {
  bosses,
  moves,
  resident,
  embody,
  shiftPhase,
  bossCast,
  bossHit,
  bossImpact,
  bossDrop,
  trophyPower,
  canFeed,
  traitText,
} from './src/bosses.js'
import { allStats } from './src/loot.js'
import { sweep } from './src/mobility.js'
import { seeded } from './src/atlas.js'
import * as G from './src/game.js'
import { entrance } from './entrance-fixture.mjs'
import { learn } from './src/skills.js'
const capture = (name, g) => {
  if (process.env.BOSS_SCENES) writeFileSync('boss-' + name + '.json', JSON.stringify(g))
}
const clone = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
const unique = new Set(),
  prizes = new Set()
Math.random = seeded(4232)
for (let area = 0; area < 9; area++)
  for (const kind of ['cave', 'dungeon']) {
    const g = G.fresh('vanguard', 4321)
    G.start(g, area)
    g.wild = []
    entrance(g, kind)
    if (area === 3 && kind === 'dungeon') capture('entrance', g)
    G.door(g, true)
    const b = g.wild.find((e) => e.boss),
      k = resident(area, kind)
    assert.equal(b.bossKey, k)
    assert.equal(b.title, bosses[k].name)
    assert.deepEqual(clone(g).bossHistory[k], { kills: 0, found: 0 })
    assert.equal(b.native, bosses[k].school)
    assert.equal(b.bossKey, g.deep.bossKey)
    unique.add(b.title)
    assert.equal(new Set([1, 2, 3, 4, 5].map((n) => resident(area, kind, n))).size, 5)
  }
assert.equal(unique.size, 18)
assert.equal(resident(0, 'postern'), resident(0, 'dungeon'))
assert.equal(resident(4, 'dungeon', 1, { route: 2 }), 'toll')
assert.equal(resident(4, 'dungeon', 1, { expedition: { danger: 3 } }), 'unbound')
console.log('PASS distinct residents at all 18 sites, floor rotation and contract overrides')
const sample = entrance(G.fresh('vanguard', 4321))
G.door(sample, true)
const hero = sample.hero
const signatures = Object.values(bosses).map((b) => new Set(b.stages.flatMap((s) => s.seq)))
for (const [key, b] of Object.entries(bosses)) {
  assert(b.stages.length >= 2 && b.stages.length <= 3)
  assert(
    b.stages.flatMap((s) => s.seq).some((id) => signatures.filter((set) => set.has(id)).length === 1),
    b.name,
  )
  const e = { x: hero.x + 1, z: hero.z, max: 400, dmg: 10 }
  embody(e, key)
  for (const [i, s] of b.stages.entries()) {
    if (i) {
      e.hp = (e.max * (s.at + 1)) / 100
      assert(!shiftPhase(e))
      e.hp = Math.floor((e.max * s.at) / 100)
      assert.equal(shiftPhase(e), s)
      assert.notDeepEqual(s.seq, b.stages[i - 1].seq)
    }
    assert.equal(e.stage, i + 1)
    for (const id of [...s.seq, ...s.seq]) {
      const w = bossCast(sample, e, hero, sweep)
      assert.equal(w.signature, id)
      assert(w.type === moves[id].name && w.t > 0 && w.r > 0 && w.power > 0 && Number.isFinite(w.x + w.z))
      assert.equal(!!w.inner, moves[id].shape === 'ring')
      assert.equal(!!w.from, moves[id].shape === 'rush')
    }
  }
  const rolls = new Map()
  for (let seed = 1; seed <= 1200; seed++) {
    sample.deep.seed = seed
    const it = bossDrop(sample, key, 10),
      row = b.pool.find((x) => x.name === it.name)
    if (!row) {
      assert(!it.bossTrait && it.quality === 2 && it.bossKey === key)
      continue
    }
    assert(row && it.trophy === b.name && !it.requires && it.bossTrait === row.trait)
    assert.equal(allStats(it)[row.stat] - (allStats({ ...it, bossStats: null })[row.stat] || 0), row.value)
    assert(G.statNames[row.stat] && traitText(it.bossTrait))
    prizes.add(it.name)
    if (!rolls.has(it.name)) rolls.set(it.name, new Set())
    rolls.get(it.name).add(JSON.stringify(it.stats))
  }
  assert.equal(rolls.size, 3)
  assert.deepEqual(sample.bossHistory[key], { kills: 1200, found: 7 })
  for (const variants of rolls.values()) assert(variants.size > 1)
}
assert.equal(prizes.size, 66)
console.log(
  'PASS ' +
    Object.keys(bosses).length +
    ' bosses, ' +
    Object.keys(moves).length +
    ' moves, every phase and rotation, 66 exclusive items with multiple rolls each',
)
const h = clone(sample)
assert.deepEqual(h.bossHistory, sample.bossHistory)
const target = { bossKey: 'chime', stage: 2, x: hero.x + 1, z: hero.z }
for (let j = 0; j < 4; j++) bossHit(h, target, 'fire')
assert(bossHit(h, target, 'fire') < 0.3 && bossHit(h, target, 'storm') > 1)
target.bossKey = 'brass'
assert(bossHit(h, target, 'frost') > 5 * bossHit(h, target, 'fire'))
target.breach = 2
assert(bossHit(h, target, null) > 1)
target.breach = 0
target.bossKey = 'court'
assert(bossHit(h, target, null) < 0.3)
target.stage = 1
assert.equal(bossHit(h, target, null), 1)
target.bossKey = 'king'
h.ward = 10
assert(bossImpact(h, target, {}) < 0.5)
target.bossKey = 'silence'
assert(canFeed(target))
target.venoms = { hero: [{}] }
assert(!canFeed(target))
h.gear[1].bossTrait = 'chill'
assert.equal(trophyPower(h, target), 1)
target.chill = 3
assert(Math.abs(trophyPower(h, target) - 1.14) < 1e-9)
console.log(
  'PASS repeating elements, phase inversion, frost, interrupts, shields, poison and conditional damage',
)

function duel(area, priority, forceWhen, moveWhen, atk = 60, def = 10, stance = 0, rune, firstVisit = false) {
  Math.random = seeded(3033)
  const g = G.fresh('vanguard', 4321)
  g.level = 8
  g.gear[0].stats.atk += atk
  g.gear[1].stats.def += def
  if (rune != null) {
    g.points = 2
    learn(g, 2, 0)
    learn(g, 2, 8 + rune)
  }
  g.policy = 2
  g.stance = stance
  for (const p of g.plans)
    Object.assign(p, { priority, forceWhen, moveWhen, step: 'blink', force: 'pull', stance })
  G.start(g, area)
  g.wild = []
  g.pauses = { rewards: false, levels: false }
  // Retain the original procedural arena for the matched regression pairs.
  if (area === 1 && !firstVisit) g.taleEndings = {1:{answer:1}}
  entrance(g)
  G.door(g, true)
  if (firstVisit) {
    assert.equal(g.deep.tale,1)
    Object.assign(g.deep.taken,{guide:true,hall:true,den:true,passage:true})
    g.deep.answer=1
  }
  const e = g.wild.find((u) => u.boss)
  g.wild = g.wild.filter((u) => u.pack === e.pack)
  Object.assign(g.hero, { x: e.x - 1.9, z: e.z })
  let t = 0,
    reload = false
  const phases = new Set()
  while (t++ < 5000 && !g.deep?.portal && !g.downs && g.phase !== 'dead' && g.deep) {
    G.step(g, 0.025)
    phases.add(e.stage)
    if (!reload && e.wind?.signature && e.stage === 2) {
      reload = true
      const resumed = clone(g)
      const restored = resumed.enemies.find((u) => u.id === e.id)
      assert.deepEqual(restored.wind, e.wind)
      assert.deepEqual([restored.beat, restored.stage], [e.beat, e.stage])
      if (area === 3 && rune === 1) capture('cast', g)
    }
  }

  const pass = !!g.deep?.portal
  assert(pass || g.phase === 'dead' || g.downs, 'stalled duel')
  if (pass) {
    assert.equal(g.bossHistory[e.bossKey].kills, 1)
    const it = g.bag.find((it) => it.bossKey === e.bossKey)
    assert.equal(it.name, g.deep.bossPrize)
    if (area === 3 && rune === 1) {
      assert.equal(phases.size, 3)
      assert(reload)
      capture('prize', g)
    }
  }
  console.log(
    e.title,
    priority,
    forceWhen,
    rune ?? '-',
    pass ? 'WIN' : 'DEFEAT',
    Math.round(t / 40) + 's',
    g.hero.hp + ' hp',
  )
  return pass
}
// Matched pairs use the same seed, class, stats and point budget. Both fights
// deliberately use a modest weapon so raw damage cannot skip the mechanic.
assert(!duel(1, 'elite', 'hold', 'avoid', 15))
assert(duel(1, 'weak', 'hold', 'avoid', 15))
assert(duel(1, 'elite', 'counter', 'avoid', 15))
// Both counters must also beat the first visit with the full choir.
assert(duel(1,'weak','hold','avoid',15,10,0,undefined,true))
assert(duel(1,'elite','counter','avoid',15,10,0,undefined,true))
assert(!duel(3, 'weak', 'hold', 'avoid', 15, 5, 0, 0))
assert(duel(3, 'weak', 'hold', 'avoid', 15, 5, 0, 1))
console.log('PASS change only target priority, interrupts or the Chain Spark rune to reverse a loss')

const setup = clone(sample)
setup.matchups = { boss: 1, 'boss:brass': 2 }
setup.enemies = [{ boss: true, bossKey: 'brass' }]
const planSample = clone(setup)
routeFight(planSample)
assert.equal(planSample.combatPlan, 2)
planSample.enemies = [{ boss: true, bossKey: 'root' }]
routeFight(planSample)
assert.equal(planSample.combatPlan, 1)
planSample.enemies = []
routeFight(planSample)
assert.equal(planSample.combatPlan, null)
assert.equal(planSample.tactic, setup.tactic)
planSample.manual = true
planSample.enemies = setup.enemies
routeFight(planSample)
assert.equal(planSample.combatPlan, null)
console.log(
  'PASS saved per-boss tactics, fallback to general matchup, restore home preset and respect manual control',
)
import { routeFight } from './src/sequences.js'
