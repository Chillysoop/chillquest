import { clear, field, gap } from './atlas.js'
import { inside } from './battle.js'
import { ranged } from './callings.js'
import { has } from './loot.js'
import { avoidCast } from './terrain.js'

import {mainArt,burstRange} from './techniques.js'

// Only the primary target can redirect the burst. Secondary hits respect cover.
export function stormTargets(g,aim,art=mainArt(g)) {
  if(!aim || aim.hp<=0) return []
  if(art==='lance') return [aim]
  const r=burstRange(g)
  const rest=g.enemies.filter(e=>e!==aim && e.hp>0 && gap(e,aim)<r &&
    (aim.side || clear(field(g),aim,e)))
    .sort((a,b)=>gap(a,aim)-gap(b,aim))
  return [aim,...rest.slice(0,has(g,'glass')?3:4)]
}

// The same footprints drive the preview used by Auto and the resolved attacks.
export function blastRadius(g) {
  const wide = g.build[1].path === 1
  return ranged(g) ? (wide ? 4.2 : 2.7) : wide ? 4.8 : 3.2
}
export const boltWidth = (g) => (g.build[2].path === 0 ? 2.1 : 1.05)
export function inLane(h, dx, dz, width, e) {
  const x = e.x - h.x,
    z = e.z - h.z
  const along = x * dx + z * dz
  return along >= 0 && along <= 9 && Math.abs(x * dz - z * dx) <= width
}
export function coverage(g, id, aim, include) {
  const h = g.hero,
    mage = ranged(g)
  if (!aim || (mage && gap(h, aim) > 9)) return 0
  if (id === 1) {
    const center = mage ? aim : h,
      r = blastRadius(g)
    if (include && gap(center, include) >= r) return 0
    return g.enemies.filter((e) => e.hp > 0 && gap(e, center) < r).length
  }
  const art=mainArt(g)
  if(art==='scatter'||art==='lance') {
    const group=stormTargets(g,aim,art)
    return include&&!group.includes(include) ? 0 : group.length
  }
  if (!mage) return Math.min(g.enemies.length, (g.build[2].path === 0 ? 5 : 3) - (has(g, 'glass') ? 1 : 0))
  const len = gap(h, aim) || 1,
    dx = (aim.x - h.x) / len,
    dz = (aim.z - h.z) / len
  const covers = (e) => e === aim || inLane(h, dx, dz, boltWidth(g), e)
  if (include && !covers(include)) return 0
  return g.enemies.filter((e) => e.hp > 0 && covers(e)).length
}

// Re-aim a free group cast only. A dedicated target rule, a party order,
// or a sequence owns its target, including after a previous hit changes HP.
export function aimGroup(g, id, foe, plan, row) {
  if (
    !foe ||
    g.manual ||
    g.root ||
    (row && !row.done) ||
    (!ranged(g) && !(id===2 && mainArt(g)==='scatter')) ||
    g.enemies.length < 2 ||
    !['stance', 'cluster', 'threat'].includes(plan.priority)
  )
    return foe
  const rule = plan.rules[id],
    group = rule === 'pair' || rule === 'crowd'
  if (!group && !['normal', 'ready'].includes(rule)) return foe
  const required = group && plan.priority !== 'threat' ? null : foe
  let best = foe,
    hits = coverage(g, id, foe)
  for (const other of g.enemies) {
    if (other === foe || other.hp <= 0 || other.motion || gap(g.hero, other) > 9) continue
    const count = coverage(g, id, other, required)
    if (count <= hits || avoidCast(g, id, other) || (!g.hero.side && !clear(field(g), g.hero, other)))
      continue
    best = other
    hits = count
  }
  return best
}

export const supporting = (w) => w && (w.mend != null || w.hatch || w.effect === 'heal')
export function urgency(g, e) {
  const w = e.wind
  if (!w) return 0
  const incoming =
    !supporting(w) &&
    inside(g.hero, w)
  if (!incoming && !supporting(w)) return 0
  return (incoming ? 4 : 3) + Math.max(0, 1 - w.t / (w.max || 1)) * 2 + (incoming && w.t < 0.4 ? 2.5 : 0)
}
// Small preference for finishing an attack already in progress prevents
// swapping back and forth when equally close opponents pass one another.
export function targetCost(g, e, d, adaptive) {
  const reach = g.stats.reach + (ranged(g) ? 0 : ((e.size || 1) - 1) * 0.67)
  const ready = d <= reach + 0.11,
    held = ready && e.id != null && g.lastEnemy === e.id
  const priority = urgency(g, e)
  const execute = e.hp <= g.stats.atk && ready
  const support = e.familyRole === 'mender' || e.role === 'lantern'
  if (!adaptive) {
    if (g.stance === 0) return e.hp + 3 * d
    const blocked = !g.hero.side && !clear(field(g), g.hero, e)
    return (
      d +
      (blocked ? 3 : 0) -
      (held ? 0.32 : 0) -
      (execute ? 0.68 : 0) -
      (ready ? priority * 0.38 : 0) -
      (e.breach > 0 && ready ? 1 : 0) -
      (ready && support ? 1.5 : 0)
    )
  }
  const pressure = e.stun > 0 ? 0 : Math.max(0, 1 - Math.max(0, d - (e.range || 1.7)) / 3)
  const danger = Math.min(2, ((e.dmg || 0) / Math.max(1, g.hero.max)) * 10)
  const blocked = !g.hero.side && !clear(field(g), g.hero, e)
  return (
    d * 0.45 +
    Math.max(0, d - reach) * 0.7 +
    (blocked ? 12 : 0) -
    priority * 1.6 -
    (support ? 2.7 : 0) -
    (execute ? 3.1 : 0) -
    (held ? 0.8 : 0) -
    (e.breach > 0 ? 2.3 : 0) -
    pressure * (1 + danger) -
    (ready ? 1 : 0)
  )
}
