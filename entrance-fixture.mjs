// Positions the actor for isolated dungeon scenarios. Travel to the physical
// doorway, road discovery and supply trips are exercised in labyrinth-test.
import assert from 'node:assert/strict'
import { site, memory } from './src/atlas.js'
export function entrance(g, kind = 'dungeon') {
  assert(!g.deep && !g.outing && !g.contract && !g.trip)
  const door = site(g, kind)
  assert(door)
  g.town = null
  g.phase = 'door'
  g.site = kind
  g.wait = 5
  memory(g).seen[kind] = true
  Object.assign(g.hero, { x: door.x, z: door.z, moving: false })
  g.trail = door.x
  g.explore.goal = g.explore.pin = g.explore.order = null
  g.explore.path = []
  return g
}
