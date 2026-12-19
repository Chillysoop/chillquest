import { rand, pieceCount } from './equipment.js'
import { ranged } from './callings.js'
export const schoolsOfPower = {
  vanguard: [
    [
      'Ironbound',
      '+15 armor, −10% attack speed.',
      { def: 15, speed: -10 },
      ['Bastion', 'Blocking a strike restores 2% health. Once per second.', 'bastion'],
      ['Icebreaker', 'Every third basic hit chills the target.', 'icebreaker'],
    ],
    [
      'Blood Knight',
      '+28% bleed, −6 armor.',
      { bleed: 28, def: -6 },
      ['Open wounds', 'Basic attacks inflict one cut.', 'wounds'],
      ['Executioner', 'Direct hits deal 45% more damage below 35% enemy health.', 'execute'],
    ],
  ],
  arcanist: [
    [
      'Starweaver',
      '+20% fire and storm skill power, −5 armor.',
      { mastery: 20, def: -5 },
      ['Afterglow', 'Each fire spell leaves a burning field for 2 seconds.', 'afterglow'],
      ['Polarity', 'Storm hits leave a void seal for a later cast.', 'polarity'],
    ],
    [
      'Mistbinder',
      '+25% frost and ward strength, −10% fire.',
      { frost: 25, warding: 25, fire: -10 },
      ['Rime step', 'Basic hits chill enemies while shielded.', 'rime'],
      ['Still waters', 'While shielded, gain immunity to charged water and burning oil.', 'still'],
    ],
  ],
}
schoolsOfPower.ranger = [
  [
    'Wildfire scout',
    '+24% venom, +10% fire, −6 armor.',
    { venom: 24, fire: 10, def: -6 },
    ['Poacher', 'Basic shots also cut.', 'wounds'],
    ['Tracker', 'Bolts leave a void seal.', 'polarity'],
  ],
  [
    'Snow stalker',
    '+12% speed and +12% ward strength, −10% storm.',
    { speed: 12, warding: 12, storm: -10 },
    ['Cold snap', 'Every third arrow chills.', 'icebreaker'],
    ['Safe trail', 'Ignore burning oil and charged water while shielded.', 'still'],
  ],
]
schoolsOfPower.reaver = [
  [
    'Gravekeeper',
    '+14 armor and +18% void, −14% speed.',
    { def: 14, void: 18, speed: -14 },
    ['Soul gate', 'Recover 2% health on a block once a second.', 'bastion'],
    ['Grave frost', 'Chill with each shielded swing.', 'rime'],
  ],
  [
    'Executioner',
    '+30% critical damage, −7 armor.',
    { ferocity: 30, def: -7 },
    ['Scorched tomb', 'Pyre leaves burning ground for 2s.', 'afterglow'],
    ['Final cut', 'Deal 45% more direct damage below 35% enemy health.', 'execute'],
  ],
]
export function school(g) {
  const choice = g.discipline
  return g.level >= 5 ? schoolsOfPower[g.archetype]?.[choice?.branch] : null
}
export const capstone = (g) => (g.level >= 9 ? school(g)?.[3 + g.discipline?.leaf]?.[2] : null)
export function pickSchool(g, n) {
  if (g.idle || g.level < 5 || (g.enemies.length && g.phase !== 'dead')) return false
  if (n === 4) g.discipline = null
  else if (n === 0 || n === 1) {
    if (g.discipline?.branch !== n) g.discipline = { branch: n }
  } else if ((n === 2 || n === 3) && g.level >= 9 && school(g)) g.discipline.leaf = n - 2
  else return false
  return true
}
export function idleSchool(g, defense) {
  if (g.level < 5) return
  const mage = ranged(g)
  g.discipline ??= { branch: mage ? Number(defense) : Number(!defense) }
  if (g.level >= 9) g.discipline.leaf ??= mage ? Number(g.build[2].known || defense) : Number(!defense)
}
export const setGifts = {
  cinder: 'Fire hits poison survivors. Each future fire cast can trigger Flashover.',
  tide: 'Every fifth basic hit creates an ice ward for 12% max health and chills nearby enemies.',
  sky: 'Every fourth basic hit calls lightning onto up to three nearby enemies for 60% attack.',
}
export const complete = (g, k) => pieceCount(g.gear, k) >= 4

// One pair per guardian, plus an extremely rare region-specific variant.
export const troves = [
  ['Barkheart', 'Dewstep', 1, 3],
  ['Hollow Thorn', 'Adder Crown', 6, 5],
  ['Bramble Seal', 'Rootbreaker', 9, 0],
  ['Emberbrand', 'Coalglass', 0, 4],
  ['Smoke Band', 'Pyre Cord', 2, 7],
  ['Furnace Mantle', 'Red Bell', 8, 11],
  ['Glass Talon', 'Eclipse Veil', 6, 5],
  ['Moth Signet', 'Night Shroud', 2, 1],
  ['Astral Eye', 'Beacon Star', 9, 11],
]
export const birthrights = [
  ['Spring', 'Every fourth basic hit heals 4% max health.'],
  ['Thorn', 'Critical basic hits poison twice.'],
  ['Cinder', 'Fire spells leave a burning field.'],
  ['Spark', 'A critical basic hit removes 1s of storm cooldown.'],
  ['Moon', 'Every fourth basic hit seals the target.'],
  ['Star', 'Storm hits chill survivors.'],
  ['Crown of the First Tree', 'Basic hits heal 2% max health and inflict bleed.'],
  ['Ashes of Noon', 'Fire spells leave a burning field and apply three doses of venom.'],
  ['Midnight Atlas', 'Storm hits both seal and chill their target.'],
]
export const carries = (g, n) => g.gear.some((it) => it.birthright === n)
export function rollTrove(area, seed, ascended = false) {
  const region = Math.floor(area / 3),
    table = troves[area]
  const rare = rand(seed, 671) < (ascended ? 0.04 : 0.005)
  const roll = rand(seed, 672) < 0.5 ? 0 : 1
  const id = rare ? 6 + region : region * 2 + roll
  return {
    slot: rare ? [5, 11, 9][region] : table[2 + roll],
    birthright: id,
    name: rare ? birthrights[id][0] : table[roll],
    quality: rare ? 4 : 3,
  }
}
export function enhanceElite(g, e) {
  if (e.bossKey || !e.elite || e.mods || (!g.deep && g.area < 1) || (e.boss && !e.below)) return
  const seed = (g.atlas[g.area].seed ^ e.id) >>> 0
  const style = ['Leeching', 'Frenzied', 'Glacial'][Math.floor(rand(seed, 621) * 3)]
  const resist = ['fire', 'frost', 'storm'][Math.floor(rand(seed, 622) * 3)]
  e.mods = { style, resist }
  if(g.area>=3 && rand(seed,624)<.36)e.mods.shell=true
  if (!e.affix && g.area >= 3) e.affix = ['push', 'pull', 'blink', 'rush'][Math.floor(rand(seed, 623) * 4)]
}
export const temperTypes = [
  ['Honed', 'atk', 5],
  ['Resonant', 'mastery', 10],
  ['Fortified', 'def', 6],
]
export function temperInfo(it) {
  const n = it?.temper?.rank || 0
  return { n, risk: [0.15, 0.35, 0.55][n], cost: 5 + n * 3, gold: 40 + 20 * n }
}
