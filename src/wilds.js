import { field, clear, gap, memory, nearbyTrail, site, pathfind, seeded } from './atlas.js'
import { section } from './road.js'

import { prepare, strength, sendScout, risk, plansFor, equipmentKey } from './pressure.js'
import { beginTrail, preference } from './instinct.js'
export { strength }

// For a ferry start, keep the existing ford patrol on the approach road.
// Leave walking room between that fight and Mira. Only place the group
// during world setup and only where the whole formation fits.
export function guardFerryRoad(g, gate) {
  const patrol = g.wild.filter((e) => e.pack === 8)
  const ford = site(g, 'quest')
  if (patrol.length !== 3 || !ford) return
  const m = field(g)
  const road = pathfind(m, gate, ford).filter((p) => gap(gate, p) > 10 && gap(ford, p) > 13)
  road.sort((a, b) => Math.abs(gap(gate, a) - 16) - Math.abs(gap(gate, b) - 16))
  const rest = g.wild.filter((e) => e.pack !== 8)
  for (const center of road) {
    for (const [cos, sin] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) {
      const places = patrol.map((e) => {
        const x = e.x - patrol[0].x, z = e.z - patrol[0].z
        return { x: center.x + x * cos - z * sin, z: center.z + z * cos + x * sin }
      })
      if (places.some((p) => !clear(m, center, p) || gap(gate, p) < 9 || rest.some((e) => gap(e, p) < 8))) continue
      patrol.forEach((e, i) => {
        e.x = e.originX = places[i].x
        e.z = e.originZ = places[i].z
      })
      return
    }
  }
}

// Keep named encounters, escorts and the ford together. The rest of the
// district has a mix of pairs, loose patrols and independent outriders.
export function spreadPatrols(g) {
  const m = field(g), random = seeded(m.seed ^ 0x740a)
  const groups = new Map()
  for (const e of g.wild) {
    if (e.side || e.below || [46, 84, 120, 'seal'].includes(e.pack)) continue
    if (!groups.has(e.pack)) groups.set(e.pack, [])
    groups.get(e.pack).push(e)
  }
  for (const [pack, group] of groups) {
    const center = group[0]
    if (group.length === 1) center.solitary = true
    for (const e of group.slice(1)) {
      const solo = e === group.at(-1) && [32, 58, 102, 'wild3'].includes(pack)
      const heading = random() * 2 * Math.PI
      let best, score = -Infinity
      for (let j = 0; j < 24; j++) {
        const angle = heading + 2.4 * j
        const r = solo ? 7.8 + random() * 3.6 : 2.4 + random() * 1.55
        const p = { x: center.x + r * Math.cos(angle), z: center.z + r * Math.sin(angle) }
        if (section(p.x, p.z) !== g.area || !clear(m, center, p)) continue
        if (pack === 8 && !g.area && p.x < 6) continue
        if (solo && g.stops.some((s) => gap(s, p) < 3.5)) continue
        const room = Math.min(...g.wild.filter((u) => u !== e).map((u) => gap(u, p)))
        if (room < (solo ? 6.5 : 2.2)) continue
        const weight = room + (solo ? Math.max(0, 4 - m.trails[m.index(p.x, p.z)]) : random())
        if (weight > score) {
          best = p
          score = weight
        }
      }
      if (!best) continue
      e.x = e.originX = best.x
      e.z = e.originZ = best.z
      if (solo) {
        e.pack = 'rover-' + pack
        e.solitary = true
        if (group.length === 2) center.solitary = true
      }
    }
  }
}

export function threat(g) {
  const h = g.hero,
    n = g.explore
  if (g.town || g.deep || g.outing || g.trip || g.phase !== 'walk' || n.retreat || g.enemies.length) return
  const m = field(g),
    power = strength(g),
    groups = new Map()
  n.hazards ??= []
  for (const e of g.wild) {
    if (e.side || e.below || gap(h, e) > 11 || !clear(m, h, e)) continue
    prepare(g, e)
    if (e.pursuit || e.company != null || plansFor(g, e)) continue
    if (!groups.has(e.pack)) groups.set(e.pack, [])
    groups.get(e.pack).push(e)
  }
  for (const [pack, patrol] of groups) {
    const near = patrol.reduce((a, b) => (gap(h, a) < gap(h, b) ? a : b))
    if (gap(h, near) > 9.7) continue
    if (n.retryPatrol?.area === g.area && n.retryPatrol.pack === pack && g.hero.hp >= .8*g.hero.max) continue
    const prior = n.hazards.find((p) => p.area === g.area && p.pack === pack)
    const odds = risk(g, patrol)
    const isolated = patrol.length === 1
    const challenge = (pack === 120 || pack === 84) && g.area <= g.level
    if (!prior && (odds < (challenge ? 1.07 : 1.24) || (challenge && isolated && gap(h, near) > 6.8)))
      continue
    if (prior?.challenge && !n.pin) continue
    const goal = n.pin || n.goal
    if (prior && gap(h, near) > 6.7 && (!goal || gap(goal, near) > gap(h, near))) continue
    const danger = prior || { area: g.area, pack, x: near.originX, z: near.originZ, power: power * 1.12 }

    const history = n.track.slice(-38).reverse()
    let safe = history.find(
      (p) => gap(p, danger) > 19 && gap(h, p) > 10 && m.free(p.x, p.z) && pathfind(m, h, p).length,
    )
    if (!safe) {
      const away = Math.atan2(h.z - near.z, h.x - near.x)
      for (const dist of [15, 10, 6])
        for (const yaw of [0, 1, -1, 1.5, -1.5]) {
          const p = { x: h.x + Math.cos(away + yaw) * dist, z: h.z + Math.sin(away + yaw) * dist }
          if (!safe && m.free(p.x, p.z) && gap(p, danger) > 11 && pathfind(m, h, p).length) safe = p
        }
    }
    if (!safe) continue
    if (!prior) {
      n.hazards.push(danger)
      if (challenge) {
        Object.assign(danger, {
          challenge: true,
          alertAt: g.seconds + 35,
          rally: { x: safe.x, z: safe.z },
          kills: g.kills,
          level: g.level,
          build: equipmentKey(g),
          name: patrol.some((e) => e.kind === 'warden') ? 'the guardian' : 'the patrol',
        })
        sendScout(g, patrol, danger, safe)
      }
    }
    // If a new region is beyond our build, follow our own tracks to a
    // gentler valley. Do not consult undiscovered towns or quest locations.
    const limit = Math.max(0, Math.min(g.area - 1, g.level - 2))
    if (!challenge && (g.area >= g.level + 1 || prior || n.hazards.length > 1)) {
      const home = n.track
        .slice()
        .reverse()
        .find(
          (p) =>
            section(p.x, p.z) <= limit &&
            gap(p, danger) > 30 &&
            m.free(p.x, p.z) &&
            m.trails[m.index(p.x, p.z)] < 2 &&
            !unsafe(n, p),
        )
      if (home) n.safeRoute = { ...home, kind: 'safe', label: 'Seeking safer ground' }
    }
    n.pin = n.goal = n.ramble = null
    n.path = []
    n.seek = false
    if (n.roam) {
      n.roam.leg = null
      n.roam.retrace = []
    }
    n.retreat = { x: safe.x, z: safe.z, kind: 'withdraw', label: 'Retreating', scout: danger.scout ?? null }
    n.escapes = (n.escapes || 0) + 1
    return near
  }
}
export const unsafe = (n, p) => n.hazards?.some((d) => gap(d, p) < 11.8)
export function bearings(g, afterDanger = false) {
  const n = g.explore,
    r = n.roam
  n.retreat = null
  n.ramble = null
  if (r) {
    r.leg = null
    r.retrace = []
    r.at = null
    r.from = null
    delete r.steps
    delete r.lost
  }
  // A traveler he already met can offer a safer alternative.
  if (afterDanger) {
    const npc = site(g, 'quest')
    if (npc && memory(g).seen.quest && !npc.visited && !unsafe(n, npc) && gap(npc, g.hero) < 44)
      n.help = true
  }
}
// A short excursion across open terrain. Only test ground within the
// current view. The map of future finds never enters this function.
export function excursion(g, here, forced = false) {
  const n = g.explore,
    m = field(g),
    h = g.hero
  if (n.seek || n.pin || n.retreat || g.trip || g.deep || g.outing) return
  let v = n.ramble
  if (!v) {
    if (!here || (!g.policy && !forced) || n.roam.leg || n.roam.retrace.length || here.walkedOut) return
    if (gap(here, h) > 2.5 || here.exits.some((e) => e.mark === 'banner')) return
    here.walkedOut = true
    const early = g.area === 0 && here.x >= 5.5 && here.x < 7 && !memory(g).claimed.wild0
    const pref = preference(g)
    const edge = !forced && here.exits.length === 1 && n.roam.from != null
    if (!forced && !edge && !early && Math.random() > (g.policy === 2 ? 0.049 : (pref?.wild ?? 0.038))) return
    beginTrail(g, 'wild')
    const back = here.exits[0]
    v = n.ramble = {
      remaining: edge ? (g.policy === 2 ? 4 : 3) : early ? 5 : Math.round((5 + Math.floor(7 * Math.random())) * (pref?.length || 1)),
      crumbs: [{ x: here.x, z: here.z }],
      angle: edge ? Math.atan2(h.z - back.z, h.x - back.x) : early ? Math.PI / 2 : Math.random() * Math.PI * 2,
      early,
      edge,
    }
    n.walkabouts = (n.walkabouts || 0) + 1
  }
  if (v.crumbs.length > 1 && gap(h, v.crumbs.at(-1)) < 1.1 && v.remaining > 0 && v.crumbs.length > 4) {
    const trail = nearbyTrail(m, h)
    if (g.policy === 1 && trail && gap(h, trail) < 3.3 && !n.roam.nodes[trail.key] && !unsafe(n, trail)) {
      n.ramble = null
      return { kind: 'wander', x: trail.x, z: trail.z, label: 'Found a path' }
    }
  }
  let best,
    score = -Infinity
  if (v.remaining > 0) {
    // Probe the verges of a fading trail before reversing. In tight groves
    // a short first step can reveal a clear route around a bank of rocks.
    const probing = v.edge && v.crumbs.length === 1
    for (let i = 0; i < (probing ? 32 : 16); i++) {
      const angle = v.angle + (i * Math.PI) / 8,
        step = i >= 16 ? 2.6 : 3.85 + Math.random() * 1.65
      if (probing && Math.cos(angle - v.angle) < -0.08) continue
      const q = { x: h.x + step * Math.cos(angle), z: h.z + step * Math.sin(angle) }
      if (!clear(m, h, q) || unsafe(n, q) || v.crumbs.some((p) => gap(q, p) < (probing ? 2.4 : 3.25))) continue
      const distance = m.trails[m.index(q.x, q.z)]
      if (distance < (probing ? 1.25 : 2) && v.crumbs.length < 4) continue
      const known = n.track.slice(-140).some((p) => gap(q, p) < 3.2)
      const weight =
        Math.cos(angle - v.angle) * (v.early ? 5 : 3.6) +
        Math.random() * 2.2 +
        (known ? -4 : 0) +
        Math.min(9, distance) * 0.31
      if (weight > score) {
        best = { ...q, angle }
        score = weight
      }
    }
  }
  if (best) {
    v.angle = best.angle
    v.remaining--
    v.crumbs.push({ x: best.x, z: best.z })
    return {
      kind: 'ramble',
      x: best.x,
      z: best.z,
      label:
        v.crumbs.length === 2
          ? 'Leaving the road'
          : v.remaining < 3
            ? 'Finding bearings'
            : 'Exploring the wilds',
    }
  }
  v.remaining = 0
  while (v.crumbs.length && gap(h, v.crumbs.at(-1)) < 1) v.crumbs.pop()
  if (!v.crumbs.length) {
    n.ramble = null
    return
  }
  // Cut across to an older footprint only when we can see it. No need to
  // reproduce each small sidestep from the outbound walk in reverse.
  const skip = v.crumbs.findIndex((p) => gap(h, p) < 10 && !unsafe(n, p) && clear(m, h, p))
  if (skip >= 0) v.crumbs.length = skip + 1
  const dest = v.crumbs.pop(),
    turning = !v.back
  v.back = true
  return { ...dest, kind: 'ramble', back: true, turning, label: 'Retracing steps' }
}
