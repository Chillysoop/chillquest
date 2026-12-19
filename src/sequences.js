// Stored actions 5–7 have always been control, retreat and approach.
export const sequenceAction=id=>id>=5?id+3:id
export const sequenceSkill=action=>action<5?action:action>=8&&action<=10?action-3:null
import { stacks } from './runes.js'
import { gap } from './atlas.js'
import { dangerAt, exposed, startForce, startMove, sweep } from './mobility.js'
import { usefulGround } from './terrain.js'

export const presets = [
  {
    title: 'Plague Bomber',
    priority: 'cluster',
    step: 'dash',
    force: 'pull',
    rows: [
      [0, 'always'],
      [0, 'always'],
      [5, 'poison'],
      [1, 'poison'],
      [6, 'always'],
    ],
  },
  {
    title: 'Executioner',
    priority: 'healer',
    step: 'blink',
    force: 'push',
    rows: [
      [5, 'wind'],
      [2, 'breach'],
      [1, 'weak'],
      [6, 'low'],
    ],
  },
  {
    title: 'Storm trap',
    priority: 'surface',
    step: 'blink',
    force: 'push',
    rows: [
      [2, 'water'],
      [5, 'always'],
      [1, 'oil'],
      [6, 'close'],
    ],
  },
]
export const tests = {
  always: 'Always',
  poison: '2+ venom doses',
  cut: 'Bleeding',
  seal: 'Void seal',
  chill: 'Chilled',
  crowd: 'Two within 4 m',
  wind: 'Foe casting',
  breach: 'Exposed',
  weak: 'Foe below 40%',
  low: 'Below 35% HP',
  oil: 'Foe on oil',
  water: 'Foe in water',
  elite: 'Boss or elite',
  smoke: 'Target escaping',
  nemesis: 'Fighting a nemesis',
  close: 'Foe within 3 m',
}
export const keys = ['pack', 'elite', 'boss', 'nemesis']
export const activeIndex = (g) => (g.manual ? g.tactic : (g.combatPlan ?? g.tactic))
export const config = (g) => g.plans?.[activeIndex(g)]
export function resetPlan(g) {
  const was = g.combatPlan != null
  g.combatPlan = null
  g.chain = null
  return was
}
// Choose from the player's mapping without mutating the home preset.
export function routeFight(g) {
  const eligible = !g.manual && g.enemies.length
  const key = !eligible
    ? null
    : g.enemies.some((e) => e.boss || e.unbound)
      ? 'boss'
      : g.enemies.some((e) => e.elite)
        ? 'elite'
        : 'pack'
  // Leaving the nemesis slot unset retains the usual elite / boss mapping.
  const named = eligible && g.enemies.some((e) => e.namedLeader)
  const challenge =
    eligible && g.matchups && g.enemies.find((e) => e.bossKey && g.matchups['boss:' + e.bossKey] != null)
  const specific = challenge ? g.matchups['boss:' + challenge.bossKey] : null
  const idx =
    Number.isInteger(specific) && specific >= 0
      ? specific
      : named && g.matchups?.nemesis >= 0
        ? g.matchups.nemesis
        : g.matchups?.[key]
  const next = key && idx >= 0 && g.plans[idx] && idx !== g.tactic ? idx : null
  if (next === (g.combatPlan ?? null)) return false
  g.combatPlan = next
  g.chain = null
  return true
}
export const potionsAllowed = (g) =>
  g.manual || g.kit > (config(g)?.sequence?.reserve || 0) || g.enemies.some((e) => e.boss || e.unbound)
export function matches(g, e, when) {
  switch (when) {
    case 'poison':
      return stacks(e, 'venom') >= 2
    case 'cut':
      return !!stacks(e, 'bleed')
    case 'seal':
      return !!stacks(e, 'void')
    case 'chill':
      return !!stacks(e, 'chill')
    case 'crowd':
      return g.enemies.some((u) => u !== e && gap(e, u) < 4)
    case 'wind':
      return !!e.wind
    case 'breach':
      return exposed(e,g)
    case 'weak':
      return e.hp < e.max * 0.4
    case 'low':
      return g.hero.hp < g.hero.max * 0.35
    case 'oil':
      return usefulGround(g, 1, e)
    case 'water':
      return usefulGround(g, 2, e)
    case 'smoke':
      return e.smoke > 0
    case 'nemesis':
      return !!e.namedLeader
    case 'elite':
      return !!(e.elite || e.boss)
    case 'close':
      return gap(g.hero, e) < 3
    default:
      return true
  }
}
export function advanceRow(g, row) {
  if (!row || row.done) return
  const s = config(g).sequence
  row.done = true
  g.chain.index++
  if (g.chain.index >= s.rows.length) {
    g.chain.index = 0
    g.chain.opened = s.mode !== 'loop'
    g.chain.loops++
  }
  g.chain.since = g.seconds
}
export function nextRow(g, foe) {
  const plan = config(g),
    s = plan?.sequence
  if (g.manual || !foe || !s?.rows?.length || !s.mode || s.mode === 'off') return null
  if (!g.chain || g.chain.plan !== activeIndex(g))
    g.chain = { plan: activeIndex(g), index: 0, loops: 0, since: g.seconds }
  if (g.chain.opened) return null
  const [action, when] = s.rows[g.chain.index] || []
  const ability = sequenceSkill(action)
  const row = { action, when, ready: matches(g, foe, when), limit: s.wait ?? 2 }
  if (
    action == null ||
    (ability!=null ? !g.build[ability]?.known || plan.rules[ability] === 'off' : g.level < 2) ||
    g.seconds - g.chain.since > row.limit
  ) {
    advanceRow(g, row)
    row.ready = false
  }
  return row
}
// An explicit step controls its skill. Other attacks can fill gaps left
// by cooldowns or unmet conditions. Protected spells wait for their turn.
export function allowStep(g, row, id, normal) {
  if (!row) return normal
  if (row.action === sequenceAction(id) && row.ready && !row.done) return true
  if (id === 0 && row.done) return normal
  const s = config(g).sequence
  if (id === 1 || id === 2 || id>=5) {
    if (s.hold?.includes(id)) return false
    if (row.ready && row.action !== 0 && !row.done) return false
  }
  if (row.ready && row.action > 0 && sequenceSkill(row.action)!=null && id === 0 && !g.cds[sequenceSkill(row.action)] && !row.done)
    return false
  return normal
}
export function maneuverStep(g, row, foe, post) {
  if (!row?.ready || row.action < 5 || row.action>=8 || row.done) return false
  let success = false
  if (row.action === 5) success = startForce(g, foe)
  else {
    const h = g.hero
    let angle = Math.atan2(h.z - foe.z, h.x - foe.x)
    if (row.action === 7) angle += Math.PI
    for (const off of [0, 0.48, -0.48, 1, -1]) {
      const p = sweep(g, h, { x: h.x + Math.cos(angle + off) * 5, z: h.z + Math.sin(angle + off) * 5 })
      if (
        (post && gap(p, post) > 6) ||
        dangerAt(g, p) ||
        gap(h, p) < 1.2
      )
        continue
      if (row.action === 6 && gap(p, foe) < gap(h, foe) + 0.5) continue
      if (startMove(g, p)) {
        success = true
        break
      }
    }
  }
  if (success) advanceRow(g, row)
  return success
}
export function spacing(g, foe, post, move, dt) {
  const s = config(g)?.sequence
  if (!s || g.manual) return false
  const h = g.hero,
    far = s.retreat && (h.hp / h.max) * 100 <= s.retreat
  const distance = far ? 5.7 : Math.min(g.stats.reach - 0.25, s.range || 0)
  if (distance <= 0 || gap(h, foe) > distance - 0.15) return false
  const a = Math.atan2(h.z - foe.z, h.x - foe.x)
  for (const offset of [0, 0.7, -0.7, 1.25, -1.25]) {
    const x = Math.cos(a + offset),
      z = Math.sin(a + offset)
    const p = sweep(g, h, { x: h.x + x, z: h.z + z })
    if (
      gap(h, p) < 0.4 ||
      dangerAt(g, p) ||
      (post && gap(post, p) > 6)
    )
      continue
    move(g, h, x, z, (far ? 5.4 : 3.2) * dt)
    return true
  }
  return false
}
export function reserveMotion(g, which) {
  const s = config(g)?.sequence
  return (
    s?.mode &&
    s.mode !== 'off' &&
    !g.chain?.opened &&
    s.rows.some(([i]) => (which === 'step' ? i === 6 || i === 7 : i === 5))
  )
}
export const zoneLabel = (g) =>
  g.manual
    ? ''
    : g.chain && !g.chain.opened
      ? config(g).name + ' · Step ' + (g.chain.index + 1)
      : g.combatPlan != null
        ? config(g).name
        : ''
