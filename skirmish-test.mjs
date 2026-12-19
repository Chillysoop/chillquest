import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { seeded, gap, field } from './src/atlas.js'
import { prepare } from './src/pressure.js'
import { assignStyle } from './src/skirmish.js'
import { warning } from './src/battle.js'

Math.random = seeded(631)
const reload = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
const tick = (g, frames) => {
  for (let i = 0; i < frames; i++) G.step(g, 0.025)
}
function duel(kind, range, d) {
  const g = G.fresh()
  const e = {
    ...g.wild[0],
    kind,
    range,
    pack: 58,
    cd: 0,
    solitary: true,
    speed: 1.45,
    size: 0.84,
    hp: 300,
    max: 300,
    dmg: 14,
    special: 999,
    interval: 1.55,
    x: g.hero.x + d,
    z: g.hero.z,
    originX: g.hero.x + d,
    originZ: g.hero.z,
  }
  assignStyle(g, e)
  g.wild = []
  g.enemies = [e]
  g.phase = 'fight'
  G.setManual(g, true)
  return [g, e]
}
{
  const [g, e] = duel('wisp', 5.6, 4)
  const hp = g.hero.hp
  tick(g, 20)
  assert(g.fronts[0].from.x < g.hero.x + 4 && g.fronts[0].from.x > g.hero.x)
  assert(warning(g).wind.missile)
  const saved = reload(g)
  saved.hero.z += 1.8
  assert(!warning(saved))
  tick(saved, 34)
  tick(g, 34)
  assert.equal(saved.hero.hp, hp)
  assert(g.hero.hp < hp && !g.fronts.length)
  assert(gap(g.hero, e) > 4.1)
  console.log('PASS quill kites, telegraphs a lane and hits only a hero still in its path after reload')
}
{
  const [g, e] = duel('imp', 1.68, 1.6)
  tick(g, 1)
  const hp = g.hero.hp
  assert(hp < g.hero.max && e.rebounding)
  tick(g, 29)
  assert(gap(e, g.hero) > 3)
  tick(g, 55)
  assert(g.hero.hp < hp)
  console.log('PASS runner strikes, disengages, and closes to strike again')
}
{
  const [g] = duel('slime', 1.42, 3.8)
  tick(g, 10)
  assert(g.enemies[0].wind.hatch && !warning(g))
  const saved = reload(g)
  tick(saved, 31)
  const mites = saved.enemies.filter((e) => e.styleAI === 'mite')
  assert.equal(mites.length, 3)
  assert(mites.every((e) => field(saved).free(e.x, e.z)))
  assert.equal(new Set(mites.map((e) => e.id)).size, 3)
  saved.enemies = [mites[0]]
  Object.assign(mites[0], { hp: 1, x: saved.hero.x + 1, z: saved.hero.z })
  const before = [saved.kills, saved.xp, saved.gold, saved.bag.length]
  G.setManual(saved, false)
  tick(saved, 4)
  assert.equal(saved.enemies.length, 0)
  assert.deepEqual([saved.kills, saved.xp, saved.gold, saved.bag.length], before)
  console.log('PASS hatch survives a reload, makes three mobile adds and grants no extra rewards')
}
{
  const [g, e] = duel('bone', 1.72, 2.6)
  e.speed = 0
  for (let i = 0; i < 4; i++) g.enemies.push({ ...e, id: ++g.seq })
  tick(g, 30)
  for (const a of g.enemies)
    for (const b of g.enemies) if (a !== b) assert(gap(a, b) > (a.size + b.size) * 0.8)
  console.log('PASS five coincident enemies resolve into separate bodies')
}
{
  const g = G.fresh()
  G.start(g, 4)
  const e = g.wild.find((u) => u.pack === 84 && !u.boss)
  const base = structuredClone(e)
  prepare({ ...g, mode: 'active' }, base)
  prepare(g, e)
  const tuned = structuredClone(e)
  assert(e.dmg > base.dmg && e.max > base.max)
  prepare({ ...g, level: 30, downs: 17 }, e)
  assert.deepEqual(e, tuned)
  prepare({ ...g, idle: true }, e)
  assert.equal(e.max, base.max)
  assert(Math.abs(e.dmg - base.dmg) < 0.0001)
  console.log('PASS Chill patrol budgets are fixed by district, reversible, and never stack')
}
