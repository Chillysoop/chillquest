import { onBank } from './far-bank.js'
import { farTales } from './far-tales.js'
import { district } from './streets.js'
import { gateAt, townAt, backroads, jobFor, decisions, landing, berth } from './settlements.js'
import {
  entry,
  span,
  road,
  route,
  waypoints,
  ford,
  labels,
  base,
  direction,
  along,
  offset,
  section,
  pitch,
  bounds,
} from './road.js'
import { quests, fork, branch, depth } from './quests.js'

export const policies = ['Direct', 'Wander', 'Explore all', 'Click to move']
export const advice = [
  'Favor the main road. Stop for travelers and follow local signs. Skip optional ruins.',
  'Fight nearby enemies you can handle, collect treasure, then investigate landmarks.',
  'Clear nearby enemies, collect treasure and check every fork, even underground.',
  'Right-click to move and hold. Auto guards the pin. In Manual, select a foe for repeated basic attacks. Use 2–4 for skills.',
]
export const caves = [
  'Glowroot Grotto',
  'Foxfire Cavern',
  'The Mossjaw',
  'Honeycomb Deep',
  'Coppervein Cave',
  'The Drowned Gallery',
  'Glassfang Hollow',
  'Starwell Cavern',
  'The Singing Ice',
]
export const tombs = [
  'Thornwatch Crypt',
  'Ivory Chapel',
  'The King’s Cellar',
  'Sepulcher of Ash',
  'Bellfoundry Vault',
  'The Red Archive',
  'Rimewatch Prison',
  'The Sunless Court',
  'Vault of Stars',
]
export const under = (k) => k === 'cave' || k === 'dungeon' || k === 'postern'
export const cache = (k) => k.startsWith('cache')
export const untamed = (k) => k.startsWith('wild')
export const secret = (k) => cache(k) || under(k) || untamed(k)
const finds = [
  'Forager’s hollow',
  'Moonwell',
  'Lost caravan',
  'Wisp circle',
  'Sunstone seam',
  'Forgotten altar',
]
export const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const site = (g, k) => g.stops.find((s) => s.kind === k)
export const nameAt = (g, k) =>
  g.deep?.rooms.find((room) => room.kind === k)?.title ||
  (k === 'postern'
    ? decisions[townAt(g.area).id].passage
    : untamed(k)
      ? finds[+k.slice(4)]
      : k === 'settlement'
        ? onBank(g,townAt(g.area))?.name || 'Town gate'
        : k?.startsWith('errand')
          ? jobFor(g)?.stages[Number(k.slice(-1))]?.[1] || 'Objective'
          : k === 'cave'
            ? caves[g.area]
            : k === 'dungeon'
              ? (g.cycle && farTales[9+g.area]?.place) || tombs[g.area]
              : cache(k)
                ? k === 'cache4'
                  ? 'March seal'
                  : 'Buried treasure'
                : {
                    grove: 'Old standing stones',
                    tracks: 'Crystal trail',
                    runes: 'Broken pillars',
                    crossing: 'River crossing',
                    pin: 'Scout marker',
                    sanctum: 'Relic chamber',
                    belfry: 'Drowned belfry',
                    reliquary: 'Echo reliquary',
                    archive: 'Hidden treasury',
                    vault: 'Sealed coffer',
                    den: 'Crystal seam',
                    hall: 'Sunken hall',
                    passage: 'Hidden passage',
                    wander: 'Scouting',
                  }[k] ||
                  labels[k] ||
                  'Exploring')
export function seeded(n) {
  return () => {
    n = (Math.imul(1664525, n) + 1013904223) >>> 0
    return n / 4294967296
  }
}
export function riverX(x, z, a = section(x, z)) {
  const c = ford(x, a),
    d = z - road(c, a)
  const bank = townAt(a) && offset(a, c) < 20 ? Math.min(13, Math.max(0, base(a) - z - 14) * 0.77) : 0
  return c + direction(a) * (-bank + Math.max(-1.1, Math.min(1.1, d * 0.14)) + 0.5 * Math.sin(d * 0.65))
}
export function water(x, z) {
  const a = section(x, z),
    v = z - base(a)
  // Rivers narrow into springs and pools between the three valleys.
  return v >= -58 && v <= 36 && Math.abs(x - riverX(x, z)) < 1.9
}
export const bridges = [-15, 16]
export const memory = (g) => g.atlas[g.area]
export function setup(g) {
  g.policy ??= 1
  g.atlas ??= {}
  if (g.worldSeed === 'random') g.worldSeed = Math.floor(Math.random() * 1e9)
  if (!memory(g))
    g.atlas[g.area] = {
      seed: g.atlas[0]
        ? surface(g).seed
        : Number.isInteger(g.worldSeed)
          ? (g.worldSeed ^ Math.imul(g.cycle, 0x1b873593)) >>> 0
          : Math.floor(Math.random() * 4294967296),
      visits: 0,
      seen: {},
      claimed: {},
      fog: [],
      last: 0,
    }
  const m = memory(g)
  m.visits++
  g.explore = {
    path: [],
    goal: null,
    track: [],
    pin: null,
    skipped: [],
    tick: 0,
    visit: m.visits,
    seed: m.seed,
  }
  g.deep = null
  const map = surface(g)
  for (const pt of map.sites) {
    const s = site(g, pt.kind)
    if (s) Object.assign(s, pt)
    else g.stops.push({ ...pt, visited: !!m.claimed[pt.kind] })
  }
  g.stops = g.stops.filter((s) => s.kind !== 'chest' && (s.kind !== 'exit' || g.area === 8))
  for (const s of g.stops) if (s.visited) m.seen[s.kind] = true
}
function layout(a, seed, second, worldSeed) {
  const r = seeded(seed)
  const point = (kind, x, z) => ({ kind, x: along(a, x), z: base(a) + z })
  const q = quests[a].offset
  const north = q > 27 && q < 63 ? 1 : r() > 0.5 ? 1 : -1
  const south = q > 80 ? 1 : r() > 0.5 ? 1 : -1
  const unique = Number.isInteger(worldSeed)
  const town = gateAt(a, worldSeed)
  const cx = unique
      ? (town && north < 0 ? 55 : 36) + Math.floor(r() * (town && north < 0 ? 5 : 19))
      : 38 + Math.floor(r() * 13),
    dx = unique ? 91 + Math.floor(r() * 17) : 94 + Math.floor(r() * 9)
  const cz = north * ((second ? 25 : 18) + Math.floor(r() * (unique ? 8 : 4))),
    dz = south * ((second ? 24 : 17) + Math.floor(r() * (unique ? 10 : 5)))
  const opposite = -north * (13 + Math.floor(r() * 6))
  return [
    point('cave', cx, cz),
    point('dungeon', dx, dz),
    point('tracks', cx - 5, cz - north * 5),
    point('runes', dx - 5, dz - south * 5),
    point('grove', 55, opposite),
    point('cache0', 6.4, 7.2),
    point('cache1', cx - 9, cz - north * 2),
    point('cache2', 54 + Math.floor(r() * 6), opposite - north * 4),
    point('cache3', dx + 5, dz - south * 3),
    ...(second ? [point('cache4', a % 2 ? 108 : 46, a % 2 ? -south * 28 : -north * 27)] : []),
    point('shrine', 89, -south * 11),
  ]
}

// Outdoor navigation and the rendered world share a one-metre survey grid.
// Cost biases travel toward paths, but open grass is walkable in every direction.
const worlds = new WeakMap()
import {weave} from './backcountry.js'
export function surface(g) {
  const books = g.atlas
  const ferry = g.settlements?.hearthmere.choice === 'crossing'
  const second = !!g.cycle
  const wharf = !!g.shore?.answered
  const saved = worlds.get(books)?.[0]
  if (saved?.ferry !== ferry || saved?.second !== second || saved?.wharf !== wharf)
    worlds.set(books, createWorld(books, ferry, second, g.worldSeed, wharf, g.terrainEdition))
  return worlds.get(books)[g.area]
}
function createWorld(books, ferry, second, worldSeed, wharf, edition) {
  const { left, right, top, bottom } = bounds
  const m = grid(left, top, right - left + 1, bottom - top + 1)
  m.cost.fill(1.18)
  m.trails = new Float32Array(m.cost.length).fill(20)
  const seed = books[0]?.seed ?? Object.values(books)[0].seed
  const parts = Array.from({ length: 9 }, (_, a) =>
    patch(a, books[a]?.seed ?? (seed ^ Math.imul(a + 1, 2654435761)) >>> 0, second, worldSeed),
  )
  m.ferry = ferry
  m.wharf = wharf
  m.second = second
  m.key = (second ? 'march.' : '') + parts.map((p) => p.seed).join('.') + (ferry ? '.ferry' : '')
  m.lines = []
  m.groves = []
  m.turns = []
  const paths = []
  m.cities = []
  for (const p of parts) {
    if (p.city) m.cities.push(p.city)
    m.lines.push(...p.lines)
    m.groves.push(...p.groves)
    m.turns.push(...p.turns)
    p.paths[0].mark = 'road'
    paths.push(...p.paths)
    for (let j = 0; j < p.cost.length; j++) {
      const { x, z } = p.at(j),
        i = m.index(x, z)
      m.cost[i] = p.cost[j]
      m.trails[i] = Math.min(m.trails[i], p.trails[j])
    }
  }
  for (const a of [2, 5]) {
    const road = []
    road.mark = 'road'
    for (let n = 0; n <= pitch; n++) {
      const x = along(a, span) + direction(a) * Math.sin((n / pitch) * Math.PI * 2) * 3
      const z = base(a) + n
      road.push({ x, z })
      for (let k = -4; k <= 4; k++) {
        const i = m.index(Math.round(x) + k, z)
        m.trails[i] = Math.min(m.trails[i], Math.abs(k + Math.round(x) - x))
        if (Math.abs(k) <= 2) m.cost[i] = 1
      }
    }
    paths.push(road)
    m.lines.push(road)
  }
  if (ferry) {
    // The west bank shortcut links the road directly to the banner trail.
    const line = []
    for (const [a, b] of [
      [
        { x: 8, z: route(8, 0) },
        { x: 9, z: -12 },
      ],
      [
        { x: 9, z: -12 },
        { x: 20, z: -12 },
      ],
      [
        { x: 20, z: -12 },
        { x: 20, z: -18 },
      ],
    ]) {
      const steps = Math.ceil(gap(a, b))
      for (let i = 0; i <= steps; i++) {
        if (line.length && i === 0) continue
        const x = a.x + ((b.x - a.x) * i) / steps,
          z = a.z + ((b.z - a.z) * i) / steps
        line.push({ x, z })
        for (let j = -1; j <= 1; j++)
          for (let k = -1; k <= 1; k++) {
            const idx = m.index(x + j, z + k)
            m.cost[idx] = 0.84
            m.trails[idx] = Math.min(m.trails[idx], Math.hypot(j, k))
          }
      }
    }
    line.mark = 'banner'
    paths.push(line)
    m.lines.push(line)
  }
  if (wharf) {
    // Flooded berthing alcove, opened by the ferryman. Leave the last
    // two metres of channel uncrossable. This is no navigational shortcut.
    m.key += '.wharf'
    for (let x = berth.x; x <= landing.x; x++)
      for (let z = berth.z - 1; z <= berth.z + 1; z++) m.cost[m.index(x, z)] = 1
  }
  if(edition){
    weave(m,parts,paths,{grid,pathfind,nearest,clear,seeded,gap})
    m.key+='.trails'
  }
  m.network = trailNetwork(m, paths)
  m.junctions = Object.values(m.network)
  m.paths = paths
  m.parts = parts
  return parts.map((p) =>
    Object.assign(Object.create(m), { seed: p.seed, sites: p.sites, city: p.city, localTurns: p.turns }),
  )
}
function patch(a, seed, second, worldSeed) {
  const origin = base(a),
    r = seeded(seed ^ 2173),
    sites = layout(a, seed, second, worldSeed)
  const p = (k) => sites.find((s) => s.kind === k)
  const city = district(a, worldSeed, second)
  const m = grid(Math.min(entry(a), along(a, span)), origin - 72, 133, 120)
  m.city = city
  m.sites = sites
  m.groves = []
  m.seed = seed
  const local = (x, z) => ({ x: along(a, x), z: z + origin })
  const on = (x) => ({ x: along(a, x), z: route(along(a, x), a) })
  m.lines = [Array.from({ length: 133 }, (_, i) => on(i))]
  const join = (...line) => {
    const pts = [line[0]]
    for (let j = 1; j < line.length; j++) {
      const u = line[j - 1],
        v = line[j],
        steps = Math.ceil(gap(u, v))
      const bend = (r() - 0.5) * 2
      for (let i = 1; i <= steps; i++) {
        const t = i / steps
        pts.push({ x: u.x + (v.x - u.x) * t, z: u.z + (v.z - u.z) * t + Math.sin(Math.PI * t) * bend })
      }
    }
    m.lines.push(pts)
    return pts
  }
  const varied = Number.isInteger(worldSeed)
  const chart = seeded(seed ^ 0x38acf116)
  const forkX = varied ? 25 + Math.floor(6 * chart()) : 25
  const ridge = varied ? Math.floor(chart() * 4) : -1
  // The same fork can lead to a short cut, a ford, or a long blind ridge.
  join(on(forkX), p('tracks'), p('cave'), local(60, (p('cave').z - origin) * 0.55), on(65))
  join(on(varied ? forkX + 4 : 33), local(44, (p('grove').z - origin) * 0.78), p('grove'), on(64))
  const crossings = (m.crossings = varied
    ? [-12 - Math.floor(chart() * 10), 12 + Math.floor(chart() * 10)]
    : bridges)
  for (const z of crossings) {
    const stop = (p('dungeon').z - origin) * z > 0 ? p('runes') : p('shrine')
    join(on(71), local(70, z * 0.54), local(72, z), local(82, z), stop)
  }
  join(
    on(varied ? 83 + Math.floor(chart() * 6) : 85),
    p('runes'),
    p('dungeon'),
    local(110, (p('dungeon').z - origin) * 0.63),
    on(114),
  )
  join(p('shrine'), local(102, (p('shrine').z - origin) * 1.2), on(114))
  const gate = gateAt(a, worldSeed)
  const spurs = []
  if (gate) {
    sites.push(gate)
    const south = backroads(a, 0),
      north = backroads(a, 1)
    spurs.push(...north, ...south)
    // Two banner trails emerge beyond the ford. One hugs the bank,
    // the other rounds the orchard and meets the quest road.
    const approaches = [
      [local(19, -8), local(20, -18)],
      [local(19, -8), local(28, -12), local(27, -21)],
    ]
    join(on(19), ...approaches[0], gate).mark = 'banner'
    join(...approaches[1], gate).mark = 'banner'
    join(gate, ...north)
    join(on(23), ...south).mark = 'faint'
  }
  // Leave optional tracks ending in clearings. A traveler passing their
  // mouths can follow them, but they never become mandatory objectives.
  m.turns = [
    [65, 64, p('cave').z > origin ? 1 : -1],
    [110, 113, p('dungeon').z > origin ? -1 : 1],
  ].map(([x, u, side], i) => {
    const mouth = on(x),
      bend = local(u - 2, side * 8),
      tip = local(u, side * (14 + Math.floor(r() * 4)))
    join(mouth, bend, tip).mark = 'faint'
    return { mouth, bend, tip, side, kind: i ? 'Rockslide' : 'Fallen tree', glint: r() < 0.28 }
  })
  // Faded paths look promising from the road. Their ends can only be
  // identified from the clearing itself. Keep the first fork near the ford.
  join(on(6), local(6, 6)).mark = 'faint'
  if (!gate) join(on(21), local(21, 8), local(24, 15)).mark = 'faint'
  if (second) {
    const s = p('cache4')
    const sign = Math.sign(s.z - origin)
    if (a % 2) join(p('shrine'), local(97, sign * 25), s, local(118, sign * 21), on(122))
    else join(on(28), local(32, sign * 19), s, local(57, sign * 27), p('grove'))
    join(p('cave'), local(61, Math.sign(p('cave').z - origin) * 29), on(69)).mark = 'faint'
  }
  if (varied) {
    const s = Math.sign(p('dungeon').z - origin)
    const c = Math.sign(p('cave').z - origin)
    if (ridge === 0 || ridge === 2)
      join(p('cave'), local(55, c * 34), local(64, c * 32), on(67)).mark = 'faint'
    if (ridge === 1 || ridge === 2)
      join(p('shrine'), local(100, -s * 27), local(114, -s * 20), on(118)).mark = 'faint'
    if (ridge === 3) join(p('dungeon'), local(111, 31 * s), local(120, 25 * s)).mark = 'faint'
    if (chart() < 0.55) join(p('grove'), local(59, -c * 24), local(66, -c * 30)).mark = 'faint'
  }
  m.paths = m.lines.slice()
  if (city)
    for (const [a, b] of city.edges) {
      const n = Math.ceil(gap(a, b))
      m.lines.push(
        Array.from({ length: n + 1 }, (_, i) => ({
          x: a.x + ((b.x - a.x) * i) / n,
          z: a.z + ((b.z - a.z) * i) / n,
        })),
      )
    }
  m.trails = new Float32Array(m.cost.length).fill(20)
  for (const l of m.lines)
    for (const u of l) {
      for (let dz = -5; dz <= 5; dz++)
        for (let dx = -5; dx <= 5; dx++) {
          const x = Math.round(u.x) + dx,
            z = Math.round(u.z) + dz,
            i = m.index(x, z)
          if (i !== -1) m.trails[i] = Math.min(m.trails[i], Math.hypot(u.x - x, u.z - z))
        }
    }
  const stops = waypoints(a).concat(sites, fork(a), spurs)
  const blocked = (x, z, radius, kind) => {
    for (let u = Math.ceil(x - radius); u <= x + radius; u++)
      for (let v = Math.ceil(z - radius); v <= z + radius; v++)
        if ((u - x) ** 2 + (v - z) ** 2 <= radius * radius) m.cost[m.index(u, v)] = 0
    if (kind) m.groves.push({ x, z, radius, kind })
  }
  const side = Array.from({ length: depth + 1 }, (_, i) => branch(a, i))
  for (let i = 0; i < m.cost.length; i++) {
    const { x, z } = m.at(i),
      u = offset(a, x),
      dx = Math.abs(x - riverX(x, z, a))
    const onBridge =
      Math.abs(z - road(x, a)) <= 0.98 ||
      (Math.abs(u - 77) < 5 && crossings.some((b) => Math.abs(z - origin - b) < 1))
    m.cost[i] =
      z - origin >= -58 && z - origin <= 36 && dx < 2.35 && !onBridge ? 0 : m.trails[i] < 1.2 ? 1 : 1.18
    if (side.some((s, j) => j > 4 && (s.x - x) ** 2 + (s.z - z) ** 2 < 6.3) && m.trails[i] > 1.2)
      m.cost[i] = 0
  }
  // North of the gate the streets are the only walkable cells.
  if (gate)
    for (let i = 0; i < m.cost.length; i++) {
      const p = m.at(i)
      if (p.z < gate.z && p.z > gate.z - 36 && Math.abs(p.x - gate.x) < 18)
        m.cost[i] = m.trails[i] < 1.25 ? 1 : 0
    }
  for (const turn of m.turns) blocked(turn.tip.x, turn.tip.z + turn.side * 2.4, 1.55)
  for (const s of stops) if (['shop', 'forge'].includes(s.kind)) blocked(s.x + 1.2, s.z - 3.6, 2.72)
  for (const s of sites) if (under(s.kind)) blocked(s.x, s.z - 3.8, 2.9)
  for (let n = 0; n < 300; n++) {
    const x = along(a, 4 + r() * 110),
      z = origin + r() * 54 - 27,
      rad = 1.4 + r() * 2.4
    if (offset(a, x) < 15 && z < origin + 4) continue
    if (gate && Math.abs(x - gate.x) < rad + 19 && z > gate.z - 41 - rad && z < gate.z + 4 + rad) continue
    if (
      Math.abs(x - riverX(x, z, a)) < rad + 2.6 ||
      Math.abs(z - road(x, a)) < rad + 2.1 ||
      m.trails[m.index(x, z)] < rad + 1.1
    )
      continue
    if (side.some((s) => gap(s, { x, z }) < rad + 3.75) || stops.some((s) => gap(s, { x, z }) < rad + 3))
      continue
    if (m.groves.some((s) => gap(s, { x, z }) < rad + s.radius + 2.5)) continue
    blocked(x, z, rad, r() > 0.28 ? 'trees' : 'rocks')
  }
  // Natural barriers along the outer paths. Avoid all routes, roads and landmarks.
  if (varied) {
    const sign = Math.sign(p('dungeon').z - origin) * (ridge % 2 ? 1 : -1)
    const mid = 89 + chart() * 19
    for (let n = -5; n <= 5; n++) {
      const q = local(mid + n * 3, sign * (30 + chart() * 4 + Math.cos(n) * 2))
      const rad = 1.6 + chart() * 1.3
      if (
        m.trails[m.index(q.x, q.z)] < rad + 1.7 ||
        stops.some((k) => gap(k, q) < rad + 4) ||
        side.some((k) => gap(k, q) < rad + 4)
      )
        continue
      if (m.groves.some((k) => gap(k, q) < rad + k.radius)) continue
      blocked(q.x, q.z, rad, ridge < 2 ? 'rocks' : 'trees')
    }
  }
  // Unmarked finds and small camps live in the woods. Leave space around
  // them for a walker to notice them from any direction.
  const spots = []
  for (const [i, [u, v]] of [
    [8, 16],
    [42, -40],
    [94, 31],
    [116, -33],
    [57, 32],
    [64, -46],
  ].entries()) {
    for (let trial = 0; trial < 36; trial++) {
      const s = local(
        u + Math.round((r() - 0.5) * (i ? 19 : 6)),
        v + Math.round((r() - 0.5) * (i ? 15 : 4)),
      )
      const j = m.index(s.x, s.z)
      if (
        !m.cost[j] ||
        m.trails[j] < 7.5 ||
        Math.abs(s.x - riverX(s.x, s.z, a)) < 4 ||
        (gate && s.z < gate.z + 3 && Math.abs(s.x - gate.x) < 21) ||
        side.some((p) => gap(s, p) < 5) ||
        m.groves.some((p) => gap(s, p) < p.radius + 1.4)
      )
        continue
      spots.push({ ...s, kind: 'wild' + i })
      break
    }
  }
  sites.push(...spots)
  for (let i = 0; i < 225; i++) {
    const u = 5 + r() * 121,
      v = r() * 110 - 67,
      rad = 1.35 + r() * 1.95
    if (u < 113 && Math.abs(v) < 27) continue
    const s = local(u, v)
    if (
      (gate && v < -24 && Math.abs(s.x - gate.x) < 23) ||
      Math.abs(s.x - riverX(s.x, s.z, a)) < rad + 3 ||
      Math.abs(v) < rad + 6 ||
      (varied && m.trails[m.index(s.x, s.z)] < rad + 1.15) ||
      [...stops, ...spots, ...side].some((p) => gap(s, p) < rad + 3) ||
      m.groves.some((p) => gap(s, p) < rad + p.radius + 2.2)
    )
      continue
    blocked(s.x, s.z, rad, r() > 0.23 ? 'trees' : 'rocks')
  }
  // Keep every point of interest accessible, including clearings near a quest trail.
  for (const s of stops) if (s.kind !== 'chest') m.cost[m.index(s.x, s.z)] = 1
  return m
}
function grid(x0, z0, w, h) {
  return {
    x0,
    z0,
    w,
    h,
    cost: new Float32Array(w * h),
    index(x, z) {
      const c = Math.round(x) - x0,
        r = Math.round(z) - z0
      return c < 0 || r < 0 || c >= w || r >= h ? -1 : r * w + c
    },
    at(i) {
      return { x: x0 + (i % w), z: z0 + Math.floor(i / w) }
    },
    free(x, z) {
      return this.cost[this.index(x, z)] > 0
    },
  }
}
import { layout as designFloor } from './labyrinth.js'
export function underground(g, kind, prior) {
  const cave = kind === 'cave',
    visit = memory(g)[kind + 'Trips'] || 0
  const run = prior || {
    seed: (memory(g).seed ^ (cave ? 19632 : 134810) ^ Math.imul(visit, 0x9e3779b1)) >>> 0,
    floor: 1,
    limit: 1,
    purse: 0,
  }
  const seed = (run.seed ^ Math.imul(run.floor - 1, 0x85ebca6b)) >>> 0
  const design = designFloor(g, kind, g.area * span + 42, seed, run, seeded(seed))
  const { rooms } = design
  const locked = g.area >= 6 && !cave
  return {
    kind,
    seed,
    run,
    ...design,
    inscription: {
      order: [
        [0, 1, 2],
        [0, 2, 1],
        [1, 2, 0],
        [1, 0, 2],
        [2, 0, 1],
        [2, 1, 0],
      ][seed % 6],
      reverse: !!(seed & 32),
      pos: 0,
      objective: (seed >>> 7) % 3,
      pads: [
        [-1.6, -2.6],
        [2.15, 0.1],
        [-1.6, 2.6],
      ].map(([dx, dz], i) => ({ x: rooms[1].x + dx, z: rooms[1].z + dz, glyph: ['Sun', 'Ice', 'Arc'][i] })),
    },
    locked,
    visit,
    path: [],
    goal: null,
    seen: {},
    track: [],
    fog: [],
    taken: {},
    wing: null,
    slain: false,
  }
}
const floors = new WeakMap()
export function passageOpened(d) {
  floors.delete(d)
  d.path = []
  d.goal = null
  // A mechanism can expose another exit from a known junction. Preserve
  // the explored graph, but never add a room or destination on the far side.
  const r = d.roam
  if (!r) return
  const m = floorMap(d)
  for (const p of Object.values(r.nodes)) {
    const node = inspectTrail(m, p)
    if (node) p.exits = node.exits
  }
  r.leg = r.at = null
  r.retrace = []
}
export function turnValve(d, room) {
  if (!d.sealed || !room?.bit || room.bit & d.valves) return false
  d.valves |= room.bit
  if (d.valves !== 3) return true
  const source = d.rooms.find((q) => q.outlet)
  const entry = d.rooms[0],
    { x, z } = d.axis
  const offset = 11 * Math.sign((source.z - entry.z) * x - (source.x - entry.x) * z)
  const cache = { kind: 'archive', x: source.x - z * offset, z: source.z + x * offset, r: 3.8 }
  d.rooms.push(cache)
  d.lines.push([source, cache])
  d.surfaces = (d.surfaces || []).filter((s) => !s.boiler)
  passageOpened(d)
  return true
}
export function openEcho(d) {
  const p = d.inscription
  if (!p || p.open || p.pos !== 3) return false
  p.open = true
  const hall = d.rooms[1],
    end = d.rooms[4]
  const cache = { kind: 'reliquary', x: hall.x + 10 * d.axis.x, z: hall.z + 10 * d.axis.z, r: 3.45 }
  d.rooms.push(cache)
  d.lines.push([hall, cache], [cache, end])
  passageOpened(d)
  return true
}
export function unlockGate(d) {
  if (!d?.locked || d.gateOpen) return false
  d.gateOpen = true
  const a = d.rooms[2],
    b = d.rooms[3]
  d.lines.push([a, b])
  passageOpened(d)
  return true
}
export function floorMap(d) {
  if (floors.has(d)) return floors.get(d)
  const points = d.lines.flat(),
    xs = points.map((p) => p.x),
    zs = points.map((p) => p.z)
  const left = Math.floor(Math.min(...xs)) - 8,
    top = Math.floor(Math.min(...zs)) - 8
  const m = grid(left, top, Math.ceil(Math.max(...xs)) - left + 9, Math.ceil(Math.max(...zs)) - top + 9)
  const shape = d.kind === 'cave' ? (x, z) => x * x + z * z : (x, z) => Math.max(x * x, z * z)
  m.lines = d.lines
  // Paint each segment locally. Newly opened passages can change the bounds.
  function carve(a, b, r) {
    const vx = b.x - a.x,
      vz = b.z - a.z,
      den = vx * vx + vz * vz || 1
    for (let x = Math.floor(Math.min(a.x, b.x) - r); x <= Math.max(a.x, b.x) + r; x++)
      for (let z = Math.floor(Math.min(a.z, b.z) - r); z <= Math.max(a.z, b.z) + r; z++) {
        const t = Math.max(0, Math.min(1, ((x - a.x) * vx + (z - a.z) * vz) / den))
        if (shape(x - a.x - t * vx, z - a.z - t * vz) <= r * r) m.cost[m.index(x, z)] = 1
      }
  }
  for (const p of d.rooms) carve(p, p, p.r)
  for (const line of d.lines) for (let j = 1; j < line.length; j++) carve(line[j - 1], line[j], 2.1)
  m.network = trailNetwork(m, d.lines, true)
  m.junctions = Object.values(m.network)
  floors.set(d, m)
  return m
}
import {inKeep,gateIndex,openTile} from './keep.js'
const interiors=[]
function keepMap(i) {
  if(interiors[i])return interiors[i]
  const m=grid(320,231,89,19)
  for(let j=0;j<m.cost.length;j++){
    const {x,z}=m.at(j)
    if(openTile(i,x,z))m.cost[j]=1
  }
  m.cities=[]
  return interiors[i]=m
}
export const field = (g) => (inKeep(g) ? keepMap(gateIndex(g)) : g.deep ? floorMap(g.deep) : surface(g))
export function clear(m, a, b) {
  // Traverse every crossed cell. Spaced samples missed short intersections
  // at the corners of boulders and let a smoothed path cut across them.
  let x = Math.round(a.x), z = Math.round(a.z)
  const endX = Math.round(b.x), endZ = Math.round(b.z)
  if (!m.free(endX, endZ)) return false
  const sx = Math.sign(endX - x), sz = Math.sign(endZ - z)
  const dx = sx ? 1 / Math.abs(b.x - a.x) : Infinity
  const dz = sz ? 1 / Math.abs(b.z - a.z) : Infinity
  let tx = sx ? (0.5 + sx * (x - a.x)) * dx : Infinity
  let tz = sz ? (0.5 + sz * (z - a.z)) * dz : Infinity
  while (x !== endX || z !== endZ) {
    if (x !== endX && z !== endZ && Math.abs(tx - tz) < 1e-9) {
      if (!m.free(x + sx, z) || !m.free(x, z + sz)) return false
      x += sx
      z += sz
      tx += dx
      tz += dz
    } else if (x !== endX && (tx < tz || z === endZ)) {
      x += sx
      tx += dx
    } else {
      z += sz
      tz += dz
    }
    if (!m.free(x, z)) return false
  }
  return true
}
// Reserve room for a walker's feet even when a path hugs the very edge
// of a grid cell. Chunk scenery calls this only while constructing a tile.
export function obstacleRoom(m, x, z, limit) {
  const r = limit + 0.28
  let space = r
  for (let i = Math.round(x - r); i <= x + r + 0.5; i++)
    for (let j = Math.round(z - r); j <= z + r + 0.5; j++)
      if (m.free(i, j)) {
        const d = Math.hypot(Math.max(0, Math.abs(i - x) - 0.5), Math.max(0, Math.abs(j - z) - 0.5))
        if (d <= 0.28) return 0
        space = Math.min(space, d)
      }
  return space - 0.28
}

export function nearest(m, point) {
  if (m.free(point.x, point.z)) return point
  let best = null,
    d = Infinity
  for (let i = 0; i < m.cost.length; i++)
    if (m.cost[i]) {
      const p = m.at(i),
        n = gap(p, point)
      if (n < d) {
        best = p
        d = n
      }
    }
  return best
}
// A* with eight neighbors. Remove unnecessary turns but retain the bridge and room boundaries.
export function pathfind(m, from, to) {
  const a = nearest(m, from),
    b = nearest(m, to)
  if (gap(from, b) < 8 && clear(m, from, b)) return [{ x: b.x, z: b.z }]
  const first = m.index(a.x, a.z),
    last = m.index(b.x, b.z)
  const todo = [first],
    steps = new Float32Array(m.cost.length).fill(Infinity)
  const rank = new Float32Array(steps.length).fill(Infinity),
    back = new Int32Array(steps.length).fill(-1)
  const inList = new Uint8Array(steps.length)
  steps[first] = rank[first] = 0
  while (todo.length) {
    let at = 0
    for (let i = 1; i < todo.length; i++) if (rank[todo[i]] < rank[todo[at]]) at = i
    const n = todo[at]
    todo[at] = todo[todo.length - 1]
    todo.pop()
    inList[n] = 0
    if (n === last) break
    const p = m.at(n)
    for (let x = -1; x <= 1; x++)
      for (let z = -1; z <= 1; z++) {
        const j = m.index(p.x + x, p.z + z)
        if (!m.cost[j] || (x && z && (!m.free(p.x + x, p.z) || !m.free(p.x, p.z + z)))) continue
        const next = steps[n] + (x && z ? 1.4142 : 1) * m.cost[j]
        if (next >= steps[j] - 0.0001) continue
        back[j] = n
        steps[j] = next
        rank[j] = next + Math.hypot(b.x - p.x - x, b.z - p.z - z)
        if (!inList[j]) {
          todo.push(j)
          inList[j] = 1
        }
      }
  }
  if (first !== last && back[last] === -1) return []
  const full = [{ x: b.x, z: b.z }]
  for (let i = last; i !== first; i = back[i]) full.push(m.at(i))
  full.push(m.at(first))
  const out = []
  let p = from
  for (let i = full.length - 1; i >= 0; ) {
    let j = i
    while (j > 0 && gap(p, full[j - 1]) < 6.4 && clear(m, p, full[j - 1])) j--
    p = full[j]
    out.push(p)
    i = j - 1
  }
  return out
}

// A terrain feature like m.trails. No encounter names or destination types
// are attached to junctions. Only the local exits of a visited point are
// handed to the explorer. Matching coordinates connect trails at their forks.
function trailNetwork(m, lines, below = false) {
  const nodes = {},
    occurrences = new Map()
  const id = (p) => Math.round(p.x * 100) + ',' + Math.round(p.z * 100)
  for (const line of lines) for (const p of line) occurrences.set(id(p), (occurrences.get(id(p)) || 0) + 1)
  function point(p) {
    const q = nearest(m, p),
      key = id(q)
    return (nodes[key] ??= { key, x: q.x, z: q.z, links: [] })
  }
  for (const [i, line] of lines.entries()) {
    const mark = below ? 'tunnel' : i === 0 ? 'road' : line.mark || 'path'
    const backroad=line.mark==='faint'&&m.backroads?.some(t=>t.line===line)
    let last = point(line[0]),
      distance = 0
    const connect = (p) => {
      const next = point(p)
      if (next === last) return
      if (!last.links.some((l) => l.key === next.key)) {
        last.links.push({ key: next.key, mark, onward: mark === 'road' })
        next.links.push({ key: last.key, mark })
      }
      last = next
    }
    for (let j = 1; j < line.length; j++) {
      const a = line[j - 1],
        b = line[j],
        len = gap(a, b)
      // Subdivide long passages as well as the finely sampled outdoor roads.
      const parts = backroad?1:Math.max(1, Math.ceil(len / 4.6))
      for (let k = 1; k <= parts; k++) {
        const p =
          k === parts ? b : { x: a.x + ((b.x - a.x) * k) / parts, z: a.z + ((b.z - a.z) * k) / parts }
        distance += len / parts
        if (backroad || distance >= 4.2 || below || j === line.length - 1 || occurrences.get(id(p)) > 1) {
          connect(p)
          distance = 0
        }
      }
    }
  }
  return nodes
}

export function nearbyTrail(m, h) {
  let best = null,
    range = 7.5
  for (const p of m.junctions || Object.values(m.network)) {
    const dist = gap(h, p)
    if (dist >= range) continue
    best = p
    range = dist
  }
  return best
}

export function inspectTrail(m, h) {
  const p = nearbyTrail(m, h)
  if (!p || gap(h, p) > 0.55) return null
  const exits = []
  for (const { key, mark, onward } of p.links) {
    const other = m.network[key]
    if (gap(h, other) > 7.5) continue
    exits.push({ key, mark, onward: !!onward, x: other.x, z: other.z })
  }
  return { key: p.key, x: p.x, z: p.z, exits }
}
