import assert from 'node:assert/strict'
import { seeded } from './src/atlas.js'
import * as G from './src/game.js'
import * as T from './src/town.js'
import * as L from './src/loot.js'
import * as B from './src/loadouts.js'
import { learn } from './src/skills.js'
import { story, quests } from './src/quests.js'
import { towns, localStories } from './src/settlements.js'
import { marchMove, inside } from './src/battle.js'
const save = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
function until(g, f, n = 80000) {
  for (let i = 0; i < n && !f(); i++) G.step(g, 0.025)
  assert(f(), JSON.stringify([g.area, g.phase, g.outing?.step, g.town?.target, g.quests, g.town?.invite]))
}
function marches() {
  const g = G.fresh()
  g.level = 15
  g.points = 14
  g.phase = 'win'
  G.advance(g)
  return g
}
function visit(g, id = 'hearthmere') {
  g.homeId = id
  g.settlements[id].unlocked = true
  g.settlements[id].visits++
  assert(T.requestTown(g))
}
Math.random = seeded(19)
{
  let g = G.fresh()
  g.policy = 0
  const before = JSON.stringify([g.gear, g.build, g.slots, g.plans, g.tactic])
  const opening = g.bag.map((it) => it.id)
  until(g, () => g.phase === 'offer')
  g = save(g)
  until(g, () => !!g.trip)
  until(g, () => g.phase === 'stop')
  until(g, () => g.phase !== 'stop')
  assert(g.points > 0)
  assert.equal(g.points, g.level - 1)
  assert.equal(JSON.stringify([g.gear, g.build, g.slots, g.plans, g.tactic]), before)
  assert(!g.traits?.some((v) => v != null))
  assert(opening.every((id) => g.bag.some((it) => it.id === id)))
  g.phase = 'dead'
  g.hero.hp = 0
  g.wait = 3
  for (let tick = 0; tick < 300; tick++) G.step(g, 0.025)
  assert.equal(g.phase, 'dead')
  assert.equal(g.hero.hp, 0)
  G.retry(g)
  assert.equal(g.phase, 'walk')
  assert(g.hero.hp > 0)
  const h = G.fresh()
  h.explore.seek = true
  until(h, () => !!h.town?.invite)
  const restored = save(h)
  assert(T.townChoice(restored, false))
  assert.equal(T.local(restored).jobs[0], 'declined')
  until(h, () => !!h.outing)
  assert.equal(h.outing.index, 0)
  console.log('PASS Base travel, job overrides, player retry, unchanged equipment, points and tactics')
}
{
  let g = marches()
  const spare = L.stamp(G.item(g, 0, 4, 22), 'comet')
  g.bag.push(spare)
  assert(G.recruit(g, 'arcanist'))
  assert.deepEqual(g.partner.slots, [0])
  assert.equal(g.partner.points, 14)
  assert.notEqual(g.partner.gear[0].id, spare.id)
  assert(G.swapLead(g))
  assert.equal(g.archetype,'arcanist')
  assert.notEqual(g.gear[0].id, spare.id)
  assert(G.swapLead(g))
  assert.equal(g.archetype,'vanguard')
  g.bag.push(G.item(g,0,2,15))
  assert(g.bag.some((it) => it.id === spare.id))
  assert(
    G.equipFromPack(
      g,
      g.bag.findIndex((it) => it.slot === 0 && L.fits(g, it)),
    ),
  )
  assert(learn(g, 1, 0))
  G.setTrait(g, 1)
  assert(B.saveSet(g, 0))
  const snapshot = JSON.stringify(g.gear.map((it) => it.id))
  const saved = g.gear[0].id
  g.bag.unshift(G.item(g, 0, 3, 19))
  assert(G.equipFromPack(g, 0))
  g.storage.push(g.bag.shift())
  g = save(g)
  const unchanged = JSON.stringify(g.gear)
  assert(!B.restoreSet(g, 0))
  assert.equal(JSON.stringify(g.gear), unchanged)
  assert(G.swapLead(g))
  assert.equal(B.setsFor(g).length, 0)
  assert(B.reserved(g).has(saved))
  assert(G.swapLead(g))
  visit(g)
  Object.assign(g.town, { at: 'stash', target: null })
  g.level++
  g.points++
  assert(learn(g, 1, 1))
  assert(B.restoreSet(g, 0))
  assert.equal(g.build[1].path, -1)
  assert.equal(g.points, 14)
  assert.equal(JSON.stringify(g.gear.map((it) => it.id)), snapshot)
  assert(!g.storage.some((it) => it.id === saved))
  // A trait cleared by the player in Base is an open choice for Idle.
  assert(G.setTrait(g, 1))
  assert.equal(g.traits[0], -1)
  G.setIdle(g, true)
  assert.equal(g.partner.gear[0].id, spare.id)
  for (const v of [g, g.partner]) {
    assert.equal(v.points, 0)
    assert.equal(v.slots.length, 4)
    assert(v.traits.every((t) => t === 0 || t === 1))
  }
  assert(!B.restoreSet(g, 0))
  console.log('PASS per-hero loadouts, vault restore, separate class choices and Idle specialization')
}
{
  let g = marches()
  G.recruit(g, 'arcanist')
  g.gear[0].locked = true
  g.partner.gear[1].locked = true
  const savedIds = [g.gear[0].id, g.partner.gear[1].id]
  const locked = { ...G.item(g, 2, 1), locked: true }
  const scrap = G.item(g, 3, 0, 1)
  const spare = G.item(g, 3, 2, 33)
  const socketed = { ...G.item(g, 3, 1, 1), stone: 1 }
  const rare = L.stamp(G.item(g, 0, 2, 1), 'comet')
  g.bag.unshift(locked, scrap, spare, socketed, rare, G.item(g, 3, 2, 29), G.item(g, 3, 2, 28))
  const stored = L.stamp(G.item(g, 2, 3, 40), 'lens')
  g.storage = [stored]
  g.gold = 2500
  g.gems = 200
  visit(g)
  G.setIdle(g, true)
  Object.assign(g.town, { at: 'shop', target: null })
  const stock = T.stock(g)
  stock.splice(0, 4, L.stamp(G.item(g, 0, 4, 45), 'comet'), G.item(g, 1, 4, 42), null, null)
  g = save(g)
  g.keepLoot = true
  assert.deepEqual(B.surplus(g), [])
  g.keepLoot = false
  assert(B.surplus(g).some((it) => it.id === scrap.id))
  G.idleTrade(g)
  assert(!g.bag.some((it) => it.id === scrap.id))
  for (const it of [locked, socketed, rare])
    assert([...g.bag, ...g.gear, ...g.partner.gear].some((v) => v.id === it.id))
  assert.equal(g.partner.gear[0].tier, 45)
  assert.equal(g.gear[1].tier, 42)
  g.town.at = 'forge'
  g.reserve = g.gold
  const before = g.gold
  G.idleForge(g)
  assert.equal(g.gold, before)
  g.reserve = 0
  G.idleForge(g)
  for (const v of [g, g.partner]) {
    assert(v.gear.some((it) => it.rank === 1))
    assert(v.gear.some((it) => it.stone != null))
  }
  assert.deepEqual([g.gear[0].id, g.partner.gear[1].id], savedIds)
  assert(!g.gear[0].rank && !g.partner.gear[1].rank)
  assert(!G.equipStored(g, stored.id, true))
  g.town.at = 'stash'
  // A hand-me-down now fills the companion's second ring before the vault.
  const companion = G.party(g)[1]
  assert(!companion.gear[10].empty)
  const keep = companion.gear[10].id
  assert(L.valueAt(companion,stored,2) > L.valueAt(companion,stored,10))
  assert(G.equipStored(g, stored.id, true))
  assert.equal(g.partner.gear[2].id, stored.id)
  assert.equal(g.partner.gear[10].id, keep)
  const old = JSON.stringify(g.gear)
  G.setIdle(g, false)
  G.idleTrade(g)
  G.idleForge(g)
  assert.equal(old, JSON.stringify(g.gear))
  console.log('PASS locks, sell at merchant, reserve, forge, sockets, chest and both recipients')
}
{
  let g = marches()
  assert.equal(story(g, 1).npc, 'Bess')
  const target = { x: 5, z: 0 }
  const e = { x: 0, z: 0, march: 1 }
  assert(marchMove(e, target).snare)
  e.march = 2
  assert(marchMove(e, target).repeat)
  assert(!marchMove(e, target, true).repeat)
  e.march = 3
  const ring = JSON.parse(JSON.stringify(marchMove(e, target)))
  assert(!inside(e, ring) && inside(target, ring) && !inside({ x: 9, z: 0 }, ring))
  assert.equal(marchMove(e, target).type, 'Starburst')
  console.log('PASS rush, aftershock and eclipse')
}
{
  Math.random = seeded(19)
  let g = marches()
  g.policy = 2
  G.recruit(g, 'arcanist')
  G.setIdle(g, true)
  until(g, () => !!g.trip)
  g = save(g)
  until(g,()=>g.castle&&g.phase==='walk'&&!g.enemies.length,400000)
  const visiting=save(g)
  until(g, () => g.phase === 'win', 400000)
  assert(!T.requestTown(g))
  assert.deepEqual(g.quests, Array(9).fill('done'))
  assert.equal(G.seals(g), 9)
  for (const t of towns) {
    assert.deepEqual(g.settlements[t.id].jobs, ['done', 'done'])
    assert.equal(G.districtSeals(g, t.region), 3)
    assert.notEqual(localStories(g, t)[0].title, t.jobs[0].title)
    const v = save(visiting)
    visit(v, t.id)
    v.settlements[t.id].tier = -1
    assert.equal(T.stock(v)[t.slot].stone, t.region)
    const ending = 10 + 3*t.region
    if(v.taleEndings?.[ending]?.answer===1)assert.equal(T.offers(v)[3].gold,0)
    delete v.taleEndings?.[ending]
    if (t.region === 0) assert.equal(T.offers(v)[3].gold, 5)
    if (t.region === 1) assert.equal(G.upgradeCost(v.gear[0], v)[1], G.upgradeCost(v.gear[0])[1] - 2)
    if (t.region === 2) assert.equal(L.recoveryCost(v), 0)
  }
  console.log('PASS nine roadside stories, six local jobs, nine seals and restored towns')
}
