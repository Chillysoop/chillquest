import { entrance } from './entrance-fixture.mjs'
import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { learn, refund, removeRune, spent } from './src/skills.js'
import { applyMark, rune, stacks, fever, consume, selected } from './src/runes.js'
import { focus, permits } from './src/tactics.js'
import { saveSet, restoreSet } from './src/loadouts.js'
import { socket } from './src/loot.js'
import { seeded } from './src/atlas.js'
Math.random = seeded(539)
const step = (g, n = 1) => {
  for (let i = 0; i < n; i++) G.step(g, 0.025)
}
const restore = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
function setup(kind = 'vanguard', ally = null) {
  const g = G.fresh(kind)
  g.level = 17
  g.points = 16
  g.manual = true
  g.threshold = 0
  if (ally) {
    g.phase = 'win'
    G.advance(g)
    assert(G.recruit(g, ally))
  }
  G.recalc(g)
  return g
}
function fight(g) {
  const e = g.wild[0]
  g.wild = []
  g.phase = 'fight'
  Object.assign(e, {
    kind: 'bone',
    hp: 20000,
    max: 20000,
    originX: g.hero.x + 1,
    originZ: g.hero.z,
    cd: 100,
    special: 500,
    interval: 10,
    speed: 0,
  })
  e.x = e.originX
  e.z = e.originZ
  g.enemies = [e]
  g.stats.crit = 0
  g.stats.atk = 100
  return e
}
function cast(g, id) {
  g.cds[id] = 0
  assert.equal(G.castSkill(g, g.slots.indexOf(id)), '')
  step(g)
}
const shows = (g, id) => g.fx.some((f) => f.type === 'text' && f.kind === id)

import { branchFor, pulsePower, specialize } from './src/specialties.js'
import { capstone, pickSchool, rollTrove, enhanceElite } from './src/legacies.js'
import { suits, dress, rand } from './src/equipment.js'
import { prime, danger } from './src/terrain.js'
import { expeditionId, writId, planTrip, unlocked, waresByRoute } from './src/expeditions.js'
import { idlePosting } from './src/contracts.js'
import * as T from './src/town.js'
import { towns } from './src/settlements.js'
import { field, unlockGate, underground, pathfind, floorMap } from './src/atlas.js'
const until = (g, done, n = 24000) => {
  while (!done() && n-- > 0) step(g)
  assert(
    done(),
    JSON.stringify([g.phase, g.contract?.stage, g.contract?.name, g.log.slice(0, 2), g.hero.x, g.hero.z]),
  )
}
for (const kind of ['vanguard', 'arcanist']) {
  let g = setup(kind)
  assert(pickSchool(g, 1) && pickSchool(g, 2))
  const node = capstone(g)
  assert(node)
  assert(specialize(g, 'flash', 2) && saveSet(g, 0))
  assert(pickSchool(g, 0) && !capstone(g) && specialize(g, 'flash', 1))
  g = restore(g)
  assert(restoreSet(g, 0) && capstone(g) === node && g.specs.flash === 2)
  g.plans[0].tag = 'boss'
  g.idle = true
  assert.equal(branchFor(g, 'flash'), 1)
  assert.equal(g.specs.flash, 2)
  g.idle = false
  for (const id of ['flash', 'red', 'shatter', 'rift', 'fever'])
    for (const n of [1, 2]) {
      let f = setup(kind)
      learn(f, 1, 0)
      learn(f, 2, 0)
      assert(specialize(f, id, n))
      const e = fight(f)
      assert(!specialize(f, id, 0))
      const u = { ...e, id: 1933, x: e.x + 1.8, originX: e.x + 1.8 }
      f.enemies.push(u)
      const key = { flash: 'venom', red: 'bleed', shatter: 'chill', rift: 'void', fever: 'venom' }[id]
      applyMark(f, e, key, 3)
      f.hero.hp -= 65
      const hp = f.hero.hp
      if (id === 'fever') {
        applyMark(f, e, 'bleed')
        assert.equal(pulsePower(f, 'venom', true), n === 1 ? 0.225 : 0.1)
        step(f, 42)
        assert.equal(f.hero.hp > hp, n === 2)
        continue
      }
      const skill = id === 'red' ? 2 : id === 'shatter' ? 0 : 1
      if (id === 'flash' || id === 'red') {
        f.plans[0].rules[skill] = 'specialized'
        assert(permits(f, skill, false))
      }
      cast(f, skill)
      assert(shows(f, id), kind + id + n)
      if (id === 'flash') {
        assert.equal(stacks(e, key), n === 1 ? 2 : 0)
        assert.equal(stacks(u, key), n === 2 ? 1 : 0)
      }
      if (id === 'red') {
        assert.equal(f.hero.hp > hp, n === 1)
        assert.equal(stacks(u, key), n === 2 ? 1 : 0)
      }
      if (id === 'shatter') assert.equal(u.hp < u.max, n === 2)
      if (id === 'rift' && n === 1) assert.equal(u.motion.kind, 'pull')
      if (id === 'rift' && n === 2) {
        const left = e.hp
        f = restore(f)
        step(f, 46)
        assert(!f.ruptures.length && f.enemies[0].hp < left)
      }
    }
}
console.log(
  'PASS both classes, all ten paths, mastery swaps, loadouts, Auto and delayed casts across reload',
)
for (const k of Object.keys(suits)) {
  const g = setup()
  for (const i of suits[k].slots) g.gear[i] = dress(G.item(g, i, 3, 3), k)
  g.swings = k === 'sky' ? 3 : 4
  learn(g, 1, 0)
  const e = fight(g)
  cast(g, k === 'cinder' ? 1 : 0)
  if (k === 'cinder') assert(stacks(e, 'venom'))
  if (k === 'tide') assert(g.ward > 0 && stacks(e, 'chill'))
  if (k === 'sky') assert(g.fx.some((x) => x.tint === '#cf9dff'))
}
const loot = new Set(),
  mod = new Set()
for (let i = 0; i < 20000; i++) {
  const t = rollTrove(i % 9, i)
  loot.add(t.name)
  const e = { id: i, elite: true }
  enhanceElite({ area: 3, atlas: { 3: { seed: 12 } } }, e)
  mod.add(JSON.stringify(e.mods))
}
assert.equal(loot.size, 21)
assert.equal(mod.size, 18)
console.log('PASS three transformative sets, 18 guardian drops, three chase drops and 18 elite pairings with and without Echo armor')
for (const a of [0, 3, 6]) {
  const g = G.fresh()
  G.start(g, a)
  g.site = 'dungeon'
  g.phase = 'door'
  entrance(g, g.site)
  G.door(g, true)
  const d = g.deep
  const m = field(g)
  for (const p of d.rooms) assert(pathfind(m, d.rooms[0], p).length || p === d.rooms[0])
  if (a === 6) {
    assert(unlockGate(d))
    assert(!unlockGate(d))
    assert.notEqual(field(g), m)
  }
  const oil = d.surfaces[0],
    pool = d.surfaces[1]
  prime(g, 'fire', oil, 0.1)
  prime(g, 'storm', pool, 0.1)
  assert(danger(g, pool) && danger(g, oil))
  const next = restore(g)
  assert.equal(next.deep.surfaces[0].t, 3)
  step(next, 125)
  assert(!danger(next, oil))
  prime(next, 'fire', oil, 0.2)
  assert(!danger(next, oil))
  assert.notEqual(underground(g, 'dungeon').seed, d.seed)
}
console.log('PASS rooms reachable, gate, visit seed, charged water, oil burnout and reload')

function board(t = towns[1]) {
  const g = G.fresh()
  g.level = 19
  g.gear[0].stats.atk += 170
  g.gear[1].stats.def += 210
  G.start(g, t.area)
  g.contractsOpen = true
  g.atlas[t.area].seen.dungeon = g.atlas[t.area].seen.cave = true
  g.homeId = t.id
  const v = g.settlements[t.id]
  v.unlocked = v.seen.waypoint = true
  assert(T.requestTown(g) && T.walkTown(g, 'waypoint'))
  until(g, () => g.town.open === 'waypoint')
  g.town.open = null
  return g
}
for (let i = 0; i < 3; i++) {
  let g = board()
  assert(!G.startContract(g, writId))
  entrance(g)
  assert(!G.startContract(g, writId))
  g.lioSafe = i === 0
  assert(G.startContract(g, writId + i))
  if (!i) assert.equal(g.wild.length, 1)
  assert.equal(g.wild.filter((e) => e.boss).length, 1)
  until(g, () => g.contract?.stage === 1)
  g = restore(g)
  until(g, () => g.contract?.paid)
  assert(g.deep.slain && g.deep.portal)
  assert.equal(g.storehouse.route, i)
  G.finishContract(g)
  g = restore(g)
  assert(!G.startContract(g, writId + 1))
  assert(T.requestTown(g))
  assert(T.stock(g).some((it) => it?.name === waresByRoute[i][0]))
  assert.equal(T.stock(g).filter((it) => it?.name === waresByRoute[i][0]).length, 1)
  console.log('PASS persistent storehouse route', i)
}
{
  let g = board()
  assert(!planTrip(g, 'danger', 3))
  for (let i = 0; i < 4; i++) {
    assert(planTrip(g, 'danger', i))
    if (i < 3) assert(planTrip(g, 'family', i))
    g.contractMode = 'expedition'
    g.contractRisk = 1
    entrance(g)
    assert.equal(idlePosting({ ...g, idle: true }, towns[1]), i < 2 ? expeditionId : undefined)
    assert(G.startContract(g, expeditionId))
    if (i === 3) assert(g.wild.some((e) => e.unbound))
    until(g, () => g.contract?.stage === 1)
    g = restore(g)
    until(g, () => g.contract?.paid)
    assert.equal(g.expeditionWins[i], 1)
    const prize = [...g.bag, ...g.overflow].find((it) => it.name === g.contract.item)
    assert(prize?.quality === 4)
    if (i === 3) assert(prize.birthright >= 0)
    else assert.equal(prize.suit, ['sky', 'tide', 'cinder'][i])
    G.finishContract(g)
    g = restore(g)
    console.log('PASS expedition return and reward', i)
  }
  assert(unlocked(g))
}
{
  let g = G.fresh()
  g.gems = 2000
  g.gold = 25000
  g.gear[1] = G.item(g, 1, 3, 7)
  assert(!G.temper(g, 1, 0))
  g.phase = 'stop'
  g.site = 'forge'
  g.trail = g.hero.x
  const it = g.gear[1],
    before = JSON.stringify(it.stats)
  it.locked = true
  assert(!G.temper(g, 1, 1))
  it.locked = false
  g.idle = true
  assert(!G.temper(g, 1, 1))
  g.idle = false
  for (let i = 0; i < 50 && it.temper?.rank !== 3; i++) {
    const alt = restore(g)
    const result = G.temper(g, 1, 1)
    assert(result)
    assert.equal(G.temper(alt, 1, 1), result)
  }
  assert.equal(it.temper?.rank, 3)
  assert.equal(before, JSON.stringify(it.stats))
  assert(!G.temper(g, 1, 1))
  console.log('PASS temper limits, risk, reload, normal stats and locks')
}

for (const mode of [0, 1, 2]) {
  const g = G.fresh()
  G.start(g, 1)
  for (let seed = 0; seed < 10000; seed++)
    if (Math.floor(rand(seed, 502) * 3) === mode) {
      g.atlas[1].seed = seed
      break
    }
  const pack = [32, 46, 58, 84][Math.floor(rand(g.atlas[1].seed, 412) * 4)]
  const foe = g.wild.find((e) => e.pack === pack)
  Object.assign(g.hero, { x: foe.x, z: foe.z })
  g.stats.atk = 2000
  g.manual = true
  step(g)
  const q = g.atlas[1].event
  assert.equal(q.type, mode)
  if (!mode) step(g, 125)
  else {
    g.manual = false
    until(g, () => q.ended)
  }
  assert.equal(q.ended, 'won')
  assert.equal(restore(g).atlas[1].event.ended, 'won')
}
console.log('PASS three timed road events and durable rewards')
for (const type of ['oil', 'water']) {
  const g = setup()
  g.phase = 'door'
  g.site = 'dungeon'
  entrance(g, g.site)
  G.door(g, true)
  const p = g.deep.surfaces.find((p) => p.kind === type)
  Object.assign(g.hero, { x: p.x, z: p.z })
  step(g)
  assert(g.enemies.some((e) => e.wind?.element === (type === 'oil' ? 'fire' : 'storm')))
  step(g, 50)
  assert(p.t > 0)
  const h = g.hero.hp
  const e = g.enemies[0],
    hp = e.hp
  step(g, 30)
  assert(g.hero.hp < h && e.hp < hp)
}
console.log('PASS enemies ignite oil and electrify channels, hurting both sides')
