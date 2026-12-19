import { entrance } from './entrance-fixture.mjs'
import assert from 'node:assert/strict'
import * as G from './src/game.js'
import * as T from './src/town.js'
import { towns } from './src/settlements.js'
import { here } from './src/road.js'
import { seeded, site } from './src/atlas.js'
import { objective, recordFor, idlePosting, terms } from './src/contracts.js'
import { order, CLICK, travelStyle } from './src/scout.js'
const save = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
function until(g, fn, limit = 25000) {
  for (let i = 0; i < limit && !fn() && g.phase !== 'dead'; i++) G.step(g, 0.025)
  assert(
    fn(),
    JSON.stringify([
      g.phase,
      g.area,
      g.contract?.stage,
      g.contract?.point,
      g.contract?.proof,
      g.town?.target,
      g.town?.at,
      g.hero.x,
      g.hero.z,
      g.explore.goal,
      g.wild.map((e) => e.pack),
      g.log.slice(0, 2),
    ]),
  )
}
function client(t) {
  let g = G.fresh()
  g.level = 14
  g.points = 13
  g.gear[0].stats.atk += 110
  g.gear[1].stats.def += 140
  G.recalc(g)
  G.start(g, t.area)
  g.homeId = t.id
  const v = g.settlements[t.id]
  v.unlocked = v.seen.waypoint = true
  assert(T.requestTown(g))
  assert(!G.startContract(g, 2))
  assert(T.walkTown(g, 'waypoint'))
  until(g, () => here(g, 'waypoint'))
  g.town.open = null
  g.policy = 1
  return g
}
function start(g, id) {
  assert(G.startContract(g, id))
  assert(!G.startContract(g, id))
  g = save(g)
  until(g, () => !!g.contract)
  return g
}
Math.random = seeded(827)
for (const t of towns) {
  let g = client(t)
  assert(!G.startContract(g, 0))
  assert(!G.startContract(g, 1))
  const prior = JSON.stringify([g.quests, g.area, g.atlas[g.area].claimed, g.explore])
  for (const id of [2, 3]) {
    g.hunt = { kind: 'arcanist', slot: 0 }
    g = start(g, id)
    assert.equal(g.contract.townId, t.id)
    assert(!T.requestTown(g))
    until(g, () => g.contract.stage === 1)
    g = save(g)
    const target = objective(g)
    G.finishContract(g)
    assert(!G.startContract(g, id))
    until(g, () => here(g, 'waypoint'))
    g.town.open = null
    g.hunt = null
    g = start(save(g), id)
    assert.equal(g.contract.stage, 1)
    assert.deepEqual(objective(g), target)
    until(g, () => g.contract.stage === 2)
    g = save(g)
    if (id === 3) {
      until(g, () => g.phase === 'fight')
      assert(g.enemies.some((e) => e.bounty && e.affix))
      g = save(g)
    }
    until(g, () => g.contract.stage === 3)
    if (id === 3) assert(g.contract.proof)
    else assert.equal(g.contract.checked, g.contract.buried)
    until(g, () => g.contract?.paid)
    const paid = recordFor(g, t, id)
    assert(paid.paid)
    const it = g.bag.find((i) => i.name === paid.item)
    assert(it)
    if (id === 2) assert(it.hunted && it.slot === 0 && it.requires === g.archetype)
    else assert.equal(it.stone, t.region)
    const state = JSON.stringify([g.gold, g.gems, g.bag, g.xp])
    g = save(g)
    until(g, () => !g.contract && here(g, 'waypoint'))
    assert.equal(JSON.stringify([g.gold, g.gems, g.bag, g.xp]), state)
    assert(!G.startContract(g, id))
    g.town.open = null
    assert.equal(JSON.stringify([g.quests, g.area, g.atlas[t.area].claimed, g.explore]), prior)
  }
  assert.equal(g.contractWins, 2)
  console.log(
    'PASS',
    t.name,
    'both hunts, saved trail, fixed reward, named elite, return and no duplicate payout',
  )
}
{
  let g = client(towns[0])
  g.contractsOpen = true
  assert(!G.startContract(g, 0) && !G.startContract(g, 1))
  for (const id of [0, 1]) {
    entrance(g, id ? 'dungeon' : 'cave')
    g = start(g, id)
    for (let i = 0; i < 4; i++) {
      assert.equal(g.contract.stage, i)
      g = save(g)
      until(g, () => g.contract?.paid || g.contract?.stage > i)
    }
    until(g, () => !g.contract)
    assert.equal(g.contractWins, id + 1)
    assert(!g.town && !g.deep)
  }
  console.log('PASS both vault contracts require four ordered objectives')
}
{
  let g = client(towns[1])
  g = start(g, 3)
  until(g, () => g.contract.stage === 1)
  g.hero.hp = 0
  g.phase = 'dead'
  g = save(g)
  G.retry(g)
  assert(!g.contract && g.hero.hp > 0)
  until(g, () => here(g, 'waypoint'))
  assert.equal(recordFor(g, towns[1], 3).stage, 1)
  assert(!g.contractWins)
  g.town.open = null
  g = start(g, 3)
  assert.equal(g.contract.stage, 1)
  travelStyle(g, CLICK)
  for (let i = 1; i <= 3; i++) {
    until(g, () => g.phase === 'walk')
    const target = objective(g)
    assert(order(g, target))
    until(g, () => g.contract?.paid || g.contract?.stage > i)
  }
  assert.equal(g.contractWins, 1)
  console.log('PASS defeat pauses bounty and Click orders can finish it')
}
{
  let g = client(towns[0])
  const t = towns[0]
  assert.equal(idlePosting(g, t), undefined)
  g.contractMode = 'bounty'
  g.contractRisk = 1
  assert.equal(idlePosting(g, t), undefined)
  g.contractRisk = 2
  assert.equal(idlePosting(g, t), 3)
  g.idle = true
  g = start(g, 3)
  until(g, () => !g.contract)
  assert.equal(g.contractWins, 1)
  assert.equal(idlePosting(g, t), undefined)
  console.log('PASS Idle selection and one attempt per journey')
}

{
  let g = client(towns[0])
  const t = towns[0]
  const town = g.settlements[t.id]
  town.earned = true
  const offer = terms(g, t, 3)
  assert(G.decideTown(g, t, 'supply'))
  assert.equal(terms(g, t, 3).gold, offer.gold + 40)
  g = start(g, 3)
  until(g, () => g.contract.stage === 3)
  G.finishContract(g)
  until(g, () => here(g, 'waypoint'))
  g.town.open = null
  g = start(g, 3)
  assert(g.contract.paid)
  until(g, () => !g.contract)
  assert(recordFor(g, t, 3).paid)
  assert.equal(g.contractWins, 1)
  g.town.open = null
  T.walkTown(g, 'portal')
  until(g, () => !g.town)
  g.phase = 'win'
  G.advance(g)
  assert(!recordFor(g, t, 3))
  assert.equal(terms(g, t, 3).gold, offer.gold + 40)
  assert(!g.partner)
  assert(!T.requestTown(g,null,t.id))
  const gate=site(g,'settlement')
  Object.assign(g.hero,{x:gate.x,z:gate.z})
  assert(T.unlock(g))
  assert(T.requestTown(g, null, t.id))
  T.walkTown(g, 'waypoint')
  until(g, () => here(g, 'waypoint'))
  g.town.open = null
  entrance(g, 'cave')
  g = start(g, 0)
  g=save(g)
  assert.equal(g.archetype,'vanguard')
  until(g, () => g.contract.paid)
  assert.equal(g.contract.item, 'Cinderwake')
  assert.equal(g.contractWins, 2)
  console.log(
    'PASS proof held at waypoint, settlement backing, journey refresh and relic retained after reload',
  )
}
{
  let g = client(towns[2])
  g.settlements.starwatch.earned = true
  assert(G.decideTown(g, towns[2], 'stair'))
  g = start(g, 2)
  until(g, () => g.contract.stage === 2)
  assert(g.contract.survey)
  assert.deepEqual(g.contract.point, g.contract.points[2 + g.contract.buried])
  while (g.bag.length < 80) g.bag.push(G.item(g, 1))
  until(g, () => g.contract.paid)
  assert(g.overflow.some((it) => it.name === g.contract.item))
  console.log('PASS Moon Stair survey and protected overflow')
}
for (const [mode, id] of [
  ['treasure', 2],
  ['bounty', 3],
]) {
  Math.random = seeded(46)
  let g = G.fresh()
  g.policy = 0
  g.contractMode = mode
  g.contractRisk = 2
  G.setIdle(g, true)
  until(g, () => !!g.contract, 40000)
  assert.equal(g.contract.id, id)
  g = save(g)
  until(g, () => g.contractWins === 1 && !g.contract && !g.town, 45000)
  assert.equal(g.lastContract, g.cycle)
  console.log('PASS real Idle town visit and field return', mode)
}
