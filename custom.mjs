import { towns } from './src/settlements.js'
import { entrance } from './entrance-fixture.mjs'
import assert from 'node:assert/strict'
import * as G from './src/game.js'
import * as L from './src/loot.js'
import * as S from './src/skills.js'
import * as T from './src/town.js'
import * as P from './src/tactics.js'
import { surface, seeded, gap } from './src/atlas.js'
import { here } from './src/road.js'

Math.random = seeded(21)
const save = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
function until(g, test, seconds = 3600) {
  for (let i = 0; i < seconds * 40 && !test(g); i++) G.step(g, 0.025)
  assert(
    test(g),
    JSON.stringify([
      g.phase,
      g.area,
      g.site,
      g.hero.x,
      g.hero.z,
      g.hero.hp,
      g.town?.at,
      g.deep?.kind,
      g.explore.goal,
      g.downs,
      g.kills,
      g.log.slice(0, 4),
    ]),
  )
}
function valid(g) {
  const items = [
    ...g.bag,
    ...g.overflow,
    ...g.storage,
    ...g.gear,
    ...(g.partner?.gear || []),
    ...g.drops.map((p) => p.it),
  ].filter((it) => !it.empty)
  assert.equal(new Set(items.map((it) => it.id)).size, items.length)
  for (const p of [g, g.partner].filter(Boolean)) {
    assert(p.gear.every((it) => L.fits(p, it)))
    assert.equal(p.points + p.build.reduce((s, b, i) => s + S.spent(p, i), 0), g.level - 1)
  }
}
for (const kind of ['arcanist', 'vanguard']) {
  let g = G.fresh(kind)
  assert.deepEqual(g.slots, [0])
  assert(!G.recruit(g, kind))
  g.policy = 0
  G.setIdle(g, true)
  until(g, (g) => g.phase === 'win', 6000)
  valid(g)
  const goods = [...g.bag, ...g.storage, ...g.overflow]
  // Direct and Idle may equip or sell items from a random sample. Check actual
  // persisted off-class loot, then exercise every class pool independently.
  assert(goods.some(it=>it.requires&&it.requires!==kind))
  const stockGame=save(g)
  const offered=new Set()
  for(let j=0;j<200;j++)offered.add(L.rollDrop(stockGame,G.item(stockGame,0,1,2)).requires)
  for(const name of ['arcanist','vanguard','ranger','reaver'])assert(offered.has(name))
  console.log('PASS Chapter I', kind, g.level, g.kills, g.downs)
  const stored = g.storage.map((it) => it.id)
  g = save(g)
  G.advance(g)
  assert(surface(g).second)
  assert.equal(G.areaNames(g).length, 9)
  assert.deepEqual(
    stored,
    g.storage.map((it) => it.id),
  )
  const choice = 'vanguard'
  assert(G.recruit(g, choice))
  assert(!G.recruit(g, 'arcanist'))
  valid(g)
  assert(G.swapLead(g))
  assert.equal(g.heroName, 'Ash')
  assert(G.swapLead(g))
  const before = g.kills
  until(g, (g) => g.kills > before + 1)
  g = save(g)
  assert(g.partner)
  // Contract checks need a playable campaign at a safe outdoor stop.
  until(g, g=>g.area===8&&!g.town&&!g.trip&&!g.deep&&!g.outing&&!g.contract&&!g.enemies.length&&g.phase==='walk'&&!g.castle&&!g.hero.motion,7400)
  const beforeVictory=save(g)
  until(g, (g) => g.phase === 'win', 7400)
  valid(g)
  console.log('PASS Chapter II', kind, choice, g.level, g.kills, g.downs)
  assert(!T.requestTown(g))
  g=beforeVictory
  G.setIdle(g, false)
  g.homeId = 'hearthmere'
  g.settlements.hearthmere.unlocked = true
  g.settlements.hearthmere.visits++
  assert(T.requestTown(g))
  g.town.at = 'waypoint'
  g.town.target = null
  g.town.queue = []
  const prior = JSON.stringify([g.quests, g.atlas[8].claimed, g.area])
  for (const id of [0, 1]) {
    entrance(g, id ? 'dungeon' : 'cave')
    assert(G.startContract(g, id))
    // Idle may have sold every spare before the trip. Bring a known item
    // so the test always exercises drop, save and recovery at the waypoint.
    if (!g.bag.length) G.stash(g, G.item(g, 2, 2))
    const dropped = g.bag[0].id
    assert(L.dropGear(g, 0))
    for (let i = 0; i < 30; i++) G.step(g, 0.025)
    g = save(g)
    until(g, (g) => !g.contract, 400)
    assert(g.storage.some((it) => it.id === dropped))
    assert.equal(g.contractWins, id + 1)
    assert(!g.town && !g.deep)
    assert.equal(JSON.stringify([g.quests, g.atlas[8].claimed, g.area]), prior)
    valid(g)
  }
  entrance(g, 'cave')
  assert(G.startContract(g, 0))
  G.finishContract(g, false)
  assert.equal(g.contractWins, 2)
  g.idle = true
  g.contractRisk = 1
  entrance(g, 'dungeon')
  assert(!G.startContract(g, 1))
  entrance(g, 'cave')
  assert(G.startContract(g, 0))
  while (g.bag.length < 80) g.bag.push(G.item(g, 3))
  until(g, (g) => !g.contract, 400)
  assert.equal(g.contractWins, 3)
  assert(g.town && !g.deep && g.town.reason.what === 'full')
  assert(g.town.queue.includes('stash') || g.town.target === 'stash')
  valid(g)
  console.log('PASS contracts restored campaign, Idle risk cap and full pack')
}

import { pool, role, tether, telegraph, warning } from './src/battle.js'
{
  let g = G.fresh()
  g.level = 5
  g.points = 4
  const first = g.wild[0],
    second = g.wild[1]
  first.hp = 10
  second.hp = 50
  role(second, 'lantern')
  g.enemies = [first, second]
  g.wild = []
  P.applyPlan(g, 1)
  assert.equal(P.focus(g, g.enemies), second)
  tether(g)
  assert.equal(first.protectedBy, second.id)
  const p = P.plan(g)
  p.priority = 'weak'
  assert.equal(P.focus(g, g.enemies), first)
  p.rules[4] = 'warning'
  assert(!P.permits(g, 4, true, null))
  role(first, 'burrow')
  first.wind = telegraph(first, g.hero)
  assert(P.permits(g, 4, false, warning(g)))
  p.rules[2] = 'off'
  assert(!P.permits(g, 2, true))
  assert.equal(G.changeClass, undefined)
  g.enemies = []
  assert(S.learn(g, 1, 0) && S.learn(g, 1, 1))
  g.cds[1] = 3
  // Older saves can still carry an inactive class record. It must stay dormant.
  g.classBook = { arcanist: { slots: [0], plans: structuredClone(g.plans) } }
  const gear=g.gear.map(it=>it.id)
  g=save(g)
  assert.equal(g.archetype,'vanguard')
  assert.deepEqual(g.gear.map(it=>it.id),gear)
  assert.equal(g.build[1].path, 0)
  assert.equal(P.plan(g).priority, 'weak')
  assert.equal(g.cds[1], 3)
  assert.equal(g.points, 2)
  valid(g)
  for(const kind of ['vanguard','arcanist','ranger','reaver']) {
    let hero=G.fresh(kind)
    G.setIdle(hero,true)
    hero=save(hero)
    assert.equal(hero.archetype,kind)
    assert.equal(hero.hero.archetype,kind)
    G.setIdle(hero,false)
    hero.phase='win'
    G.advance(hero)
    const other=kind==='ranger'?'reaver':'ranger'
    assert(G.recruit(hero,other))
    assert(!G.recruit(hero,kind))
    assert(G.swapLead(hero))
    hero=save(hero)
    assert.equal(hero.archetype,other)
    assert.equal(hero.partner.archetype,kind)
    assert(G.swapLead(hero))
    assert.equal(hero.archetype,kind)
    assert.equal(hero.partner.archetype,other)
    G.retry(hero)
    assert.equal(hero.archetype,kind)
  }
  console.log('PASS class builds, cooldowns, plans, roles and warning conditions')
}
{
  let g = G.fresh()
  const spare = L.stamp(G.item(g, 0, 4, 20), 'comet')
  g.bag.unshift(spare)
  G.setIdle(g, true)
  assert(g.bag.some((it) => it.id === spare.id))
  assert(!G.equipFromPack(g, g.bag.indexOf(spare)))
  G.setIdle(g, false)
  g.homeId = 'hearthmere'
  g.settlements.hearthmere.unlocked = true
  g.settlements.hearthmere.visits++
  assert(T.requestTown(g))
  g.town.at = 'stash'
  g.town.target = null
  spare.locked = true
  assert(!L.dropGear(g, g.bag.indexOf(spare)))
  assert(T.storeItems(g, 'deposit', g.bag.indexOf(spare)))
  g = save(g)
  assert(g.storage[0].locked)
  g.town.id = 'kilnreach'
  g.settlements.kilnreach.unlocked = true
  assert(T.storeItems(g, 'withdraw', 0))
  assert.equal(g.bag[0].id, spare.id)
  g.bag[0].locked = false
  assert(L.dropGear(g, 0))
  g = save(g)
  assert(L.pickup(g, spare.id))
  assert(!L.pickup(g, spare.id))
  g.town.at = 'forge'
  // The weapon itself may grant attack in addition to its rolled stats.
  const beforeSocket = L.allStats(g.gear[0]).atk
  assert(L.socket(g, 0, 1))
  assert.equal(L.allStats(g.gear[0]).atk, beforeSocket + 6)
  assert(L.socket(g, 0, -1))
  assert.equal(L.allStats(g.gear[0]).atk, beforeSocket)
  assert.equal(g.stones[1], 1)
  g.settlements.hearthmere.jobs[0] = 'done'
  assert(G.decideTown(g, towns[0], 'crossing'))
  assert(!G.decideTown(g, towns[0], 'supply'))
  assert(surface(save(g)).ferry)
  g.town = null
  g.phase = 'win'
  G.advance(g)
  assert(G.recruit(g, 'arcanist'))
  assert.notEqual(g.partner.gear[0].id, spare.id)
  assert.deepEqual(g.partner.slots, [0])
  assert.equal(g.partner.points, g.level - 1)
  assert(
    G.equipFromPack(
      g,
      g.bag.findIndex((it) => it.id === spare.id),
      true,
    ),
  )
  assert.equal(g.partner.gear[0].id, spare.id)
  valid(g)
  g.phase = 'win'
  G.advance(g)
  valid(g)
  console.log(
    'PASS off-class savings, locks, global chest, ally gear, recovery, forge, crossing and repeat expedition',
  )
}
{
  const g = G.fresh('arcanist')
  g.level = 6
  g.points = 5
  assert(S.learn(g, 2, 0))
  assert(S.learn(g, 1, 0))
  assert(S.learn(g, 3, 0))
  Object.assign(g.hero, { x: pool.x - 1, z: pool.z })
  const foe = g.wild.at(0)
  Object.assign(foe, { x: pool.x + 1, z: pool.z, hp: 999, max: 999 })
  g.wild = []
  g.enemies = [foe]
  g.phase = 'fight'
  P.plan(g).rules.fill('off')
  G.step(g, 0.025)
  assert.equal(foe.hp, 999)
  G.setManual(g, true)
  G.selectTarget(g, foe.id)
  assert.equal(G.castSkill(g, 1), '')
  G.step(g, 0.025)
  assert(g.poolTime > 0 && foe.hp < 999)
  assert.equal(G.castSkill(g, 2), '')
  G.step(g, 0.025)
  assert(g.cds[1] > 0)
  g.hero.hp = 40
  assert.equal(G.castSkill(g, 3), '')
  G.step(g, 0.025)
  assert(g.hero.hp > 40)
  const s = save(g)
  for (let i = 0; i < 85; i++) G.step(s, 0.025)
  assert.equal(s.poolTime, 0)
  console.log('PASS manual spells bypass Auto rules and charged water expires after reload')
}
