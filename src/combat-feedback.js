import { inside, warning } from './battle.js'
export const supportOnly = w => w && (w.mend != null || w.hatch)
import { focus, plan } from './tactics.js'
import { exposed } from './mobility.js'
import { guardWindow } from './gates.js'

// Record the selected enemy, not the last recipient of splash damage.
// Nothing here is serialized or read by the simulation.
const decisions = new WeakMap()
const blocks = new WeakMap()
export function aimCue(g, foe, group = false) {
  if (g.manual || g.root || !foe) return
  const prev = decisions.get(g.hero)
  if (!group && prev?.group && g.seconds < prev.until && prev.foe.hp > 0) return
  decisions.set(g.hero, { foe, group, rule: plan(g)?.priority, until: g.seconds + (group ? .32 : .15) })
}
export function blockCue(g, source) {
  const h=g.hero, yaw=h.facing||0
  const side=source && (source.x-h.x)*Math.cos(yaw)-(source.z-h.z)*Math.sin(yaw)<0 ? -1 : 1
  blocks.set(h, { at: g.seconds, broken: !g.ward, side })
}
export function blockState(hero, seconds) {
  const event = blocks.get(hero)
  if (!event) return
  const age = seconds - event.at
  if (age >= 0 && age < .55) return { broken: event.broken, age, side:event.side }
}
const rules = {
  threat: 'Threat', weak: 'Lowest HP', strong: 'Highest HP', near: 'Nearest',
  cluster: 'Group', stance: 'Auto', surface: 'Terrain', marked: 'Marks',
  healer: 'Healer first', sniper: 'Ambush first', caster: 'Cast first',
  support: 'Support first', breach: 'Breach first', elite: 'Elite first',
  ranged: 'Ranged first', nemesis: 'Nemesis first',
}
export function targetCue(g) {
  if (g.phase !== 'fight' || g.hero.hp <= 0 || !g.enemies.length || g.town) return
  if (g.manual) {
    const foe = g.enemies.find(e => e.id === g.targetId && e.hp > 0)
    return foe && { foe, manual: true, text: 'Manual' }
  }
  const rule = plan(g)?.priority
  if (!rule) return
  const last = decisions.get(g.hero)
  const current = last && last.rule === rule && last.until >= g.seconds && last.foe.hp > 0 && g.enemies.includes(last.foe)
  const foe = current ? last.foe : focus(g, g.enemies)
  if (!foe || foe.hp <= 0) return
  return { foe, text: current && last.group ? 'Group cast' : rules[rule] || 'Auto' }
}

// Estimate first contact with the swept hit circle at the hero's current
// position. A grazing shot arrives later than a shot along the center line.
export function contact(h, w) {
  if (!w.missile || !w.from || !h || !inside(h, w)) return w.t
  const dx = w.x - w.from.x, dz = w.z - w.from.z
  const length = Math.hypot(dx, dz)
  const {delay, speed} = w.missile
  if (!length || !speed) return delay
  const x = h.x - w.from.x, z = h.z - w.from.z
  const across = (x * dz - z * dx) / length
  const along = (x * dx + z * dz) / length
  const margin = Math.sqrt(Math.max(0, (w.r + .12) ** 2 - across ** 2))
  return delay + Math.max(0, along - margin) / speed
}
// Timed boss footprints carry an owner and a damage multiplier. They use
// surface movement logic but only become damaging when their timer expires.
export const delayedZone=w=>w?.surface && w.owner!=null && w.mult!=null && w.max>0
export function alertText(h, w) {
  const name = w.type || 'Slam'
  if ((w.surface && !delayedZone(w)) || name === 'Charged water') return name + ' · Active'
  return name + ' · ' + Math.max(0, contact(h, w)).toFixed(1) + 's'
}
export function urgent(g) {
  let first, time = Infinity
  function consider(w) {
    if (!w || supportOnly(w) || !inside(g.hero, w)) return
    const t = contact(g.hero, w)
    if (t < time) { time = t; first = w }
  }
  for (const e of g.enemies) consider(e.wind)
  for (const w of g.fronts || []) consider(w)
  if (first) return first
  const ground = warning(g)?.wind
  if (ground && !supportOnly(ground)) return ground
}
export function defense(g, e) {
  const guard = guardWindow(g, e)
  if (guard) return { open: guard.open, seconds: guard.remaining }
  if (e.breach > 0) return { open: true, seconds: e.breach }
  if (e.openingGuard>0) return { open: false, seconds:e.openingGuard }
  if (e.bossKey && (e.bossKey==='choir'||(e.bossKey==='stars'&&e.stage===1)) &&
      g.enemies.some(u=>u!==e && u.hp>0 && u.pack===e.pack))return {open:false}
  if (e.mods?.shell) return { open: e.openUntil > g.seconds, seconds: e.openUntil - g.seconds }
  if (e.affix && !e.bossKey) return { open: exposed(e) }
  if (e.bulwark > 0) return { open: false, seconds: e.bulwark }
  if (e.protectedBy && g.enemies.some(u => u.id === e.protectedBy && !u.stun)) return { open: false }
}

