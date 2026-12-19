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
import * as P from './src/paths.js'
import * as F from './src/frontier.js'
import * as T from './src/town.js'
import * as S from './src/sequences.js'
import { towns } from './src/settlements.js'
import { expeditionId, planTrip, itineraryFor } from './src/expeditions.js'
import { callings, forms } from './src/callings.js'
import { schools } from './src/skills.js'
import { rollDrop } from './src/loot.js'
import { field, gap, clear } from './src/atlas.js'
import { warning } from './src/battle.js'
function until(g, check, n = 25000) {
  for (let i = 0; i < n && !check(); i++) step(g)
  assert(check(), JSON.stringify([g.phase, g.area, g.deep?.inscription, g.log.slice(0, 2)]))
}
for (const k of callings) {
  const g = setup(k)
  assert.deepEqual(g.slots, [0])
  assert.equal(g.gear[0].weapon, forms[k][0])
  assert.equal(schools(g).length, 5)
  for (const i of [1, 2, 3, 4]) {
    const a = setup(k)
    assert(learn(a, i, 0))
    G.recalc(a)
    const e = fight(a)
    a.hero.hp = Math.ceil(a.hero.max / 2)
    cast(a, i)
    step(a, 24)
    assert(a.cds[i] > 0)
    if (k === 'ranger' && i === 1) assert(e.rooted > 0)
    if (k === 'reaver' && i === 4) assert.equal(stacks(e, 'bleed'), 2)
    if (k === 'reaver' && i === 2) assert(a.ward > 0)
  }
  const e = fight(g)
  const u = { ...e, id: ++g.seq, x: e.x + 1 }
  g.enemies.push(u)
  cast(g, 0)
  if (k === 'ranger') assert(u.hp < u.max)
  if (k === 'reaver') {
    assert.equal(u.hp, u.max)
    cast(g, 0)
    cast(g, 0)
    assert(u.hp < u.max)
  }
}
console.log('PASS four starter kits, pierce, cleave, all sixteen additional roots')
{
  let g = setup('ranger')
  for (const id of [0, 1, 2, 4, 5, 6, 7, 8]) assert(P.pick(g, id))
  assert(!P.pick(g, 3))
  assert(saveSet(g, 0))
  assert(P.pick(g, 20))
  assert(restoreSet(g, 0))
  assert(P.learned(g, 4))
  assert(!P.learned(setup('reaver'), 4))
  g = restore(g)
  assert.equal(g.archetype, 'ranger')
  assert(P.learned(g, 4))
  const all = new Set()
  for (let i = 0; i < 260; i++) {
    const it = rollDrop(g, G.item(g, 0, 4, 2))
    if (it.aspect != null) all.add(it.aspect)
  }
  assert.equal(all.size, 6)
  g.credit = 4
  g.gems = 50
  g.ore = 24
  g.gold = 1000
  assert(!G.exchange(g, 0))
  assert(!G.enchant(g, 1, 0))
  g.site = 'shop'
  g.phase = 'stop'
  g.trail = g.hero.x
  for (let i = 0; i < 3; i++) assert(G.exchange(g, 0))
  assert.equal(P.rank(g, 'trading'), 2)
  g.site = 'forge'
  for (let i = 0; i < 4; i++) g.gear[i] = G.item(g, i, 4)
  g.gear[1].locked = true
  assert(!G.enchant(g, 1, 1))
  for (const i of [0, 2, 3]) assert(G.enchant(g, i, 1))
  assert(G.enchant(g, 0, 1))
  assert(G.enchant(g, 0, 9))
  assert(!G.enchant(g, 0, 8))
  g = restore(g)
  assert(P.etched(g, 3))
  assert.equal(g.gear[0].enchant.value, 22)
  const b = fight(g)
  g.swings = 3
  cast(g, 0)
  assert(g.fx.some((x) => x.type === 'burst' && x.r === 3.75))
  console.log(
    'PASS class-specific passives, passive respec and loadouts, world-only professions, protection and six powers',
  )
}
{
  let g = setup()
  g.manual = false
  const e = fight(g)
  g.matchups = { pack: 1, elite: 2, boss: 0 }
  g.plans[1].sequence = {
    mode: 'loop',
    rows: [
      [0, 'always'],
      [1, 'always'],
      [6, 'always'],
    ],
    reserve: 3,
    hold: [1],
  }
  g.plans[1].rules[1] = 'normal'
  assert(learn(g, 1, 0))
  step(g)
  assert.equal(g.combatPlan, 1)
  assert.equal(g.chain.index, 1)
  assert.equal(g.swings, 1)
  assert(!g.cds[1])
  assert(!S.potionsAllowed(g))
  g = restore(g)
  step(g)
  assert(g.cds[1] > 0 && g.chain.index === 2)
  g.enemies[0].elite = true
  step(g)
  assert.equal(g.combatPlan, 2)
  g.enemies[0].boss = true
  step(g)
  assert.equal(g.combatPlan, null)
  assert(S.potionsAllowed(g))
  G.setManual(g, true)
  assert(!S.nextRow(g, e))
  console.log('PASS sequence order, saved step, switches, reserve, manual override')
}
{
  const g = setup()
  G.start(g, 2)
  const e = fight(g)
  // This test needs an unassigned ordinary enemy, independent of randomized patrol roles.
  Object.assign(e,{elite:false,boss:false,role:null,side:false,affix:null,styleAI:null,familyRole:null})
  g.difficulty = 1
  const u = { ...e, id: ++g.seq, hp: 5000 }
  g.enemies.unshift(u)
  F.division(g, e, g.enemies)
  assert.equal(e.familyRole, 'mender')
  assert.equal(e.max, 27600)
  F.division(g, e, g.enemies)
  assert.equal(e.max, 27600)
  step(g, 98)
  assert(u.hp > 5000)
  Object.assign(e, { kind: 'warden', hp: 16000, familyRole: null })
  step(g)
  assert.equal(e.stage, 2)
  assert(g.fronts.length === 2)
  assert(warning(g))
  const copy = restore(g)
  step(copy, 120)
  assert(!copy.fronts.length)
  e.hp = 5000
  step(g)
  assert.equal(e.stage, 3)
  console.log('PASS healer cast, tier scaling, boss phases and warning persistence')
}
{
  const g = setup()
  G.start(g, 4)
  g.seconds = 155
  F.circuit(g, G.log)
  const boss = g.wild.find((u) => u.bounty === 2)
  assert(boss)
  F.materials(g, boss, G.log)
  F.materials(g, boss, G.log)
  assert.equal(g.credit, 1)
  g.seconds += 76
  F.circuit(g, G.log)
  assert(g.wild.some((u) => u.bounty === 3))
  assert(g.calendar.epoch === 3)
  console.log('PASS recurrent roaming marks and bounty payout')
}
{
  const g = setup()
  G.start(g, 4)
  g.seconds = 149
  F.circuit(g, G.log)
  assert.equal(F.watchLeft(g), 1)
  const hunted = g.wild.filter((u) => u.bounty === 1)
  assert(hunted.length)
  const e = hunted[0],
    before = { x: e.x, z: e.z }
  for (let i = 0; i < 80; i++) {
    g.seconds = 148 + i * 0.02
    F.migrate(g, e)
  }
  assert(Math.hypot(before.x - e.x, before.z - e.z) > 0.1)
  const reload = restore(g)
  const mark = reload.wild.find((u) => u.bounty === 1)
  reload.enemies = reload.wild.filter((u) => u.bounty === 1)
  reload.wild = reload.wild.filter((u) => u.bounty !== 1)
  F.materials(reload, mark, G.log)
  assert(!reload.enemies.some((u) => u.bounty != null || u.destination))
  F.materials(reload, mark, G.log)
  assert.equal(reload.credit, 1)
  assert.equal(reload.ore, 2)
  g.seconds = 149.99
  g.wild = []
  g.enemies = [Object.assign(e, { x: g.hero.x + 1, z: g.hero.z, cd: 60, special: 60 })]
  g.phase = 'fight'
  step(g)
  assert.equal(e.bounty, undefined)
  assert.equal(e.destination, undefined)
  F.materials(g, e, G.log)
  assert(!g.credit)
  assert.equal(F.watchLeft(g), 75)
  console.log('PASS moving bounty, watch countdown, combat expiration and one payout across reload')
}
for (const reverse of [false, true]) {
  let g = setup()
  g.site = 'dungeon'
  g.phase = 'door'
  entrance(g, g.site)
  G.door(g, true)
  g.wild = []
  g.policy = 3
  g.deep.seen.hall = true
  let d = g.deep,
    p = d.inscription
  p.reverse = reverse
  const index = (i) => p.order[reverse ? 2 - i : i]
  function stand(u) {
    g.hero.x = u.x
    g.hero.z = u.z
    G.runesInHall(g, 0.025)
  }
  stand(p.pads[index(1)])
  assert.equal(p.pos, 0)
  stand(p.pads[index(0)])
  assert.equal(p.pos, 1)
  g = restore(g)
  d = g.deep
  p = d.inscription
  const before = field(g)
  stand(p.pads[index(1)])
  stand(p.pads[index(2)])
  assert(p.open)
  assert.notEqual(field(g), before)
  assert(clear(field(g), d.rooms[1], d.rooms[4]))
  console.log('PASS echo puzzle, save and shortcut', reverse)
}
{
  const g = setup('ranger')
  g.manual = false
  g.policy = 2
  g.site = 'cave'
  g.phase = 'door'
  entrance(g, g.site)
  G.door(g, true)
  g.wild = []
  g.deep.slain = true
  until(g, () => g.deep?.inscription?.open, 400)
  until(g, () => g.deep?.taken.reliquary, 500)
  console.log('PASS autonomous puzzle and reliquary')
}
{
  const t = towns[1]
  let g = G.fresh()
  g.level = 19
  g.gear[0].stats.atk += 1200
  g.gear[1].stats.def += 860
  G.start(g, t.area)
  g.contractsOpen = true
  g.atlas[t.area].seen.dungeon = true
  g.homeId = t.id
  g.settlements[t.id].unlocked = g.settlements[t.id].seen.waypoint = true
  assert(T.requestTown(g) && T.walkTown(g, 'waypoint'))
  until(g, () => g.town.open === 'waypoint')
  g.town.open = null
  assert(!planTrip(g, 'depth', 2))
  for (let i = 1; i <= 10; i++) {
    assert(planTrip(g, 'depth', i))
    assert.equal(itineraryFor(g).depth, i)
    entrance(g)
    assert(G.startContract(g, expeditionId))
    if (i === 3) g = restore(g)
    until(g, () => g.contract?.paid)
    assert.equal(g.bestDepth, i)
    if (i > 1) assert(g.bag[0].aspect != null)
    G.finishContract(g)
  }
  assert(!planTrip(g, 'depth', 11))
  console.log('PASS ten escalating depths, rewards and saved run')
}
for (const kind of ['ranger', 'reaver']) {
  Math.random = seeded(844)
  const g = G.fresh(kind)
  g.policy = 2
  g.idleQuests = true
  G.setIdle(g, true)
  until(g, () => g.phase === 'win', 510000)
  assert.equal(g.points, 0)
  assert.equal(P.balance(g), 0)
  assert(g.quests.every((q) => q === 'done'))
  console.log('PASS full Idle journey', kind, g.kills, g.downs, g.level)
}
