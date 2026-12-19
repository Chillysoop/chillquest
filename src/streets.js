import { onBank } from './far-bank.js'
import { towns, gateAt } from './settlements.js'

// Endpoints are in surface coordinates. The pathfinder, minimap, scenery and
// Rowan all use the same streets. Alley mouths differ between settlements.
const districts = new Map()
function buildDistrict(town, gate) {
  const id = (town.far?'far':'near') + town.area + '@' + gate.x + ',' + gate.z
  if (districts.has(id)) return districts.get(id)
  const x = gate.x,
    z = gate.z - 20,
    nodes = {},
    edges = []
  const node = (key, dx, dz, end) => (nodes[key] = { key, x: x + dx, z: z + dz, links: [], end })
  node('gate', 0, 20)
  node('cross', 0, 6)
  node('localJob', -4.5, 6)
  node('waypoint', 4.5, 6)
  node('portal', 0, -5)
  const west = (town.region === 1) !== !!town.far ? 'forge' : 'shop',
    east = west === 'forge' ? 'shop' : 'forge'
  const sw = (town.region === 2) !== !!town.far ? 'stash' : 'brew',
    se = sw === 'stash' ? 'brew' : 'stash'
  node(sw, -10, 6)
  node(se, 10, 6)
  node(west, -10, -5)
  node(east, 10, -5)
  const line = (...keys) => {
    for (let i = 1; i < keys.length; i++) {
      const a = nodes[keys[i - 1]],
        b = nodes[keys[i]]
      edges.push([a, b])
      a.links.push(b.key)
      b.links.push(a.key)
    }
  }
  line('gate', 'cross', 'portal')
  line(sw, 'localJob', 'cross', 'waypoint', se)
  line(west, 'portal', east)
  for (const side of [-1, 1]) {
    const right = side > 0
    const upper = right ? east : west,
      lower = right ? se : sw
    const bend = right ? 'east' : 'west'
    // Merchants face south. A back lane goes around each stall.
    node(bend + 'Top', side * 14, -5)
    node(bend + 'Foot', side * 14, 6)
    line(upper, bend + 'Top', bend + 'Foot', lower)
    const north = (right ? town.region === 1 : town.region !== 2) !== !!town.far
    node(bend + 'End', side * 14, north ? -9.1 : 10, town.far ? ['Flooded steps','Broken hoist','Snowdrift'][town.region] : north ? 'Locked gate' : 'Boarded alley')
    line(bend + (north ? 'Top' : 'Foot'), bend + 'End')
  }
  const city = { nodes, edges, x, z }
  const place = (kind, title, icon, action, owner, setback, height, width) => {
    const n = nodes[kind]
    return {
      kind,
      title,
      icon,
      action,
      owner,
      x: n.x,
      z: n.z,
      objectX: n.x,
      objectZ: n.z - setback,
      objectY: height / 2,
      width,
      height,
      signX: n.x,
      signZ: n.z - setback,
    }
  }
  city.places = [
    place('shop', 'Market', 'shop', 'Buy & sell', town.owners[0], 3.15, 3.8, 4.8),
    place('brew', 'Apothecary', 'potion', 'Heal & prepare', town.owners[1], 3.4, 3.55, 4),
    place('forge', 'Forge', 'forge', 'Craft & upgrade', town.owners[2], 3.15, 3.45, 4.8),
    place('stash', 'Stash', 'bag', 'Store & retrieve', town.owners[3], 3, 2.75, 4),
    place('portal', 'Return portal', 'map', 'Return to the trail', null, 3.6, 3.45, 3),
    place('localJob', town.keeper, 'leaf', 'Side quests', town.keeper, 1.9, 2.1, 1.8),
    place('waypoint', 'Waypoint', 'gem', 'Fast travel', null, 2.1, 2.8, 2),
  ]
  city.town = { ...town, places: city.places }
  districts.set(id, city)
  return city
}
export const district = (area, seed, cycle=false) => {
  const town = towns.find((t) => t.area === area)
  if (town) return buildDistrict(onBank({cycle},town), gateAt(area, seed))
}
for (const town of towns) town.places = district(town.area).places

// Restrict directed journeys to streets already walked. Replanning mid-block
// can use either end of the current street, never cut through a building.
export function streetRoute(area, start, accepts, known, seed, cycle=false) {
  const { nodes } = district(area, seed,cycle),
    seen = new Set([start]),
    queue = [[nodes[start]]]
  for (const path of queue) {
    const at = path.at(-1)
    if (accepts(at)) return path
    for (const k of at.links) {
      if (seen.has(k) || (known && !known[k] && !accepts(nodes[k]))) continue
      seen.add(k)
      queue.push([...path, nodes[k]])
    }
  }
  return []
}

// Walk the edges of the two market lanes, stopping briefly at the ends.
// Both rumor encounters and character animation use the same positions.
export function residents(city, t) {
  const time = t.elapsed + city.x * 0.31
  return [0, 1].map((i) => {
    const period = i ? 34 : 27
    const f = (time + i * 11) % period
    const returning = f >= period / 2
    const u = Math.min(1, (f % (period / 2)) / (period / 2 - 2))
    return {
      x: city.x + (returning ? 1 : -1) * (11.6 - u * 23.2),
      z: city.z + (i ? -6.06 : 4.93),
      facing: u === 1 ? 0 : returning ? -Math.PI / 2 : Math.PI / 2,
      moving: u < 1,
    }
  })
}
