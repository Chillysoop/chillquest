// Zero keeps the original interaction. Only the hero who triggers a reaction
// decides how to resolve it. Idle preferences never rewrite a player's build.
export const paths = {
  flash: [
    ['Banked Fire', 'Burn one dose for 90% attack against its host alone. Keep all remaining doses.'],
    [
      'Wildfire Relay',
      'Burn all doses for 30% attack each in 2.8 m. Poison nearby survivors once after the cast.',
    ],
  ],
  red: [
    [
      'Blood Current',
      'Hit the victim alone for 38% attack per cut. Heal 3% max health per cut, up to 9% per cast.',
    ],
    [
      'Chain Hemorrhage',
      'Deal 25% attack per cut to the victim and up to 3 neighbors within 5 m. Cut those neighbors after the cast.',
    ],
  ],
  shatter: [
    ['Deep Fracture', 'Only a basic hit breaks chill. Deal 125% attack as frost to one target.'],
    [
      'Ice Storm',
      'Basic hits, fire or crits hit the victim and up to 4 neighbors within 4 m for 40% attack as frost each.',
    ],
  ],
  rift: [
    ['Implosion', 'Deal 65% of normal Collapse damage. Pull ordinary foes within 4 m toward the seal.'],
    [
      'Rupture',
      'Detonate a fixed 2.6 m circle after 1.1s for 160% of normal damage. Moving foes can escape.',
    ],
  ],
  fever: [
    ['Black Bile', 'During overlap, venom ticks at 225% of normal strength. Bleed loses its Fever bonus.'],
    [
      'Red Harvest',
      'Both marks tick at normal strength. Recover 2% max health on a tick, once per second.',
    ],
  ],
}
export function branchFor(g, id) {
  if (!g?.idle && !g?.assistance?.skills) return g?.specs?.[id] || 0
  const tag = g.plans?.[g.tactic]?.tag
  const defense = ['defense', 'sustain', 'recovery'].includes(tag)
  const crowd = tag === 'crowd'
  switch (id) {
    case 'flash':
      return crowd || (tag !== 'boss' && g.gear.some((it) => it.relic === 'undertow')) ? 2 : 1
    case 'red':
      return defense ? 1 : crowd ? 2 : 0
    case 'shatter':
      return crowd ? 2 : g.stats.crit >= 24 ? 1 : 0
    case 'rift':
      return crowd ? 1 : tag === 'boss' && g.stats.frost > 0 ? 2 : 0
    case 'fever':
      return defense ? 2 : g.stats.venom > g.stats.bleed ? 1 : 0
    default:
      return 0
  }
}
export function specName(g, id) {
  return paths[id]?.[branchFor(g, id) - 1]?.[0]
}
export const canSpecialize = (g) =>
  !g.idle && !g.assistance?.skills && (!g.enemies.length || g.phase === 'dead')
export function specialize(g, id, choice) {
  if (!canSpecialize(g) || !Object.hasOwn(paths, id) || ![0, 1, 2].includes(choice)) return false
  g.specs ??= {}
  if (choice) g.specs[id] = choice
  else delete g.specs[id]
  return true
}
export function pulsePower(g, key, overlap) {
  const base = key === 'bleed' ? 0.12 : 0.1
  if (!overlap) return base
  const mode = branchFor(g, 'fever')
  return base * (mode === 1 ? (key === 'venom' ? 2.25 : 1) : mode === 2 ? 1 : 1.5)
}
export function burnsChill(g) {
  return branchFor(g, 'shatter') !== 1
}
