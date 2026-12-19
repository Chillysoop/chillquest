import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { learn, refund } from './src/skills.js'
import { saveSet, restoreSet } from './src/loadouts.js'
import { seeded } from './src/atlas.js'
import { gain } from './src/loot.js'
const reload = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
function until(g, done, limit = 100000) {
  for (let i = 0; i < limit && !done(); i++) G.step(g, 0.025)
  assert(done(), JSON.stringify([g.phase, g.area, g.level, g.kills, g.downs]))
}
// Run all four classes through a normal campaign with no human input. Continue each
// failed save with explicit talent and pack choices, without enabling Idle.
const seeds = process.argv.includes('--sample') ? [17, 46, 71, 19, 42, 379] : [46]
for (const n of seeds)
  for (const kind of ['vanguard', 'arcanist', 'ranger', 'reaver']) {
    Math.random = seeded(n)
    let g = G.fresh(kind)
    const original = structuredClone(g.gear)
    const attack = g.stats.atk
    until(g, () => g.phase === 'dead')
    assert(!g.idle && !g.manual && !g.atlas[0].guardian)
    assert(g.points >= 3 && g.points === g.level - 1)
    assert.equal(g.downs, 1)
    assert.equal(g.stats.atk, attack)
    assert.deepEqual(g.gear, original)
    assert.equal(g.hero.hp, 0)
    const stopped = JSON.stringify(g)
    for (let j = 0; j < 2400; j++) G.step(g, 0.025)
    assert.equal(JSON.stringify(g), stopped)
    g = reload(g)
    assert(!G.adventuring(g))
    const idle = reload(g)
    G.setIdle(idle, true)
    until(idle, () => idle.phase === 'walk', 140)
    assert(idle.hero.hp > 0 && idle.points === 0 && idle.stats.trained === idle.level - 1)
    const before = g.stats.hp
    assert(saveSet(g, 0))
    assert(learn(g, 3, 0))
    G.recalc(g)
    assert.equal(g.stats.atk, attack + 2)
    assert.equal(g.stats.hp, before + 6)
    refund(g, 3)
    G.recalc(g)
    assert.equal(g.stats.hp, before)
    assert.equal(g.stats.atk, attack)
    for (const [skill, node] of [
      [3, 0],
      [0, 1],
      [1, 0],
      [0, 3],
      [2, 0],
      [0, 8],
      [1, 8],
    ].slice(0, g.points))
      assert(learn(g, skill, node))
    // Missing the optional belfry can bring a hero to this gate at level 4.
    assert.equal(g.points, 0)
    G.recalc(g)
    for (let i = g.bag.length - 1; i >= 0; i--) if (gain(g, g.bag[i]) > 0.01) assert(G.equipFromPack(g, i))
    assert.notDeepEqual(g.gear, original)
    assert.equal(g.hero.hp, 0)
    assert(saveSet(g, 1))
    assert(restoreSet(g, 0))
    G.recalc(g)
    assert.equal(g.stats.atk, attack)
    assert(restoreSet(g, 1))
    G.recalc(g)
    assert(g.stats.atk > attack)
    assert.equal(g.hero.hp, 0)
    g = reload(g)
    assert.equal(g.phase, 'dead')
    Math.random = seeded(n + 400)
    G.retry(g)
    assert(g.hero.hp === g.hero.max && !g.idle)
    until(g, () => g.atlas[0].guardian || g.phase === 'dead')
    assert(g.atlas[0].guardian && g.downs === 1)
    console.log('PASS', kind, n, 'stopped on defeat, rebuilt and cleared the gate on retry')
  }
{
  const g = G.fresh()
  g.level = 8
  g.points = 7
  g.phase = 'win'
  G.advance(g)
  assert(G.recruit(g, 'arcanist'))
  g.hero.hp = g.partner.hero.hp = 0
  g.phase = 'dead'
  const it = G.item(g, 0, 2, 5)
  g.bag.unshift(it)
  assert(G.swapLead(g))
  assert(G.equipFromPack(g, 0, true))
  assert(G.setTrait(g, 0))
  assert(learn(g, 1, 0))
  G.recalc(g)
  G.step(g, 0.025)
  assert.equal(g.phase, 'dead')
  assert.equal(g.hero.hp + g.partner.hero.hp, 0)
  G.retry(g)
  assert.equal(g.heroName, 'Ash')
  assert(g.hero.hp > 0 && g.partner.hero.hp > 0 && g.build[1].known && g.partner.gear[0] === it)
  console.log('PASS two-hero defeat, both equipment choices and ally skill')
}
