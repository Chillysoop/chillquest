// Orders belong to the two roles, not the current holder of a weapon or hotbar slot.
import { clear, field, gap } from './atlas.js'
import { dangerAt } from './mobility.js'
import { config } from './sequences.js'

export const shapes = {
  trail: 'Trail',
  line: 'Side by side',
  rear: 'Rear guard',
  flank: 'Pincer',
}
export const aims = {
  free: 'Independent',
  assist: 'Focus fire',
  guard: 'Protect leader',
  split: 'Split targets',
}
export const defaults = [
  { name: 'Free roam', shape: 'trail', aim: 'free', opener: -1, reply: 0 },
  { name: 'Cover fire', shape: 'rear', aim: 'assist', opener: 0, reply: 0 },
  { name: 'Crossfire', shape: 'flank', aim: 'split', opener: 1, reply: 2 },
]
export const orders = (g) => g.squad?.plans[g.squad.active] ?? defaults[0]
export function setOrders(g, index, values = {}) {
  if (!g.cycle || !g.partner || !Number.isInteger(index) || !defaults[index]) return false
  const copy = { ...(g.squad?.plans[index] ?? defaults[index]), ...values }
  if (
    !Object.hasOwn(shapes, copy.shape) ||
    !Object.hasOwn(aims, copy.aim) ||
    ![-1, 0, 1, 2, 5, 6, 7].includes(copy.opener) ||
    ![0, 1, 2, 5, 6, 7].includes(copy.reply)
  )
    return false
  const book = (g.squad ??= { plans: defaults.map((p) => ({ ...p })) })
  book.active = index
  book.plans[index] = { ...copy, name: String(copy.name).trim().slice(0, 20) || defaults[index].name }
  clearLink(g)
  return true
}
export function clearLink(g) {
  delete g.link
  delete g.replyWait
}
const alive = (g) => g.partner?.hero.hp > 0 && g.hero.hp > 0
export function trained(g, p) {
  return p.opener >= 0 && g.build[p.opener]?.known && g.partner?.build[p.reply]?.known
}
export function armed(g) {
  const l = g.link
  return l && l.until > g.seconds && l.lead === g.hero.id && alive(g)
    ? g.enemies.find((e) => e.id === l.foe && e.hp > 0)
    : null
}
// Called only for direct skill hits. A lethal opener never consumes a window.
// Splash damage, repeat hits and chained effects cannot refresh an open link.
export function primeLink(g, e, id) {
  if (g.root || !alive(g) || e.hp <= 0 || g.linkReady > g.seconds) return
  const p = orders(g)
  if (p.opener !== id || !trained(g, p) || gap(g.partner.hero, g.hero) >= 9) return
  g.link = { foe: e.id, lead: g.hero.id, until: g.seconds + 2.5, reply: p.reply }
  g.linkReady = g.seconds + 5
  delete g.replyWait
}
export function finishLink(actor, e, id) {
  const g = actor.root
  if (!g || g.link?.reply !== id || armed(g) !== e) return false
  clearLink(g)
  return true
}
// An ally may wait briefly for an imminent opener. A manual leader can
// take as long as they like without locking the ally out of a skill.
export function waitForLead(actor, id, row) {
  const g = actor.root
  if (!g || !id || !alive(g) || (row && !row.done)) return false
  const p = orders(g)
  if (
    id !== p.reply ||
    !trained(g, p) ||
    g.linkReady > g.seconds ||
    g.manual ||
    config(g)?.rules[p.opener] === 'off' ||
    g.cds[p.opener] > 1.25
  )
    return false
  if (!g.replyWait) g.replyWait = g.seconds + 1.25
  return g.replyWait > g.seconds
}
export function sharedFocus(actor, foes, leaderFocus) {
  const g = actor.root
  if (!g || !alive(g) || !foes.length) return
  const p = orders(g)
  if (p.aim === 'free' && !g.link) return
  // Never pull sleeping packs or use the leader's manual selection through a wall.
  const visible = foes.filter(
    (e) => e.hp > 0 && gap(e, actor.hero) <= 10 && (actor.hero.side || clear(field(g), actor.hero, e)),
  )
  if (!visible.length) return
  const link = armed(g)
  if (
    link &&
    visible.includes(link) &&
    actor.cds[p.reply] <= g.link.until - g.seconds &&
    config(actor)?.rules[p.reply] !== 'off'
  )
    return link
  if (p.aim === 'free') return
  const nearest = (a, h) => a.reduce((best, e) => (!best || gap(e, h) < gap(best, h) ? e : best), null)
  if (p.aim === 'guard') return nearest(visible, g.hero)
  const lead = g.manual ? foes.find((e) => e.id === (g.cast?.targetId ?? g.targetId)) : leaderFocus(g, foes)
  if (p.aim === 'assist') return visible.includes(lead) ? lead : null
  if (lead)
    return nearest(
      visible.filter((e) => e !== lead),
      actor.hero,
    )
}

const safe = (g, p) => !dangerAt(g, p)
function routeOpen(g, u, v) {
  const m = field(g)
  if (!clear(m, u, v) || !safe(g, v)) return false
  const steps = Math.ceil(gap(u, v) * 2)
  for (let i = 1; i < steps; i++)
    if (!safe(g, { x: u.x + ((v.x - u.x) * i) / steps, z: u.z + ((v.z - u.z) * i) / steps })) return false
  return true
}
// In narrow passages fold in behind the leader, then fan out again on open ground.
export function trailPoint(g) {
  const h = g.hero,
    u = g.partner.hero,
    shape = orders(g).shape
  if (shape === 'trail' || g.town || h.side || g.enemies.length) return
  const f = h.facing || 0,
    dx = Math.sin(f),
    dz = Math.cos(f)
  const [back, side] = shape === 'rear' ? [3.9, 0] : shape === 'line' ? [0.25, 2.25] : [1.5, -2.65]
  const v = { x: h.x - back * dx + side * dz, z: h.z - back * dz - side * dx }
  if (clear(field(g), h, v) && routeOpen(g, u, v)) return v
}
// A combat position is a preference. Retain the ally's attack reach and
// let dodges, class spacing, obstacles and the leader's leash take priority.
export function combatPoint(actor, e, reach) {
  const g = actor.root
  if (!g || !alive(g) || actor.hero.side) return
  const shape = orders(g).shape
  if (shape === 'trail') return
  const h = g.hero,
    u = actor.hero,
    d = gap(h, e)
  if (d < 0.18 || d > 7 || gap(u, e) > reach + 1.25) return
  const dx = (e.x - h.x) / d,
    dz = (e.z - h.z) / d
  let back, side
  if (shape === 'rear') {
    back = Math.min(reach * 0.92, d + 2.25)
    side = 0
  } else if (shape === 'line') {
    side = Math.min(2.2, reach * 0.78)
    back = Math.min(d, Math.sqrt((reach * 0.96) ** 2 - side ** 2))
  } else {
    const radius = Math.min(reach * 0.94, 3.6, 7.6 - d)
    // Rotate the desired point in short arcs around the foe. This keeps melee
    // allies on the attack without asking them to cross the enemy’s centre.
    const x = u.x - e.x,
      z = u.z - e.z
    const angle = Math.atan2(x * dz - z * dx, x * dx + z * dz)
    const step = Math.sign(angle) * Math.max(0, Math.abs(angle) - Math.PI / 4)
    side = radius * Math.sin(step)
    back = -radius * Math.cos(step)
  }
  const v = { x: e.x - back * dx + side * dz, z: e.z - back * dz - side * dx }
  if (gap(v, h) < 8 && clear(field(g), v, e) && routeOpen(g, u, v)) return v
}
