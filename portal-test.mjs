import assert from 'node:assert/strict'
import * as G from './src/game.js'
import * as T from './src/town.js'
import { decision } from './src/decisions.js'
import { entrance } from './entrance-fixture.mjs'
import { gap, site, seeded, memory } from './src/atlas.js'
import { writeFileSync } from 'node:fs'
Math.random = seeded(52032)
const clone = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
const capture = (g, name) => {
  if (process.env.PORTAL_SCENES) writeFileSync('portal-' + name + '.json', JSON.stringify(g))
}
function setup(kind, area = 0, count = 1) {
  const g = G.fresh('vanguard', 4321)
  g.gear[0].stats.atk += 150
  g.gear[1].stats.def += 250
  g.level = 16
  g.policy = 2
  G.start(g, area)
  g.wild = []
  g.pauses = { rewards: false, levels: false }
  entrance(g, kind)
  G.door(g, true, count === 1 ? false : count)
  return g
}
const unlock = (g) => {
  g.homeId = 'hearthmere'
  g.settlements.hearthmere.unlocked = true
  g.settlements.hearthmere.seen.waypoint = true
  return g
}
function until(g, f, limit = 32000) {
  for (let i = 0; i < limit && !f(); i++) G.step(g, 0.025)
  assert(f(), JSON.stringify([g.phase, g.site, decision(g), g.deep?.run, g.deep?.portal, g.area]))
}
function boss(g) {
  const group = g.wild.filter((e) => e.below && e.boss)
  assert.equal(group.length, 1)
  const b = group[0]
  assert.equal(b.id, g.deep.bossId)
  assert(b.title && !g.deep.slain && !g.deep.portal)
  assert(!G.askPortal(g, true) && !G.exitDungeon(g, 'town') && !G.exitDungeon(g, 'entrance'))
  return b
}
for (let a = 0; a < 9; a++) for (const kind of ['cave', 'dungeon']) boss(setup(kind, a))
console.log('PASS one named boss per site across all nine districts, no early access')
let g = setup('dungeon')
const b = boss(g)
const outside = site(g, 'dungeon')
until(g, () => g.enemies.some((e) => e.id === b.id))
assert(!g.deep.portal && !G.exitDungeon(g, 'entrance'))
capture(g, 'battle')
g = clone(g)
until(g, () => !!g.deep.portal)
assert.equal(g.deep.portal.name, b.title)
assert(g.deep.slain)
if (g.enemies.length) assert(!G.exitDungeon(g, 'entrance'))
until(g, () => g.phase === 'walk')
assert(!g.deep.taken.vault)
assert(G.canUsePortal(g))
const early = clone(g)
assert(G.askPortal(early, true))
assert.equal(decision(early), 'exit')
assert(!G.playStep(early, 0.1))
assert(!G.exitDungeon(early, 'town'))
assert(G.askPortal(early, false))
assert(!decision(early))
assert(G.exitDungeon(early, 'entrance'))
assert(!early.deep && !early.town && !early.contract)
assert(!memory(early).claimed.dungeon)
assert(gap(early.hero, outside) < 0.01)
assert(!G.exitDungeon(early, 'entrance'))
console.log('PASS kill unlocks portal, resume exploration, early exit leaves the vault unclaimed')
g = unlock(g)
g.policy = 3
capture(g, 'open')
g.policy = 2
until(g, () => g.site === 'portal')
const paid = clone(g)
delete paid.homeId
paid.settlements.hearthmere.unlocked = false
assert(!G.exitDungeon(paid, 'town'))
assert.equal(decision(paid), 'exit')
capture(paid, 'locked')
assert(G.exitDungeon(paid, 'entrance'))
assert(gap(paid.hero, outside) < 0.01)
assert(memory(paid).claimed.dungeon)
const auto = clone(g)
auto.pauses.doors = false
assert.equal(decision(auto), null)
until(auto, () => !auto.deep)
assert(!auto.town && gap(auto.hero, outside) < 0.01)
g = clone(g)
capture(g, 'choice')
assert.equal(decision(g), 'exit')
assert(!G.playStep(g, 0.1))
const loot = JSON.stringify([g.gold, g.gems, g.ore, g.bag])
const idle = clone(g)
G.setIdle(idle, true)
assert(!decision(idle))
while (idle.bag.length < 80) idle.bag.push({ ...idle.bag[0], id: ++idle.seq })
until(idle, () => !!idle.town, 400)
assert(!idle.deep && idle.town.auto)
assert(G.exitDungeon(g, 'town'))
assert(!g.deep && g.town.id === 'hearthmere' && !g.contract)
assert(gap(g.town.returnPoint, outside) < 0.01)
assert(!G.exitDungeon(g, 'entrance'))
g = clone(g)
assert(T.walkTown(g, 'portal'))
until(g, () => !g.town)
assert(!g.deep && gap(g.hero, outside) < 0.01)
assert.equal(JSON.stringify([g.gold, g.gems, g.ore, g.bag]), loot)
console.log(
  'PASS saved choice, both destinations, locked towns, automatic return, full Idle pack and no duplicate loot',
)
g = unlock(setup('cave', 0, 3))
for (let i = 1; i <= 3; i++) {
  const foe = boss(g)
  until(g, () => ['portal', 'descent'].includes(g.site))
  assert.equal(g.deep.portal.name, foe.title)
  if (i < 3) {
    const toTown = clone(g),
      n = toTown.ore,
      amount = toTown.deep.run.purse
    assert(G.exitDungeon(toTown, 'town'))
    assert.equal(toTown.ore, n + amount)
    assert(!G.exitDungeon(toTown, 'town'))
    assert(G.resolveVault(g, true))
  } else {
    assert.equal(decision(g), 'exit')
    assert(G.exitDungeon(g, 'entrance'))
    assert.equal(memory(g).bestFloor.cave, 3)
  }
}
console.log('PASS new boss and sealed exit on descent, bank once to town, final cave return')
