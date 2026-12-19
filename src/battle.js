import { danger } from './terrain.js'
import { route } from './road.js'
import { gap } from './atlas.js'

export const pool = { x: 80.4, z: route(80.4, 0), r: 3.2 }
export const atFord = (g) => !g.deep && !g.town && !g.trip && !g.outing && g.area === 0
export function inPool(g, u) {
  return atFord(g) && gap(pool, u) <= pool.r
}
export function closest(p, w) {
  if (!w.from) return w
  const dx = w.x - w.from.x,
    dz = w.z - w.from.z
  const t = Math.min(
    1,
    Math.max(0, ((p.x - w.from.x) * dx + (p.z - w.from.z) * dz) / (dx * dx + dz * dz || 1)),
  )
  return { x: w.from.x + t * dx, z: w.from.z + t * dz }
}
export function inside(h, w) {
  const d = gap(h, closest(h, w))
  return d < w.r + 0.12 && (!w.inner || d > w.inner - 0.12)
}
// The wind-up stores the full footprint. Auto, player warnings and hit tests see
// identical geometry even when a save is restored halfway through a cast.
export function marchMove(e, h, echo = false) {
  const at = (p, r, t, type, power) => ({ x: p.x, z: p.z, r, max: t, t, type, power })
  if (e.march === 1) {
    const d = gap(e, h) || 1
    const w = at(h, 1.36, 1.65, 'Briar rush', 1.75)
    w.x = e.x + ((h.x - e.x) * (d + 1.6)) / d
    w.z = e.z + ((h.z - e.z) * (d + 1.6)) / d
    w.from = { x: e.x, z: e.z }
    w.snare = true
    return w
  }
  if (e.march === 2) {
    const w = at(
      h,
      echo ? 2.5 : 2.1,
      echo ? 1.22 : 1.58,
      echo ? 'Aftershock' : 'Echo strike',
      echo ? 1.65 : 1.35,
    )
    w.repeat = !echo
    return w
  }
  if (e.march === 3) {
    if (e.lastRing) {
      e.lastRing = false
      return at(e, 3.5, 1.55, 'Starburst', 1.75)
    }
    e.lastRing = true
    return { ...at(e, 7.25, 2, 'Eclipse', 1.95), inner: 2.85 }
  }
}
export const guardianHints = [
  'Dodge the rush to avoid a snare',
  'Two strikes · Move after each one',
  'Eclipse · Safe in the center',
]
export function impactTime(h,w) {
  if (!w.missile) return w.t
  return w.missile.delay + Math.max(0,gap(h,w.from)-w.r-.12)/w.missile.speed
}
export function warning(g) {
  let first, soonest=Infinity
  for (const e of g.enemies) {
    const w=e.wind
    if(!w||w.mend!=null||w.hatch||!inside(g.hero,w))continue
    const t=impactTime(g.hero,w)
    if(t<soonest){first=e;soonest=t}
  }
  // Aggressive stance commits to the opposing cast while it is in reach.
  if (first && g.stance===0) return first
  for (const w of g.fronts||[]) {
    if(!inside(g.hero,w))continue
    const t=impactTime(g.hero,w)
    if(t<soonest){first={wind:w};soonest=t}
  }
  if(first)return first
  const surface = danger(g, g.hero)
  if (surface) return { wind: surface }
  if (g.poolTime > 0 && inPool(g, g.hero))
    return { wind: { ...pool, t: g.poolTime, type: 'Charged water' } }
}
export function tether(g) {
  for (const e of g.enemies) e.protectedBy = null
  for (const e of g.enemies) {
    if (e.role !== 'lantern' || e.stun > 0) continue
    const buddy = g.enemies
      .filter((v) => v !== e && !v.protectedBy && v.role !== 'lantern' && gap(e, v) < 7)
      .sort((a, b) => gap(e, a) - gap(e, b))[0]
    if (buddy) buddy.protectedBy = e.id
  }
}
export function role(u, kind) {
  u.role = kind
  if (kind === 'lantern')
    Object.assign(u, { kind: 'wisp', range: 5, speed: 1.15, title: 'Lantern bearer', special: 999 })
  if (kind === 'burrow') Object.assign(u, { kind: 'stone', range: 1.65, title: 'Burrower', special: 1.3 })
}
export function telegraph(e, h) {
  const charge = e.role === 'burrow' || (e.enraged && !e.lastCharge)
  e.lastCharge = charge
  const delay = charge ? 1.55 : 1.42
  return {
    x: h.x,
    z: h.z,
    r: charge ? 1.05 : e.boss ? 2.46 : 1.78,
    max: delay,
    t: delay,
    type: charge ? 'Charge' : e.enraged ? 'Root quake' : 'Slam',
    from: charge ? { x: e.x, z: e.z } : null,
  }
}
export function fireZone(g, p) {
  g.burning = { x: p.x, z: p.z, t: 2, pulse: 0.5, r: 2.75 }
}
export function fightClock(g, dt) {
  const h = g.hero
  h.slow = Math.max(0, (h.slow || 0) - dt)
  g.immunity = Math.max(0, (g.immunity || 0) - dt)
  g.bootsCD = Math.max(0, (g.bootsCD || 0) - dt)
  g.bellCD = Math.max(0, (g.bellCD || 0) - dt)
  if (g.lastStep && g.enemies.length && !g.bootsCD) {
    const d = gap(g.lastStep, h)
    if (d < 1) g.strides = Math.min(4, (g.strides || 0) + d)
  }
  if (!g.enemies.length) {
    g.strides = 0
    g.combo = 0
  }
  g.lastStep = { x: h.x, z: h.z }
}
