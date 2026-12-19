import { memory, field, pathfind, gap, clear } from './atlas.js'
import { onRoad } from './living.js'
import { found, gateAt, townAt } from './settlements.js'
import { risk, prepare } from './pressure.js'
import { autoTrade } from './participation.js'

export const priorities = [
  ['rescue', 'shop', 'Caravans', 'Drive off raiders and approach the wagon for a 25% discount.'],
  ['star', 'gem', 'Falling stars', 'Stay in the light for three seconds to collect six crystals.'],
  ['spring', 'leaf', 'Recovery', 'Revisit a known spring or grove when low on health or potions.'],
  ['gate', 'shield', 'Town defense', 'Respond to a nearby siege at a gate you have discovered.'],
]
export const enabled = (g, key) => g.priorities?.[key] !== false
export const currentDetour = (g) => (g.explore?.goal?.kind === 'detour' ? g.explore.goal : null)
const wounded = (g) => g.hero.hp < g.hero.max * 0.58 || !g.kit
const free = (g) => {
  const n = g.explore
  return (
    g.policy === 1 &&
    !g.manual &&
    onRoad(g) &&
    !g.pendingTown &&
    !n.pin &&
    !n.seek &&
    !n.help &&
    !n.retreat &&
    !n.regroup &&
    !n.safeRoute &&
    !n.order &&
    !n.goal?.regroup &&
    !g.cast &&
    !g.enemies.length &&
    g.phase === 'walk'
  )
}
const trade = (g) => autoTrade(g) || (g.pauses?.trades !== false && !g.pauses?.skipMerchants)
const within = (g, p, d) => gap(g.hero, p) <= d && clear(field(g), g.hero, p)
const visible = (g, e) => !e.side && !e.below && within(g, e, 11)
const position = (p) => ({ x: p.x, z: p.z })
const validSpring = (g, s) =>
  s && !s.visited && memory(g).seen[s.kind] && !g.explore.skipped.includes(s.kind)
const length = (h, path) => path.reduce((n, p, i) => n + gap(i ? path[i - 1] : h, p), 0)
const healthy = (g, hard) =>
  g.hero.hp / g.hero.max >= (g.instinct === 3 ? 0.8 : hard ? 0.67 : 0.44) &&
  (!hard || g.kit > 0 || g.hero.hp >= g.hero.max * 0.92)
const responses = {
  rescue: (g, b) => {
    const c = b.traffic
    if (!c?.spotted || !['journey', 'danger', 'saved'].includes(c.trade)) return
    const safe = c.trade === 'saved'
    if (safe && !trade(g)) return
    const chief = !safe && g.wild.find((u) => u.pack === 46 && visible(g, u))
    const p = chief || (within(g, c.merchant, 12) ? c.merchant : c.sighting)
    if (!p || gap(p, g.hero) > 16) return
    return {
      key: 'rescue',
      token: safe ? 'sale' : 'rescue',
      ...position(p),
      limit: 22,
      label: safe ? 'Meeting the trader' : 'Protecting the wagon',
      urgent: !safe,
      why: safe ? 'The merchant offered 25% off.' : 'Raiders are closing in on the merchant.',
      deadline: safe ? null : c.until,
      needed: safe ? 0 : 2,
      priority: safe ? 40 : 95,
    }
  },
  star: (g, b) => {
    const q = b.event
    if (q?.type !== 0 || q.ended || gap(g.hero, q) > 17) return
    return {
      key: 'star',
      token: 'star',
      ...position(q),
      limit: 23,
      label: 'Gathering starlight',
      deadline: q.until,
      needed: Math.max(0, 3 - (q.time || 0)),
      priority: 80,
      why: 'Stay near the star to recover six crystals.',
    }
  },
  spring: (g, b) => {
    if (!wounded(g)) return
    const s = g.stops
      .filter(
        (p) =>
          ['shrine', 'grove', 'wild1', 'wild3'].includes(p.kind) &&
          validSpring(g, p) &&
          gap(p, g.hero) < 25,
      )
      .sort((a, b) => gap(g.hero, a) - gap(g.hero, b))[0]
    if (!s) return
    return {
      key: 'spring',
      token: s.kind,
      ...position(s),
      limit: 32,
      label: 'Seeking recovery',
      why: g.kit
        ? 'Health is low. A known resting spot is nearby.'
        : 'Out of potions. A known resting spot can replenish them.',
      priority: g.hero.hp < g.hero.max * 0.44 ? 110 : 60,
    }
  },
  gate: (g) => {
    const town = townAt(g.area)
    if (!town || !found(g, town)) return
    const r = g.rivals?.[town.id]
    if (r?.state !== 'raid' || r.area !== g.area) return
    const gate = gateAt(g.area, g.worldSeed)
    const p = { x: gate.x, z: gate.z + 4 }
    // A route around a rock can briefly leave the alert radius. Once the
    // hero accepts a siege, keep following the checked route to the gate.
    const limit = 56
    if (gap(g.hero, p) > (currentDetour(g)?.key === 'gate' ? limit : 46)) return
    return {
      key: 'gate',
      token: 'gate' + r.rank,
      ...p,
      limit,
      label: 'Defending ' + town.name,
      why: r.name + ' is cutting off the market.',
      priority: 30,
      urgent: true,
    }
  },
}
// Paths are smoothed. Check the segments too, or a long straight shortcut
// can pass through the middle of a remembered hazard.
function passes(h, path, p, r) {
  let a = h
  for (const b of path) {
    const x = b.x - a.x,
      z = b.z - a.z
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * x + (p.z - a.z) * z) / (x * x + z * z || 1)))
    if (Math.hypot(a.x + x * t - p.x, a.z + z * t - p.z) < r) return true
    a = b
  }
  return false
}
function blocked(g, d, path) {
  const n = g.explore
  if (!path.length || length(g.hero, path) > d.limit) return 'Too far off the trail'
  if (n.hazards?.some((p) => passes(g.hero, path, p, 11.8))) return 'Danger on the way'
  if (d.urgent && g.kit < (g.priorities?.reserve || 0)) return 'Saving potions'
  if (d.urgent && !healthy(g, d.key === 'gate')) return 'Need more health'
  if (
    d.deadline &&
    g.seconds +
      Math.max(0, length(g.hero, path) - (d.key === 'star' ? 4 : 0)) / (g.hero.slow > 0 ? 2.1 : 3.47) +
      d.needed >=
      d.deadline
  )
    return 'Time is short'
  // Assess only enemies currently visible along the approach. Read projected
  // stats from copies so that looking at a pack never promotes it.
  const threats = g.wild.filter((e) => visible(g, e) && (gap(d, e) < 6 || passes(g.hero, path, e, 5)))
  if (threats.length) {
    const group = threats.map((e) => ({ ...e }))
    for (const e of group) prepare(g, e)
    if (risk(g, group) > (g.instinct === 3 ? 0.6 : 1.03)) return 'Too dangerous'
  }
}
function resume(g, d) {
  const n = g.explore
  n.path = []
  n.goal = d.resume || null
  n.lastHeading = n.goal?.label || null
  delete n.nextLook
}
export function passDetour(g) {
  const d = currentDetour(g)
  if (!d) return false
  ;(memory(g).passed ??= {})[d.token] = true
  resume(g, d)
  return true
}
export function setReserve(g, k) {
  if (!Number.isInteger(k) || k < 0 || k > 3) return false
  ;(g.priorities ??= {}).reserve = k
  const d = currentDetour(g)
  if (d?.urgent && g.kit < k) resume(g, d)
  delete g.explore.nextLook
  return true
}
export function togglePriority(g, i) {
  const key = priorities[i]?.[0]
  if (!key) return
  const value = !enabled(g, key)
  ;(g.priorities ??= {})[key] = value
  if (!value && currentDetour(g)?.key === key) resume(g, currentDetour(g))
  delete g.explore.nextLook
}
// Detours borrow a single exploration leg. They never become player pins,
// consume the junction notebook, or select a destination beyond perception.
export function initiative(g, log, reach) {
  const n = g.explore,
    d = currentDetour(g)
  if (!free(g)) {
    if (d && onRoad(g) && g.phase === 'walk') resume(g, d)
    return
  }
  const b = memory(g)
  if (d) {
    const fresh = responses[d.key](g, b)
    if (
      !enabled(g, d.key) ||
      !fresh ||
      d.area !== g.area ||
      d.until <= g.seconds ||
      (fresh.urgent && (g.kit < (g.priorities?.reserve || 0) || !healthy(g, d.key === 'gate')))
    ) {
      resume(g, d)
      if (d.area === g.area && d.until <= g.seconds) (b.passed ??= {})[d.token] = true
      return
    }
    const dist = gap(g.hero, fresh)
    if (d.key === 'star' && dist < 4.7) {
      n.path = []
      g.hero.moving = false
      return true
    }
    if (d.key === 'spring' && dist < 0.4) {
      const stop = g.stops.find((s) => s.kind === fresh.token)
      resume(g, d)
      if (validSpring(g, stop)) {
        reach(g, stop)
        if (!n.goal && !n.pin) n.goal = d.resume || null
      }
      return true
    }
    if (d.next > g.seconds && (n.path.length || dist < 0.4)) return dist < 0.4
    d.next = g.seconds + 0.25
    if (!n.path.length || gap(d, fresh) > 0.8 || d.token !== fresh.token) {
      const path = pathfind(field(g), g.hero, fresh)
      if (blocked(g, fresh, path)) {
        resume(g, d)
        n.nextLook = g.seconds + 1
        return
      }
      Object.assign(d, fresh)
      n.path = path
    }
    if (dist < 0.4) {
      g.hero.moving = false
      return true
    }
    return
  }
  if (n.nextLook > g.seconds || (n.goal && !['wander', 'ramble'].includes(n.goal.kind))) return
  n.nextLook = g.seconds + 0.28
  const choices = []
  for (const [key] of priorities)
    if (enabled(g, key)) {
      const option = responses[key](g, b)
      if (option && !b.passed?.[option.token]) choices.push(option)
    }
  for (const q of choices.sort((a, b) => b.priority - a.priority)) {
    const path = pathfind(field(g), g.hero, q)
    const reason = blocked(g, q, path)
    if (reason) {
      if (b.considered?.[q.token] !== reason) {
        ;(b.considered ??= {})[q.token] = reason
        log(g, 'map', priorities.find((a) => a[0] === q.key)[2] + ' · ' + reason, '#ffce8d')
      }
      continue
    }
    n.goal = {
      ...q,
      kind: 'detour',
      area: g.area,
      until: g.seconds + (q.key === 'gate' ? 26 : 12),
      resume: n.goal || null,
      next: g.seconds + 0.25,
    }
    n.path = path
    n.lastHeading = q.label
    log(g, priorities.find((a) => a[0] === q.key)[1], q.label + ' · ' + q.why, '#8af2d4')
    if (q.key === 'star' && gap(g.hero, q) < 4.7) {
      g.hero.moving = false
      n.path = []
      return true
    }
    break
  }
}
