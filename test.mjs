import assert from 'node:assert/strict'
import * as G from './src/game.js'
import * as S from './src/skills.js'
import { placePin } from './src/scout.js'
import { fork } from './src/quests.js'
import { here, span } from './src/road.js'

let seed = 835163
Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
function until(g, test, maxSeconds = 180) {
  for (let n = 0; n < maxSeconds * 40 && !test(g); n++) G.step(g, 0.025)
  assert(test(g), JSON.stringify([g.phase, g.site, g.area, g.hero.x, g.hero.z, g.trip, g.quests]))
}
const roundtrip = (g) => JSON.parse(JSON.stringify(g))
const fresh = G.fresh()
assert.deepEqual(fresh.slots, [0])
assert.equal(fresh.level, 1)
assert.equal(fresh.phase, 'walk')
assert.equal(fresh.enemies.length, 0)
assert(fresh.wild.some((u) => u.x > 110))
assert.equal(G.forge(fresh, fresh.gear[0]), false)
assert.equal(G.buy(fresh, 0), false)
// All roots, skill forks, specializations and refunds are subject to prerequisites.
for (let i = 0; i < 5; i++)
  for (let path = 0; path < 2; path++)
    for (let leaf = 0; leaf < 2; leaf++) {
      const g = G.fresh()
      g.points = 8
      assert.equal(S.learn(g, i, 3), false)
      if (i) assert(S.learn(g, i, 0))
      assert(S.learn(g, i, path + 1))
      assert.equal(S.learn(g, i, 2 - path), false)
      assert(S.learn(g, i, path * 2 + 3 + leaf))
      assert.equal(S.learn(g, i, path * 2 + 4 - leaf), false)
      assert(S.learn(g, i, 7))
      G.recalc(g)
      until(g, (u) => u.phase === 'offer')
      assert(g.hero.hp > 0)
      S.refund(g, i)
      assert.equal(g.points, 9)
      assert.deepEqual(g.slots, [0])
    }
const capped = G.fresh()
capped.points = 12
for (const i of [1, 2, 3]) assert(S.learn(capped, i, 0))
assert(!S.learn(capped, 4, 0))
S.refund(capped, 2)
assert(S.learn(capped, 4, 0))

// Verify travel, NPC choice, save restoration and access at a shop and a forge.
let manual = G.fresh()
until(manual, (g) => g.phase === 'offer')
assert.equal(manual.level, 2)
assert(manual.trail > 10)
const accept = roundtrip(manual)
G.decide(manual, false)
until(manual, (g) => g.phase === 'stop')
assert(here(manual, 'shop'))
assert.equal(manual.quests[0], 'declined')
assert(!G.forge(manual, manual.gear[0]))
const x = manual.hero.x
for (let i = 0; i < 100; i++) G.step(manual, 0.025)
assert.equal(manual.hero.x, x)
assert(G.buy(manual, 0))
assert(!G.buy(manual, 0))
G.leave(manual)
assert(!G.buy(manual, 1))
// Direct this service access check to the smith. Wander can spend several
// minutes underground after leaving the market.
assert(
  placePin(
    manual,
    manual.stops.find((s) => s.kind === 'forge'),
  ),
)
until(manual, (g) => g.phase === 'stop')
assert(here(manual, 'forge'))
const old = manual.stats.atk
assert(G.forge(manual, manual.gear[0]))
assert.equal(manual.stats.atk, old + 2)
G.leave(manual)
assert(!G.forge(manual, manual.gear[0]))
G.decide(accept, true)
until(accept, (g) => g.trip?.depth > 1)
assert(accept.hero.moving, 'Walking animation on the side trail')
until(accept, (g) => g.trip?.depth > 14)
const saved = G.resumeCampaign(roundtrip(accept))
until(saved, (g) => g.trip?.returning)
assert(saved.trip.slain)
until(saved, (g) => g.quests[0] === 'done')
assert(saved.bag.some((it) => it.name === 'Postrunner’s Boots'))
G.retry(saved)
assert.equal(saved.trail, fork(0).x)
assert.equal(saved.quests[0], 'done')
assert(saved.wild.every((e) => e.originX > saved.trail))
console.log('PASS initial state, save reload, all 20 specializations, access checks and quest recovery')

for (const jobs of [true, false])
  for (const stance of [0, 1, 2]) {
    const g = G.fresh()
    g.policy = jobs ? 2 : 0
    g.idleQuests = jobs
    g.stance = stance
    g.speed = 3
    g.auto = false
    G.setIdle(g, true)
    assert.equal(G.pace(g), 3)
    let visited = 0,
      bought = 0,
      last = 0,
      lastX = g.hero.x,
      lastZ = g.hero.z,
      still = 0
    until(
      g,
      (g) => {
        assert(g.hero.hp >= 0 && g.hero.hp <= g.hero.max)
        assert(g.bag.length <= 80)
        assert.equal(new Set(g.gear.concat(g.bag).map((it) => it.id)).size, g.gear.length + g.bag.length)
        // A long survey can legitimately retrace cleared territory. Catch
        // a blocked walker promptly, independently of the campaign deadline.
        if (g.phase === 'walk' && Math.hypot(g.hero.x - lastX, g.hero.z - lastZ) < 0.0008) {
          if (++still > 12 * 40) {
            const n = g.deep || g.explore
            assert.fail('Idle stopped walking ' + JSON.stringify([g.area, lastX, lastZ, n.goal, n.path[0]]))
          }
        } else still = 0
        lastX = g.hero.x
        lastZ = g.hero.z
        if (g.logId !== last) {
          if (g.log[0].msg.startsWith('Bought ')) bought++
          last = g.logId
        }
        visited = Math.max(visited, g.trail)
        return g.phase === 'win'
      },
      // Explore All includes the wilderness past faded trails and every
      // optional dungeon. Direct follows the road and skips those detours.
      jobs ? 14000 : 3000,
    )
    assert(bought > 0)
    assert.equal(g.cleared, 9)
    assert.equal(g.trail, 3 * span)
    assert.equal(g.hero.z, 240)
    assert(visited >= 396)
    assert.equal(Object.keys(g.atlas).length, 9)
    assert.equal(g.points, 0)
    assert.equal(g.slots.length, 4)
    assert.equal(
      g.slots.reduce((k, i) => k + S.spent(g, i), 0),
      g.level - 1,
    )
    assert(g.quests.every((v) => v === (jobs ? 'done' : 'declined')))
    if (jobs) assert(g.kills >= 245)
    else {
      // Solo scouts can now range beyond sight of the road. Keep a floor
      // on combat density and check each guardian and rival separately.
      assert(g.kills >= 18 * g.cleared)
      assert.equal(Object.values(g.atlas).filter((a) => a.guardian).length, 9)
      for (const guild of ['hearthmere', 'kilnreach', 'starwatch']) assert(g.rivals[guild]?.encounters > 0)
    }
    console.log(
      'PASS',
      G.stances[stance][0],
      jobs ? 'all side quests' : 'main trail',
      g.level,
      'levels',
      g.kills,
      'foes',
      bought,
      'purchases',
      Math.round(g.seconds),
      'seconds',
    )
    const previous = roundtrip(g)
    G.advance(g)
    assert.equal(g.cycle, 1)
    assert.deepEqual(g.gear, previous.gear)
    assert.equal(g.quests[0], 'unseen')
    G.setIdle(g, false)
    assert.equal(G.pace(g), 3)
  }
