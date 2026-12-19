import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { CLICK, travelStyle, order, nav, placePin, guardRadius } from './src/scout.js'
import { gap, seeded, site, field } from './src/atlas.js'
import { learn } from './src/skills.js'
Math.random = seeded(29)
const tick = (g, t = 1) => {
  for (let i = 0; i < Math.round(t * 40); i++) G.step(g, 0.025)
}
const fresh = () => {
  const g = G.fresh()
  g.wild = []
  return g
}
const foeTemplate = G.fresh().wild[0]
function enemy(g, dx, dz = 0, hp = 111) {
  const u = {
    ...foeTemplate,
    id: ++g.seq,
    pack: g.seq,
    hp,
    max: hp,
    x: g.hero.x + dx,
    z: g.hero.z + dz,
    cd: 999,
    dmg: 0,
    speed: 0,
    special: 999,
    boss: true,
  }
  u.originX = u.x
  u.originZ = u.z
  g.wild.push(u)
  return u
}
const pos = (g, x, z = 0) => ({ x: g.hero.x + x, z: g.hero.z + z })
const restored = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
{
  let g = fresh()
  let p = pos(g, 5)
  assert(order(g, p))
  assert.equal(g.policy, CLICK)
  tick(g, 0.45)
  assert(g.explore.pin)
  g = restored(g)
  tick(g, 70)
  assert(gap(g.hero, p) < 0.03)
  assert.equal(g.explore.pin, null)
  assert.deepEqual(g.explore.order, p)
  const monster = enemy(g, 5.5, 0, 23)
  tick(g, 0.5)
  assert(g.enemies.includes(monster))
  assert(gap(g.hero, p) > 1)
  tick(g, 15)
  assert.equal(g.kills, 1)
  assert(gap(g.hero, p) < 0.15)
  tick(g, 45)
  assert(gap(g.hero, p) < 0.15)
  const m = enemy(g, guardRadius + 0.8)
  tick(g, 6)
  assert.equal(m.hp, m.max)
  assert(placePin(g, pos(g, -3)))
  tick(g, 0.2)
  assert(placePin(g, null))
  const hold = pos(g, 0)
  tick(g, 6)
  assert(gap(g.hero, hold) < 0.15)
  for (const i of [2, 0, 1, 3, 1]) {
    travelStyle(g, i)
    assert.equal(g.policy, i)
    if (i !== 3) assert(!nav(g).order)
  }
  tick(g, 1)
  assert(gap(g.hero, hold) > 1)
  console.log('PASS order persistence, radius, return, stop and all four travel modes')
}
{
  let g = fresh()
  g.points = 4
  for (const id of [2, 3, 1]) assert(learn(g, id, 0))
  G.setManual(g, true)
  travelStyle(g, CLICK)
  const a = enemy(g, 1.4, 0, 200),
    b = enemy(g, 0, 1.7, 200)
  g.hero.hp = 80
  tick(g, .15)
  assert.equal(G.target(g),a)
  assert(a.hp<a.max && b.hp===b.max)
  assert.equal(g.swings,1)
  assert(g.cds.slice(1).every(n=>n===0))
  const after=a.hp
  G.selectTarget(g, b.id)
  tick(g,1.5)
  assert(b.hp<b.max)
  assert.equal(a.hp,after)
  assert.equal(G.target(g),b)
  assert(g.cds.slice(1).every(n=>n===0))
  assert(g.swings>1)
  assert.equal(a.hp,after)
  assert.equal(G.castSkill(g, 1), '')
  tick(g, 0.1)
  assert(g.cds[2] > 0)
  assert.equal(g.fx.find((f) => f.type === 'bolt').tx, b.x)
  assert.equal(G.castSkill(g, 2), '')
  tick(g, 0.1)
  assert(g.hero.hp > 80)
  assert.equal(G.castSkill(g, 3), '')
  tick(g, 0.1)
  assert(g.cds[1] > 0)
  assert.deepEqual(g.slots, [0, 2, 3, 1])
  assert.equal(g.stance, 1)
  g = restored(g)
  const health = G.target(g).hp
  tick(g, 1.1)
  assert(g.manual && g.targetId === b.id)
  assert(G.target(g).hp < health)
  const swings=g.swings
  G.selectTarget(g,null)
  tick(g,14)
  assert(g.swings>swings)
  assert(g.cds.slice(1).every(n=>n===0))
  enemy(g,1.6,0,600)
  G.setIdle(g, true)
  assert(!g.manual && g.policy === 1 && !g.targetId)
  tick(g, 1)
  assert(g.cds.some((n) => n > 0))
  G.setManual(g, true)
  assert(!g.idle)
  console.log(
    'PASS auto basic only, manual target, slot order, cooldowns, stance isolation, reload, Idle handoff',
  )
}
{
  let g = fresh()
  G.setManual(g, true)
  const e = enemy(g, 6)
  G.selectTarget(g, e.id)
  assert(G.castSkill(g, 1).includes('Empty'))
  assert.equal(G.castSkill(g, 0), '')
  tick(g, 0.2)
  assert(g.cast && g.hero.moving)
  assert(order(g, pos(g, -2)))
  tick(g, 2)
  assert.equal(e.hp, e.max)
  assert(!g.cast)
  assert(gap(g.hero, nav(g).order) < 0.15)
  assert.equal(G.castSkill(g, 0), '')
  tick(g, 3)
  assert(g.swings>=1)
  const p = pos(g, -14)
  assert(order(g, p))
  tick(g, 5)
  assert(gap(g.hero, nav(g).order) < 0.15 && !g.enemies.length)
  assert(g.wild.includes(e))
  assert(!g.kills)
  console.log('PASS approach, cancel wind-up, combat move and break off without free loot')
}
{
  const g = fresh()
  G.setManual(g, true)
  g.points = 2
  learn(g, 4, 0)
  learn(g, 3, 0)
  g.hero.hp = 40
  assert(!G.castSkill(g, 1))
  tick(g, 0.1)
  assert(g.ward > 0)
  assert(!G.castSkill(g, 2))
  tick(g, 0.1)
  assert(g.hero.hp > 40)
  assert(order(g, site(g, 'shop')))
  tick(g, 12)
  assert.equal(g.phase, 'stop')
  assert.equal(g.site, 'shop')
  G.leave(g)
  assert(order(g, site(g, 'quest')))
  tick(g, 22)
  assert.equal(g.phase, 'offer')
  G.decide(g, false)
  tick(g, 5)
  assert.equal(g.phase, 'walk')
  assert(gap(g.hero, nav(g).order) < 0.15)
  assert(order(g, site(g, 'cave')))
  for (let i = 0; i < 1400 && !g.deep; i++) tick(g, 0.05)
  assert(g.deep)
  g.wild = []
  assert(order(g, g.deep.rooms[1]))
  tick(g, 8)
  assert(g.deep.taken.hall)
  assert(field(g).free(g.hero.x, g.hero.z))
  tick(g, 9)
  assert(gap(g.hero, nav(g).order) < 0.15)
  console.log('PASS manual defenses, shop, declined quest, cave commands and room discovery')
}
{
  const { orderStreet, walkTown, local } = await import('./src/town.js')
  const { district } = await import('./src/streets.js')
  let g = fresh()
  const city = district(0, g.worldSeed),
    { gate, cross } = city.nodes
  assert(order(g, { x: gate.x + 0.85, z: gate.z + 0.5 }))
  tick(g, 13)
  assert(g.town?.foot)
  assert(orderStreet(g, { x: cross.x + 0.75, z: cross.z + 3 }))
  tick(g, 0.55)
  assert(orderStreet(g, { x: gate.x - 0.3, z: gate.z - 3 }))
  tick(g, 8)
  assert(gap(g.hero, { x: gate.x, z: gate.z - 3 }) < 0.01)
  assert(orderStreet(g, { x: cross.x - 3, z: cross.z - 0.5 }))
  tick(g, 3)
  g = restored(g)
  tick(g, 10)
  assert(gap(g.hero, { x: cross.x - 3, z: cross.z }) < 0.01)
  assert(local(g).seen.localJob)
  assert(walkTown(g, 'localJob'))
  tick(g, 3)
  assert.equal(g.town.open, 'localJob')
  g.town.open = null
  assert(G.startJob(g, 0))
  for (let i = 0; i < 800 && !g.outing; i++) tick(g, 0.025)
  assert(g.outing)
  g.wild = []
  assert(order(g, pos(g, 2, 4)))
  tick(g, 3)
  assert(gap(g.hero, g.explore.order) < 0.15)
  for (let i = 0; i < 3; i++) {
    assert(order(g, site(g, 'errand' + i)))
    tick(g, 16)
    assert.equal(g.outing.step, i + 1)
  }
  assert(order(g, gate))
  tick(g, 22)
  assert(!g.outing)
  assert.equal(local(g).jobs[0], 'done')
  console.log('PASS walking into a gate, street snapping, mid-block reversal, save and ordered town job')
}
{
  const g = fresh()
  const { branch, depth } = await import('./src/quests.js')
  assert(order(g, site(g, 'quest')))
  tick(g, 12)
  G.decide(g, true)
  assert(g.trip)
  g.stats.atk = 500
  assert(order(g, branch(0, 6)))
  tick(g, 11)
  assert(g.trip && gap(g.hero, branch(0, 6)) < 0.15)
  assert(order(g, branch(0, depth)))
  tick(g, 45)
  assert.equal(g.quests[0], 'done')
  console.log('PASS roadside quest, directed movement, rescue, reward and return')
}
