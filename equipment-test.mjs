import assert from 'node:assert/strict'
import * as G from './src/game.js'
import * as L from './src/loot.js'
import * as E from './src/equipment.js'
import * as B from './src/loadouts.js'
import { seeded } from './src/atlas.js'
import { learn } from './src/skills.js'
const save = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
Math.random = seeded(437)
function pair() {
  const g = G.fresh()
  g.phase = 'win'
  G.advance(g)
  return g
}
function check(g) {
  const items = [
    ...g.gear,
    ...(g.partner?.gear || []),
    ...g.bag,
    ...g.overflow,
    ...g.storage,
    ...g.drops.map((p) => p.it),
  ].filter((x) => !x.empty)
  assert.equal(new Set(items.map((it) => it.id)).size, items.length)
  for (const v of G.party(g)) {
    assert.equal(v.gear.length, E.positions.length)
    v.gear.forEach((it, i) => assert(it.slot === i && L.fits(v, it)))
    assert(Object.values(v.stats).every(Number.isFinite))
  }
}
{
  const old = pair()
  old.gear[0].locked = true
  assert(B.saveSet(old, 0))

  const g = save(old)
  assert.deepEqual(g.gear, old.gear)
  assert.equal(g.stats.reach, 1.77)
  const helm = G.item(g, 5, 3)
  g.bag.push(helm)
  assert(G.equipFromPack(g, g.bag.indexOf(helm)))
  assert(B.restoreSet(g, 0))
  assert(g.gear[5].empty)
  assert(g.bag.some((it) => it.id === helm.id))
  check(g)
  console.log('PASS party saves, loadouts and new slots')
}
{
  let g = pair()
  g.bag = []
  assert(B.saveSet(g, 0))
  for (let i = 4; i < 12; i++) {
    const it = G.item(g, i, 2, 6)
    g.bag.push(it)
    assert(G.equipFromPack(g, g.bag.indexOf(it), false, i))
  }
  G.recalc(g)
  assert(B.saveSet(g, 1))
  const original = g.gear.map((it) => it.id)
  const ring = g.gear[2]
  g.bag.push(G.item(g, 2, 1))
  assert(G.equipFromPack(g, 0, false, 2))
  assert(G.equipFromPack(g, 0, false, 10))
  assert(G.equipFromPack(g, 0, false, 2))
  assert.equal(g.gear[10].id, ring.id)
  g = save(g)
  assert(B.restoreSet(g, 1))
  assert.deepEqual(
    g.gear.map((it) => it.id),
    original,
  )
  while (g.bag.length < 80) g.bag.push(G.item(g, 0))
  assert(B.restoreSet(g, 0))
  assert.equal(g.gear.filter((it) => it.empty).length, E.positions.length - 4)
  assert.equal(g.overflow.length, 8)
  assert(B.restoreSet(g, 1))
  assert.deepEqual(
    g.gear.map((it) => it.id),
    original,
  )
  g.gear[2].locked = true
  const better = L.stamp(G.item(g, 2, 4, 90), 'shepherd')
  g.bag.unshift(better)
  // Exercise the lead hero's one available hand in isolation. A free
  // companion slot otherwise wins this particular comparison in Idle.
  G.setIdle(g, true)
  assert.equal(g.gear[2].id, ring.id)
  assert.equal(g.gear[10].id, better.id)
  assert(L.has(g, 'shepherd'))
  check(g)
  console.log('PASS physical ring swaps, full packs, partial builds, lock-aware Idle and no duplication')
}
for (const kind of ['vanguard', 'arcanist','ranger','reaver']) {
  const g = G.fresh(kind),
    suits = new Set(),
    forms = new Set(),
    drops = new Set(),
    prefixes = new Set(),
    suffixes = new Set()
  for (let i = 0; i < 8000; i++) {
    const it = L.rollDrop(g, G.item(g, i % E.positions.length, 2, 4))
    if (it.suit) suits.add(it.suit)
    if (it.weapon) forms.add(it.weapon)
    if (it.relic) drops.add(it.relic)
    prefixes.add(it.prefix)
    suffixes.add(it.suffix)
    assert(Number.isFinite(L.rating(it, g)))
  }
  assert.equal(forms.size, 13)
  assert.equal(drops.size, 49)
  assert.deepEqual(drops, new Set(Object.keys(L.relics)))
  assert.equal(suits.size, 3)
  assert.equal(prefixes.size, 12)
  assert.equal(suffixes.size, 11)
  for (const k of E.suitKeys) {
    const suit = E.suits[k]
    g.gear = g.gear.map((it, i) => E.blank(i))
    suit.slots.forEach((slot, i) => {
      g.gear[slot] = E.dress(G.item(g, slot, 2), k)
      const stats = E.bonuses(g.gear)
      assert.equal(E.pieceCount(g.gear, k), i + 1)
      if (i === 0) assert.deepEqual(stats, {})
      if (i === 1) assert.deepEqual(stats, suit.bonuses[0])
      if (i === 3) assert.deepEqual(stats, { ...suit.bonuses[0], ...suit.bonuses[1] })
    })
  }
  g.gear[10] = E.dress(G.item(g, 10), 'sky')
  assert.equal(E.pieceCount(g.gear, 'sky'), 5)
  g.gear[11] = E.blank(11)
  assert.equal(E.pieceCount(g.gear, 'sky'), 4)
  g.gear[12]=E.blank(12)
  assert.equal(E.pieceCount(g.gear, 'sky'), 3)
  for (const [i, it] of G.shopStock(g).entries()) {
    assert.equal(i, it.slot)
    assert(E.gearIcon(it))
  }
  const filter = g.lootFilter
  filter.min = 3
  const ordinary = G.item(g, 5, 1)
  assert(!L.passes(g, ordinary))
  ordinary.locked = true
  assert(L.passes(g, ordinary))
  filter.min = 0
  filter.special = true
  assert(!L.passes(g, G.item(g, 8, 4)))
  assert(L.passes(g, E.dress(G.item(g, 5, 2), 'cinder')))
  assert.deepEqual(save(g).lootFilter, filter)
  console.log(
    'PASS',
    kind,
    forms.size+' forms, '+drops.size+' relics, '+suits.size+' sets, affixes, merchants, persistent filter',
  )
}
// Exercise live patrol actors and timer logic through the simulation.
function field(g = G.fresh()) {
  g.manual = true
  g.threshold = 0
  g.phase = 'fight'
  const e = g.wild[0]
  g.wild = []
  Object.assign(e, {
    x: g.hero.x + 1,
    z: g.hero.z,
    cd: 100,
    interval: 10,
    special: 999,
    hp: 10000,
    max: 10000,
    speed: 0,
  })
  e.originX = e.x
  e.originZ = e.z
  g.enemies = [e]
  g.stats.crit = 0
  return g
}
const tick = (g, n = 1) => {
  while (n-- > 0) G.step(g, 0.025)
}
function cast(g, i = 0) {
  g.cds[g.slots[i]] = 0
  assert.equal(G.castSkill(g, i), '')
  tick(g)
}
{
  const g = field()
  const e = g.enemies[0]
  g.gear[0] = L.stamp(G.item(g, 0, 2), 'bloodthorn')
  g.stats.crit = 100
  for (let i = 0; i < 4; i++) cast(g)
  assert.equal(e.bleeds.Rowan.length, 3)
  G.selectTarget(g,null) // Let the last applications expire without refreshing them.
  let restored = save(g)
  const hp = restored.enemies[0].hp
  tick(restored, 42)
  assert(restored.enemies[0].hp < hp)
  tick(restored, 86)
  assert.equal(restored.enemies[0].bleeds.Rowan.length, 0)
}
{
  const g = field()
  g.points = 1
  assert(learn(g, 2, 0))
  g.gear[0] = L.stamp(G.item(g, 0, 2), 'stormcaller')
  g.enemies.push({ ...g.enemies[0], id: 889, x: g.hero.x + 2 })
  cast(g, 1)
  assert.equal(g.fx.filter((f) => f.type === 'bolt').length, 3)
}
{
  const g = field()
  const e = g.enemies[0]
  g.gear[3] = L.stamp(G.item(g, 3, 2), 'ashwalk')
  e.wind = { x: g.hero.x, z: g.hero.z, r: 1.8, t: 0.09, max: 0.09 }
  tick(g)
  g.hero.x -= 2.5
  tick(g, 4)
  assert(g.emberTrail?.t > 0)
  const hp = e.hp
  tick(g, 21)
  assert(e.hp < hp)
}
{
  const g = field(pair())
  g.gear[2] = L.stamp(G.item(g, 2, 2), 'shepherd')
  g.stats.leech = 100
  g.hero.hp -= 60
  const hp = g.hero.hp
  cast(g)
  assert(g.hero.hp > hp)
}
{
  const g = field()
  const e = g.enemies[0]
  e.kind = 'imp'
  g.hero.hp = 50
  const control = save(g)
  g.gear[11] = L.stamp(G.item(g, 11, 2), 'laststand')
  for (const v of [g, control]) {
    Math.random = seeded(18)
    cast(v)
  }
  assert(e.hp < control.enemies[0].hp)
  g.gear[1].stats.fireRes = 91
  G.recalc(g)
  assert.equal(g.stats.fireRes, 75)
  for (const v of [g, control]) {
    const foe = v.enemies[0]
    foe.cd = 0
    foe.dmg = 22
    v.hero.hp = v.hero.max
    Math.random = seeded(824)
    tick(v)
  }
  assert(g.hero.max - g.hero.hp < control.hero.max - control.hero.hp)
  assert.equal(E.matchup('fire', 'frost'), 1.25)
  assert.equal(E.matchup('fire', 'fire'), 0.75)
}
console.log('PASS live bleed, bounce, dodge flames, companion healing, Last Stand and elemental reduction')
