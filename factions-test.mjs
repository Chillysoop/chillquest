import { entrance } from './entrance-fixture.mjs'
import assert from 'node:assert/strict'
import * as G from './src/game.js'
import * as T from './src/town.js'
import * as F from './src/factions.js'
import { allStats } from './src/loot.js'
import { towns, decisions, raidPoint } from './src/settlements.js'
import { here } from './src/road.js'
import { fork } from './src/quests.js'
import { placePin } from './src/scout.js'
import {learn} from './src/skills.js'
import { seeded, site } from './src/atlas.js'
import { terms, available, recordFor, idlePosting, objective } from './src/contracts.js'
import { decision } from './src/decisions.js'
const save = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
function until(g, test, live = true) {
  for (let n = 0; n < 24000 && !test() && g.phase !== 'dead'; n++) {
    if (live) {
      if (!G.playStep(g, 0.025)) break
    } else G.step(g, 0.025)
  }
  assert(
    test(),
    JSON.stringify([
      g.phase,
      g.site,
      g.area,
      decision(g),
      g.town?.target,
      g.town?.open,
      g.contract?.stage,
      g.log.slice(0, 3),
    ]),
  )
}
function hero(t) {
  const g = G.fresh()
  g.level = 19
  g.gear[0].stats.atk += 84
  g.gear[1].stats.def += 143
  G.start(g, t.area)
  g.homeId = t.id
  const v = g.settlements[t.id]
  v.unlocked = v.seen.waypoint = v.seen.localJob = true
  g.gold = 2000
  g.gems = 100
  return g
}
function visit(g, k) {
  assert(T.walkTown(g, k))
  until(g, () => g.town?.open === k)
  g.town.open = null
  assert(here(g, k))
}
function handin(g) {
  until(g, () => !!g.review)
  assert.equal(decision(g), 'reward')
  const snapshot = JSON.stringify(g)
  assert.equal(G.playStep(g, 0.025), false)
  assert.equal(snapshot, JSON.stringify(g))
  return save(g)
}
Math.random = seeded(3488)
for (const t of towns) {
  const id = t.id,
    f = F.factions[id]
  let g = hero(t)
  assert(!G.pledge(g, id))
  assert(!G.forgeFaction(g, 1))
  assert(T.requestTown(g))
  visit(g, 'waypoint')
  assert(!available(g, t, 4))
  assert(!G.startContract(g, 4))
  for (const index of [0, 1]) {
    visit(g, 'localJob')
    assert(G.startJob(g, index))
    g = handin(g)
    assert.equal(g.review.favor.points, 15)
    if (!index) {
      assert(G.decideTown(g, t, decisions[id].options[1][0]))
      assert(!G.decideTown(g, t, decisions[id].options[0][0]))
      assert.equal(F.standing(g, id), 20)
    }
    G.continueReview(g)
  }
  assert.equal(F.standing(g, id), 35)
  assert.equal(F.rank(g, id), 1)
  visit(g, 'shop')
  let slot = T.stock(g).findIndex((it) => it?.faction === id)
  assert(slot >= 0)
  assert(G.buy(g, slot))
  assert.equal(g.bag[0].name, f.goods[0][0])
  const market = g.bag[0]
  for (const [stat, n] of Object.entries(f.goods[0][2])) {
    assert.equal(allStats(market)[stat], (allStats({ ...market, factionStats: null })[stat] || 0) + n)
  }
  assert.equal(T.stock(save(g))[slot], null)
  T.restock(g)
  assert.equal(T.stock(g).filter((it) => it?.faction === id).length, 1)
  visit(g, 'forge')
  assert(!G.forgeFaction(g, 1))
  visit(g, 'waypoint')
  assert(G.startContract(g, 4))
  until(g, () => g.contract?.stage === 1)
  const target = objective(g)
  if (id === 'hearthmere') assert(F.escorting(g))
  G.finishContract(g)
  visit(g, 'waypoint')
  assert(G.startContract(g, 4))
  until(g, () => g.contract?.stage === 1)
  assert.deepEqual(objective(g), target)
  g = save(g)
  until(g, () => g.contract?.stage === 2)
  if (id === 'kilnreach') assert(g.ward > 0)
  until(g, () => g.phase === 'fight')
  assert(g.enemies.some((e) => e.title === f.mission.leader))
  if (id === 'starwatch') until(g, () => g.ranger?.shots > 0)
  g = handin(g)
  assert(recordFor(g, t, 4).paid)
  assert.equal(g.review.name, f.goods[2][0])
  assert.equal(g.review.quality, 4)
  assert.equal(g.review.favor.points, 25)
  assert.equal(F.rank(g, id), 2)
  assert.equal(g.invitation, id)
  assert.equal(F.contractStanding(g, id, 4), 0)
  assert.equal(F.contractStanding({ ...g, settlements: { [id]: { standing: 95 } } }, id, 3), 5)
  const state = JSON.stringify([g.bag, g.gold, g.gems, g.xp])
  G.continueReview(g)
  assert(!g.alliance && !g.invitation && F.eligible(g, id))
  g = save(g)
  assert.equal(JSON.stringify([g.bag, g.gold, g.gems, g.xp]), state)
  visit(g, 'waypoint')
  assert(!G.startContract(g, 4))
  assert(!F.credit(g, id, 'contract', 4))
  for (const other of towns) {
    if (other.id !== id) {
      g.settlements[other.id].unlocked = true
      g.settlements[other.id].standing = 50
    }
  }
  const base = terms(g, t, 2).gold,
    cost = G.upgradeCost(g.gear[1], g)[1]
  assert(G.pledge(g, id))
  assert(!G.pledge(g, f.rival))
  assert.equal(F.relation(g, f.rival), 'Rival')
  assert.equal(F.recipeCost(g, id, 1)[0], 45)
  assert.equal(F.recipeCost(g, f.rival, 1)[0], 85)
  assert.equal(G.upgradeCost(g.gear[1], g)[1], cost - (t.region === 1 ? 1 : 0))
  assert.equal(F.shieldBonus(g, { elite: true }), t.region === 2 ? 0.9 : 1)
  assert.equal(terms(g, t, 2).gold, base + (id === 'hearthmere' ? 30 : 0))
  for (const k of [2, 3]) {
    assert(G.startContract(g, k))
    g = handin(g)
    assert.equal(g.review.favor.points, k === 2 ? 15 : 20)
    G.continueReview(g)
    visit(g, 'waypoint')
  }
  assert.equal(F.standing(g, id), 95)
  g.contractsOpen = true
  entrance(g, 'cave')
  assert(G.startContract(g, 0))
  g = handin(g)
  assert.equal(F.standing(g, id), 100)
  assert.equal(F.rank(g, id), 3)
  G.continueReview(g)
  assert(G.exitDungeon(g, 'town'))
  g.town.open = null
  visit(g, 'forge')
  for (const index of [1, 2]) {
    const gold = g.gold,
      gems = g.gems,
      [c, v] = F.recipeCost(g, id, index)
    const it = G.forgeFaction(g, index)
    assert.equal(it.name, f.goods[index][0])
    assert.equal(g.gold, gold - c)
    assert.equal(g.gems, gems - v)
  }
  const gold = g.gold
  g.gold = 0
  assert(!G.forgeFaction(g, 2))
  g.gold = gold
  g.phase = 'win'
  G.advance(g)
  assert.equal(save(g).alliance, id)
  assert.equal(F.rank(g, id), 3)
  // Guild standing carries over. The new commission board is on the far bank.
  assert(!available(g,t,4))
  G.start(g,t.area)
  const gate=site(g,'settlement')
  Object.assign(g.hero,{x:gate.x,z:gate.z})
  assert(T.unlock(g))
  assert(available(g, t, 4))
  console.log(
    'PASS',
    id,
    'full ledger, local services, interrupted commission, contracts, perks, rivalry, saved pledge and next chapter',
  )
}

for (const t of towns) {
  // Each pledge starts an independent world. Combat rolls in the previous
  // town must not decide whether a later fixture reaches its hunter.
  Math.random=seeded(3488+t.area)
  let g = hero(t)
  const id = t.id
  g.policy = 0
  g.pauses = { levels: false, offers: false, trades: false, rewards: false, doors: false }
  Object.assign(g.hero, fork(t.area))
  g.phase = 'offer'
  g.site = 'quest'
  g.stops.find((s) => s.kind === 'quest').visited = true
  G.decide(g, true)
  g.settlements[id].standing = 45
  g.settlements[id].favors = {}
  until(g, () => decision(g) === 'alliance')
  assert.equal(g.invitation, id)
  assert.equal(F.standing(g, id), 50)
  assert.equal(g.phase, 'walk')
  g = save(g)
  assert(!G.playStep(g, 0.025))
  G.continueReview(g)
  assert(!g.alliance && F.eligible(g, id) && !decision(g))
  assert(G.pledge(g, id))
  // Spend the skill points belonging to the level 19 test hero before
  // the patrol. The assertions below still require a mid-fight reload.
  g.points=g.level-1
  for(const slot of [0,1,2,3]){
    if(slot)assert(learn(g,slot,0))
    for(const node of [1,3,8])assert(learn(g,slot,node))
  }
  while(g.points)assert(learn(g,0,7))
  G.recalc(g)
  until(g, () => g.enemies.some((e) => e.hunter))
  assert.equal(g.enemies.filter((e) => e.hunter).length, 1)
  assert.equal(g.enemies.find((e) => e.hunter).title, F.factions[id].hunter)
  const gold = g.gold
  g = save(g)
  until(g, () => g.reprisal.defeated)
  assert(g.gold >= gold + 60)
  const extra = Object.keys(g.settlements[id].favors)
    .filter((k) => /^rescue|^rival/.test(k))
    .reduce((n, k) => n + (k.startsWith('rescue') ? 2 : 4), 0)
  assert.equal(F.standing(g, id), 60 + extra)
  assert.equal(g.reprisal.cycle, 0)
  const fulfilled = save(g)
  G.start(fulfilled, t.area)
  until(fulfilled, () => fulfilled.ranger?.shots > 0)
  assert(!fulfilled.wild.some((e) => e.hunter) && !fulfilled.enemies.some((e) => e.hunter))
  assert(fulfilled.reprisal.defeated)
  assert(!F.credit(fulfilled, id, 'hunter'))
  console.log(
    'PASS',
    id,
    'trail to Honored with review disabled, deferral, named hunter on the road, reload midfight, patrol support and no second payout',
  )
}
{
  let g = hero(towns[0])
  assert(T.requestTown(g))
  visit(g, 'localJob')
  G.declineJob(g, 0)
  assert(!F.standing(g, g.homeId))
  assert(T.walkTown(g, 'portal'))
  until(g, () => !g.town)
  assert(placePin(g, raidPoint(towns[0])))
  until(g, () => g.settlements.hearthmere.raid === 'cleared', false)
  assert.equal(g.settlements.hearthmere.favors.raid0, -1)
  assert(!F.credit(g, 'hearthmere', 'raid'))
  const saved = save(g)
  assert.equal(saved.settlements.hearthmere.standing, g.settlements.hearthmere.standing)
  console.log('PASS raid awards standing only for defeating the leader')
}
{
  const t = towns[0]
  let g = hero(t)
  g.contractsOpen = true
  assert(T.requestTown(g))
  for (let i = 0; i < 2; i++) {
    visit(g, 'waypoint')
    entrance(g, 'cave')
    assert(G.startContract(g, 0))
    g = handin(g)
    assert.equal(F.standing(g, t.id), 5)
    G.continueReview(g)
    assert(G.exitDungeon(g, 'town'))
    g.town.open = null
  }
  assert(!F.credit(g, t.id, 'contract', 0))
  assert(F.credit(g, t.id, 'contract', 1))
  g.cycle++
  assert(F.credit(g, t.id, 'contract', 0))
  assert.equal(F.standing(g, t.id), 15)
  console.log('PASS repeatable vault standing is once per posting per journey')
}
{
  const t = towns[0]
  const g = hero(t)
  const v = g.settlements[t.id]
  v.standing = 40
  v.favors = {}
  assert(T.requestTown(g))
  visit(g, 'waypoint')
  g.contractRisk = 2
  g.contractMode = 'commission'
  G.setIdle(g, true)
  assert.equal(idlePosting(g, t), 4)
  assert(G.startContract(g, 4))
  until(g, () => g.contractWins === 1 && !g.contract)
  assert.equal(F.standing(g, t.id), 65)
  assert(F.eligible(g, t.id))
  assert(!g.alliance && !g.review && !g.invitation && !decision(g))
  assert(!save(g).alliance)
  assert.equal(idlePosting(g, t), undefined)
  console.log('PASS unattended commission, saved eligibility and no automatic alliance')
}
{
  const g = hero(towns[0])
  g.quests[0] = 'done'
  Object.assign(g.settlements.hearthmere, {
    choice: 'crossing',
    jobs: ['done', 'done'],
    contracts: { 2: { cycle: 0, id: 2, paid: true } },
  })
  const remembered = save(save(g))
  assert.equal(F.standing(remembered, 'hearthmere'), 55)
  assert.equal(remembered.invitation, 'hearthmere')
  assert(!G.fresh().alliance)
  console.log('PASS recorded work counted once on resume, fresh campaign starts independent')
}

{
  // Start on the trail. The first local job should unlock a commission
  // and lead Idle back to the board on this visit with no manual orders.
  Math.random = seeded(17)
  let g = G.fresh()
  for (const t of towns) g.settlements[t.id].preference = decisions[t.id].options[0][0]
  g.policy = 1
  g.contractRisk = 2
  g.contractMode = 'commission'
  G.setIdle(g, true)
  until(g, () => !!g.contract)
  assert.equal(g.contract.id, F.commission)
  const id = g.contract.townId
  assert.equal(F.standing(g, id), 25)
  g = save(g)
  until(g, () => g.contractWins === 1 && !g.contract)
  assert(F.eligible(g, id))
  assert.equal(F.standing(g, id), 50)
  assert(!g.alliance && !g.invitation && !decision(g))
  console.log(
    'PASS Idle discovers the town, unlocks a commission, collects the reward and leaves the pledge open',
  )
}
