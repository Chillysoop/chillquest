import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { site, surface, seeded, pathfind, memory, gap } from './src/atlas.js'
import { placePin, countFinds } from './src/scout.js'
Math.random = seeded(683761)
function until(g, condition, max = 950) {
  for (let i = 0; i < max * 40 && !condition(); i++) G.step(g, 0.025)
  assert(condition(), JSON.stringify([g.phase, g.area, g.hero, g.explore.goal, g.deep?.goal]))
}
const copy = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
const g = G.fresh()
g.policy = 2
g.idleQuests = false
G.setIdle(g, true)
until(g, () => g.phase === 'door')
assert.equal(g.site, 'cave')
assert(memory(g).seen.cave)
assert(memory(g).claimed.cache0)
const passed = copy(g)
G.door(passed, false)
until(passed, () => memory(passed).claimed.dungeon && !passed.deep)
assert(!memory(passed).claimed.cave)
assert(memory(passed).claimed.dungeon)
const firstBridge = memory(passed).last
const cave = site(passed, 'cave')
G.start(passed, 0)
assert.equal(site(passed, 'cave').x, cave.x)
assert(site(passed, 'dungeon').visited)
assert(site(passed, 'cache0').visited)
assert(placePin(passed, cave))
until(passed, () => passed.phase === 'door')
assert.equal(passed.site, 'cave')
until(passed, () => passed.atlas[0].claimed.cave && !passed.deep)
assert(passed.atlas[0].claimed.cave)
console.log('PASS entrance refusal, scout marker and persistent loot')
G.door(g, true)
assert.equal(g.deep.kind, 'cave')
assert(!placePin(g, g.hero))
until(g, () => g.deep.taken.hall)
const loaded = copy(g)
assert.deepEqual(loaded.deep, g.deep)
until(loaded, () => loaded.site === 'portal')
assert(loaded.deep.slain)
assert(memory(loaded).claimed.cave)
const ready = copy(loaded)
until(ready, () => !ready.deep)
assert(gap(site(ready, 'cave'), ready.hero) < 0.01)
assert(!ready.wild.some((e) => e.below))
assert.equal(ready.gold, loaded.gold)
G.retry(ready)
assert(site(ready, 'cave').visited)
console.log('PASS underground save, guardian, return portal, no duplicate payout')
for (const policy of [0, 2]) {
  const test = G.fresh()
  test.policy = policy
  G.setIdle(test, true)
  let vaults = 0,
    prev = false
  until(
    test,
    () => {
      if (test.site === 'portal' && !prev) {
        vaults++
        assert(test.deep.slain)
        assert(test.deep.taken.den && test.deep.taken.passage)
      }
      prev = test.site === 'portal'
      return test.phase === 'win'
    },
    policy === 2 ? 12000 : 9000,
  )
  assert.equal(vaults, policy === 0 ? 0 : 18)
  if (policy === 2)
    assert(
      Object.values(test.atlas).every(
        (m) => Object.keys(m.claimed).filter((k) => !k.startsWith('wild')).length === 6,
      ),
    )
  assert(test.quests.every((q) => q === 'done'))
  console.log('PASS', policy === 0 ? 'Direct' : 'Explore all', vaults, 'vaults', test.kills, 'foes')
  G.advance(test)
  assert.equal(countFinds(test), 0)
}
// The reachable component must include every necessary landmark in all nine areas.
for (let a = 0; a < 9; a++) {
  for (let i = 0; i < 4; i++) {
    const v = G.fresh()
    G.start(v, a)
    const m = surface(v)
    for (const s of v.stops) assert(pathfind(m, v.hero, s).length > 0)
  }
}
console.log('PASS connectivity across 36 maps')
