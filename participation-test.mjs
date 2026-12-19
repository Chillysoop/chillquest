import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { modes, choices, style, options } from './src/participation.js'
import { catalog, newest, writeSlot, readSlot, erase, free, storageKey } from './src/library.js'
import { seeded } from './src/atlas.js'
import { decision } from './src/decisions.js'
import { here } from './src/road.js'
const reload = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
Math.random = seeded(441)
assert.deepEqual(G.speeds, [0.5, 1, 2, 3])
assert(!options.some(([key]) => key === 'pace'))
for (const id of ['active', 'chill']) {
  let g = G.fresh()
  for (const speed of G.speeds) {
    assert(G.setSpeed(g, speed))
    assert(G.participate(g, id, modes[id].settings))
    assert.equal(G.pace(g), speed)
    G.quickIdle(g)
    assert(g.idle)
    assert.equal(G.pace(g), speed)
    const changed = speed === 1 ? 0.5 : 1
    assert(G.setSpeed(g, changed))
    g = reload(g)
    assert(g.idle)
    assert.equal(G.pace(g), changed)
    G.quickIdle(g)
    assert(!g.idle)
    assert.equal(G.pace(g), changed)
    assert.deepEqual(choices(g), modes[id].settings)
    assert.equal(style(g), id)
    assert(!G.setSpeed(g, 0))
    assert.equal(G.pace(g), changed)
  }
}
{
  const g = G.fresh()
  G.participate(g, 'idle', modes.idle.settings)
  g.styles.idle.pace = g.idlePace = 0.5
  const saved = reload(g)
  assert.equal(G.pace(saved), 0.5)
  assert(!('idlePace' in saved || 'pace' in saved.styles.idle))
  G.quickIdle(saved)
  assert.equal(G.pace(saved), 0.5)
  assert.equal(G.pace(reload({...g, idle:false, speed:3})), 3)
  assert.equal(G.pace(reload({...g, idlePace:0, speed:0})), 1)
}
console.log('PASS independent speed, Idle, control restoration and legacy saves')
let combinations = 0
for (const [id, mode] of Object.entries(modes)) {
  let g = G.fresh('ranger')
  for (const [key, , labels, values] of options)
    for (const value of values || labels.map((_, i) => i)) {
      const p = { ...mode.settings, [key]: value }
      assert(G.participate(g, id, p))
      g = reload(g)
      assert.deepEqual(choices(g), p)
      assert.equal(style(g), id)
      assert.equal(G.pace(g), 1)
      assert.equal(g.manual, !!p.combat)
      if (!g.idle) {
        G.quickIdle(g)
        assert(g.idle)
        g = reload(g)
        G.quickIdle(g)
        assert.deepEqual(choices(g), p)
        assert.equal(style(g), id)
      }
      combinations++
    }
}
console.log('PASS', combinations, 'preset and control combinations including reload and quick switch')
const chill = modes.chill.settings
const until = (g, f) => {
  for (let i = 0; i < 30000 && !f(); i++) if (!G.playStep(g, 0.025)) break
  assert(f(), JSON.stringify([g.phase, decision(g), g.level, g.site]))
}
{
  Math.random = seeded(441)
  const g = G.fresh()
  const initial = structuredClone(g.gear)
  assert(G.participate(g, 'chill', { ...chill, skills: 1 }))
  until(g, () => decision(g) === 'level')
  assert.deepEqual(g.gear, initial)
  assert.equal(g.points, 0)
  assert.equal(g.level, 2)
  assert.equal(g.stats.trained, 1)
  const prior = JSON.stringify(g)
  assert(!G.participate(g, 'active', { ...chill, combat: 2 }))
  assert.equal(JSON.stringify(g), prior)
  assert(
    G.participate(g, 'idle', { ...chill, quests: 1, doors: 1, rewards: 1, levels: 1, trade: 0, skills: 1 }),
  )
  until(g, () => decision(g) === 'stop')
  assert(here(g, 'shop'))
  const locked = g.bag[0]
  locked.locked = true
  const gold = g.gold
  const build = structuredClone(g.gear)
  G.participate(g, 'chill', { ...chill, trade: 1 })
  assert(g.handled && !decision(g))
  assert.notEqual(g.gold, gold)
  assert(g.bag.includes(locked))
  assert.deepEqual(g.gear, build)
  const after = g.gold
  G.participate(g, 'chill', { ...chill, trade: 1 })
  assert.equal(g.gold, after)
  console.log(
    'PASS independent automatic training, level pause, auto shop, gear control, lock and safe reapplication',
  )
}
{
  Math.random = seeded(17)
  let g = G.fresh()
  const setting = { ...chill, gear: 1, quests: 2, doors: 1, levels: 1, rewards: 1, trade: 2 }
  assert(G.participate(g, 'chill', setting))
  assert.equal(g.gold, 120)
  assert(g.gear.some((it) => it.quality > 0))
  until(g, () => g.level === 2)
  assert.equal(g.points, 1)
  assert.deepEqual(g.slots, [0])
  assert(!decision(g))
  // Automatic retry is independent of who controls combat or skill selection.
  g.phase = 'dead'
  g.hero.hp = 0
  assert(G.participate(g, 'active', { ...modes.active.settings, retry: 1 }))
  g = reload(g)
  until(g, () => g.phase === 'walk')
  assert(g.hero.hp > 0 && g.manual && g.policy === 3 && !g.idle)
  assert.deepEqual(g.slots, [0])
  console.log('PASS gear automation alone, manual skills, keep going, retry with manual combat')
}
{
  const data = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key) => data.get(key) ?? null,
      setItem: (key, v) => data.set(key, v),
      removeItem: (key) => data.delete(key),
    },
  })
  const g = G.fresh('arcanist')
  data.set(storageKey(1), JSON.stringify(g))
  data.set(storageKey(2), 'incomplete')
  assert.equal(newest(catalog()).id, 1)
  assert.equal(free(catalog()).id, 3)
  assert(!writeSlot(2, g, true))
  assert(!writeSlot(1, g, true))
  assert(readSlot(2).damaged)
  assert(writeSlot(3, g, true))
  assert.equal(newest(catalog()).id, 3)
  assert.equal(readSlot(1).data.archetype, 'arcanist')
  assert(erase(2))
  assert.equal(free(catalog()).id, 2)
  assert.equal(readSlot(0), null)
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() {
      throw Error('storage unavailable')
    },
  })
  assert(!writeSlot(2, g))
  assert(!erase(2))
  assert(catalog().every((s) => s.unavailable))
  delete globalThis.localStorage
  console.log('PASS single-save import, recoverable storage failures and isolated slots')
}
