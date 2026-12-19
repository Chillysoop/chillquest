import assert from 'node:assert/strict'
import * as G from './src/game.js'
import * as T from './src/town.js'
import { here, waystone } from './src/road.js'
import { entrance } from './entrance-fixture.mjs'
import { towns } from './src/settlements.js'
import {
  seeded,
  field,
  underground,
  turnValve,
  floorMap,
  openEcho,
  unlockGate,
  site,
  gap,
  memory,
  clear,
} from './src/atlas.js'
import { placeTerrain } from './src/terrain.js'
import { decision } from './src/decisions.js'
import { pinFloor, placePin } from './src/scout.js'
import { writeFileSync } from 'node:fs'
const capture = (g, name) => {
  if (process.env.MAP_SCENES) writeFileSync('chart30-' + name + '.json', JSON.stringify(g))
}
const clone = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
Math.random = seeded(172)
const base = G.fresh('vanguard', 4321)
let lo = Infinity,
  hi = 0,
  loops = 0,
  secrets = 0,
  largest = 0
const shapes = new Set()
function flood(d) {
  const m = floorMap(d)
  const reach = new Set([m.index(d.rooms[0].x, d.rooms[0].z)])
  for (const i of reach) for (const j of [i - 1, i + 1, i - m.w, i + m.w]) if (m.cost[j]) reach.add(j)
  for (const q of d.rooms) assert(reach.has(m.index(q.x, q.z)), 'unreachable ' + q.kind)
  assert.equal(new Set(d.rooms.map((q) => q.x + ',' + q.z)).size, d.rooms.length)
  assert.equal(new Set(d.rooms.map((q) => q.kind)).size, d.rooms.length)
  largest = Math.max(largest, m.w * m.h)
}
if (!process.env.MAP_SCENES) {
  for (let i = 0; i < 1200; i++) {
    const area = i % 9,
      kind = i % 2 ? 'cave' : 'dungeon'
    const g = { area, atlas: { [area]: { seed: i } } }
    const run = { seed: Math.imul(i + 7, 0x85ebca6b) >>> 0, floor: (i % 5) + 1, limit: 5, purse: 0 }
    const d = (g.deep = underground(g, kind, run))
    assert.deepEqual(d, underground(g, kind, { ...run }))
    const n = d.rooms.length
    lo = Math.min(lo, n)
    hi = Math.max(hi, n)
    shapes.add(
      d.lines
        .map((line) =>
          line
            .map((p) => p.x - d.rooms[0].x + ',' + p.z)
            .filter((_, j) => j === 0 || j === line.length - 1)
            .join(' '),
        )
        .sort()
        .join('/'),
    )
    assert(d.lines.length >= n - 1)
    if (d.lines.length >= n) loops++
    flood(d)
    placeTerrain(g)
    const switches = d.rooms.filter((q) => q.bit)
    assert.equal(switches.length, 2)
    assert(d.surfaces.some((q) => q.boiler))
    const before = field(g)
    assert(turnValve(d, switches[i % 2]))
    assert(!turnValve(d, switches[i % 2]))
    assert.equal(field(g), before)
    assert(turnValve(d, switches[1 - (i % 2)]))
    assert(!d.surfaces.some((q) => q.boiler))
    assert.notEqual(field(g), before)
    assert.equal(d.rooms.at(-1).kind, 'archive')
    secrets++
    flood(d)
    d.inscription.pos = 3
    assert(openEcho(d))
    assert(clear(field(g), d.rooms[1], d.rooms[4]))
    if (d.locked) assert(unlockGate(d))
    flood(d)
  }
  assert(shapes.size > 950 && loops > 300 && loops < 1190)
  console.log('PASS seeded connectivity, before and after both secret passages', {
    lo,
    hi,
    shapes: shapes.size,
    loops,
    secrets,
    largest,
  })
}
function until(g, check, limit = 42000) {
  for (let j = 0; j < limit && !check(); j++) G.step(g, 0.025)
  assert(
    check(),
    JSON.stringify([
      g.phase,
      g.site,
      g.area,
      g.seconds,
      g.deep?.run,
      g.deep?.seen,
      g.deep?.taken,
      g.deep?.goal,
      g.log.slice(0, 2),
    ]),
  )
}
// Isolate navigation from fight balance. Exercise the real movement loop
// with clear rooms, including the locked galleries in late districts.
if (!process.env.MAP_SCENES) {
  for (let i = 0; i < 120; i++) {
    const g = clone(base)
    g.policy = 2
    g.area = i % 9
    g.atlas[g.area] = g.atlas[0]
    const seed = Math.imul(i + 7, 0x85ebca6b) >>> 0
    g.phase = 'door'
    g.site = i % 2 ? 'cave' : 'dungeon'
    entrance(g, g.site)
    G.door(g, true)
    const d = (g.deep = underground(g, g.deep.kind, { seed, floor: 1 + (i % 5), limit: 5, purse: 0 }))
    placeTerrain(g)
    g.wild = []
    d.slain = true
    until(
      g,
      () => {
        if (d.taken.den && d.locked && !d.gateOpen) unlockGate(d)
        return g.site === 'portal' || g.site === 'descent'
      },
      18000,
    )
    assert(d.taken.archive && d.taken.reliquary)
    for (const q of d.rooms) assert(q.kind === 'entry' || d.taken[q.kind])
  }
  Math.random = seeded(172)
  G.fresh('vanguard', 4321)
  console.log('PASS Explore all reached every chamber on 120 clear floors')
}
function build() {
  const g = clone(base)
  g.level = 19
  g.policy = 2
  g.points = 18
  // Gear survives a reload. Direct changes to the derived stats do not.
  g.gear[0].stats.atk += 400
  g.gear[1].stats.def += 240
  G.recalc(g)
  g.phase = 'door'
  g.site = 'dungeon'
  memory(g).seen.dungeon = true
  Object.assign(g.hero, { x: site(g, g.site).x, z: site(g, g.site).z })
  g.wait = 6
  return g
}
let g = build()
capture(g, 'door')
G.door(g, true, true)
assert.equal(g.deep.run.limit, 3)
const original = JSON.stringify(g.deep.rooms)
assert(!g.deep.seen.vault)
assert(!pinFloor(g, g.deep.rooms[5]))
assert(pinFloor(g, { x: g.hero.x + 2, z: g.hero.z }))
until(g, () => !g.deep.pin)
assert(gap(g.hero, g.deep.rooms[0]) > 1)
until(g, () => g.deep.valves && g.deep.valves !== 3)
capture(g, 'valve')
g = clone(g)
until(g, () => g.deep.valves === 3)
assert(!g.deep.surfaces.some((s) => s.boiler))
until(g, () => g.site === 'descent')
assert(g.deep.taken.archive)
assert.equal(g.deep.run.purse, 2)
g = clone(g)
assert.equal(decision(g), 'descent')
const secs = g.seconds
assert.equal(G.playStep(g, 1), false)
assert.equal(g.seconds, secs)
capture(g, 'descent')
const bank = clone(g),
  prior = bank.ore
assert(G.resolveVault(bank, false))
assert.equal(bank.ore, prior + 2)
assert(!G.resolveVault(bank, false))
until(bank, () => !bank.deep)
assert.equal(memory(bank).bestFloor.dungeon, 1)
assert(gap(bank.hero, site(bank, 'dungeon')) < 0.1)
console.log('PASS detour, sluices, hidden treasury, save during choice, bank once and exit')
const idle = clone(g)
idle.idle = true
idle.kit = 0
until(idle, () => !idle.deep)
assert.equal(idle.ore, prior + 2)
const healthy = clone(g)
healthy.idle = true
healthy.hero.hp = healthy.hero.max
healthy.kit = 3
until(healthy, () => healthy.deep?.run.floor === 2, 300)
assert.equal(healthy.deep.run.purse, 2)
assert(G.resolveVault(g, true))
assert.equal(g.deep.run.floor, 2)
assert(!g.deep.seen.vault)
assert.notEqual(JSON.stringify(g.deep.rooms), original)
assert(!G.resolveVault(g, true))
until(g, () => g.site === 'descent')
assert.equal(g.deep.run.purse, 6)
assert(G.resolveVault(g, true))
until(g, () => g.site === 'portal')
assert.equal(g.deep.run.purse, 0)
assert.equal(memory(g).bestFloor.dungeon, 3)
const total = g.ore
g = clone(g)
until(g, () => !g.deep)
assert.equal(g.ore, total)
console.log('PASS three-floor walk, automatic final bank, Idle bank and continue')
const t = towns[0]
g.homeId = t.id
g.settlements[t.id].unlocked = g.settlements[t.id].seen.waypoint = true
// Light a real outdoor stone. Travel is unavailable before discovery,
// away from the town waypoint, or while an adventure is suspended.
g.wild = []
g.contractsOpen = true
const stone = waystone(g.area, 1)
assert(!G.fieldStones(g).length)
assert(placePin(g, stone))
until(g, () => G.fieldStones(g).length > 0)
until(g, () => !g.explore.pin)
assert(!G.useStone(g, stone.id))
assert(!G.startContract(g, 1))
assert(T.requestTown(g))
assert(!G.useStone(g, stone.id))
assert(T.walkTown(g, 'waypoint'))
until(g, () => g.town?.open === 'waypoint')
g.town.open = null
g = clone(g)
capture(g, 'waypoint')
assert(!G.useStone(g, 0))
assert(!G.useStone(g, 18))
assert(!G.startContract(g, 0) && !G.startContract(g, 1) && !G.startContract(g, 17))
assert(!G.door(g, true, 5))
// Reach a second stone on foot, then revisit each district from town.
// A completed chapter must still have a usable beacon on the return trip.
if (!process.env.MAP_SCENES) {
  let cross = clone(g)
  G.start(cross, 8)
  cross.wild = []
  cross.high = 8
  const stone8 = waystone(8, 0)
  assert(placePin(cross, stone8))
  until(cross, () => !cross.explore.pin && G.fieldStones(cross).some((s) => s.id === stone8.id), 1500)
  assert(!memory(cross).seen.cave && !memory(cross).seen.dungeon)
  memory(cross).guardian = true
  site(cross, 'exit').visited = true
  cross.phase = 'win'
  for (const target of [stone, stone8]) {
    assert(T.requestTown(cross))
    assert(T.walkTown(cross, 'waypoint'))
    until(cross, () => cross.town?.open === 'waypoint')
    cross = clone(cross)
    assert(G.useStone(cross, target.id))
    assert(!cross.town && !cross.deep && cross.phase === 'walk')
    assert.equal(cross.area, target.area)
    assert(gap(cross.hero, target) < 0.01)
    if (!target.area) assert.equal(memory(cross).bestFloor.dungeon, 3)
  }
  assert(!memory(cross).seen.cave && !memory(cross).seen.dungeon)
  assert(!site(cross, 'exit').visited)
  assert(memory(cross).guardian)
  console.log(
    'PASS round trip between districts, hidden entrances, saved vault progress and return to beacon',
  )
}
const trips = memory(g).dungeonTrips
assert(G.useStone(g, stone.id))
assert.equal(g.phase, 'walk')
assert(!g.town && !g.deep)
assert(gap(g.hero, stone) < 0.01)
const gate = site(g, 'dungeon')
assert(gap(g.hero, gate) > 10)
assert.equal(memory(g).dungeonTrips, trips)
assert(placePin(g, gate))
const time = g.seconds
until(g, () => g.phase === 'door')
assert(g.seconds > time + 2 && gap(g.hero, gate) < 0.1 && !g.deep)
assert.equal(g.site, 'dungeon')
capture(g, 'challenge')
const remote = clone(g)
remote.hero.x += 10
assert(!G.door(remote, true))
assert(!G.startContract(remote, 1))
assert(!G.startContract(g, 0))
console.log('PASS lit outdoor waypoint, blocked town vaults, saved discovery and final walk')
G.door(g, true, 5)
assert.notEqual(JSON.stringify(g.deep.rooms), original)
for (let i = 1; i <= 5; i++) {
  assert.equal(g.deep.run.floor, i)
  assert(!g.deep.seen.vault)
  until(g, () => g.site === 'descent' || g.site === 'portal')
  assert.equal(g.deep.valves, 3)
  assert(g.deep.taken.archive)
  assert(g.deep.slain)
  if (i !== 5) {
    g = clone(g)
    assert(G.resolveVault(g, true))
  } else {
    assert.equal(g.site, 'portal')
    assert(g.find.detail.includes('30 star ore'))
  }
}
g = clone(g)
until(g, () => !g.deep)
assert.equal(memory(g).bestFloor.dungeon, 5)
assert(!g.town && gap(g.hero, site(g, 'dungeon')) < 0.1)
assert(placePin(g, site(g, 'dungeon')))
until(g, () => g.phase === 'door')
G.door(g, true, 3)
until(g, () => g.site === 'descent')
assert(G.resolveVault(g, true))
until(g, () => g.phase === 'fight')
g.kit = 0
g.manual = true
g.hero.hp = 0
G.step(g, 0.025)
assert.equal(g.phase, 'dead')
assert.equal(g.deep.run.purse, 0)
const ore = g.ore
g = clone(g)
G.retry(g)
assert.equal(g.ore, ore)
assert(!g.town && !g.deep)
assert(g.hero.hp > 0)
console.log('PASS five-floor doorstep delve, new layout and loss of unbanked bonus on defeat')
