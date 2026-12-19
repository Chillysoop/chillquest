import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { modes } from './src/participation.js'
import { decision } from './src/decisions.js'
import { beginAtHearthmere, visitMarket, walkTown, requestTown, local } from './src/town.js'
import { answerOpening, visitFriend, talk, openingScene, neighborAt } from './src/hearth.js'
import { seeded } from './src/atlas.js'
import { packCampaign, unpackCampaign } from './src/backup.js'
import { callings } from './src/callings.js'

Math.random = seeded(138)
const restore = (g) => unpackCampaign(packCampaign(g))
const start = (which, kind = 'vanguard', seed = 857) => {
  const g = G.fresh(kind, seed)
  assert(G.participate(g, which, modes[which].settings))
  assert(beginAtHearthmere(g))
  assert(!beginAtHearthmere(g))
  assert.equal(g.homeId, 'hearthmere')
  assert(g.town.foot && !local(g).seen.shop)
  return g
}
const until = (g, goal, limit = 3600) => {
  for (let i = 0; i < limit && !goal(g); i++) {
    if (!G.playStep(g, 0.025)) break
  }
  assert(
    goal(g),
    JSON.stringify([
      g.phase,
      g.town?.at,
      g.town?.prologue,
      g.town?.target,
      g.town?.open,
      decision(g),
      g.hero.x,
      g.hero.z,
    ]),
  )
}
const waitForNell = (g) => until(g, (g) => decision(g) === 'hearth')
const leave = (g) => until(g, (g) => !g.town)
// A reply can leave the route entirely up to the hero, even after reloading.
{
  let free = start('chill', 'ranger', 71)
  waitForNell(free)
  assert(answerOpening(free, 2))
  free = restore(free)
  leave(free)
  assert(!free.explore.pin)
  assert.equal(free.quests[0], 'unseen')
  assert.equal(free.firstLight.trailLoot.length,2)
  const origin={x:free.hero.x,z:free.hero.z}
  until(free,g=>Math.hypot(g.hero.x-origin.x,g.hero.z-origin.z)>1)
  assert(!free.explore.pin)
}
for (const [i, kind] of callings.entries()) {
  let g = start('chill', kind, 52 + i * 300)
  assert.equal(g.bag.length, 0)
  const [signet, weapon] = g.firstLight.trailLoot
  assert.equal(signet.slot, 2)
  assert.equal(weapon.requires, kind)
  const loc = g.hero.z
  waitForNell(g)
  assert(g.hero.z < loc - 10)
  assert(g.town.elapsed > 5)
  assert.equal(g.kills, 0)
  assert.equal(g.town.at, 'localJob')
  g = restore(g)
  assert.deepEqual(g.firstLight.trailLoot, [signet, weapon])
  assert.equal(decision(g), 'hearth')
  assert(openingScene(g).includes('Pip'))
  assert(!G.playStep(g, 100))
  assert(!answerOpening(g, 10))
  assert(answerOpening(g, 0))
  assert(!answerOpening(g, 1))
  leave(g)
  assert.equal(g.explore.pin?.label, 'Mira · Find Pip')
  until(g, (g) => g.phase === 'fight' || g.phase === 'offer' || g.level > 1)
  until(g, (g) => g.kills === 1)
  assert.equal(g.bag.find((it) => it.origin === 'First find')?.infusion, signet.infusion)
  g = restore(g)
  assert.deepEqual(g.firstLight.trailLoot, [weapon])
  until(g, (g) => g.kills === 2)
  assert.equal(g.bag.find((it) => it.origin === 'First hunt')?.luck, weapon.luck)
  assert.equal(g.bag.filter((it) => it.origin === 'First find').length, 1)
  assert(!restore(g).firstLight.trailLoot)
  const a = start('idle', kind, 60 + i)
  assert(!a.firstLight.trailLoot)
  leave(a)
  assert(!a.settlements.hearthmere.friends)
  until(a, (g) => g.kills >= 2)
  assert.equal(decision(a), null)
  const active = start('active', kind, 93 + i)
  waitForNell(active)
  assert(answerOpening(active, 1))
  leave(active)
  assert.equal(active.explore.pin, null)
  assert(active.manual && active.policy === 3)
}
const idle = start('chill')
waitForNell(idle)
G.quickIdle(idle)
leave(idle)
assert(!idle.settlements.hearthmere.friends)
const alternate = start('chill', 'ranger', 441)
waitForNell(alternate)
assert(answerOpening(alternate, 0))
leave(alternate)
assert.equal(alternate.archetype,'ranger')
until(alternate, (g) => decision(g) === 'level')
assert.equal(alternate.bag.find((it) => it.origin === 'First hunt')?.requires, 'ranger')
G.continueReview(alternate)
until(alternate, (g) => decision(g) === 'offer')
G.decide(alternate, false)
assert.equal(alternate.quests[0], 'declined')
assert(!alternate.trip && !alternate.firstLight.bram)
assert(visitFriend(alternate, 2))
until(alternate, (g) => g.town?.open === 'forge')
assert(G.upgradeCost(alternate.gear[0], alternate)[0] > 0)
console.log(
  'PASS intro in twelve class/mode combinations, save at ferry and between finds, fixed starting class, declined quest and switch to Idle',
)
let g = start('active')
waitForNell(g)
assert(answerOpening(g, 0))
leave(g)
const at = [g.hero.x, g.hero.z]
while (g.bag.length < 80) G.stash(g, G.item(g, 3))
g.phase = 'fight'
assert(visitMarket(g))
assert(!g.town && g.pendingTown === 'hearthmere')
g = restore(g)
g.phase = 'walk'
until(g, (g) => g.town?.open === 'shop')
assert.equal(g.bag.length, 80)
assert(local(g).seen.shop)
assert(g.town.elapsed > 6)
assert(talk(g, 11))
assert(!talk(g, 11))
assert(!talk(g, 22))
const returnToField = () => {
  assert(walkTown(g, 'return'))
  leave(g)
  assert.deepEqual([g.hero.x, g.hero.z], at)
}
const approach = (i, key) => {
  assert(visitFriend(g, i))
  until(g, (g) => g.town?.open === key)
}
for (const [i, key, choice] of [
  [2, 'forge', 22],
  [3, 'brew', 30],
]) {
  approach(i, key)
  assert(talk(g, choice))
}
returnToField()
assert(!talk(g, 0))
const rewards = []
for (const [level, codes] of [
  [2, [0, 10, 21, 30]],
  [5, [1, 11, 20, 31]],
]) {
  g.level = level
  for (const [i, key] of ['localJob', 'shop', 'forge', 'brew'].entries()) {
    approach(i, key)
    assert(talk(g, codes[i]))
    assert(!talk(g, codes[i]))
    g = restore(g)
    if (level === 5) {
      const f = local(g).friends[key]
      const item = g.overflow.find((it) => it.id === f.gift)
      assert(item.locked && item.origin.includes('Hearthmere'))
      assert(neighborAt(g, key).includes(item.name))
      assert(!talk(g, codes[i]))
      rewards.push(item.id)
    }
  }
  returnToField()
}
assert.equal(new Set(rewards).size, 4)
assert.equal(g.overflow.length, 4)
assert.equal(g.bag.length, 80)
assert(visitMarket(g))
until(g, (g) => g.town?.open === 'shop')
assert(!talk(g, 10))
assert.equal(g.overflow.length, 4)
returnToField()
g = start('active')
waitForNell(g)
answerOpening(g, 2)
leave(g)
g.level = 5
for (const choice of [2, 0]) {
  approach(0, 'localJob')
  assert(talk(g, choice))
  returnToField()
}
assert.equal(g.settlements.hearthmere.friends.localJob.gift, undefined)
assert(!G.fresh().firstLight)
console.log(
  'PASS queued sale, physical services, four friendships, hidden one-time gifts under pack pressure, return and save',
)
