import {visiting} from './campaign.js'
import {goal as campaignGoal,mainStop} from './voyage.js'
import {onRoad,keepDoor} from './final-road.js'
import { inView, landmarkInView } from './sight.js'
import { prepare, risk } from './pressure.js'
import { fork, branch, depth } from './quests.js'
import { excursion, unsafe, bearings } from './wilds.js'
import { span, bounds, section, along, base } from './road.js'
import { objective as contractObjective } from './contracts.js'
import { found, townAt } from './settlements.js'
import {
  memory,
  gap,
  site,
  secret,
  cache,
  under,
  untamed,
  policies,
  field,
  nearest,
  pathfind,
  nameAt,
  nearbyTrail,
  inspectTrail,
  clear,
} from './atlas.js'
import { beginTrail, noteTrail, preference, activeInstinct } from './instinct.js'
import { notebook, recordJunction, nextStep } from './roam.js'

export const CLICK = 3
export const guardRadius = 6
export const nav = (g) => g.deep || g.explore
export const hereNow = (g, e) => !!g.deep === !!e.below && !!e.side === !!g.trip
// Render the real patrols on either side of a district line. Neither
// looking across the border nor drawing them unlocks a landmark or target.
export function horizon(g) {
  if (g.castle || g.deep || g.town || g.outing || g.trip || g.contract) return []
  const visible = []
  for (const bank of [g.approaching, g.sleeping]) {
    if (!bank) continue
    for (const district of Object.values(bank))
      for (const e of district.wild)
        if (!e.side && !e.below && Math.abs(e.x - g.hero.x) < 24 && Math.abs(e.z - g.hero.z) < 24)
          visible.push(e)
  }
  return visible
}
export const countFinds = (g) => Object.keys(memory(g).claimed).filter(secret).length
export const canPin = (g) =>
  !g.outing &&
  !g.town &&
  !g.deep &&
  !g.trip &&
  !g.explore.retreat &&
  !['dead', 'win', 'door'].includes(g.phase)
export function clearPath(g) {
  const n = nav(g)
  n.path = []
  n.goal = null
}

// Transient navigation can be interrupted by combat. The order survives until
// the next command and lives with the surface or dungeon it belongs to.
export function anchor(g, p = g.hero) {
  const n = nav(g)
  n.order = { x: p.x, z: p.z }
  n.pin = null
  n.inspect = false
  n.seek = n.help = false
  n.safeRoute = n.ramble = null
  clearPath(g)
}
export function order(g, point) {
  if (g.town || g.explore.retreat || !['walk', 'fight'].includes(g.phase)) return false
  if (!Number.isFinite(point?.x) || !Number.isFinite(point?.z)) return false
  if (g.contract?.field && section(point.x, point.z) !== g.area) return false
  if (!g.deep && memory(g)?.outpost) delete memory(g).outpost.tour
  if (g.trip) {
    const start = fork(g.area)
    let u = Math.max(0, Math.min(depth, start.z - point.z))
    if (u < 1.6) u = 0
    if (depth - u < 1.6) u = depth
    const p = branch(g.area, u)
    if (u !== 0 && u !== depth) p.x += Math.min(2.4, Math.max(-2.4, point.x - p.x))
    travelStyle(g, CLICK)
    g.idle = false
    g.cast = null
    g.pendingTown = false
    anchor(g, p)
    nav(g).pin = { ...p, kind: 'pin' }
    return true
  }
  const m = field(g)
  const gate =
    !g.deep &&
    m.cities.find(
      (t) =>
        point.z < t.nodes.gate.z &&
        point.z > t.nodes.gate.z - 36 &&
        Math.abs(point.x - t.x) < 18 &&
        g.atlas[section(t.x, t.z)]?.seen.settlement,
    )
  const p = nearest(m, gate ? gate.nodes.gate : point)
  if (!p || !pathfind(m, g.hero, p).length) return false
  travelStyle(g, CLICK)
  g.idle = false
  g.cast = null
  g.pendingTown = false
  anchor(g, p)
  nav(g).pin = { x: p.x, z: p.z, kind: 'pin', label: 'Moving to order' }
  return true
}

export const floorMarker = (g) => !!g.deep && !g.contract && ['walk', 'fight'].includes(g.phase)
export function pinFloor(g, point) {
  if (!floorMarker(g)) return false
  const d = g.deep
  if (!point) {
    if (g.policy === CLICK) anchor(g)
    d.pin = null
    clearPath(g)
    return true
  }
  const m = field(g)
  if (!m.free(point.x, point.z) || (!d.fog.some((p) => gap(p, point) < 5.5) && gap(g.hero, point) > 6.8))
    return false
  if (g.policy === CLICK) return order(g, point)
  d.pin = { kind: 'pin', label: 'Floor marker', x: point.x, z: point.z }
  clearPath(g)
  if (d.roam) {
    d.roam.at = d.roam.leg = null
    d.roam.retrace = []
  }
  return true
}
export function placePin(g, point) {
  if (!canPin(g)) return false
  if (g.contract?.field && point && section(point.x, point.z) !== g.area) return false
  if (point && !g.deep && memory(g)?.outpost) delete memory(g).outpost.tour
  if (g.policy === CLICK) {
    if (point) return order(g, point)
    anchor(g)
    g.cast = null
    return true
  }
  const e = g.explore
  e.seek = false
  if (!point) {
    if (e.pin) bearings(g)
    e.pin = null
    clearPath(g)
    return true
  }
  if(g.castle) {
    if(!field(g).free(point.x,point.z))return false
    e.pin={x:point.x,z:point.z,kind:'pin',label:'Castle marker'}
    clearPath(g)
    return true
  }
  const m = field(g),
    city = m.city
  if (
    city &&
    !g.contract &&
    memory(g).seen.settlement &&
    point.z < city.nodes.gate.z &&
    point.z > city.nodes.gate.z - 36 &&
    Math.abs(point.x - city.x) < 18
  ) {
    e.seek = true
    e.help = false
    e.ramble = e.safeRoute = null
    e.pin = null
    clearPath(g)
    return true
  }
  // A pin is a player instruction. Don't silently convert a click in the
  // fog to the exact position of an undiscovered settlement.
  if (!Number.isFinite(point.x) || !Number.isFinite(point.z)) return false
  const q = {
    x: Math.max(bounds.left, Math.min(point.x, bounds.right)),
    z: Math.max(bounds.top, Math.min(point.z, bounds.bottom)),
  }
  const c = m.cities.find(
    (t) => q.z < t.nodes.gate.z && q.z > t.nodes.gate.z - 36 && Math.abs(q.x - t.x) < 18,
  )
  const p = nearest(m, c && g.atlas[section(c.x, c.z)]?.seen.settlement ? c.nodes.gate : q)
  if (!pathfind(m, g.hero, p).length) return false
  e.safeRoute = null
  e.help = false
  e.ramble = null
  delete e.turnId
  e.pin = { x: p.x, z: p.z, kind: 'pin' }
  clearPath(g)
  return true
}

import {front} from './outposts.js'
export function observe(g) {
  const h = g.hero,
    n = nav(g),
    book = g.deep || memory(g)
  if (!n.track.length || gap(h, n.track.at(-1)) > 1.25) {
    n.track.push({ x: Math.round(h.x * 10) / 10, z: Math.round(h.z * 10) / 10 })
    if (n.track.length > 720) n.track.shift()
  }
  const last = book.fog.at(-1)
  if (!last || gap(last, h) > 3) {
    if (!book.fog.some((p) => gap(h, p) < 2)) book.fog.push({ x: Math.round(h.x), z: Math.round(h.z) })
  }
  const newlySeen = []
  for (const s of g.deep?.rooms || g.stops) {
    if (s.visited || g.deep?.taken[s.kind]) continue
    const known = book.seen[s.kind]
    const dist = gap(h, s)
    if (dist > 18) continue
    const scouting = g.policy === 1 || g.policy === 2
    const visible =
      (g.deep
        ? ['valve', 'seam', 'spring'].includes(s.role) ||
          ['archive', 'reliquary', 'den', 'passage'].includes(s.kind)
        : scouting &&
          (s.kind === 'exit' ||
            s.kind === 'settlement' ||
            under(s.kind) ||
            untamed(s.kind) ||
            (known && cache(s.kind)))) && landmarkInView(g, s)
    if (known && !visible) continue
    const range = g.deep ? 6.8 : cache(s.kind) ? 7.8 + 2.2*front(g) : s.kind === 'settlement' ? 10 : 8.4
    if ((dist > range && !visible) || (dist > 3 && !clear(field(g), h, s))) continue
    // Remember the chest behind us while fighting, even across a save.
    // Buried caches have to be uncovered at the normal discovery distance.
    if (scouting && !g.manual && (visible || cache(s.kind))) {
      if (n.noticed?.area !== g.area) n.noticed = { area: g.area, times: {} }
      n.noticed.times[s.kind] = g.seconds
    }
    if (known) continue
    book.seen[s.kind] = true
    if (secret(s.kind) || s.kind === 'settlement')
      noteTrail(g, under(s.kind) ? 'Entrance' : s.kind === 'settlement' ? 'Town' : 'Treasure')
    if (secret(s.kind) || ['settlement', 'tracks', 'runes'].includes(s.kind)) newlySeen.push(s)
  }
  return newlySeen
}

// Only the perception pass can add an unknown site to memory. Even a hint
// that a town exists or a rumor about a cache carries no coordinates.
function familiar(g) {
  const d = g.deep,
    b = d || memory(g)
  const list = d ? d.rooms : g.stops
  return list.filter(
    (s) =>
      b.seen[s.kind] &&
      !((g.postgame || visiting(g)) && !d && s.kind==='exit') &&
      !d?.blocked?.includes(s.kind) &&
      (d ? !d.taken[s.kind] && s.kind !== 'entry' : !s.visited && !g.explore.skipped.includes(s.kind)),
  )
}

// A sighting can interrupt an uneventful stretch of road without erasing
// which fork the hero was checking. Scripted routes and orders own the wheel.
const scans = new WeakMap()
function available(g, n) {
  return (
    !g.manual &&
    g.policy !== CLICK &&
    !g.contract &&
    !g.trip &&
    !g.outing &&
    !g.town &&
    !g.deep?.tale &&
    !g.cast &&
    !g.pendingTown &&
    !g.hero.motion &&
    !n.pin &&
    !n.order &&
    !n.retreat &&
    !n.regroup &&
    !n.safeRoute &&
    !n.help &&
    !n.seek &&
    !n.goal?.regroup &&
    !g.enemies.length &&
    g.phase === 'walk'
  )
}
// Treasure outranks any landmark, even a gate we're already approaching.
const lootPriority = 130
function landmarkValue(g, s) {
  const k = s.kind
  if (g.deep) {
    if (s.role === 'valve' && !(g.deep.valves & s.bit)) return 110
    if (k === 'archive' || k === 'reliquary') return 191
    if (!g.policy) return 0
    if (s.role === 'spring' && (g.kit < 3 || g.hero.hp < g.hero.max * 0.85)) return 99
    if (s.role === 'seam' || k === 'den') return 176
    if (k === 'passage') return 68
    return 0
  }
  if (!g.policy) return 0
  if (k === 'exit' && g.policy === 1 && g.area === 8 && memory(g).guardian) return 114
  if (k === 'settlement' && !found(g, townAt(g.area))) return 108
  if (
    k === 'quest' &&
    gap(g.hero, s) <= 7.3 &&
    g.quests[g.area] === 'unseen' &&
    (g.idle ? g.idleQuests : g.baseQuests !== false)
  )
    return 89
  if (under(k)) return g.policy === 1 && g.instinct === 2 ? 96 : 80
  if (cache(k) || ['wild0', 'wild2', 'wild4'].includes(k)) return 182
  if (untamed(k)) return g.policy === 1 && g.instinct === 1 ? 96 : 78
  return 0
}
function safeSegment(g, p) {
  if (g.deep) return true
  const h = g.hero,
    x = p.x - h.x,
    z = p.z - h.z
  return !g.explore.hazards?.some((q) => {
    const t = Math.min(1, Math.max(0, ((q.x - h.x) * x + (q.z - h.z) * z) / (x * x + z * z || 1)))
    return Math.hypot(h.x + t * x - q.x, h.z + t * z - q.z) < 11.8
  })
}
function chooseLandmark(g, n) {
  let best,
    score = -Infinity
  const m = field(g),
    h = g.hero
  for (const s of familiar(g)) {
    const value = landmarkValue(g, s)
    if (!value) continue
    const dist = gap(h, s)
    const recent = n.noticed?.area === g.area && g.seconds - n.noticed.times[s.kind] < 45
    if (dist > (recent ? 24 : 18) || (!g.policy && dist > 10)) continue
    // A lever at our feet still matters on a narrow screen. A wall between
    // rooms is never a reason to plan a route through an unknown passage.
    if (dist > 3 && !recent && !landmarkInView(g, s)) continue
    if (!safeSegment(g, s)) continue
    if (!clear(m, h, s)) {
      if (!recent) continue
      const last=n.failedSight
      if(last?.kind===s.kind && last.until>g.seconds && gap(h,last)<3)continue
      const path = pathfind(m, h, s)
      if (!path.length || path.some((p) => !safeSegment(g, p))) { n.failedSight={kind:s.kind,x:h.x,z:h.z,until:g.seconds+5};continue }
      const length = path.reduce((d, p, i) => d + gap(i ? path[i - 1] : h, p), 0)
      if (length > dist * 1.4 + 2) continue
    }
    // Finish the current errand unless a higher priority one appears.
    // A small detour forward beats an equal find behind us. Priority tiers
    // still put visible loot ahead of scenery, regardless of heading.
    const p=n.path?.[0]||n.goal
    const bias=p?((p.x-h.x)*(s.x-h.x)+(p.z-h.z)*(s.z-h.z))/(gap(h,p)*dist||1):0
    const priority = value - dist + 3*bias + (s.kind === n.goal?.kind ? 20 : 0)
    if (priority > score) {
      score = priority
      best = s
    }
  }
  return best
}
export function endApproach(g, engaged = false) {
  const n = nav(g),
    goal = n.goal
  if (goal?.kind !== 'intercept') return
  if(!engaged && goal.enemy!=null){
    n.lostPatrols=[...(n.lostPatrols||[]).filter(x=>x.until>g.seconds && x.id!==goal.enemy).slice(-7),
      {id:goal.enemy,until:g.seconds+12}]
  }
  // Give the previous route a chance to advance before looking again.
  // Otherwise a patrol peeking around a corner can cause repeated U-turns.
  const scan = scans.get(n)
  if (scan) {
    scan.rest = engaged ? 0 : g.seconds + 2.5
    scan.next = 0
  }
  n.goal = goal.area === g.area ? goal.resume : null
  n.lastHeading = n.goal?.label || null
  n.path = []
}
function approachVisibleEnemy(g, n, scan) {
  const h = g.hero,
    m = field(g),
    previous = n.goal?.kind === 'intercept' ? n.goal : null
  const careful = g.policy === 1 && g.instinct === 3
  if (!g.policy || h.hp < h.max * (careful ? 0.78 : 0.43) || previous?.until <= g.seconds) {
    return endApproach(g)
  }
  if (scan.rest > g.seconds) return
  const candidates = []
  let tracked = false
  const consider = (e, across) => {
    if (!hereNow(g, e) || e.hp <= 0 || e.escaped || e.returningHome || e.caravan || e.pursuit) return
    if (e.pack === 8 && !g.area && h.x < 2.5 && !g.deep) return
    if(n.lostPatrols?.some(x=>x.id===e.id && x.until>g.seconds) && gap(h,e)>4) return
    const same = e.id === previous?.enemy
    if (previous && !same && previous.pack !== e.pack) return
    if (same) tracked = true
    const d = gap(h, e)
    if (
      d > (careful ? 9 : 17) ||
      !inView(g, e, (e.kind === 'slime' ? 0.48 : 1.12) * (e.size || 1), 0, same ? 1 : 0)
    )
      return
    if (!clear(m, h, e) || !safeSegment(g, e)) return
    const a = section(e.x, e.z)
    if (across && (a === g.area || a >= g.level + 1)) return
    candidates.push({ e, d, across, area: across ? a : g.area, same })
  }
  for (const e of g.wild) consider(e, false)
  if (!g.deep) for (const e of horizon(g)) consider(e, true)
  // Keep walking toward the last clear position for a moment if the
  // patrol moves behind cover. Never update its position through walls.
  if (
    !candidates.length &&
    tracked &&
    previous &&
    previous.seen + 0.75 > g.seconds &&
    n.path.length &&
    safeSegment(g, previous)
  )
    return
  candidates.sort((a, b) => Number(b.same) - Number(a.same) || a.d - b.d)
  for (const { e, d, area, across, same } of candidates) {
    // Prospectively assess the visible group without promoting it, starting
    // an encounter, or waking a pack on the other side of a district line.
    const group = candidates.filter((q) => q.area === area && q.e.pack === e.pack).map((q) => ({ ...q.e }))
    const context = across ? { ...g, area } : g
    for (const foe of group) prepare(context, foe)
    if (risk(context, group) > (careful ? 0.64 : 1.08)) continue
    if (same && gap(e, previous.approach||previous) < 1.05 && n.path.length) {
      // Keep the current walking path for small steps, but store the real sighting.
      previous.approach??={x:previous.x,z:previous.z}
      previous.x=e.x
      previous.z=e.z
      previous.seen = g.seconds
      return
    }
    if (d < 0.25) continue
    const resume = previous ? previous.resume : n.goal
    n.goal = {
      kind: 'intercept',
      enemy: e.id,
      x: e.x,
      z: e.z,
      area: previous?.area ?? g.area,
      pack: e.pack,
      seen: g.seconds,
      until: previous?.until ?? g.seconds + 6,
      resume: resume || null,
      label: 'Closing in on a patrol',
    }
    n.path = []
    n.lastHeading = n.goal.label
    return
  }
  endApproach(g)
}
export function reactToSight(g) {
  const n = nav(g)
  if (!available(g, n)) return endApproach(g)
  const current = n.goal
  const roaming = !current || ['ramble', 'wander', 'intercept'].includes(current.kind)
  const stop = !roaming && (g.deep?.rooms || g.stops).find((s) => s.kind === current.kind)
  if (!roaming && (!stop || current.ordered || !landmarkValue(g, stop))) return
  // Preserve a chosen entrance route until its first room is resolved.
  if (g.deep?.survey != null && !g.deep.taken.survey && gap(g.hero, g.deep.rooms[0]) < 6) return
  let scan = scans.get(n)
  if (!scan) scans.set(n, (scan = {}))
  if (scan.next > g.seconds) return
  scan.next = g.seconds + 0.14
  approachVisibleEnemy(g, n, scan)
  if (n.goal?.kind === 'intercept'||n.goal?.village!=null) return
  const site = chooseLandmark(g, n)
  if (site && site.kind !== n.goal?.kind) {
    if (stop && landmarkValue(g, stop) >= lootPriority && landmarkValue(g, site) < lootPriority) return
    const { x, z, kind } = site
    n.goal = { x, z, kind, label: site.title || nameAt(g, kind) }
    n.path = []
    n.lastHeading = n.goal.label
    return
  }
}

function interest(g, known) {
  const h = g.hero,
    d = g.deep
  const rank = (s) => {
    const k = s.kind,
      dist = gap(h, s)
    if (!d && unsafe(g.explore, s)) return Infinity
    if (activeInstinct(g)) {
      if (g.instinct === 1 && (cache(k) || untamed(k)) && dist < 11) return dist - 12
      if (g.instinct === 2 && under(k) && dist < 11) return dist - 14
      if (g.instinct === 3 && k === 'settlement' && !found(g, townAt(g.area)) && dist < 10) return dist - 11
    }
    if (untamed(k)) return dist < 8 ? dist - 8 : Infinity
    if (k === 'exit' || k === 'vault') return Infinity
    if (d) {
      if (dist > 7.1) return Infinity
      if (k === 'reliquary') return -5
      return k === 'hall' ? -3 : k === 'sanctum' && !d.slain ? dist + 2 : dist
    }
    if (
      k === 'settlement' &&
      found(g, townAt(g.area)) &&
      !(
        (g.idle ? g.idleQuests : !g.manual && g.baseQuests !== false && g.policy !== CLICK) &&
        g.settlements[townAt(g.area).id].jobs.includes('available')
      )
    )
      return Infinity
    if (!g.policy && (under(k) || ['tracks', 'runes', 'shrine', 'grove'].includes(k))) return Infinity
    if (!g.policy && cache(k) && dist > 2.7) return Infinity
    // Thorough scouting checks a sighted entrance before the junction
    // can carry the party beyond the narrower interaction radius.
    if (g.policy === 2 && under(k) && dist <= 10) return dist - 4
    if (dist > (cache(k) ? 9 : k === 'settlement' ? 9.5 : k === 'quest' ? 7.3 : 6.8)) return Infinity
    if (cache(k)) return dist - 5
    if (k === 'quest') return dist - 3
    return dist
  }
  return known
    .map((s) => [s, rank(s)])
    .filter(([, d]) => Number.isFinite(d))
    .sort((a, b) => a[1] - b[1])[0]?.[0]
}

const waypoint = (p, label) => ({ x: p.x, z: p.z, kind: 'wander', label })
import { taleTarget } from './tales.js'
export function pickGoal(g) {
  if (g.contract) return nav(g).pin || contractObjective(g)
  // Accepted jobs carry directions. An escort follows its own quest trail.
  if (g.outing) return site(g, 'errand' + g.outing.step) || site(g, 'settlement')
  const d = g.deep,
    n = nav(g),
    h = g.hero,
    m = field(g),
    r = notebook(n),
    known = familiar(g)
  // Repair the notebook once when Hearthmere's restored crossing changes
  // the spacing of old road markers. Only revisit previously mapped forks.
  if (!d && m.ferry && !r.crossing) {
    r.crossing = true
    for (const node of Object.values(r.nodes)) {
      if (!m.network[node.key]) delete r.nodes[node.key]
      else if (node.exits.some((q) => !m.network[q.key])) node.exits = inspectTrail(m, node).exits
    }
    if (!r.nodes[r.at]) r.at = null
    r.leg = null
    r.retrace = []
  }
  if (!d && n.retreat) return n.retreat
  if (!d && n.safeRoute) return n.safeRoute
  if (!d && n.help) {
    n.help = false
    const npc = known.find((s) => s.kind === 'quest')
    if (npc) return npc
  }
  if (!d && n.seek && (memory(g).seen.settlement || found(g, townAt(g.area)))) return site(g, 'settlement')
  if (n.pin) return n.pin
  if (!d && !g.trip && g.policy===0 && !n.seek && !n.regroup && g.voyage) {
    const stop=mainStop(g)
    // A broad district objective still follows local signs and road stops.
    // Only route straight to a specific destination the story has assigned.
    if (stop && (stop.kind!=='guardian' || g.area%3===2) &&
        !unsafe(n,stop) && !n.skipped.includes(stop.kind) &&
        (stop.kind!=='keep' || (onRoad(g) && memory(g).ascent?.last)) &&
        (stop.kind!=='quest' || (!stop.visited && g.quests[g.area]==='unseen')) &&
        !(stop.kind==='guardian' && gap(h,stop)<1))
      return {...stop,label:campaignGoal(g)}
  }
  if (d?.tale) {
    const [room, label] = taleTarget(d)
    return { ...d.rooms[room], label }
  }
  // Follow the chosen survey's first turn. A pin or a manual order still wins.
  if (d?.survey != null && !d.taken.survey && g.policy !== CLICK) {
    const room = d.rooms.find((q) => q.kind === 'survey')
    if (room && (gap(h, d.rooms[0]) < 6 || gap(h, room) < 7)) return room
  }
  if (!d && !n.seek && g.policy !== 0) {
    const passage = known.find((p) => p.kind === 'postern' && gap(h, p) < 10 && !unsafe(n, p))
    if (passage) return passage
  }
  if (!d) {
    const found = known.find((s) => untamed(s.kind) && gap(h, s) < 8 && !unsafe(n, s))
    if (found && !n.seek) return found
    if (n.ramble) {
      const stop = interest(g, known)
      if (stop && gap(h, stop) < 4.5) return stop
      const step = excursion(g)
      if (step) return step
    }
  }
  if (!r.at) {
    const start = nearbyTrail(m, h)
    if (start && !unsafe(n, start)) return waypoint(start, 'Getting bearings')
    return findTrail(r, n, h, m)
  }
  const junction = r.nodes[r.at]
  if (!d) {
    if (n.hazards?.length) {
      r.avoid = {}
      for (const p of Object.values(r.nodes)) for (const q of p.exits) if (unsafe(n, q)) r.avoid[q.key] = true
    } else delete r.avoid
  }
  const fresh = junction.exits.filter((q) => !r.nodes[q.key])
  const stop = n.seek ? null : interest(g, known)
  if (!d && !n.seek && !r.leg && (!stop || gap(h, stop) > 3.5)) {
    const step = excursion(g, junction)
    if (step) return step
  }
  const investigate =
    stop &&
    !d &&
    ((g.policy === 2 && (under(stop.kind) || cache(stop.kind))) ||
      (activeInstinct(g) &&
        ((g.instinct === 2 && under(stop.kind)) || (g.instinct === 1 && cache(stop.kind)))))
  if (stop && (investigate || fresh.length < 2 || gap(h, stop) < 2.6 || stop.kind === 'settlement')) {
    // If the sighting lies along a visible trail, take the intervening
    // junction first. This keeps the turn in memory after a fight or visit.
    if (gap(junction, h) < 1.5 && !r.retrace.length && !r.leg) {
      const closer = fresh
        .filter((q) => gap(q, stop) + 0.45 < gap(h, stop))
        .sort((a, b) => gap(a, stop) - gap(b, stop))[0]
      if (closer) return waypoint(closer, nameAt(g, stop.kind))
    }
    return stop
  }
  // Keep detours local. Rejoin the last fork on foot after inspecting a
  // glint, finishing a fight or following a player's marker far from the trail.
  if (gap(h, junction) > 5.5 && gap(h, r.leg || junction) > 7.5)
    return { ...waypoint(junction, 'Rejoining the trail'), back: true }
  if (r.leg) return r.leg
  const approachKeep = !d && g.policy===2 && onRoad(g) && memory(g).ascent?.last &&
    gap(h,keepDoor)<18
  const finish = approachKeep ? {...keepDoor,kind:'keep',label:'Castle of Silence'} : known.find(
    (s) => s.kind === (d ? 'vault' : 'exit') && gap(h, s) < 8.8 && (d ? d.slain : memory(g).guardian),
  )
  if (finish) r.finishAt = r.at
  // The exit can be spotted on a detour before the guardian falls.
  // Remember its approach across the whole continent.
  const rememberedExit =
    !d && !g.postgame && !visiting(g) &&
    g.atlas[8]?.guardian &&
    g.atlas[8].seen.exit &&
    (g.area === 8 ? known : g.sleeping?.[8]?.stops)?.find((s) => s.kind === 'exit' && !s.visited)
  if (rememberedExit && !r.finishAt) {
    const approach = Object.values(r.nodes)
      .filter((p) => gap(p, rememberedExit) < 8.8)
      .sort((a, b) => gap(a, rememberedExit) - gap(b, rememberedExit))[0]
    if (approach) r.finishAt = approach.key
  }
  const tip =
    !d &&
    m.localTurns.some((t, i) => gap(t.mouth, h) < 4 && memory(g).rumor?.index === i && !memory(g)['spur' + i])
  const choice = nextStep(r, {
    revisit: (g.postgame||visiting(g)) && !d && !n.seek && !n.hazards?.length ? section : null,
    policy: g.policy,
    below: !!d,
    // At the far bank, try the local forks before walking the whole road
    // home. The notebook still has no knowledge of the beacon's location.
    local:
      !d && !n.seek && (g.policy === 2 || (g.policy === 1 && g.area === 8))
        ? (q) => section(q.x, q.z) === g.area
        : null,
    tip,
    finish,
    search: !!n.seek,
    previousCrossing: Math.sign(memory(g).last),
    preference: preference(g),
  })
  if (choice) {
    if (choice.kind === 'wander') {
      if (choice.fork && !choice.back) beginTrail(g, choice.mark)
      r.leg = choice
      if (gap(h, choice) > 7.5) return { ...waypoint(junction, 'Rejoining the trail'), back: true }
    }
    return choice
  }
  // A return to a known endpoint may land a few steps short after combat.
  const end = known.find((s) => s.kind === (d ? 'vault' : 'exit') && (d ? d.slain : memory(g).guardian))
  if (end) return end
  if (rememberedExit && g.area !== 8 && !n.hazards?.length)
    return waypoint(rememberedExit, 'Returning to the beacon')
  if (!d && n.hazards?.length) {
    // All known safe forks are exhausted. After an unsuccessful detour,
    // approach a remembered ordinary patrol cautiously. No combat bonus.
    const blocked = n.hazards.find(p=>!p.challenge && p.area<=g.level && !g.manual && g.policy!==CLICK)
    if (blocked?.searched && g.hero.hp >= .8*g.hero.max) {
      n.hazards = n.hazards.filter(p=>p!==blocked)
      n.retryPatrol = {area:blocked.area,pack:blocked.pack}
      r.retrace=[]
      delete r.avoid
      return {kind:'safe',x:blocked.x,z:blocked.z,label:'Revisiting a blocked trail'}
    }
    junction.walkedOut = false
    n.seek = false
    const alt = excursion(g, junction, true)
    if (alt) {
      if(blocked) blocked.searched = true
      return alt
    }
  }
  return findTrail(r, n, h, m)
}

// Regain a trail after exploring off road or investigating an
// isolated pin. Consume a frozen copy of the approach so we can't oscillate
// between our two latest footprints. If no history exists, fan out locally.
function findTrail(r, n, h, m) {
  r.steps ??= n.track.slice(0, -1)
  while (r.steps.length) {
    const p = r.steps.pop()
    if (gap(h, p) > 2.6 && m.free(p.x, p.z)) return waypoint(p, 'Retracing steps')
  }
  const lost = (r.lost ??= { tried: {}, stack: [] })
  const key = (p) => Math.round(p.x / 3) + ',' + Math.round(p.z / 3)
  lost.tried[key(h)] = true
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4
    const q = { x: h.x + 3.5 * Math.cos(angle), z: h.z + 3.5 * Math.sin(angle) }
    if (lost.tried[key(q)] || !clear(m, h, q)) continue
    lost.stack.push({ x: h.x, z: h.z })
    return waypoint(q, 'Lost the trail')
  }
  return waypoint(lost.stack.pop() || n.track[0] || h, 'Looking for tracks')
}

export function reachedTrail(g) {
  const n = nav(g),
    r = notebook(n),
    m = field(g),
    h = g.hero
  const point = inspectTrail(m, h)
  if (point) {
    delete r.steps
    delete r.lost
  }
  const saved = r.leg
  const first = recordJunction(r, point)
  if (saved && gap(h, saved) > 1) r.leg = saved
  if (!g.deep && point?.exits.some((q) => q.mark === 'banner')) memory(g).banners = true
  if (!first || !r.from || point.exits.length !== 1) return
  if (
    (g.deep?.rooms || g.stops).some(
      (s) => ['entry', 'exit', 'settlement', 'vault'].includes(s.kind) && gap(h, s) < 1,
    )
  )
    return
  if (!g.deep && memory(g).seen.cache0 && gap(site(g, 'cache0'), h) < 2) return
  const end = { x: point.x, z: point.z }
  r.ends.push(end)
  noteTrail(g, 'end')
  const b = g.deep || memory(g)
  b.deadEnds ??= []
  if (!b.deadEnds.some((p) => gap(p, end) < 1)) b.deadEnds.push(end)
  if (g.deep) return { title: 'Passage blocked' }
  if (g.policy === 1 || g.policy === 2) {
    const step = excursion(g, point)
    if (step) {
      n.goal = step
      n.lastHeading = step.label = 'Beyond the trail'
    }
  }
  const index = m.localTurns.findIndex((t) => gap(h, t.tip) < 1)
  if (index < 0) return { title: 'Trail fades out' }
  const turn = m.localTurns[index],
    token = 'spur' + index
  const glint = turn.glint && !b[token]
  if (glint) b[token] = true
  return { title: turn.kind, glint }
}

// Round bends only where the resulting arc is still walkable. Retain the
// exact endpoint for orders, gates, puzzle pads and discovery triggers.
export function walkingPath(m, h, end) {
  const path = pathfind(m, h, end)
  if (path.length < 2) return path
  const out = []
  const mix = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t })
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i - 1] || h,
      b = path[i],
      c = path[i + 1]
    const ab = gap(a, b),
      bc = gap(b, c)
    if (ab < 0.001 || bc < 0.001) continue
    const bend = ((b.x - a.x) * (c.x - b.x) + (b.z - a.z) * (c.z - b.z)) / (ab * bc)
    if (bend > 0.992 || bend < -0.95) {
      out.push(b)
      continue
    }
    let radius = Math.min(1.15, ab * 0.4, bc * 0.4)
    while (radius > 0.14) {
      const before = mix(b, a, radius / ab),
        after = mix(b, c, radius / bc)
      const arc = [before]
      for (const t of [0.25, 0.5, 0.75]) arc.push(mix(mix(before, b, t), mix(b, after, t), t))
      arc.push(after)
      if (arc.every((p, j) => !j || clear(m, arc[j - 1], p))) {
        out.push(...arc)
        break
      }
      radius *= 0.5
    }
    if (radius <= 0.14) out.push(b)
  }
  out.push(path.at(-1))
  return out
}

export function itinerary(g) {
  const n = nav(g)
  // Older saves can contain a road leg chosen while the quest pin was absent.
  if (g.policy===0 && !g.deep && !g.town && g.voyage && !n.pin && !n.retreat &&
      !n.safeRoute && !n.seek && !n.regroup && ['wander','ramble'].includes(n.goal?.kind) &&
      g.quests[g.area]==='unseen' && mainStop(g)?.kind==='quest' && !n.skipped.includes('quest') &&
      !unsafe(n,site(g,'quest'))) clearPath(g)
  if (!n.goal) {
    const { x, z, kind, label, back, turning, mark, fork } = pickGoal(g)
    n.goal = { x, z, kind, label, back, turning, mark, fork }
    n.lastHeading = label || null
  }
  if (!n.path.length) n.path = walkingPath(field(g), g.hero, n.goal)
  return n.goal
}

export function heading(g) {
  const n = nav(g),
    book = g.deep || memory(g),
    s = n.goal,
    k = s?.kind
  if (g.policy === CLICK && !g.outing && !g.trip && !n.seek && !n.retreat && !n.goal && !n.pin)
    return { label: g.manual ? 'Awaiting orders' : 'Guarding pin', distance: 0 }
  if (n.regroup) return { label: 'Regrouping', distance: 0 }
  let label = n.lastHeading || 'Exploring'
  if (s?.label) label = s.label
  else if (k && (k === 'pin' || book.seen[k])) label = nameAt(g, k)
  if (n.seek && !book.seen.settlement && label !== 'Backtracking') label = 'Searching for signs'
  const delta = n.path.reduce((total, p, i) => total + gap(p, i ? n.path[i - 1] : g.hero), 0)
  return { label, distance: k === 'wander' || k === 'ramble' ? 0 : Math.ceil(delta) }
}

export function travelStyle(g, id) {
  if (!policies[id] || g.policy === id) return
  const holding = g.policy === CLICK
  g.policy = id
  delete nav(g).noticed
  delete g.explore.turnId
  g.cast = null
  const n = nav(g)
  if (id === CLICK) g.idle = false
  if (holding && g.town?.order) {
    g.town.order = null
    if (g.town.target === 'order') g.town.target = 'browse'
    g.town.exploring = true
  }
  if (holding || id === CLICK) {
    for (const v of [g.explore, g.deep])
      if (v) {
        v.order = null
        v.pin = null
        v.inspect = false
        if (v.goal?.kind === 'pin') {
          v.goal = null
          v.path = []
        }
      }
    if (id === CLICK && !g.trip && !g.outing && !g.town && !n.retreat) anchor(g)
    if (holding && !g.deep && !n.retreat) bearings(g)
    if (holding && g.outing) clearPath(g)
    if (holding && g.outing?.saved)
      for (const v of [g.outing.saved.explore, g.outing.saved.deep])
        if (v?.order) {
          v.order = v.pin = v.goal = null
          v.path = []
        }
  }
  n.ramble = null
  if (n.roam) {
    n.roam.retrace = []
    n.roam.leg = null
  }
  if (!g.outing) clearPath(g)
}
