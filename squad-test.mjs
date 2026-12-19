import assert from 'node:assert/strict'
import * as G from './src/game.js'
import * as S from './src/squad.js'
import * as F from './src/frontier.js'
import { focus } from './src/tactics.js'
import { learn } from './src/skills.js'
import { field, gap, seeded, clear } from './src/atlas.js'
const restore = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
const step = (g, n = 1) => {
  while (n--) G.step(g, 0.025)
}
function team(hero = 'ranger', ally = 'arcanist') {
  Math.random = seeded(821)
  const g = G.fresh(hero)
  assert(!S.setOrders(g, 1))
  assert(!G.recruit(g, ally))
  g.level = 16
  g.points = 15
  g.phase = 'win'
  G.advance(g)
  assert(G.recruit(g, ally))
  g.hero.facing = Math.PI / 2
  for (const a of G.party(g)) {
    G.recalc(a)
    a.stats.crit = 0
    a.hero.forceCD = a.hero.stepCD = 90
  }
  return g
}
function fight(g, x = 2) {
  const e = g.wild[0]
  Object.assign(e, {
    kind: 'bone',
    hp: 50000,
    max: 50000,
    x,
    z: 0,
    originX: x,
    originZ: 0,
    cd: 90,
    special: 90,
    speed: 0,
  })
  g.wild = []
  g.enemies = [e]
  g.phase = 'fight'
  return e
}
{
  let g = team()
  assert.equal(S.orders(g).aim, 'free')
  assert(!S.setOrders(g, 3))
  assert(!S.setOrders(g, 1, { reply: 4 }))
  assert(!S.setOrders(g, 2, { shape: 'unknown' }))
  assert(S.setOrders(g, 1, { name: 'Two lights', aim: 'guard' }))
  assert(S.setOrders(g, 2, { name: 'Left flank', reply: 1 }))
  assert(S.setOrders(g, 1))
  g = restore(g)
  assert.equal(S.orders(g).name, 'Two lights')
  assert.equal(g.squad.plans[2].name, 'Left flank')
  G.setIdle(g, true)
  assert.equal(S.orders(g).aim, 'guard')
  assert(G.swapLead(g))
  assert.equal(S.orders(g).name, 'Two lights')
  assert.equal(G.party(g)[1].heroName, 'Rowan')
  console.log('PASS solo gate, three saved presets, Idle, switching leaders')
}
{
  const g = team()
  const a = G.party(g)[1]
  const e = fight(g, 2)
  const o = { ...e, id: e.id + 2, x: 4, hp: 1 }
  g.enemies.push(o)
  g.plans[0].priority = 'weak'
  a.plans[0].priority = 'strong'
  assert.equal(focus(g, g.enemies), o)
  assert.equal(focus(a, g.enemies), e)
  for (const [aim, want] of [
    ['assist', o],
    ['guard', e],
    ['split', e],
    ['free', e],
  ]) {
    S.setOrders(g, 0, { aim })
    assert.equal(focus(a, g.enemies), want, aim)
    assert.equal(focus(g, g.enemies), o)
  }
  G.setManual(g, true)
  S.setOrders(g, 0, { aim: 'assist' })
  G.selectTarget(g, e.id)
  assert.equal(focus(a, g.enemies), e)
  G.selectTarget(g, o.id)
  assert.equal(focus(a, g.enemies), o)
  step(g)
  assert(g.cds[0]>0 && g.cds.slice(1).every(n=>!n)) // Only the selected target's basic attack repeats.
  assert(!g.cast)
  g.enemies = [e]
  assert.equal(focus(a, g.enemies), e)
  S.setOrders(g, 0, { aim: 'split' })
  assert.equal(focus(a, g.enemies), e)
  console.log('PASS four priorities, fallback to single enemy and manual target handoff')
}
{
  const g = team()
  g.policy = 3
  g.wild = []
  const u = g.partner.hero
  for (const shape of ['line', 'rear', 'flank']) {
    S.setOrders(g, 0, { shape })
    const v = S.trailPoint(g)
    assert(v)
    step(g, 70)
    assert(gap(u, v) < 0.2, JSON.stringify([shape, v, u]))
    assert(field(g).free(u.x, u.z))
  }
  const m = field(g)
  // Find the edge of a real wall rather than faking the nav mesh.
  const edge = Array.from({ length: m.cost.length }, (_, i) => m.at(i)).find(
    (p) => m.free(p.x, p.z) && !m.free(p.x - 3.9, p.z),
  )
  assert(edge)
  Object.assign(g.hero, edge, { facing: Math.PI / 2 })
  Object.assign(u, edge)
  S.setOrders(g, 1)
  assert.equal(S.trailPoint(g), undefined)
  console.log('PASS travelling offsets and narrow ground fallback')
}
{
  const g = team(),
    a = G.party(g)[1],
    e = fight(g)
  S.setOrders(g, 1)
  const v = S.combatPoint(a, e, a.stats.reach)
  assert(v && v.x < g.hero.x && clear(field(g), a.hero, v))
  g.fronts = [{ ...v, r: 1.1 }]
  assert(!S.combatPoint(a, e, a.stats.reach))
  g.fronts = []
  e.wind = { ...v, r: 1 }
  assert(!S.combatPoint(a, e, a.stats.reach))
  delete e.wind
  S.setOrders(g, 0, { shape: 'flank' })
  G.setManual(g, true)
  step(g, 140)
  assert(a.hero.x > e.x, JSON.stringify([e.x, a.hero.x]))
  assert(e.hp < e.max)
  console.log('PASS combat spacing, avoidance of telegraphs, flank while attacking')
}
{
  let g = team()
  S.setOrders(g, 1)
  const e = fight(g)
  g.partner.cds[0] = 0.6
  step(g)
  assert.equal(S.armed(g), e)
  assert(!S.finishLink(G.party(g)[1], e, 1))
  assert(!S.finishLink(G.party(g)[1], { ...e }, 0))
  g = restore(g)
  const plain = restore(g)
  S.setOrders(plain, 1, { opener: -1 })
  const original = g.enemies[0].hp
  Math.random = () => 0.5
  step(g, 24)
  step(plain, 24)
  const damage = original - g.enemies[0].hp
  const base = original - plain.enemies[0].hp
  assert(Math.abs(damage - 1.35 * base) < 1, JSON.stringify([damage, base]))
  assert.equal(g.fx.filter((f) => f.kind === 'linked').length, 1)
  assert(!g.link)
  assert(!S.finishLink(G.party(g)[1], g.enemies[0], 0))
  step(g, 84)
  assert(!g.link)
  console.log('PASS exact linked damage, single use, cooldown and mid-window save', base, damage)
}
{
  const g = team(),
    e = fight(g)
  S.setOrders(g, 1)
  g.partner.cds[0] = 4
  step(g)
  assert.equal(S.armed(g), e)
  step(g, 102)
  assert(!S.armed(g))
  step(g, 63)
  assert(!g.fx.some((f) => f.kind === 'linked'))
  g.linkReady = 0
  S.primeLink(g, e, 0)
  assert(S.armed(g))
  G.swapLead(g)
  assert(!S.armed(g))
  g.linkReady = 0
  S.primeLink(g, e, 0)
  g.enemies = []
  assert(!S.armed(g))
  step(g)
  assert(!g.link)
  assert.equal(g.phase, 'walk')
  console.log('PASS expired attack, leader swap, target gone and combat ending')
}
for (const [kind, ally] of [
  ['arcanist', 'reaver'],
  ['ranger', 'vanguard'],
  ['reaver', 'reaver'],
  ['vanguard', 'ranger'],
]) {
  const g = team(kind, ally),
    a = G.party(g)[1]
  S.setOrders(g, 2)
  const e = fight(g, 1.8)
  assert(!S.trained(g, S.orders(g)))
  assert(!S.waitForLead(a, 2, null))
  assert(learn(g, 1, 0) && learn(a, 2, 0))
  assert.equal(a.slots[1], 2)
  assert(S.trained(g, S.orders(g)))
  g.cds[1] = 0.5
  a.plans[0].rules[2] = 'ready'
  a.plans[0].rules[0] = 'off'
  assert(S.waitForLead(a, 2, null))
  assert(!S.waitForLead(a, 2, { ready: true, action: 2 }))
  step(g, 10)
  assert.equal(a.cds[2], 0)
  step(g, 15)
  assert(a.cds[2] > 0 && g.cds[1] > 0, kind)
  assert(
    g.fx.some((f) => f.kind === 'linked'),
    kind,
  )
  assert(e.hp > 0)
}
console.log('PASS real cross-class linked skills including duplicates and reordered bars')
{
  const g = team(),
    a = G.party(g)[1]
  S.setOrders(g, 2)
  learn(g, 1, 0)
  learn(a, 2, 0)
  fight(g)
  G.setManual(g, true)
  assert(!S.waitForLead(a, 2, null))
  G.setManual(g, false)
  g.cds[1] = 1
  assert(S.waitForLead(a, 2, null))
  g.seconds += 1.3
  assert(!S.waitForLead(a, 2, null))
  a.plans[0].rules[2] = 'off'
  step(g, 100)
  assert.equal(a.cds[2], 0)
  assert(!g.fx.some((f) => f.kind === 'linked'))
  console.log('PASS bounded wait and disabled follow-up stays disabled')
}
