import assert from 'node:assert/strict'
import { seeded } from './src/atlas.js'
import { rand, rollItem } from './src/equipment.js'
import { bossDrop, bosses } from './src/bosses.js'
import { passes, allStats } from './src/loot.js'
import {
  activePulses,
  fieldRoll,
  infusions,
  climate,
  worldItem,
  drops,
  choose,
  bossOdds,
  localPower,
} from './src/drops.js'
import { entrance } from './entrance-fixture.mjs'
import * as G from './src/game.js'
const restore = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
const starts = new Set(),
  sequences = new Set(),
  powers = new Set(),
  chests = new Set()
for (let run = 0; run < 36; run++) {
  Math.random = seeded(5000 + run)
  const g = G.fresh('vanguard', 123)
  const opening = g.bag[1]
  assert.equal(opening.infusion, climate(g))
  starts.add(opening.infusion)
  assert.equal(g.slots.length, 1)
  assert(!g.gear.some((it) => it.infusion != null))
  const trace = () =>
    Array.from({ length: 36 }, () => {
      g.kills++
      const d = fieldRoll(g, { kind: 'bone' })
      return d.hit ? [d.slot, d.grade] : null
    })
  sequences.add(JSON.stringify(trace()))
  const copy = restore(g)
  const first = trace()
  const second = Array.from({ length: 36 }, () => {
    copy.kills++
    const d = fieldRoll(copy, { kind: 'bone' })
    return d.hit ? [d.slot, d.grade] : null
  })
  assert.deepEqual(second, first)
  for (let i = 0; i < 9; i++) assert.notEqual(climate(g, i), climate(g, i + 1))
  entrance(g)
  G.door(g, true)
  const twin = restore(g)
  const it = bossDrop(g, 'root', 1)
  assert.deepEqual(bossDrop(twin, 'root', 1), it)
  chests.add(JSON.stringify([it.name, it.stats]))
}
assert.equal(starts.size, 6)
assert(sequences.size >= 35 && chests.size >= 35)
console.log(
  'PASS same map, 36 campaigns ·',
  starts.size,
  'starting powers,',
  sequences.size,
  'early sequences,',
  chests.size,
  'first guardian rolls · restore preserves drops',
)
function check(observed, expected, n) {
  const mean = (n * expected) / 10000
  assert(
    Math.abs(observed - mean) < 6 * Math.sqrt(mean * (1 - expected / 10000)) + 2,
    'distribution outside sampling range',
  )
}
const N = 120000
for (const [key, table] of Object.entries(drops)) {
  const g = G.fresh('ranger', 456)
  const counter = [0, 0, 0, 0, 0]
  let found = 0,
    ordinary = 0,
    preferred = 0
  for (let i = 0; i < N; i++) {
    g.kills = 100 + i
    const d = fieldRoll(g, { kind: 'bone', elite: key === 'elite', boss: key === 'boss' })
    assert.equal(d.source, key)
    if (d.hit) {
      ordinary++
      counter[d.grade]++
    }
    if ([1, 4, 8].includes(d.slot)) preferred++
    if (d.world != null) {
      found++
      const it = worldItem(g, d, 5)
      powers.add(it.name)
      assert(it.resonant && it.quality === 4 && it.requires === null)
      assert(allStats(it)[infusions[d.world].stat] >= infusions[d.world].value)
      assert(passes({ ...g, lootFilter: { min: 5 } }, it))
    }
  }
  assert.equal(g.lootRun.worldFound, 63)
  assert.equal(g.lootRun.worldDrops, found)
  assert(preferred > N * 0.68)
  check(found, table.world, N)
  check(ordinary, table.chance, N)
  counter.forEach((n, i) => check(n, table.grades[i], ordinary))
}
assert.equal(powers.size, 6)
assert.equal(new Set(Object.values(bosses).flatMap((b) => b.pool.map((it) => it.name))).size, 66)
console.log(
  'PASS 360,000 field rolls · creature preferences, rarity, world treasures, bonus stats and journal',
)
for (const challenge of [false, true])
  for (let floor = 1; floor <= 5; floor++) {
    const weights = bossOdds(floor, challenge)
    assert.equal(
      weights.reduce((a, b) => a + b),
      10000,
    )
    const seen = [0, 0, 0, 0]
    for (let seed = 0; seed < N; seed++) seen[choose(Math.floor(rand(seed, 80) * 10000), weights)]++
    seen.forEach((n, i) => check(n, weights[i], N))
  }
assert(bossOdds(5)[2] > bossOdds(1)[2] && bossOdds(1, true)[1] > bossOdds(1)[1])
console.log('PASS all depths and challenges, 1,200,000 table rolls')
for (const a of infusions) {
  Math.random = seeded(6034)
  const g = G.fresh('vanguard', 123)
  const h = g.hero
  const it = rollItem(g, 2, 2, 2, false, 0.3)
  it.infusion = a.id
  g.gear[2] = it
  g.gear[10] = { ...it, id: 999, slot: 10 }
  G.recalc(g)
  g.swings = 5
  assert.equal(activePulses(g).length, 1)
  g.swings = 4
  const e = g.wild[0]
  g.wild = []
  Object.assign(e, { x: h.x + 1.1, z: h.z, max: 5000, hp: 5000, speed: 0, dmg: 0, cd: 30, special: 90 })
  g.enemies = [e]
  g.phase = 'fight'
  for (let i = 0; i < 100 && g.swings === 4; i++) G.step(g, 0.025)
  assert.equal(g.swings, 5)
  assert(
    g.fx.some((f) => f.type === 'burst' && f.color === a.color),
    a.title,
  )
  if (a.id === 1) assert(e.chill && g.ward)
  if (a.id === 3) assert(e.venoms)
  if (a.id === 4) assert(e.seal)
  if (a.id === 5) assert(e.bleeds && g.haste)
  g.swings = 6
  it.resonant = true
  assert.equal(activePulses(g).length, 1)
}
console.log('PASS all six infusions on actual basic attacks, duplicate and Mythic timing')

// Play a real encounter twice from a checkpoint just before a double drop.
// The forced second-kill item and the bonus both survive a packed inventory.
{
  Math.random = seeded(34)
  const g = G.fresh('vanguard', 123)
  g.kills = 1
  const e = g.wild[0]
  g.wild = []
  Object.assign(e, {
    x: g.hero.x + 1.1,
    z: g.hero.z,
    max: 1,
    hp: 1,
    speed: 0,
    dmg: 0,
    cd: 30,
    special: 90,
    elite: false,
  })
  g.enemies = [e]
  g.phase = 'fight'
  while (g.bag.length < 80) g.bag.push(G.item(g, 1))
  const probe = restore(g)
  let roll
  do {
    roll = fieldRoll(probe, e)
  } while (roll.world == null && probe.lootRun.counts.foe < 80000)
  assert.notEqual(roll.world, null)
  g.lootRun.counts.foe = probe.lootRun.counts.foe - 1
  const fight = () => {
    const saved = restore(g)
    for (let i = 0; i < 160 && saved.kills < 2; i++) G.playStep(saved, 0.025)
    assert.equal(saved.kills, 2)
    assert.equal(saved.bag.length, 80)
    assert.equal(saved.overflow.length, 2)
    assert.equal(saved.overflow[1].worldItem, roll.world)
    assert.equal(saved.lootRun.worldDrops, 1)
    assert.equal(saved.lootRun.worldFound, 1 << roll.world)
    assert(saved.fx.some((f) => f.type === 'drop' && f.jackpot))
    return restore(saved).overflow
  }
  assert.deepEqual(fight(), fight())
  console.log(
    'PASS field gear and world treasure together, real kill, overflow, journal and saved item rolls',
  )
}
