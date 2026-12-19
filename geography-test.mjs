import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { field, gap, seeded, memory, pathfind, clear } from './src/atlas.js'
import { towns, gateAt, backroads } from './src/settlements.js'
import { entry, section, base, along, waypoints, waystone } from './src/road.js'
const gates = new Set(),
  routes = new Set(),
  caves = new Set()
const problems = []
// A four-neighbor flood disallows diagonal movement through corners.
function survey(g) {
  const m = field(g),
    cells = m.cost
  const queue = new Int32Array(cells.length),
    seen = new Uint8Array(cells.length)
  let length = 1
  queue[0] = m.index(0, 0)
  seen[queue[0]] = 1
  for (let i = 0; i < length; i++) {
    const p = queue[i]
    for (const k of [p - m.w, p + m.w, p + 1, p - 1]) {
      if (!cells[k] || seen[k] || Math.abs((p % m.w) - (k % m.w)) > 1) continue
      seen[k] = 1
      queue[length++] = k
    }
  }
  for (const [a, p] of m.parts.entries()) {
    const stones = [waystone(a, 0), waystone(a, 1)]
    for (const stone of stones) {
      assert.equal(section(stone.x, stone.z), a)
      assert(m.free(stone.x, stone.z))
      for (const door of p.sites.filter((s) => ['cave', 'dungeon'].includes(s.kind)))
        assert(gap(stone, door) > 8.4)
    }
    const spots = [
      ...stones,
      ...p.sites,
      ...waypoints(a).filter((s) => !['chest', 'shrine'].includes(s.kind)),
      ...p.turns.map((t) => t.tip),
    ]
    if (p.city) {
      const pos = gateAt(a, g.worldSeed)
      assert(gap(p.city.nodes.gate, pos) < 0.01)
      assert.equal(section(pos.x, pos.z), a)
      spots.push(...Object.values(p.city.nodes), ...backroads(a, 0), ...backroads(a, 1))
      gates.add(pos.x + ',' + pos.z)
    }
    for (const s of spots) {
      if (!seen[m.index(s.x, s.z)]) problems.push([g.worldSeed, g.cycle, a, s.kind || s.key, s.x, s.z])
    }
    for (const v of p.crossings) {
      const path = pathfind(m, { x: along(a, 72), z: base(a) + v }, { x: along(a, 82), z: base(a) + v })
      assert(path.length)
    }
    if (!a) {
      routes.add(p.crossings.join(',') + ':' + p.paths.length)
      const cave = p.sites.find((s) => s.kind === 'cave')
      caves.add(cave.x + ',' + cave.z)
    }
  }
}
const total = Number(process.argv[2] || 24)
for (let n = 0; n < total; n++) {
  const seed = n === 0 ? 0 : n === 1 ? 999999999 : (n * 1406777) % 1e9
  const g = G.fresh('vanguard', seed)
  survey(g)
  const alt = G.fresh('arcanist', seed)
  assert.equal(field(alt).key, field(g).key)
  assert.deepEqual(field(g).cost, field(alt).cost)
  assert.deepEqual(field(g).cities, field(alt).cities)
  const reloaded = G.resumeCampaign(JSON.parse(JSON.stringify(g)))
  assert.deepEqual(field(reloaded).cost, field(g).cost)
  g.phase = 'win'
  G.advance(g)
  survey(g)
}
if (problems.length) console.log('inaccessible', problems.length, problems.slice(0, 12))
assert.equal(problems.length, 0)
assert(gates.size > 3 && caves.size > 1 && routes.size > 1)
console.log(
  'PASS',
  total,
  'seeds across',
  18 * total,
  'districts, both chapters, crossings, waypoints, city streets, sites, reloads and class-independent layouts',
  gates.size,
  caves.size,
  routes.size,
)
