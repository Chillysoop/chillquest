import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { seeded, field, pathfind, gap } from './src/atlas.js'
import { prepare, fallback } from './src/pressure.js'
import { gateEscort, gateAdvice, supportOf } from './src/gates.js'
import { decision } from './src/decisions.js'
import { modes } from './src/participation.js'
import { focus } from './src/tactics.js'
import { tether } from './src/battle.js'
import { route, along } from './src/road.js'
Math.random = seeded(598)
const reload = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
function hero(area = 5, mode = 'chill') {
  const g = G.fresh()
  G.participate(g, mode, modes[mode].settings)
  G.start(g, area)
  return g
}
for (const area of [0, 1, 2, 3, 4, 5, 6, 7, 8]) {
  const g = hero(area)
  const raw = g.wild.find((e) => e.boss)
  const base = structuredClone(raw)
  const foe = structuredClone(raw)
  prepare({ ...g, mode: 'active' }, base)
  prepare(g, foe)
  const once = structuredClone(foe)
  prepare(g, foe)
  assert.deepEqual(foe, once)
  g.hero.max *= 2
  g.level = 30
  g.downs = 10
  const same = structuredClone(raw)
  prepare(g, same)
  assert.deepEqual(foe, same)
  if (area < 2) assert.deepEqual(foe, base)
  else {
    assert(foe.max > base.max && foe.dmg > base.dmg && foe.interval < base.interval)
    const old = structuredClone(base)
    old.hp = Math.round(old.max * 0.45)
    prepare(g, old)
    assert.equal(old.max, foe.max)
    assert(Math.abs(old.hp / old.max - 0.45) < 0.002)
    for (const mode of ['idle', 'active']) {
      const x = structuredClone(raw)
      const scene = hero(area, mode)
      prepare(scene, x)
      assert.deepEqual(x, base)
      const saved = structuredClone(foe)
      prepare(scene, saved)
      assert.equal(saved.max, base.max)
      assert(Math.abs(saved.dmg - base.dmg) < 0.001)
    }
    const a = g.wild.filter((e) => e.pack === 120)
    for (const e of a) prepare(g, e)
    gateEscort(g, a)
    const grouped = structuredClone(a)
    gateEscort(g, a)
    assert.deepEqual(a, grouped)
    if ([2, 4, 5, 7, 8].includes(area)) {
      const support = supportOf(a)
      assert.equal(support, [2, 8].includes(area) ? 'mender' : 'lantern')
      g.plans[0].priority = support === 'mender' ? 'healer' : 'support'
      const u = focus(g, a)
      assert(u.familyRole === 'mender' || u.role === 'lantern')
      if (support === 'lantern') {
        g.enemies = a
        tether(g)
        assert(a.some((e) => e.protectedBy === u.id))
        u.stun = 1
        tether(g)
        assert(!a.some((e) => e.protectedBy === u.id))
      }
    }
  }
}
console.log(
  'PASS fixed difficulty, separate presets, existing campaigns, escort targeting, control and no stacking',
)
function cornered() {
  const g = hero()
  const b = g.wild.find((e) => e.boss)
  prepare(g, b)
  g.wild = []
  g.enemies = [b]
  g.phase = 'fight'
  g.hero.x = b.x
  g.hero.z = b.z
  g.hero.hp = Math.floor(g.hero.max * 0.25)
  g.kit = 0
  const x = along(5, 96),
    z = route(x, 5)
  assert(gap(g.hero, { x, z }) > 17 && field(g).free(x, z) && pathfind(field(g), g.hero, { x, z }).length)
  g.explore.track = [{ x, z }]
  b.hp = Math.round(b.max * 0.65)
  return g
}
function arrive(g) {
  const hp = g.enemies[0].hp,
    kills = g.kills,
    xp = g.xp
  G.playStep(g, 0.025)
  assert(g.explore.retreat?.emergency && !decision(g) && !g.enemies.length)
  g = reload(g)
  for (let i = 0; i < 500 && g.explore.retreat; i++) G.playStep(g, 0.025)
  assert(!g.explore.retreat)
  assert.equal(g.wild.find((e) => e.chillGate).hp, hp)
  assert.equal(g.kills, kills)
  assert.equal(g.xp, xp)
  return reload(g)
}
{
  const g = cornered()
  g.stance = 0
  assert(!fallback(g))
  g.stance = 1
  g.kit = 1
  assert(!fallback(g))
  g.kit = 0
  g.ward = g.hero.max
  assert(!fallback(g))
  g.ward = 0
  g.manual = true
  assert(!fallback(g))
  g.manual = false
  g.policy = 3
  assert(!fallback(g))
  g.policy = 1
  g.enemies[0].escaped = true
  assert(!fallback(g))
  g.enemies[0].escaped = false
  g.plans[0].sequence = { retreat: 20 }
  assert(!fallback(g))
  g.plans[0].sequence.retreat = 40
  g.kit = 1
  g.threshold = 20
  assert(fallback(g))
}
{
  const g = arrive(cornered())
  assert.equal(decision(g), 'regroup')
  assert.match(gateAdvice(g, 5, null), /Fire resistance/)
  const held = JSON.stringify(g)
  for (let i = 0; i < 500; i++) assert(!G.playStep(g, 0.025))
  assert.equal(JSON.stringify(g), held)
  const automatic = reload(g)
  G.participate(automatic, 'chill', { ...modes.chill.settings, retry: 1 })
  assert(!decision(automatic) && !automatic.explore.regroup)
  const idle = reload(g)
  G.quickIdle(idle)
  assert(idle.idle && !decision(idle) && !idle.explore.regroup)
  const adapt = cornered()
  adapt.assistance.retry = true
  assert(!decision(arrive(adapt)))
  g.pendingLevel = g.level-1
  g.points = 2
  G.continueReview(g)
  assert(!decision(g))
  assert.equal(g.points,2)
  assert.equal(g.explore.goal.kind, 'safe')
  assert(!G.returnToGate(g))
  console.log(
    'PASS actual escape, manual overrides, stance and potion thresholds, save and review, auto retry, no free XP or duplicate returns',
  )
}
