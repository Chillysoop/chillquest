import {available as smartAvailable} from './src/contracts.js'
import { entrance } from './entrance-fixture.mjs'
import assert from 'node:assert/strict'
import * as G from './src/game.js'
import * as T from './src/town.js'
import { learn, cooldown } from './src/skills.js'
import { stamp, passes, relics } from './src/loot.js'
import { applyMark, stacks } from './src/runes.js'
import { keepers, treasureKeys, findSite, firstHunt, canAdvance } from './src/treasures.js'
import { idlePosting } from './src/contracts.js'
import { seeded } from './src/atlas.js'
import { startMove } from './src/mobility.js'
import { towns } from './src/settlements.js'
import { category, gifts, makers, parts } from './src/equipment.js'
import { replaceable, replacements } from './src/crafting.js'
Math.random = seeded(2027)
const save = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
const ticks = (g, n = 1) => {
  for (let i = 0; i < n; i++) G.step(g, 0.025)
}
function until(g, closure) {
  for (let i = 0; i < 20000 && !closure() && g.phase !== 'dead'; i++) G.step(g, 0.025)
  assert(
    closure(),
    JSON.stringify([
      g.phase,
      g.area,
      g.contract?.name,
      g.contract?.stage,
      g.deep?.taken,
      g.log.slice(0, 2),
    ]),
  )
}
{
  const g = G.fresh()
  for (let q = 0; q < 5; q++) {
    const combos = new Set(),
      categories = new Set()
    for (let n = 0; n < 3200; n++) {
      const it = G.item(g, 9, q, 6)
      assert.equal(Object.keys(it.rolls).length, 1 + Math.max(1, q))
      for (const [k, row] of Object.entries(it.rolls)) {
        assert(row.value >= row.min && (row.greater ? row.value > row.max : row.value <= row.max))
        assert.equal(row.value, it.stats[k])
        assert(category(k))
        if (k !== 'storm') categories.add(category(k))
      }
      assert(it.gift)
      combos.add([it.gift.maker, it.gift.part, it.gift.key].join(':'))
    }
    assert.equal(combos.size, makers.length * parts.length * Object.keys(gifts).length)
    assert(categories.size >= 3)
  }
  const it = G.keeperPrize(g, 0, null, true)
  assert.equal(it.relic, 'undertow')
  G.stash(g, it)
  for (let i = 0; i < 4; i++) assert.deepEqual(save(g).bag[0], it)
  assert.equal(save(g).collection.undertow.count, 1)
  assert.equal(save(g).gear[0].gift, undefined)
  const k = replaceable(it)[0],
    alt = replacements(it, k.field)[0]
  assert.deepEqual(alt.gift, it.gift)
  assert.equal(alt.rolls[alt.reforged.key].percentile, it.rolls[k.key].percentile)
  assert.equal(alt.rolls[alt.reforged.key].greater, it.rolls[k.key].greater)
  const found = G.item(g, 10, 3, 5)
  g.lootFilter.maker = ((found.gift.maker + 1) % 3) + 1
  assert(!passes(g, found))
  found.locked = true
  assert(passes(g, found))
  console.log(
    'PASS 16,000 items · all 90 maker/part/power combinations at every quality · stored values, reforge and filtering',
  )
}
const keeperHero = (area) => {
  const g = G.fresh()
  g.level = 20
  g.gear[0].stats.atk += 97
  g.gear[1].stats.def += 150
  G.start(g, area)
  g.homeId = towns[0].id
  const v = g.settlements.hearthmere
  v.unlocked = v.seen.waypoint = true
  return g
}
for (const q of keepers) {
  const a = q.region * 3
  let g = keeperHero(a)
  assert.equal(findSite(g, q.index), undefined)
  g.phase = 'door'
  entrance(g, q.kind)
  G.door(g, true)
  const boss = g.wild.find((e) => e.keeper === q.index)
  assert(boss, q.name)
  g.hero.x = boss.x
  g.hero.z = boss.z
  until(g, () => !!g.keeperKills?.[q.index])
  assert.equal(findSite(g, q.index), a)
  const it = g.bag.find((it) => it.sourceKeeper === q.index)
  assert(it && q.items.includes(it.relic))
  if (q.index === 0) {
    assert.equal(it.relic, 'undertow')
    assert(!g.deep.slain)
  }
  for (const key of q.items) {
    // An actual town visit with a known keeper. Each return must pay once.
    let m = keeperHero(a)
    m.keeperSites = { [q.index]: a }
    assert(T.requestTown(m))
    assert(T.walkTown(m, 'waypoint'))
    until(m, () => m.town.open === 'waypoint')
    m.town.open = null
    const id = firstHunt + treasureKeys.indexOf(key)
    if (relics[key][4] && relics[key][4]!==m.archetype) {
      assert(!smartAvailable(m,towns[0],id))
      assert(!G.dungeonJobs(m).includes(id))
      continue
    }
    m.wantedRelic = id
    m.contractMode = 'relic'
    m.contractRisk = 1
    assert.equal(idlePosting(m, towns[0]), undefined)
    m.contractRisk = 2
    assert(!G.startContract(m, id))
    entrance(m, q.kind)
    assert.equal(idlePosting(m, towns[0]), id)
    assert(G.startContract(m, id))
    until(m, () => m.contract?.stage === 1)
    m = save(m)
    until(m, () => m.contract?.paid)
    assert.equal(m.contractWins, 1)
    assert.equal(m.bag.filter((it) => it.sourceKeeper === q.index).length, 1)
    const loot = m.bag.find((it) => it.sourceKeeper === q.index)
    assert(q.items.includes(loot.relic) && loot.gift && loot.quality >= 3)
    m = save(m)
    until(m, () => !m.contract)
    assert(!m.town)
    entrance(m, q.kind)
    assert.equal(m.contractWins, 1)
    assert(G.startContract(m, id))
    G.finishContract(m)
    assert.equal(m.contractWins, 1)
  }
  console.log('PASS', q.name, 'first encounter, both return hunts, reload, repeat and exit')
}

function encounter(key, kind = 'vanguard') {
  const g = G.fresh(kind)
  g.level = 20
  g.points = 19
  g.manual = true
  g.threshold = 0
  for (const i of [1, 2, 4]) learn(g, i, 0)
  if (key) {
    const slot = relics[key][1]
    const item = stamp(G.item(g, slot, 1), key)
    delete item.gift
    g.gear[slot] = item
  }
  G.recalc(g)
  g.hero.hp = g.hero.max
  const e = g.wild[0]
  g.wild = []
  g.phase = 'fight'
  g.enemies = [enemy(g, e, 1)]
  g.stats.crit = 0
  return g
}
function enemy(g, e, d, z = 0) {
  const x = g.hero.x + d,
    y = g.hero.z + z
  return {
    ...e,
    id: ++g.seq,
    kind: 'bone',
    x,
    z: y,
    originX: x,
    originZ: y,
    hp: 5000,
    max: 5000,
    cd: 200,
    interval: 5,
    speed: 0,
    special: 500,
    affix: null,
    role: null,
    elite: false,
    boss: false,
  }
}
function cast(g, id, ready = true) {
  if (ready) g.cds[id] = 0
  assert.equal(G.castSkill(g, g.slots.indexOf(id)), '')
  ticks(g)
}
for (const kind of ['vanguard', 'arcanist']) {
  let g = encounter('undertow', kind)
  const first = g.enemies[0],
    second = enemy(g, first, 4.7)
  g.enemies.push(second)
  cast(g, 1)
  assert(g.undertow && first.hp === 5000)
  assert(second.motion?.kind === 'pull')
  ticks(g, 12)
  g = save(g)
  ticks(g, 22)
  assert(!g.undertow)
  assert(g.enemies.every((e) => e.hp < 5000))
  const locked = g.enemies.map((e) => e.hp)
  ticks(g, 4)
  assert.deepEqual(
    g.enemies.map((e) => e.hp),
    locked,
  )
  const m = encounter('undertow', kind)
  m.enemies[0].boss = true
  cast(m, 1)
  m.enemies[0].x = m.hero.x + 6
  ticks(m, 34)
  assert.equal(m.enemies[0].hp, 5000)
  console.log('PASS delayed pull and blast, reloading mid-cast, charging boss escape', kind)
}
{
  const g = encounter('bloodletter')
  const v = g.enemies[0],
    u = enemy(g, v, 2)
  g.enemies.push(u)
  v.hp = 1
  applyMark(g, v, 'bleed', 2)
  cast(g, 0)
  assert.equal(stacks(u, 'bleed'), 2)
}
{
  const g = encounter('pact')
  g.cds[1] = 1
  const h = g.hero.hp
  assert(canAdvance(g, 1))
  cast(g, 1, false)
  assert(g.hero.hp < h)
  g.cds[2] = 1
  assert(!canAdvance(g, 2))
}
{
  const g = encounter('winterdebt')
  const e = g.enemies[0]
  applyMark(g, e, 'chill')
  cast(g, 0)
  const n = e.hp
  assert(e.debt > 0)
  e.chill = 0.01
  ticks(g)
  assert(!e.debt && e.hp < n)
}
{
  const g = encounter('pilgrim')
  cast(g, 1)
  const e = g.enemies[0],
    h = e.hp
  assert(startMove(g, { x: g.hero.x + 2, z: g.hero.z }, 'dash'))
  ticks(g)
  assert(e.hp < h && !g.imprint)
  assert(g.fx.some((f) => f.type === 'shade'))
}
{
  const g = encounter('stormheart')
  for (const i of [2, 3, 4, 5]) g.enemies.push(enemy(g, g.enemies[0], i))
  cast(g, 2)
  assert(g.enemies.every((e) => e.hp < 5000))
}
{
  const g = encounter('eclipse')
  const v = enemy(g, g.enemies[0], 1, 3.4)
  g.enemies.push(v)
  applyMark(g, g.enemies[0], 'void')
  cast(g, 1)
  assert(v.hp < 5000)
}
{
  const g = encounter('furnace')
  g.hero.hp = 60
  applyMark(g, g.enemies[0], 'venom', 2)
  cast(g, 1)
  assert(g.hero.hp > 60)
}
{
  const g = encounter('venomheart')
  g.swings = 2
  cast(g, 0)
  assert(stacks(g.enemies[0], 'venom'))
}
for (const key of ['hoarfrost', 'anvil', 'thorns']) {
  const g = encounter(key, key === 'hoarfrost' ? 'arcanist' : 'vanguard')
  const e = g.enemies[0]
  cast(g, 4)
  if (key === 'anvil') assert(e.stun > 0 && e.hp < 5000)
  else {
    e.cd = 0
    g.ward = 1
    ticks(g, 10)
    assert(stacks(e, key === 'hoarfrost' ? 'chill' : 'venom') > 0, key)
  }
}
console.log('PASS all twelve legendary effects in live combat')
for (const key of Object.keys(gifts)) {
  const g = encounter()
  g.hero.hp -= 20
  g.cds[1] = 5
  g.gear[0].gift = { maker: 0, part: 1, key, period: 2, chance: 50 }
  cast(g, 0)
  assert(!g.hero.rolls.ready[key])
  cast(g, 0)
  assert(g.hero.rolls.ready[key] > g.seconds)
  assert(g.fx.some((f) => f.text === gifts[key][0]))
}
console.log('PASS Tidewheel thresholds for all six powers')

{
  const { imprint, imprintOptions } = await import('./src/crafting.js')
  const g = G.fresh()
  const it = G.item(g, 9, 2, 4)
  g.gear[9] = it
  g.recipes = ['undertow']
  it.stone = 2
  const original = structuredClone(it)
  const lost = imprintOptions(g, it)[0].lost
  assert(!imprint(g, 9, 'undertow'))
  Object.assign(g, { phase: 'stop', site: 'forge', trail: g.hero.x })
  it.locked = true
  assert(!imprint(g, 9, 'undertow'))
  delete it.locked
  assert(!imprint(g, 9, 'bloodletter'))
  const start = g.gold
  assert(imprint(g, 9, 'undertow'))
  assert(!imprint(g, 9, 'undertow'))
  assert.equal(g.gold, start - 48)
  assert.equal(it.id, original.id)
  assert.deepEqual(it.gift, original.gift)
  assert.equal(it.stone, original.stone)
  assert.equal(it.relic, 'undertow')
  delete original.stats[lost]
  assert.deepEqual(it.stats, original.stats)
  console.log('PASS imprint preserves the host, part, trigger, socket and all other bonuses')
}
for (const maker of [1, 2]) {
  const g = encounter(),
    e = g.enemies[0]
  g.gear[0].gift = { maker, part: 2, key: 'scar', chance: 100 }
  cast(g, 0)
  assert(!stacks(e, 'bleed'))
  cast(g, 1)
  assert.equal(stacks(e, 'bleed'), 1)
  assert.equal(g.hero.rolls.ready.scar, g.seconds + makers[maker].cd)
  cast(g, 1)
  assert.equal(stacks(e, 'bleed'), 1)
}
console.log('PASS spell condition, Embersteel and Nightglass cooldowns')
{
  const g = keeperHero(0)
  g.wantedRelic = 5
  g.keeperSites = { 0: 0 }
  g.atlas[0].seen.dungeon = true
  g.contractMode = 'relic'
  g.contractRisk = 2
  G.setIdle(g, true)
  assert(T.requestTown(g, { what: 'gear', text: 'Upgrading' }))
  until(g, () => !g.town)
  assert(!g.contract && !g.deep)
  until(g, () => g.phase === 'door')
  assert(G.atEntrance(g) && g.site === 'dungeon')
  until(g, () => g.contractWins === 1 && !g.contract)
  assert.equal(g.lastContract, g.cycle)
  assert.equal(idlePosting(g, towns[0]), undefined)
  assert(Object.values(g.collection || {}).length)
  console.log('PASS Idle left town on foot, walked to the tracked lair and completed its bounty')
}
