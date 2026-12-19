import {trace} from './combat-trace.js'
import { urgency } from './assessment.js'
import { danger as surfaceAt, pitTarget } from './terrain.js'
import { field, gap, clear } from './atlas.js'
import { branch, depth, fork } from './quests.js'
import { impactTime, inside, atFord, pool, closest } from './battle.js'
import { applyMark, marks, stacks } from './runes.js'
import { enemyMass, fightingWeight, impulseDistance, stepCooldown } from './weight.js'

// A pair of utility actions complements the four attack slots. Timers live
// on the actor, so swapping plans or switching leaders never refreshes them.
import { queueAction } from './combat-audio.js'
import { ranged } from './callings.js'
export const actions = {
  dash: {
    name: 'Dash',
    range: 5.2,
    cd: 4.4,
    tint: '#65e7fa',
    desc: 'Rush up to 5.2 m. Cut through enemies to inflict bleed.',
  },
  blink: {
    name: 'Blink',
    range: 5.8,
    cd: 5.4,
    tint: '#c199ff',
    desc: 'Teleport up to 5.8 m. Chill foes within 2.6 m of departure.',
  },
  push: {
    name: 'Push',
    range: 3.35,
    cd: 6,
    tint: '#ffc68b',
    desc: 'Drive nearby enemies away. Slam them into walls to stun.',
  },
  pull: {
    name: 'Pull',
    range: 7.6,
    cd: 6.6,
    tint: '#8ae6c3',
    desc: 'Drag one target into melee range and interrupt its attack.',
  },
}
export const moveRules = {
  adapt: 'Adaptive',
  avoid: 'Save for dodging',
  close: 'Close the gap',
  kite: 'Keep distance',
  hold: 'Manual only',
}
export const forceRules = {
  adapt: 'Adaptive',
  counter: 'Interrupt casts',
  escape: 'Stop escapes',
  terrain: 'Into fire or lightning',
  crowd: 'In a crowd',
  hold: 'Manual only',
}
export function kit(g, p = g.plans?.[g.manual ? g.tactic : (g.combatPlan ?? g.tactic)]) {
  const mage = ranged(g)
  return {
    step: p?.step === 'blink' || p?.step === 'dash' ? p.step : mage ? 'blink' : 'dash',
    force: p?.force === 'pull' || p?.force === 'push' ? p.force : mage ? 'push' : 'pull',
    moveWhen: p?.moveWhen || 'adapt',
    forceWhen: p?.forceWhen || 'adapt',
  }
}
export const affixes = {
  rush: { name: 'Ironhorn', type: 'Ram', weak: 'bleed', tint: '#ff995c', hint: 'Sidestep the rush' },
  push: { name: 'Galeheart', type: 'Gust', weak: 'chill', tint: '#77e1ff', hint: 'Leave the shockwave' },
  pull: {
    name: 'Weaver',
    type: 'Undertow',
    weak: 'venom',
    tint: '#91e99a',
    hint: 'Break away from the pull',
  },
  blink: {
    name: 'Riftwalker',
    type: 'Rift step',
    weak: 'void',
    tint: '#e0a3ff',
    hint: 'Move out of the landing circle',
  },
}
export const exposed = (e,g) => !!e && (
  (g && e.openUntil>(g.root||g).seconds && !!(e.chillGate||e.mods?.shell)) ||
  ((e.bossKey||e.marshal||e.boss) && e.breach>0) ||
  !!(e.affix && (e.breach > 0 || stacks(e, affixes[e.affix].weak))))
export const defense = (e) => (e.affix ? (exposed(e) ? 1.2 : 0.75) : 1)
export const weakness = (e) => marks[affixes[e.affix].weak].name
export function promote(g, e) {
  if (e.bossKey || e.affix || e.role || e.kind === 'warden') return
  const scout = !e.boss && !e.elite && (e.pack === 32 || e.pack === 102) && !e.side && !e.below
  if (!scout && !(e.boss && e.pack === 120) && !e.elite) return
  if (scout) {
    // Only the first member of a roadside group is promoted.
    if (!e.champion) return
    e.elite = true
    e.title = ['Iron scout', 'Trail marauder', 'Skirmisher'][Math.floor(g.area / 3)]
    e.size *= 1.12
  }
  const index = g.area + g.cycle + (e.pack === 32 ? 0 : e.pack === 102 ? 1 : e.boss ? 2 : e.side ? 3 : e.id)
  e.affix = ['rush', 'pull', 'push', 'blink'][index % 4]
  e.special = 0.24
  const bonus = scout ? 2.4 : g.cycle ? 2.15 : 1.55
  const fraction = e.hp / e.max
  e.max = Math.round(e.max * bonus)
  e.hp = Math.ceil(e.max * fraction)
}
const point = (p) => ({ x: p.x, z: p.z })
const fx = (g, u, type, life, extra = {}) => g.fx.push({ ...point(u), type, life, max: life, ...extra })
const clamp = (value, lo, hi) => Math.max(lo, Math.min(hi, value))
const walkable = (g, u, p) => {
  if (!u.side) return field(g).free(p.x, p.z)
  const t = fork(g.area).z - p.z
  return t >= -1.6 && t <= depth + 1.6 && Math.abs(p.x - branch(g.area, clamp(t, 0, depth)).x) < 3.6
}
// Sweep the whole path including blinks. Stopping at the last clear point
// keeps narrow dungeons, bridges, and the edges of side trails intact.
export function sweep(g, u, to, reach = Infinity) {
  const len = gap(u, to)
  if (!Number.isFinite(len) || len < 0.001) return point(u)
  const d = Math.min(len, reach)
  const steps = Math.ceil(d / 0.11)
  let end = point(u)
  for (let i = 1; i <= steps; i++) {
    const f = (i * d) / (steps * len)
    const p = { x: u.x + (to.x - u.x) * f, z: u.z + (to.z - u.z) * f }
    if (!walkable(g, u, p)) break
    end = p
  }
  return end
}
const sight = (g, u, p) => u.side || clear(field(g), u, p)
const towards = (a, b, d) => {
  const len = gap(a, b)
  if (len < 0.01) return { x: a.x + d * Math.sin(a.facing || 0), z: a.z + d * Math.cos(a.facing || 0) }
  return { x: a.x + (d * (b.x - a.x)) / len, z: a.z + (d * (b.z - a.z)) / len }
}
function send(g, u, end, kind, duration, extra = {}) {
  const from = point(u)
  u.motion = { from, ...point(end), kind, t: 0, duration, ...extra }
  if (kind === 'dash' || kind === 'rush' || kind === 'blink')
    u.facing = Math.atan2(end.x - u.x, end.z - u.z)
  const tint = extra.tint || actions[kind]?.tint || '#ff8957'
  fx(g, u, 'trail', duration + 0.19, { to: point(end), kind, tint })
  if (kind === 'blink') {
    fx(g, u, 'portal', 0.45, { tint })
    fx(g, end, 'portal', 0.55, { tint })
  }
}
export function interruptCast(g,u){
  if(!u.wind)return false
  const hymn=(g.root||g).deep?.tale===1 && u.bossKey==='choir'
  if(hymn)u.verses=0
  u.wind=null
  u.special=u.bossKey?1.95:3.4
  if(u.bossKey||u.boss||u.marshal)u.breach=Math.max(u.breach||0,hymn?3.25:2.4)
  fx(g,u,'text',.96,{kind:'interrupt',text:'Interrupted',color:'#8ffadd',h:2.9*u.size,drift:.13})
  return true
}
export function shove(g, u, source, pull, distance) {
  if (u.hp <= 0 || u.braced > 0 || u.kind === 'warden' || u.motion?.kind === 'blink') return false
  const power = impulseDistance(g, u, source, pull, distance)
  const dir = towards(u, source, pull ? power : -power)
  const end = sweep(g, u, dir)
  const wall = gap(end, dir) > 0.24 && !pull
  const oldStun = u.stun || 0
  const kind = pull ? 'pull' : 'push'
  const hero = u.kind === 'hero'
  let openTime
  if (!hero) {
    interruptCast(g,u)
    openTime=Math.max(u.breach||0,1.8)
    u.stun = Math.max(u.stun || 0, wall ? 0.96 : 0.36)
    u.breach = Math.max(u.breach||0,wall?2.5:1.8)
  }
  u.braced = hero ? 1.4 : 1
  const tint = hero ? '#ff9866' : actions[kind].tint
  if (pull) fx(g, source, 'rope', 0.36, { to: point(u), end: point(end), tint })
  if (power > 0.1) send(g, u, end, kind, clamp(gap(u, end) / 14, 0.16, 0.34), { wall, tint })
  if (wall && !hero && u.motion) Object.assign(u.motion,{oldStun,openTime})
  return true
}

// Sweep the same footprints used by crowd separation. Solve for first contact
// on this step so a long frame cannot send a small foe through the front rank.
function bodyContact(g, u, from) {
  const length = gap(from, u)
  if (length < 1e-6) return
  const dx = (u.x - from.x) / length, dz = (u.z - from.z) / length
  let first = length, hit
  for (const other of g.enemies) {
    // Committed motions (including the other members of one Push) keep
    // their own trajectories. Only bodies engaged in this fight participate.
    if (other === u || other.hp <= 0 || other.motion || !!u.side !== !!other.side) continue
    if (u.motion.wave?.includes(other.id)) continue
    const x = other.x - from.x, z = other.z - from.z
    const ahead = x * dx + z * dz
    if (ahead <= 0) continue
    const radius = ((u.size || 1) + (other.size || 1)) * 0.91
    const chord = radius * radius - (x * dz - z * dx) ** 2
    // Ignore grazes (under 30% of travel along the contact normal).
    // The second check covers bodies already touching on this frame.
    if (chord <= 0.09 * radius * radius || ahead * ahead <= 0.09 * (x * x + z * z)) continue
    const d = Math.max(0, ahead - Math.sqrt(chord))
    if (d > first || (d === first && hit && other.id >= hit.id)) continue
    const p = { x: from.x + dx * d, z: from.z + dz * d }
    if (!u.side && !clear(field(g), p, other)) continue
    first = d
    hit = other
  }
  if (!hit) return
  u.x = from.x + first * dx
  u.z = from.z + first * dz
  const distance = gap(u, hit)
  const nx = (hit.x - u.x) / distance, nz = (hit.z - u.z) / distance
  return { hit, nx, nz, normal: dx * nx + dz * nz }
}

function stopAtBody(g, u, m, from, dt) {
  const contact = bodyContact(g, u, from)
  if (!contact) return false
  const { hit, nx, nz, normal } = contact
  delete u.motion
  // Clip the visual trail and undo the predicted wall bonus. The enemy
  // stopped against a body instead, and keeps its ordinary interrupt.
  const trail = g.fx.find(f => f.type === 'trail' && f.kind === 'push' &&
    f.x === m.from.x && f.z === m.from.z && f.to.x === m.x && f.to.z === m.z)
  if (trail) trail.to = point(u)
  if (m.wall) {
    const elapsed = Math.max(0, m.t - dt)
    u.stun = Math.max(0.36, m.oldStun || 0) - elapsed
    u.breach = Math.max(0, (m.openTime||1.8) - m.t)
  }
  // Only the primary launch can pass on momentum. A second body, a
  // shield line or a committed cast stops the chain without a damage roll.
  if (m.carry) return true
  const speed = 2 * Math.sqrt(gap(m.from, m) * gap(u, m)) / m.duration
  if (normal * speed < 1.5) return true
  fx(g, towards(u, hit, (u.size || 1) * 0.91), 'impact', 0.26, {
    contact: true, direct: true, color: '#ffcb87', dx: nx, dz: nz, height: 0.88 * (u.size || 1),
  })
  if (hit.braced > 0 || hit.rooted > 0 || hit.wind || hit.boss || hit.elite || hit.bossKey ||
      hit.chillGate || hit.kind === 'warden' || hit.familyRole === 'shield') return true
  const a = enemyMass(u), b = enemyMass(hit)
  if (b > a * 1.4) return true
  // Inelastic, along the contact normal only. A glancing hit redirects a
  // little momentum sideways, a square hit can move a lighter foe further.
  const carry = Math.min(1.65, normal * speed * 0.11 * a / (a + b))
  const end = sweep(g, hit, { x: hit.x + nx * carry, z: hit.z + nz * carry })
  const travel = gap(hit, end)
  if (travel > 0.1) {
    const duration = 0.11 + 0.05 * travel
    send(g, hit, end, 'push', duration, { carry: true, tint: '#ffcb87' })
    hit.stun = Math.max(hit.stun || 0, duration + 0.04)
    hit.braced = 1
  }
  return true
}

// Heavy Dash parts a crowd rather than launching it down the path. Use
// the actual crossing normal so the two sides of a pack split naturally.
function shoulder(g, m, e) {
  if (e.hp <= 0 || e.braced > 0 || e.motion || e.wind || e.rooted || e.elite ||
      e.boss || e.chillGate || e.bossKey || e.kind === 'warden' || e.familyRole === 'shield') return
  const length = gap(m.from, m)
  if (length < 0.1) return
  const nx = (m.from.z - m.z) / length, nz = (m.x - m.from.x) / length
  const offset = nx * (e.x - m.from.x) + nz * (e.z - m.from.z)
  const sign = Math.sign(offset) || (e.id % 2 ? 1 : -1)
  const d = sign * Math.min(0.96, 0.76 / Math.sqrt(enemyMass(e)))
  const end = sweep(g, e, {x:e.x + nx*d, z:e.z + nz*d})
  if (gap(e,end) < 0.12) return
  // A short carry respects blocking bodies without starting another shove.
  send(g,e,end,'push',0.14,{carry:true, tint:'#ffcc82'})
  e.braced = 0.48
  fx(g,e,'impact',0.2,{contact:true, shoulder:true, direct:true, dx:nx*sign, dz:nz*sign,
    color:'#ffc05b', height:0.82*(e.size || 1)})
}

export function advanceMotion(g, u, dt, collide) {
  u.braced = Math.max(0, (u.braced || 0) - dt)
  u.breach = Math.max(0, (u.breach || 0) - dt)
  if (u.kind === 'hero') {
    u.stepCD = Math.max(0, (u.stepCD || 0) - dt)
    u.forceCD = Math.max(0, (u.forceCD || 0) - dt)
  }
  const m = u.motion
  if (!m) return
  if (u.hp <= 0) {
    delete u.motion
    return
  }
  m.t = Math.min(m.duration, m.t + dt)
  const f = m.t / m.duration
  const phase =
    m.kind === 'blink'
      ? f < 0.48
        ? 0
        : 1
      : m.kind === 'push'
        ? 1 - (1 - f) ** 2
        : m.kind === 'pull'
          ? f * f * (3 - 2 * f)
          : f * (1.35 - 0.35 * f)
  const prev = point(u)
  u.x = m.from.x + (m.x - m.from.x) * phase
  u.z = m.from.z + (m.z - m.from.z) * phase
  u.moving = true
  if (m.kind === 'push' && u.kind !== 'hero' && stopAtBody(g, u, m, prev, dt)) return
  // Save which heroes the rush already crossed. A reload mid-lunge
  // must never deal the same impact twice.
  if (m.wind && collide) {
    if (m.kind === 'rush') collide(g, u, m, { from: prev, x: u.x, z: u.z, r: m.wind.r })
    else if (phase === 1 && !m.arrived) {
      m.arrived = true
      collide(g, u, m, m.wind)
    }
  }
  if (m.kind === 'dash') {
    for (const e of g.enemies) {
      if (m.cut.includes(e.id) || !inside(e, { from: prev, x: u.x, z: u.z, r: 0.88 }) || !sight(g, u, e))
        continue
      m.cut.push(e.id)
      if (m.shoulder) shoulder(g, m, e)
      applyMark(g, e, 'bleed')
      fx(g, e, 'impact', 0.3, { color: marks.bleed.color })
    }
  }
  if (f >= 1) {
    delete u.motion
    if (m.wall) {
      fx(g, u, 'slam', 0.4, { color: '#ffb978', r: 1.2 })
      if (u.kind !== 'hero')
        fx(g, u, 'text', 0.82, {
          kind: 'wall',
          text: 'Stunned',
          color: '#ffd3a9',
          h: 2.7 * u.size,
          drift: -0.2,
        })
    }
    if (m.kind === 'rush' || m.kind === 'dash')
      fx(g, u, 'burst', 0.29, { r: 1.06, color: m.kind === 'rush' ? '#ff9054' : actions.dash.tint })
  }
}
export function startMove(g, to, key = kit(g).step) {
  const h = g.hero
  if (h.motion || h.stepCD > 0 || h.hp <= 0 || g.level < 2 || !to) return false
  const end = sweep(g, h, to, actions[key].range)
  if (gap(h, end) < 0.55) return false
  if (key === 'blink') {
    for (const e of g.enemies) if (gap(h, e) < 2.6 && sight(g, h, e)) applyMark(g, e, 'chill')
    fx(g, h, 'burst', 0.44, { r: 2.6, color: actions.blink.tint })
  }
  // Snapshot at takeoff. Swapping gear during a dash must not create
  // another hit, move the landing point or reset the cooldown in flight.
  const weight = fightingWeight(g.gear)
  const duration = key === 'blink' ? 0.18 : clamp(gap(h, end) / 18, 0.13, 0.29)
  send(g, h, end, key, duration, { cut: [], shoulder: key === 'dash' && weight.push > 1 })
  queueAction(g,key)
  h.stepCD = h.stepDuration = stepCooldown(weight, actions[key].cd)
  trace(g,'cast',key,h.stepCD,'s')
  return true
}
// Shared by the manual action, AI and HUD. Access is checked at the
// instant of use. A charging enemy has already committed to the attack.
export function forceBlock(g,e,key){
  if(!e || !g.enemies.includes(e) || e.hp<=0)return 'No target'
  if(e.kind==='warden')return 'Unstoppable'
  if(e.braced>0 || e.motion?.kind==='blink')return 'Braced'
  if(gap(g.hero,e)>actions[key].range)return 'Out of range'
  if(!sight(g,g.hero,e))return 'Blocked'
  return ''
}
export function startForce(g, pick, key = kit(g).force) {
  const h = g.hero
  if (h.motion || h.forceCD > 0 || h.hp <= 0 || g.level < 2) return false
  const pull = key === 'pull'
  const targets = pull ? [pick] : [...g.enemies]
  const launched = []
  for (const e of targets) {
    if(forceBlock(g,e,key))continue
    if (pull && gap(e, h) < 1.45 && !e.wind && !(e.smoke > 0)) continue
    if (shove(g, e, h, pull, pull ? 6.4 : 3.6)) launched.push(e)
  }
  if (!launched.length) return false
  // Actors update one at a time. Remember wave membership through landing
  // so the first one to finish cannot block a parallel shove this tick.
  if (launched.length > 1) {
    const wave = launched.map(e => e.id)
    for (const e of launched) if (e.motion) e.motion.wave = wave
  }
  if (!pull) fx(g, h, 'burst', 0.42, { r: actions.push.range, color: actions.push.tint })
  else h.facing = Math.atan2(pick.x - h.x, pick.z - h.z)
  h.anim = 0.37
  queueAction(g,key)
  h.forceCD = actions[key].cd
  trace(g,'cast',key,h.forceCD,'s')
  return true
}

export function eliteWind(g, e, h) {
  const key = e.affix
  const shape = affixes[key]
  let end = point(h),
    r = 2.55,
    t = 1.12
  if (key === 'push') {
    end = point(e)
    r = 3.75
    t = 1.19
  }
  if (key === 'rush') {
    end = sweep(g, e, towards(e, h, gap(e, h) + 1.25))
    r = 1.08
    t = 0.93
  }
  if (key === 'blink') {
    end = sweep(g, e, towards(e, h, gap(e, h) + 0.8))
    r = 2.12
    t = 0.98
  }
  return {
    ...end,
    t,
    max: t,
    r,
    type: shape.type,
    move: key,
    from: key === 'rush' ? point(e) : null,
    power: key === 'pull' ? 1.12 : 1.48,
  }
}
// Commit movement at the end of the tell. Hit testing uses the same
// corridor or disc as the warning; the hero can dodge right up to impact.
export function releaseMove(g, e, w) {
  if (w.from) {
    const end = sweep(g, e, w)
    send(g, e, end, 'rush', clamp(gap(e, end) / 19, 0.12, 0.32))
  } else if (w.move === 'blink' || (!e.march && e.kind === 'warden' && g.area === 8)) {
    send(g, e, sweep(g, e, w), 'blink', 0.18, { tint: '#f288ff' })
  }
  if (e.motion) {
    e.motion.wind = w
    e.motion.hit = []
    return true
  }
  return false
}
export function displaceHero(g, e, w) {
  const h = g.hero
  if (h.hp <= 0 || g.immunity > 0 || h.braced > 0 || h.motion?.kind === 'blink') return false
  if (w.move === 'pull') return shove(g, h, e, true, 5.8)
  if (
    w.move === 'push' ||
    w.from ||
    w.type === 'Starburst' ||
    (e.kind === 'warden' && g.area === 5 && !e.march)
  )
    return shove(g, h, w.from || e, false, w.from ? 2.35 : 3.55)
  return false
}
export function canHit(g, e, w) {
  return inside(g.hero, w) && sight(g, e, g.hero)
}
export function dangerAt(g, p) {
  const ring = g.fronts?.find((z) => inside(p, z))
  if (ring) return ring
  const patch = surfaceAt(g, p)
  if (patch) return patch
  if (g.poolTime > 0 && atFord(g) && inside(p, pool)) return pool
  for (const e of g.enemies) {
    const zone = e.wind || e.motion?.wind
    // Support casts do not trigger a dodge, but their occupied landing
    // zones are still poor destinations for our own movement.
    if (zone && inside(p, zone)) return zone
  }
}
function safe(g, p, post) {
  if (post && gap(p, post) > 5.95) return false
  if (g.root && gap(p, g.root.hero) > 8.7) return false
  return !dangerAt(g, p)
}
// Once clear of an attack, follow the rim until the danger passes.
// Running straight back toward a caster makes the hero jitter at the edge.
export function skirt(g, goal, step, post) {
  const h = g.hero
  const zone = dangerAt(g, towards(h, goal, step))
  if (!zone || inside(h, zone)) return false
  const center = closest(h, zone)
  const dx = h.x - center.x,
    dz = h.z - center.z
  const d = Math.hypot(dx, dz) || 1
  const hand = dx * (goal.z - h.z) - dz * (goal.x - h.x)
  // A consistent side for a direct approach also works for concentric rings.
  const side = Math.abs(hand) < d * 0.4 ? 1 : Math.sign(hand)
  const n = (step * (h.slow > 0 ? 0.55 : 1)) / d
  const radial = zone.inner && d < zone.inner ? -0.21 : 0.14
  for (const sign of [side, -side]) {
    const p = { x: h.x + n * (radial * dx - sign * dz), z: h.z + n * (radial * dz + sign * dx) }
    if (!walkable(g, h, p) || !safe(g, p, post)) continue
    h.x = p.x
    h.z = p.z
    h.moving = true
    break
  }
  return true
}
function bestLanding(g, foe, post, mode, range) {
  const h = g.hero
  const start = Math.atan2(foe.z - h.z, foe.x - h.x)
  let best,
    top = -Infinity
  const mage = ranged(g)
  const reach = g.stats.reach
  // Score several distances on both sides of a hazard. A short step
  // inside a ring can be safer than a long escape through its far rim.
  for (let j = 0; j < 12; j++) {
    const angle = start + (j * Math.PI) / 6
    for (const length of [range, Math.min(3.2, range), 1.8]) {
      const p = sweep(g, h, { x: h.x + Math.cos(angle) * length, z: h.z + Math.sin(angle) * length })
      const d = gap(h, p),
        after = gap(foe, p)
      if (d < 1.05 || !safe(g, p, post)) continue
      if (mode === 'close' && (after > gap(h, foe) - 1.1 || !sight(g, p, foe))) continue
      const closest = Math.min(...g.enemies.map((e) => gap(p, e)))
      if (mode === 'kite' && closest < 2.9) continue
      let score = -Math.abs(after - (mage || mode === 'kite' ? reach * 0.86 : 1.34))
      if (mage || mode === 'kite') score += Math.min(4, closest) * 0.84
      if (closest < 1.22) score -= 3
      if (!sight(g, h, foe) && sight(g, p, foe)) score += 1.2
      if (mode === 'avoid') score -= Math.abs(d - 3.6) * 0.23
      if (mode === 'close' && !mage && inside(foe, { from: h, x: p.x, z: p.z, r: 0.82 })) score += 0.88
      if (score > top) {
        top = score
        best = p
      }
    }
  }
  return best
}
// Evaluate escape lanes, not just the normal of the first warning. Test both
// sides of a line and both edges of a ring. A short arc must be walkable
// and can't leave the player's order or cross into a second attack.
export function escapeLane(g, foe, wind, post) {
  const h=g.hero
  if (!wind || g.manual || h.motion || h.side) return
  const origin=closest(h,wind)
  const axis=wind.from ? Math.atan2(wind.z-wind.from.z,wind.x-wind.from.x)+Math.PI/2
    : Math.atan2(h.z-origin.z,h.x-origin.x)
  let best, cost=Infinity
  for(let i=0;i<12;i++){
    const angle=axis+i*Math.PI/6, dx=Math.cos(angle), dz=Math.sin(angle)
    for(let j=1;j<=10;j++){
      const distance=j*.38
      if(distance>cost+.4)break
      const p={x:h.x+dx*distance,z:h.z+dz*distance}
      if((post && gap(p,post)>5.98)||(g.root && gap(p,g.root.hero)>8.7)||!sight(g,h,p))break
      const danger=dangerAt(g,p)
      if(danger && !inside(h,danger))break
      if(danger || inside(p,wind))continue
      const d=gap(p,foe)
      const room=g.enemies.reduce((n,u)=>Math.min(n,gap(p,u)),2)
      const loss=Math.max(0,d-g.stats.reach)
      const score=distance+Math.min(1.2,loss*.23)+(2-room)*.32+(sight(g,p,foe)?0:.56)
      if(score<cost){
        best={dx,dz,distance}
        cost=score
      }
      break
    }
  }
  return best
}


export function thinkMovement(g, foe, threat, post, saveForce = false, saveStep = false, lane = null, readyGroup = false) {
  const h = g.hero
  if (g.level < 2 || h.motion || g.manual) return false
  const { step, force, moveWhen, forceWhen } = kit(g)
  const close = gap(h, foe)
  if (!saveForce && !h.forceCD && forceWhen !== 'hold') {
    const pull = force === 'pull'
    const targets = g.enemies.filter(
      (e) =>
        !e.motion && !forceBlock(g,e,force),
    )
    const score=e=>forceWhen==='counter' && e.wind && (e.bossKey||e.marshal||e.boss) ? 10+urgency(g,e) : urgency(g,e)
    const counter=targets.filter(e=>score(e)>0)
      .sort((a,b)=>score(b)-score(a)||a.wind.t-b.wind.t)[0]
    const danger=counter && (counter.wind.t <= counter.wind.max*.78 || counter.wind.t<.28) ? counter : null
    const crowd = targets.filter((e) => gap(h, e) < 3.35).length >= 2
    const priority = targets.find((e) => e.role === 'lantern' || e.range > 3)
    const pit = (forceWhen === 'terrain' || forceWhen === 'adapt') && pitTarget(g, targets, pull, sweep)
    const escaping = targets.find((e) => e.smoke > 0)
    const next =
      (forceWhen === 'escape' && escaping) ||
      danger ||
      pit ||
      priority ||
      (targets.includes(foe) ? foe : targets[0])
    const should =
      forceWhen === 'escape'
        ? escaping
        : forceWhen === 'terrain'
          ? pit
          : forceWhen === 'counter'
            ? danger
            : forceWhen === 'crowd'
              ? crowd
              : danger ||
                pit ||
                (pull
                  ? next && gap(h, next) > 3.15 && (priority || h.stepCD > 0 || moveWhen === 'hold')
                  : crowd || (ranged(g) && targets.some((e) => gap(h, e) < 2.4)))
    const hold=forceWhen==='adapt'&&!danger&&!escaping&&!pit&&
      (counter || (!pull && readyGroup && !threat && h.hp>h.max*.4))
    if (!hold && should && startForce(g, forceWhen==='terrain'?pit:next, force)) return true
  }
  if (saveStep || h.stepCD || moveWhen === 'hold' || (readyGroup && !threat && moveWhen==='adapt' && h.hp>h.max*.4)) return false
  const adaptive = moveWhen === 'adapt'
  const avoid = threat && moveWhen !== 'close'
  const kite = moveWhen === 'kite' || (adaptive && (ranged(g) || g.stance === 2))
  if (!avoid && foe.motion?.kind === 'pull') return false
  if (avoid && threat.wind.t > threat.wind.max * 0.8) return false
  // Keep a movement charge when walking will clear a short warning in time.
  if (avoid && adaptive && lane && !threat.wind.surface && lane.distance<=1.52 &&
      lane.distance/((g.stance===2?6.71:4.9)*(h.slow>0?.55:1))+.16 < impactTime(h,threat.wind)) return false
  const mode = avoid
    ? 'avoid'
    : kite && g.enemies.some((e) => gap(e, h) < 2.25)
      ? 'kite'
      : (moveWhen === 'close' || (adaptive && !kite)) &&
          close > g.stats.reach + 1.28 &&
          close <= actions[step].range + g.stats.reach
        ? 'close'
        : null
  if (!mode || (post && gap(h, post) > 6)) return false
  const landing = bestLanding(g, foe, post, mode, actions[step].range)
  return landing && startMove(g, landing, step)
}
// Small lateral steps keep a clear attack lane while the weapon recovers.
export function strafe(g, u, foe, dt, reach, post, player) {
  const d = gap(u, foe)
  if (d < 0.1 || d > reach + 0.13 || u.wind || u.motion || u.stun > 0 || u.side) return
  const dx = (foe.x - u.x) / d,
    dz = (foe.z - u.z) / d
  const ranged = reach > 3
  const hand = (Math.abs(u.id || 0) + Math.floor(g.seconds * 0.48)) % 2 ? 1 : -1
  const step = (player ? 2.15 : ranged ? 1.55 : 1.16) * dt * (u.slow || u.chill > 0 ? 0.45 : 1)
  const radial = ranged && d < reach * 0.67 ? -1 : d > reach * 0.88 ? 0.45 : 0
  const p = { x: u.x + step * (radial * dx - hand * dz), z: u.z + step * (radial * dz + hand * dx) }
  if (
    !walkable(g, u, p) ||
    (post && gap(post, p) > 5.9) ||
    (player && !safe(g, p, post)) ||
    !sight(g, p, foe)
  )
    return
  u.x = p.x
  u.z = p.z
  u.moving = true
}

export const footwork = {
  adapt: 'Adapt to the fight',
  flank: 'Circle the target',
  kite: 'Kite between attacks',
  press: 'Pursue wounded foes',
  brace: 'Stand your ground',
}
// Evaluate a short arc using only the enemies already in this fight.
// Never displace a player order or a dodge, and do not chase through cover.
export function reposition(g, foe, reach, post, dt, choice) {
  const h = g.hero,
    d = gap(h, foe)
  if (g.manual || h.motion || h.side || g.level < 2 || d < 0.08 || !sight(g, h, foe)) return false
  if (choice === 'brace') return d <= reach
  const auto = !choice || choice === 'adapt'
  const mage = ranged(g)
  let mode = choice
  if (auto) {
    if (g.stance === 2 && d < 2.2) mode = 'kite'
    else if (foe.hp < foe.max * 0.28 && d > reach + 0.45) mode = 'press'
    else if (mage && g.enemies.some((e) => gap(h, e) < 2.15)) mode = 'kite'
    else if (!mage && g.enemies.length > 1 && !foe.boss) mode = 'flank'
    else return false
  }
  if (mode === 'press' && (d <= reach || foe.hp > foe.max * 0.45)) return false
  if (mode !== 'press' && (d > reach + 0.06 || g.cds[0] < 0.13 || h.anim > 0.25)) return false
  const dir = Math.atan2(foe.z - h.z, foe.x - h.x)
  const hand = foe.id % 2 ? 1 : -1
  const step = dt * (mode === 'press' ? 5.55 : mode === 'kite' ? 3.94 : 3.26) * (h.slow > 0 ? 0.55 : 1)
  let best,
    score = -Infinity
  for (const off of mode === 'press' ? [0, 0.46, -0.46] : [1.33, -1.33, 1.8, -1.8, 2.46, -2.46, Math.PI]) {
    const a = dir + hand * off,
      x = Math.cos(a),
      z = Math.sin(a)
    const p = { x: h.x + x * 0.65, z: h.z + z * 0.65 }
    if (!safe(g, p, post) || !sight(g, h, p) || !sight(g, p, foe)) continue
    const range = gap(p, foe)
    if (mode === 'flank' && range > reach + 0.1) continue
    const space = g.enemies.reduce((s, e) => s + Math.min(2.55, gap(p, e)), 0)
    const value =
      mode === 'press'
        ? -range
        : mode === 'kite'
          ? space * 1.45 - Math.abs(range - reach * 0.84)
          : space - Math.abs(range - reach * 0.84) * 1.6 + 0.37 * Math.sin(off)
    if (value > score) {
      best = { x, z }
      score = value
    }
  }
  if (!best) return false
  h.x += step * best.x
  h.z += step * best.z
  h.moving = true
  return true
}
// Pairs of melee foes approach from separate sides. Ranged support
// yields ground only when it has a clear step and time to attack again.
export function enemyFootwork(g, e, h, dt) {
  if (e.boss || e.elite || e.side || e.stun || e.rooted || e.wind || e.motion || g.area === 0 || !e.speed)
    return false
  const d = gap(e, h)
  const back = e.range > 3 && d < 2.15 && e.cd > 0.46
  if (
    !back &&
    (d > 4.9 || d < e.range + 0.4 || e.range > 3 || !g.enemies.some((q) => q !== e && gap(q, e) < 2.2))
  )
    return false
  const angle = Math.atan2(h.z - e.z, h.x - e.x) + (back ? Math.PI : (e.id % 2 ? 1 : -1) * 0.73)
  const x = Math.cos(angle),
    z = Math.sin(angle)
  const p = { x: e.x + x * 0.57, z: e.z + z * 0.57 }
  if (!sight(g, e, p) || !sight(g, p, h) || surfaceAt(g, p)) return false
  const stride = dt * e.speed * (back ? 0.69 : 1) * (e.slow || e.chill > 0 ? 0.45 : 1)
  e.x += x * stride
  e.z += z * stride
  e.moving = true
  return true
}
