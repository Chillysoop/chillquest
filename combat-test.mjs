import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { seeded, gap, memory } from './src/atlas.js'
import { forms } from './src/callings.js'
import { smash, scatter, props, finishFx, readyPose, impactStyle, contact } from './src/impact.js'
import { guardWindow, raiseGuard, breachGuard, tuneGate, defenses } from './src/gates.js'
import { prepare } from './src/pressure.js'
import { noise, cue } from './src/sound.js'
import { actionScale } from './src/combat-art.js'
import { beginTrail, noteTrail, chooseInstinct, preference, instincts } from './src/instinct.js'
import { placePin } from './src/scout.js'
import { nextStep, notebook, recordJunction } from './src/roam.js'
import { reposition, enemyFootwork } from './src/mobility.js'

Math.random = seeded(1227)
const reload = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
const trial = (kind = 'vanguard', distance = 1.6) => {
  const g = G.fresh(kind),
    e = g.wild[0]
  Object.assign(e, {
    hp: 5000,
    max: 5000,
    x: distance,
    z: 0,
    originX: distance,
    originZ: 0,
    cd: 90,
    speed: 0,
    special: 90,
  })
  g.wild = []
  g.enemies = [e]
  g.phase = 'fight'
  g.stats.crit = 0
  return g
}
{
  const g = G.fresh()
  scatter(g)
  const p = props(g).find((b) => b.kind === 'ore')
  assert(p && props(g).some((b) => b.kind === 'crate') && props(g).some((b) => b.kind === 'pot'))
  smash(g, g.hero, 1)
  assert(!p.broken)
  smash(g, p, 0.9)
  assert(p.broken && memory(g).veinRoad && g.ore === 1)
  assert(g.fx.some((f) => f.type === 'splinters'))
  const save = reload(g)
  assert.deepEqual(props(save), props(g))
  smash(save, p, 1.5)
  assert.equal(save.ore, 1)
  const n = props(save).length
  scatter(save)
  assert.equal(props(save).length, n)
  console.log('PASS scenery persistence and one star ore per site')
}
{
  const all = Object.values(forms).flat()
  assert.equal(all.length, 13)
  assert.equal(new Set(all.map(impactStyle)).size, 7)
  for (const [weapon, swings, crit, heavy] of [
    ['axe', 2, 0, true],
    ['axe', 1, 100, true],
    ['maul', 2, 0, true],
    ['axe', 1, 0, false],
    ['blade', 2, 100, false],
  ]) {
    const g = trial(),
      e = g.enemies[0]
    g.gear[0].weapon = weapon
    g.stats.crit = crit
    g.swings = swings
    g.cds[0] = 0.08
    readyPose(g, e, 1.6, 2, true, null)
    assert(!g.hero.windup)
    G.step(g, 0.025)
    assert(g.hero.windup > 0 && e.hp === e.max)
    for (let i = 0; i < 3; i++) G.step(g, 0.025)
    assert(e.hp < e.max && g.cds[0] > 0.1)
    assert.equal(e.motion?.kind === 'push', heavy)
    assert.equal(g.fx.find((f) => f.type === 'impact').heavy, heavy)
    if (heavy) {
      assert(e.stun > 0)
      const copy = reload(g)
      assert.deepEqual(copy.enemies[0].motion, e.motion)
      for (let i = 0; i < 8; i++) G.step(copy, 0.025)
      assert(copy.enemies[0].x > 1.6 && !copy.enemies[0].motion)
    }
  }
  const g = trial(),
    e = g.enemies[0]
  e.elite = true
  g.gear[0].weapon = 'axe'
  g.swings = 2
  G.step(g, 0.025)
  assert(!e.motion)
  assert.equal(contact(g, e, 1, 'fire', false, 10, '#ff0000', [['shatter']]), 'frost')
  for (const element of ['fire', 'frost', 'storm', 'venom', 'physical', 'void', 'bleed']) {
    finishFx(g, e, element)
    const f = g.fx.at(-1)
    assert(f.element === element && f.id === e.id && f.dz === 0)
  }
  assert(actionScale(g, 0.12, 1, false) > 1 - 1e-6)
  g.fx = []
  e.boss = true
  assert(actionScale(g, 0.12, 1, false) < 1)
  assert.equal(actionScale(g, 0.12, 0.8, true), 1)
  g.manual = true
  assert.equal(actionScale(g, 0.12, 0.8, false), 1)
  g.manual = false
  g.policy = 3
  assert.equal(actionScale(g, 0.12, 0.8, false), 1)
  console.log('PASS attack preparation, heavy strikes, saved motion, finishing hits and steady aiming')
}
{
  const rand = Math.random
  Math.random = () => {
    throw Error('Effects altered the world seed')
  }
  for (const name of [
    'cut',
    'cast',
    'crush',
    'bow',
    'frost',
    'fire',
    'storm',
    'hurt',
    'crit',
    'hit',
    'smash',
    'loot',
  ]) {
    const data = noise(name, 44100)
    assert(data.some((v) => v > 0.001))
    assert(data.every((v) => Number.isFinite(v) && Math.abs(v) < 1))
  }
  assert.equal(cue({ type: 'impact', crit: true }), 'crit')
  assert.equal(cue({ type: 'death', major: true }), 'heavy')
  Math.random = rand
  console.log('PASS bounded sound effects independent of gameplay randomness')
}
for (const area of [2, 5, 8]) {
  const g = G.fresh('arcanist')
  G.start(g, area)
  const e = g.wild.find((o) => o.kind === 'warden'),
    def = defenses[area]
  g.enemies = [e]
  g.wild = []
  g.phase = 'fight'
  Object.assign(e, { x: g.hero.x + 4, z: g.hero.z })
  Object.assign(e, { kind: 'warden', pack: 120, boss: true, stage: 1 })
  tuneGate(g, e)
  assert.equal(e.chillGate, area)
  raiseGuard(g, e, G.log)
  assert(!guardWindow(g, e))
  e.stage = 2
  raiseGuard(g, e, G.log)
  const start = guardWindow(g, e)
  assert.equal(start.element, def.element)
  assert.equal(start.remaining, 6)
  g.seconds += 1
  raiseGuard(g, e, G.log)
  assert.equal(guardWindow(g, e).remaining, 5)
  const copy = reload(g)
  assert.deepEqual(guardWindow(copy, copy.enemies[0]), guardWindow(g, e))
  g.stats[start.element] = 14
  assert.equal(breachGuard(g, e, 0, null, false), 0.56)
  for (const mode of ['skill', 'gear', 'alternate', 'expiry', 'switch']) {
    const b = structuredClone(e)
    const test = { ...g, stats: { ...g.stats } }
    if (mode === 'switch') {
      test.mode = 'active'
      tuneGate(test, b)
      assert(!guardWindow(test, b))
      assert.equal(breachGuard(test, b, 0, null, false), 1)
      continue
    }
    if (mode === 'expiry') {
      test.seconds += 5
      assert.equal(breachGuard(test, b, 0, null, false), 1)
      assert(!guardWindow(test, b))
      continue
    }
    if (mode === 'gear') test.stats[start.element] = 15
    if (mode === 'alternate') {
      if (area === 2) b.x = test.hero.x + 2.5
      if (area === 8) b.wind = { kind: 'line' }
    }
    assert.equal(
      breachGuard(
        test,
        b,
        mode === 'skill' ? 2 : 0,
        mode === 'skill' ? start.element : null,
        mode === 'alternate' && area === 5,
      ),
      1.18,
    )
    assert(guardWindow(test, b).open)
    assert.equal(breachGuard(test, b, 0, null, false), 1.18)
    test.seconds += 3
    raiseGuard(test, b, G.log)
    assert(!guardWindow(test, b))
    assert.equal(breachGuard(test, b, 0, null, false), 1)
  }
  console.log('PASS', def.name, 'phase change, save, alternate counters, gear, timeout and mode change')
}

{
  const g = trial('arcanist', 1.6),
    e = g.enemies[0]
  g.level = 3
  g.cds[0] = 0.65
  g.manual = true
  assert(!reposition(g, e, 5.8, null, 0.025, 'kite'))
  g.manual = false
  assert(reposition(g, e, 5.8, null, 0.025, 'brace'))
  assert.equal(g.hero.x, 0)
  assert(reposition(g, e, 5.8, null, 0.025, 'adapt'))
  assert(gap(g.hero, e) > 1.6)
  assert(!reposition(g, e, 5.8, { x: 20, z: 0 }, 0.025, 'kite'))
  const before = gap(g.hero, e)
  assert(reposition(g, e, 5.8, null, 0.025, 'flank'))
  assert(Math.abs(g.hero.z) > 0)
  assert(!reposition(g, e, 1.1, null, 0.025, 'press'))
  e.hp = 50
  assert(reposition(g, e, 1.1, null, 0.025, 'press'))
  assert(gap(g.hero, e) < before)
  g.area = 1
  Object.assign(e, { range: 4, cd: 1, speed: 2 })
  const old = gap(g.hero, e)
  assert(enemyFootwork(g, e, g.hero, 0.025))
  assert(gap(g.hero, e) > old)
  e.wind = { kind: 'circle' }
  assert(!enemyFootwork(g, e, g.hero, 0.025))
  console.log('PASS melee and ranged positioning, limits for manual orders and enemy windups')
}
{
  const g = G.fresh()
  g.policy = 1
  const pref = preference(g)
  beginTrail(g, 'path')
  noteTrail(g, 'cache')
  assert(preference(g).side > pref.side)
  for (let n = 0; n < 10; n++) {
    beginTrail(g, 'path')
    noteTrail(g, 'end')
  }
  assert(preference(g).side < pref.side)
  assert.equal(g.pathMemory.length, 10)
  assert(g.pathMemory.every((m) => !('x' in m) && !('z' in m) && m.end))
  const nav = notebook({})
  recordJunction(nav, {
    key: 'start',
    x: 0,
    z: 0,
    exits: [
      { key: 'a', x: 4, z: 0, mark: 'road', onward: true },
      { key: 'b', x: 1, z: 4, mark: 'faint' },
    ],
  })
  const rand = Math.random
  Math.random = () => 0.5
  const take = (i) => {
    assert(chooseInstinct(g, i))
    return nextStep(nav, { policy: 1, preference: preference(g) }).mark
  }
  assert.equal(take(1), 'faint')
  assert.equal(take(3), 'road')
  Math.random = rand
  assert(!chooseInstinct(g, 4))
  const save = reload(g)
  assert.equal(save.instinct, 3)
  assert.deepEqual(save.pathMemory, g.pathMemory)
  assert(placePin(g, { x: 5, z: 0 }))
  const target = structuredClone(g.explore.pin)
  chooseInstinct(g, 2)
  assert.deepEqual(g.explore.pin, target)
  assert(!preference(g))
  noteTrail(g, 'cave')
  assert.deepEqual(save.pathMemory, g.pathMemory)
  for (let i = 0; i < 500 && g.explore.pin; i++) G.step(g, 0.025)
  assert(!g.explore.pin && gap(g.hero, target) < 1)
  console.log('PASS distinct reactions at the same fork, memory bounds, persistence and pin priority')
}
// Confirm the live strike calculation uses the guard, even after a reload.
for (const area of [2, 5, 8]) {
  const recorded = []
  for (const bonus of [14, 15]) {
    Math.random = seeded(35)
    const g = G.fresh('arcanist')
    G.start(g, area)
    const e = g.wild.find((e) => e.kind === 'warden')
    g.enemies = [e]
    g.wild = []
    g.phase = 'fight'
    prepare(g, e)
    Object.assign(e, {
      x: g.hero.x + 4,
      z: g.hero.z,
      stage: 2,
      hp: Math.floor(e.max * 0.5),
      cd: 9,
      special: 9,
    })
    g.stats.crit = 0
    g.stats[defenses[area].element] = bonus
    raiseGuard(g, e, G.log)
    const test = reload(g)
    G.step(test, 0.025)
    assert.equal(test.swings, 1)
    assert.equal(guardWindow(test, test.enemies[0]).open, bonus === 15)
    assert.equal(
      test.fx.some((f) => f.text === 'Guard broken'),
      bonus === 15,
    )
    recorded.push(e.hp - test.enemies[0].hp)
  }
  assert(recorded[0] > 0 && recorded[1] > recorded[0] * 1.8)
  console.log('PASS guarded and breaking hit on', defenses[area].name, ...recorded)
}
for (const i of [1, 2, 3]) {
  Math.random = seeded(24171)
  let g = G.fresh()
  G.setIdle(g, true)
  g.policy = 1
  chooseInstinct(g, i)
  let saved = false
  for (let n = 0; n < 360000 && g.phase !== 'win'; n++) {
    G.step(g, 0.025)
    if (!saved && g.area >= 2 && g.phase === 'walk') {
      g = reload(g)
      assert.equal(g.instinct, i)
      saved = true
    }
  }
  assert.equal(g.phase, 'win', JSON.stringify([g.area, g.phase, g.site, g.explore?.goal]))
  assert(saved && g.pathMemory.length > 0 && g.pathMemory.length <= 10)
  console.log('PASS', instincts[i][0], 'Chapter I', g.kills, 'enemies', g.turnSerial, 'trail decisions')
}
