import { HARD } from './difficulty.js'
// Fixed encounter budgets. Level, gear score, deaths and previous attempts
// never scale a gate to the current hero. Keep track of tuning on the enemy
// so a scouted or saved foe can change presets without stacking multipliers.
import { style } from './participation.js'
import { role } from './battle.js'
const gates = [
  null,
  null,
  // HP, damage, attack interval
  [2.32, 1.25, 0.77],
  [1.72, 1.21, 0.63],
  [1.95, 1.34, 0.58],
  [2.85, 1.25, 0.73],
  [1.85, 1.14, 0.61],
  [2, 1.21, 0.56],
  [3.3, 1.16, 0.71],
]
const normal = [1, 1, 1]
export function tuneGate(g, e) {
  if (!e.boss || e.pack !== 120 || e.side || e.below || g.outing || g.deep || g.trip) return
  const area = (g.difficulty===HARD || (!g.difficulty && !g.idle && style(g)==='chill')) && !g.cycle && gates[g.area] ? g.area : 0
  if ((e.chillGate || 0) === area) return
  const previous = gates[e.chillGate] || normal
  const next = gates[area] || normal
  const ratio = e.hp / e.max
  // Gate scaling runs before road scaling. Undo the old road adjustment
  // first, or toggling controls can round a saved opponent up/down by 1 HP.
  if (e.roadBudget) {
    e.max = Math.round(e.max / e.roadBudget.hp)
    e.dmg /= e.roadBudget.damage
    delete e.roadBudget
  }
  e.max = Math.round(Math.round(e.max / previous[0]) * next[0])
  e.hp = Math.max(1, Math.round(ratio * e.max))
  e.dmg *= next[1] / previous[1]
  e.interval *= next[2] / previous[2]
  if (!area) {
    delete e.openUntil
    delete e.shieldUntil
  }
  e.chillGate = area
}
// Escaping the vanguard can peel one escort off the formation. The surviving
// support can still be interrupted, pulled away or killed before the leader.
export function gateEscort(g, awake) {
  const leader = awake.find((e) => e.chillGate)
  if (!leader || leader.formation) return
  leader.formation = true
  const guard = awake.find((e) => !e.boss && e.pack === leader.pack && !e.role)
  if (!guard) return
  if ([4, 5, 7].includes(leader.chillGate)) {
    role(guard, 'lantern')
    guard.familyRole = guard.badge = null
  } else if ([2, 8].includes(leader.chillGate)) {
    guard.familyRole = 'mender'
    guard.badge = g.area === 2 ? 'Sap singer' : 'Star cantor'
    guard.trick = 1.05
    guard.range = 4.6
  } else return
  const ratio = guard.hp / guard.max
  guard.max = Math.round(guard.max * 1.65)
  guard.hp = Math.ceil(ratio * guard.max)
}

export const bosses = ['Bramblecrown', 'The Gilded King', 'Astral Colossus']
export const gateName = (area) => (area % 3 === 2 ? bosses[Math.floor(area / 3)] : 'Rune golem')
// All advice refers to actions available in the existing tactics and gear menus.
export function gateAdvice(g, area, escort) {
  const i = Math.floor(area / 3)
  const element = ['frost', 'fire', 'storm'][i]
  const resist = g.stats[element + 'Res']
  const defense = element[0].toUpperCase() + element.slice(1) + ' resistance ' + resist + '%.'
  const counter = ['Storm', 'Frost', 'Fire'][i]
  const ward = area % 3 === 2
  const tip =
    escort === 'lantern'
      ? 'Target Lantern bearers to break the shield.'
      : escort === 'mender'
        ? 'Set Healers first to stop the healing.'
        : null
  if (ward) {
    const def = defenses[area]
    return (
      defense +
      ' ' +
      (tip ? tip + ' ' : '') +
      'Break ' +
      def.name +
      ' with ' +
      counter +
      ' damage, 15% ' +
      def.element +
      ' on gear and a basic hit, or ' +
      def.other +
      '.'
    )
  }
  return tip || 'This captain can strike at range. Try more armor or a higher potion threshold.'
}
export const supportOf = (team) =>
  team.some((e) => e.pack === 120 && e.role === 'lantern')
    ? 'lantern'
    : team.some((e) => e.pack === 120 && e.familyRole === 'mender')
      ? 'mender'
      : null

// One breakable defense in the second phase. Uses simulation time so an
// open decision panel cannot expire it. The colors match elemental gear.
export const defenses = {
  2: { name: 'Rime bark', element: 'storm', color: '#a9baff', other: 'strike inside 2.5 m' },
  5: { name: 'Gilt plate', element: 'frost', color: '#7defff', other: 'land a critical hit' },
  8: { name: 'Star veil', element: 'fire', color: '#ff9953', other: 'hit during a cast' },
}
export function guardWindow(g, e) {
  if (!e?.chillGate || e.kind !== 'warden' || !defenses[e.chillGate]) return
  const def = defenses[e.chillGate]
  if (e.shieldUntil > g.seconds) return { ...def, open: false, remaining: e.shieldUntil - g.seconds }
  if (e.openUntil > g.seconds) return { ...def, open: true, remaining: e.openUntil - g.seconds }
}
export function raiseGuard(g, e, log) {
  const def = defenses[e.chillGate]
  if (!def || e.kind !== 'warden' || e.guardUsed || e.hp <= 0 || !(e.stage >= 2)) return
  e.guardUsed = true
  e.shieldUntil = g.seconds + 6
  log(g.root || g, 'defend', def.name + ' · Use ' + def.element + ' or ' + def.other, def.color)
}
export function breachGuard(g, e, source, element, crit) {
  const state = guardWindow(g, e)
  if (!state) return 1
  if (state.open) return 1.18
  const other =
    source != null &&
    (e.chillGate === 2
      ? Math.hypot(e.x - g.hero.x, e.z - g.hero.z) <= 2.5
      : e.chillGate === 5
        ? crit
        : !!e.wind)
  const gear = source === 0 && g.stats[state.element] >= 15
  if (!other && !gear && element !== state.element) return 0.56
  e.openUntil = g.seconds + 3
  delete e.shieldUntil
  g.fx.push(
    { type: 'burst', x: e.x, z: e.z, life: 0.54, max: 0.54, r: 2.35, color: state.color },
    {
      type: 'text',
      text: 'Guard broken',
      kind: 'breach',
      x: e.x,
      z: e.z,
      h: 3.2 * e.size,
      drift: 0.21,
      life: 1.3,
      max: 1.3,
      color: state.color,
    },
  )
  return 1.18
}
