import { clear, field, gap, memory } from './atlas.js'
import { inside } from './battle.js'
import { shove } from './mobility.js'

export const hues = {
  fire: '#ff8035',
  storm: '#7ae5ff',
  frost: '#95eeff',
  void: '#c780ff',
  venom: '#b8ed65',
  bleed: '#fb7588',
  physical: '#ffe0a2',
}
export const impactStyle = (form) => {
  if (['longbow', 'shortbow', 'arbalest'].includes(form)) return 'draw'
  if (['sickle', 'reaper', 'hook'].includes(form)) return 'reap'
  if (['focus', 'wand', 'orb'].includes(form)) return 'cast'
  return form === 'gale' ? 'thrust' : form === 'maul' ? 'crush' : form === 'axe' ? 'chop' : 'cut'
}
// The same map owns the scenery and its destruction. The reward flag
// belongs to a district, even if the player revisits a dungeon there.
const book = (g) => (g.castle || g.town || g.trip || g.outing || (!g.deep && g.contract) ? null : g.deep || memory(g))
export const props = (g) => book(g)?.props || []
export function scatter(g) {
  const b = book(g)
  if (!b || b.props) return
  const m = field(g),
    groups = new Set(),
    list = (b.props = [])
  for (const e of g.wild) {
    if (!!e.below !== !!g.deep || e.side || groups.has(e.pack) || (!g.deep && typeof e.pack !== 'number'))
      continue
    groups.add(e.pack)
    for (let j = 0; j < 8; j++) {
      const angle = j * 2.4 + groups.size * 1.8
      const x = e.x + 1.25 * Math.cos(angle),
        z = e.z + 1.25 * Math.sin(angle)
      if (!m.free(x, z) || !clear(m, e, { x, z }) || g.wild.some((q) => gap(q, { x, z }) < 0.8)) continue
      const kind =
        groups.size === (g.deep ? 2 : 3) && !memory(g)[g.deep ? 'veinBelow' : 'veinRoad']
          ? 'ore'
          : groups.size % 2
            ? 'crate'
            : 'pot'
      list.push({ x, z, kind })
      break
    }
  }
}
export function smash(actor, p, r, wind = null) {
  const g = actor.root || actor
  for (const box of props(g)) {
    if (box.broken || (wind ? !inside(box, wind) : gap(p, box) > r + 0.32) || !clear(field(g), p, box))
      continue
    box.broken = true
    const rare = box.kind === 'ore',
      key = g.deep ? 'veinBelow' : 'veinRoad'
    g.fx.push({ type: 'splinters', x: box.x, z: box.z, life: 0.72, max: 0.72, kind: box.kind })
    if (rare && !memory(g)[key]) {
      memory(g)[key] = true
      g.ore = (g.ore || 0) + 1
      g.fx.push({
        type: 'text',
        kind: 'ore',
        x: box.x,
        z: box.z,
        h: 1.1,
        drift: 0,
        life: 1.4,
        max: 1.4,
        text: '+1 star ore',
        color: '#84f6fc',
      })
    }
  }
}
export function recoil(victim, source, power) {
  if (!Number.isFinite(source?.x + source?.z)) return
  const d = gap(victim, source)
  if (d < 0.05) return
  victim.kick = { dx: (victim.x - source.x) / d, dz: (victim.z - source.z) / d, power }
}
// Heavy weapons push only ordinary foes. Bracing and the existing
// swept-motion rules prevent loops, tunnelling and secondary hits.
export function contact(g, e, source, element, crit, n, col, combo) {
  const h = g.hero,
    form = g.gear[0]?.weapon
  const type = combo.some(([id]) => id === 'shatter')
    ? 'frost'
    : element || (e.chill > 0 && e.hp <= 0 ? 'frost' : 'physical')
  const heavy = source === 0 && ['maul', 'axe'].includes(form) && (crit || g.swings % 3 === 0)
  const power = (heavy ? 1.55 : crit ? 1.1 : source != null ? 0.76 : 0.36) * (e.elite || e.boss ? 0.52 : 1)
  if (n > 0) recoil(e, h, power)
  if (heavy && e.hp > 0 && !e.elite && !e.boss && !e.motion && !e.side && !e.rooted && !e.chillGate)
    shove(g, e, h, false, form === 'maul' ? 1.45 : 0.78)
  if (source != null) smash(g, e, heavy ? 1.95 : source === 1 ? 1.5 : 1.02)
  g.fx.push({
    type: 'impact',
    x: e.x,
    z: e.z,
    life: 0.36,
    max: 0.36,
    height: e.size * (e.kind === 'slime' ? 0.67 : 1.14),
    element: type,
    color: crit ? '#ffed18' : col,
    crit,
    heavy,
    direct: source != null,
    power,
    dx: e.kick?.dx || 0,
    dz: e.kick?.dz || 0,
  })
  return type
}
export function finishFx(g, e, element = 'physical') {
  const major = e.boss || e.elite || e.kind === 'warden'
  const life = major ? 1.16 : 0.78
  const type = element || 'physical'
  g.fx.push({
    type: 'death',
    x: e.x,
    z: e.z,
    element: type,
    color: hues[type] || hues.physical,
    max: life,
    life,
    id: e.id,
    major: !!major,
    size: e.size,
    kind: e.kind,
    facing: e.facing,
    dx: e.kick?.dx || 0,
    dz: e.kick?.dz ?? 1,
  })
}
export function readyPose(g, foe, d, reach, manual, cast) {
  const h = g.hero
  if (h.motion || h.anim > 0.08 || d > reach + 1.55 || !foe || (manual && cast?.id !== 0)) return
  const long = ['crush', 'chop', 'draw', 'reap'].includes(impactStyle(g.gear[0]?.weapon))
  const window = long ? 0.26 : 0.16
  const charge = 1 - g.cds[0] / window
  if (charge > 0) h.windup = Math.min(1, charge, d <= reach + 0.1 ? 1 : 1 - (d - reach) / 1.6)
}
