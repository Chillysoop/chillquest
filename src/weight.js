import { rand } from './equipment.js'

// Only worn pieces contribute. A ring, the bag and a loaded vault never
// change a hero's movement. Rolls use a private salt, not the campaign RNG.
const forms = {
  gale: 1, wand: 1, shortbow: 1, hook: 1,
  blade: 2, focus: 2, longbow: 2, sickle: 2,
  axe: 3, maul: 3, orb: 3, arbalest: 3, reaper: 3,
}
export const fitsWeight = it => !!it && !it.empty && (it.slot === 1 || it.slot === 3)
export function naturalWeight(it) {
  if (!it || it.empty) return 0
  if (it.slot === 0) return forms[it.weapon] || 2
  if (!fitsWeight(it)) return 0
  // Starting armor has no rolled attributes, including on old campaigns.
  if (it.luck == null || !it.rolls || !Object.keys(it.rolls).length) return 2
  return 1 + Math.floor(rand(it.luck, 193 + it.slot) * 3)
}
export function itemWeight(it) {
  if (fitsWeight(it) && [1, 2, 3].includes(it.fittedWeight)) return it.fittedWeight
  return naturalWeight(it)
}
export const weightNames = ['', 'Light', 'Medium', 'Heavy']
const bands = Array.from({length:10}, (_,load)=>Object.freeze(
  load <= 5 ? { label: 'Light', load, step: 0.8, push: 0.85, knock: 1.25 } :
  load >= 7 ? { label: 'Heavy', load, step: 1.16, push: 1.30, knock: 0.65 } :
    { label: 'Medium', load, step: 1, push: 1, knock: 1 }
))
export function fightingWeight(gear) {
  if (!gear) return bands[6]
  return bands[itemWeight(gear[0]) + itemWeight(gear[1]) + itemWeight(gear[3])]
}
export function proposedWeight(gear, slot, fit) {
  const item = gear[slot]
  return bands[fightingWeight(gear).load - itemWeight(item) + fit]
}
export const stepCooldown = (profile, seconds) => Math.round(seconds * profile.step * 100) / 100
export function actionDetails(profile, key, action) {
  const step = key === 'dash' || key === 'blink'
  const cd = step ? stepCooldown(profile, action.cd) : action.cd
  let desc = action.desc
  if (key === 'push') desc = 'Shove foes about ' + (3.6 * profile.push).toFixed(1) + ' m. Knock them into each other or stun them against walls.'
  if (key === 'dash' && profile.push > 1) desc = 'Rush up to 5.2 m. Cut through foes and shoulder ordinary enemies aside.'
  return {cd, desc}
}

// Relative inertia in the ground plane. A creature twice as broad occupies
// roughly four times the area. Keep the range narrow for readable impacts.
export function enemyMass(u) {
  if (u.boss || u.kind === 'warden') return 3
  const size = u.size || 1
  const body = size * size * (u.kind === 'stone' ? 1.35 : 1)
  return Math.min(2.75, Math.max(u.elite ? 2 : 0.65, body))
}
// The same prediction is used for Auto's choice of terrain and by the actual
// stroke. Gravity wells aren't weapon strikes. A tether cannot drag a hero
// through its caster, even when the victim's armor is light.
export function impulseDistance(g, target, source, pull, distance) {
  const incoming = target === g.hero
  const reach = pull ? Math.max(0, Math.hypot(target.x-source.x,target.z-source.z) - 1.3) : Infinity
  let d = Math.min(distance, reach)
  if (incoming) d *= fightingWeight(g.gear).knock
  else {
    if (!pull && source === g.hero) d *= fightingWeight(g.gear).push
    if (target.elite || target.boss) d *= 0.62
    else if (!pull) d *= Math.max(0.75, Math.min(1.15, 1 / Math.sqrt(enemyMass(target))))
  }
  return Math.max(0,Math.min(reach,d))
}
