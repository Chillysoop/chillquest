export const packCapacity = 80
export const packPageSize = 40
export const packNearFull = packCapacity - 8
// A ring fits either hand.
export const positions = [
  'Main hand',
  'Chest',
  'Ring I',
  'Boots',
  'Off hand',
  'Helmet',
  'Gloves',
  'Belt',
  'Shoulders',
  'Amulet',
  'Ring II',
  'Relic',
  'Cloak',
  'Bracers',
  'Leg armor',
]
export const symbols = [
  'blade',
  'armor',
  'ring',
  'run',
  'shield',
  'helm',
  'glove',
  'belt',
  'pauldrons',
  'pendant',
  'ring',
  'idol',
  'cloak',
  'bracers',
  'legwear',
]
import { forms } from './callings.js'
export const pools = {
  vanguard: [
    'Blade',
    'Armor',
    'Ring',
    'Boots',
    'Aegis',
    'Helm',
    'Gauntlets',
    'Girdle',
    'Spaulders',
    'Amulet',
    'Ring',
    'Idol',
    'Cloak', 'Bracers', 'Cuisses',
  ],
  arcanist: [
    'Focus',
    'Mantle',
    'Charm',
    'Slippers',
    'Codex',
    'Circlet',
    'Gloves',
    'Sash',
    'Epaulets',
    'Pendant',
    'Charm',
    'Rune',
    'Star cape', 'Spell cuffs', 'Silk leggings',
  ],
}
pools.ranger = [
  'Longbow',
  'Brigandine',
  'Thorn band',
  'Trail boots',
  'Quiver',
  'Ranger hood',
  'Falcon wraps',
  'Briar sash',
  'Mantle',
  'Trail charm',
  'Vine ring',
  'Falcon eye',
  'Leaf cape', 'Bow guards', 'Trail leathers',
]
pools.reaver = [
  'Sickle',
  'Bone plates',
  'Skull ring',
  'Grave treads',
  'Bone guard',
  'Horned helm',
  'Grave claws',
  'Iron links',
  'Blood cloak',
  'Fang',
  'Black band',
  'Soul urn',
  'Shroud', 'Bone cuffs', 'Grave plates',
]
export const isRing = (i) => i === 2 || i === 10
export const accepts = (it, i) => it.slot === i || (isRing(it.slot) && isRing(i))
export const blank = (slot) => ({
  id: -1 - slot,
  slot,
  empty: true,
  name: 'Empty ' + positions[slot],
  quality: 0,
  rank: 0,
  tier: 0,
  stats: {},
})
export const elements = ['fire', 'frost', 'storm']
export const elementNames = { fire: 'Fire', frost: 'Frost', storm: 'Storm' }
export const elementColors = { fire: '#ff9a61', frost: '#74e6ff', storm: '#dcb0ff' }
export const weapons = {
  longbow: { name: 'Longbow', reach: 6.1, tempo: 0.94, bonus: {}, icon: 'foil' },
  shortbow: { name: 'Yew bow', reach: 5.1, tempo: 1.16, bonus: { venom: 5 }, icon: 'foil' },
  arbalest: { name: 'Hornbow', reach: 6.9, tempo: 0.83, bonus: { atk: 5, crit: 3 }, icon: 'foil' },
  sickle: { name: 'Sickle', reach: 2, tempo: 0.93, bonus: {}, icon: 'blade' },
  hook: { name: 'Chain hook', reach: 1.7, tempo: 1.1, bonus: { bleed: 10 }, icon: 'blade' },
  reaper: { name: 'Warscythe', reach: 2.53, tempo: 0.81, bonus: { atk: 5, void: 7 }, icon: 'blade' },
  blade: { name: 'Blade', reach: 1.77, tempo: 1, bonus: {}, icon: 'blade' },
  gale: { name: 'Galefoil', reach: 1.53, tempo: 1.17, bonus: { crit: 4 }, icon: 'foil' },
  axe: { name: 'Ashcleaver', reach: 2.06, tempo: 0.91, bonus: { bleed: 8, crit: 2 }, icon: 'maul' },
  maul: { name: 'Sunmaul', reach: 2.24, tempo: 0.84, bonus: { atk: 5, fire: 5 }, icon: 'maul' },
  focus: { name: 'Focus staff', reach: 5.8, tempo: 1, bonus: {}, icon: 'bolt' },
  wand: { name: 'Wispwand', reach: 5.1, tempo: 1.14, bonus: { storm: 6 }, icon: 'wand' },
  orb: { name: 'Moon orb', reach: 6.8, tempo: 0.89, bonus: { atk: 3, frost: 9 }, icon: 'orb' },
}
export const weaponFor = (g) => weapons[g.gear[0].weapon] || weapons[forms[g.archetype || 'vanguard'][0]]
export const suits = {
  cinder: {
    name: 'Cinder Court',
    short: 'Cinder',
    slots: [5, 6, 7, 8, 13],
    color: '#ff995a',
    bonuses: [
      { fire: 18, fireRes: 10 },
      { atk: 5, leech: 3 },
    ],
  },
  tide: {
    name: 'Wintertide',
    short: 'Tide',
    slots: [1, 3, 4, 9, 14],
    color: '#6adeff',
    bonuses: [
      { hp: 32, frostRes: 12 },
      { frost: 25, def: 6 },
    ],
  },
  sky: {
    name: 'Sky Choir',
    short: 'Choir',
    slots: [2, 4, 6, 11, 12],
    color: '#c8a8ff',
    bonuses: [
      { storm: 16, stormRes: 10 },
      { speed: 10, crit: 8 },
    ],
  },
}
export const suitKeys = Object.keys(suits)
export const suitSlot = (slot) => (slot === 10 ? 2 : slot)
export const setsAt = (slot) => suitKeys.filter((k) => suits[k].slots.includes(suitSlot(slot)))
export function dress(it, key) {
  if (!setsAt(it.slot).includes(key) || it.relic) return it
  it.suit = key
  it.requires = null
  it.name = suits[key].short + ' ' + pools.vanguard[it.slot]
  return it
}
export function pieceCount(gear, key) {
  return new Set(gear.filter((it) => it.suit === key).map((it) => suitSlot(it.slot))).size
}
export function bonuses(gear) {
  const stats = {}
  for (const key of suitKeys) {
    const n = pieceCount(gear, key)
    suits[key].bonuses.forEach((bonus, i) => {
      if (n >= (i + 1) * 2) for (const [k, v] of Object.entries(bonus)) stats[k] = (stats[k] || 0) + v
    })
  }
  return stats
}
export function enemyElement(g, e) {
  if (e.native) return e.native
  if (e.kind === 'warden') return elements[[1, 0, 2][Math.floor(g.area / 3)]]
  return { imp: 'fire', slime: 'frost', wisp: 'storm' }[e.kind]
}
// Native foes resist their element and take extra damage from its counter.
export const counter = { fire: 'frost', frost: 'storm', storm: 'fire' }
export const matchup = (native, element) =>
  !native || !element ? 1 : native === element ? 0.75 : counter[native] === element ? 1.25 : 1
const bases = [
  ['atk', 4, 0.8],
  ['def', 3, 0.47],
  ['crit', 4, 0.52],
  ['speed', 4, 0.55],
  ['def', 2, 0.29],
  ['hp', 9, 1.5],
  ['speed', 2, 0.25],
  ['hp', 11, 1.65],
  ['def', 1, 0.27],
  ['storm', 4, 0.5],
  ['crit', 2, 0.29],
  ['frost', 5, 0.52],
  ['warding', 3, 0.35],
  ['ferocity', 4, 0.52],
  ['hp', 7, 1.1],
]
export const prefixes = [
  ['Blazing', 'fire'],
  ['Rimed', 'frost'],
  ['Charged', 'storm'],
  ['Stout', 'hp'],
  ['Swift', 'speed'],
  ['Keen', 'crit'],
  ['Plated', 'def'],
  ['Savage', 'ferocity'],
  ['Runed', 'mastery'],
  ['Serrated', 'bleed'],
  ['Venomous', 'venom'],
  ['Hollow', 'void'],
]
export const suffixes = [
  ['Ash', 'fireRes'],
  ['Rime', 'frostRes'],
  ['Thunder', 'stormRes'],
  ['Vigor', 'hp'],
  ['Haste', 'speed'],
  ['Sight', 'crit'],
  ['Stone', 'def'],
  ['Might', 'atk'],
  ['Thirst', 'leech'],
  ['Clarity', 'focus'],
  ['Shelter', 'warding'],
]
export function rand(id, salt = 0) {
  let x = Math.imul(id + salt * 127, 0x9e3779b1)
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b)
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35)
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296
}
export function nameBase(it, kind) {
  if (it.slot === 0) {
    const types = forms[kind || 'vanguard']
    // Off-class drops choose from the destination pool, whose size can differ.
    if (
      it.weapon &&
      !types.includes(it.weapon) &&
      it.luck != null &&
      it.rolls &&
      Object.keys(it.rolls).length
    )
      it.form = Math.floor(rand(it.luck, 8) * types.length)
    it.weapon = types[it.form || 0] || types[0]
  }
  const base = it.weapon ? weapons[it.weapon].name : pools[kind || 'vanguard'][it.slot]
  return [it.prefix, base, it.suffix && 'of ' + it.suffix].filter(Boolean).join(' ')
}
export function bonusAmount(key, quality, tier) {
  const power = quality + Math.floor(tier / 5) + 1
  if (key === 'ferocity' || key === 'warding') return power * 3
  if (key === 'mastery') return Math.ceil(power * 1.5)
  if (key === 'focus') return Math.ceil(power * 0.75)
  if (key === 'hp') return power * 4
  if (key === 'leech') return Math.ceil(power / 2)
  if (elements.includes(key) || key.endsWith('Res') || ['bleed', 'venom', 'void'].includes(key))
    return power * 2
  if (key === 'atk' || key === 'def') return Math.ceil(power * 0.65)
  return power
}
export const giftMarks = { nettle: 'venom', sleet: 'chill', scar: 'bleed', dusk: 'void' }
export const gifts = {
  nettle: ['Nettle bite', 'Poison the target.', '#b5ea7a'],
  sleet: ['Cold snap', 'Chill the target for 3s.', '#8defff'],
  scar: ['Razor cut', 'Inflict a bleed.', '#ff9d9c'],
  dusk: ['Nightfall', 'Place a void seal.', '#d6aeff'],
  bloom: ['Springwater', 'Recover 3% of maximum health.', '#8ff0be'],
  pulse: ['Quickening', 'Recover 1 second of fire and storm cooldowns.', '#ffdb84'],
}
export const makers = [
  {
    name: 'Tidewheel',
    city: 'Hearthmere',
    color: '#84ecd0',
    icon: 'coin',
    perk: 'Builds a guaranteed charge instead of rolling chance.',
    cd: 4,
  },
  {
    name: 'Embersteel',
    city: 'Kilnreach',
    color: '#ffb879',
    icon: 'forge',
    perk: 'Also strikes for 35% attack as fire.',
    cd: 5,
  },
  {
    name: 'Nightglass',
    city: 'Starwatch',
    color: '#b7beff',
    icon: 'moon',
    perk: 'Recharges in just 2 seconds.',
    cd: 2,
  },
]
export const parts = [
  ['Relay', 'direct hits', 1],
  ['Spindle', 'basic hits', 1.35],
  ['Prism', 'fire or storm hits', 2.2],
  ['Fang', 'elite or boss hits', 1.7],
  ['Lodestone', 'hits against marked foes', 1.6],
]
export function rollsFor(seed, quality, area) {
  // Local products are more common, but no maker is locked to one area.
  const maker =
    rand(seed, 60) < 0.34 ? Math.floor((area || 0) / 3) % 3 : Math.floor(rand(seed, 61) * makers.length)
  const part = Math.floor(rand(seed, 64) * parts.length)
  const keys = Object.keys(gifts)
  const chance = Math.round((4 + quality + Math.floor(rand(seed, 63) * 6)) * parts[part][2])
  return {
    maker,
    part,
    key: keys[Math.floor(rand(seed, 62) * keys.length)],
    chance,
    period: Math.max(3, Math.round(100 / chance)),
  }
}
export const giftRate = (v) =>
  v.maker === 0 ? 'Every ' + v.period + ' ' + parts[v.part][1] : v.chance + '% on ' + parts[v.part][1]
export const giftLabel = (it) => (it.gift ? gifts[it.gift.key][0] + ' · ' + giftRate(it.gift) : '')
export function triggerFits(part, skill, e, marked) {
  return (
    part === 0 ||
    (part === 1 && skill === 0) ||
    (part === 2 && skill > 0) ||
    (part === 3 && (e.elite || e.boss)) ||
    (part === 4 && marked)
  )
}
export const statGroups = {
  Attack: ['atk', 'crit', 'ferocity', 'speed'],
  Defense: ['hp', 'def', 'warding', 'fireRes', 'frostRes', 'stormRes'],
  Utility: ['leech', 'focus'],
  Spells: ['fire', 'frost', 'storm', 'mastery'],
  Ailments: ['venom', 'bleed', 'void'],
}
export const category = (key) => Object.keys(statGroups).find((k) => statGroups[k].includes(key))
export function rollRange(base, percentile, greater = false) {
  const min = Math.max(1, Math.floor(base * 0.75)),
    max = Math.max(min + 1, Math.ceil(base * 1.22))
  const value = greater
    ? Math.ceil(max * 1.35)
    : Math.min(max, min + Math.floor(percentile * (max - min + 1)))
  return { min, max, value, percentile, greater }
}
export function rollItem(g, slot, quality, tier, starter, roll) {
  const id = ++g.seq,
    kind = g.archetype || 'vanguard'
  const [main, base, scale] = bases[slot]
  const seed = id + Math.floor(roll * 1e6)
  // Mid-campaign tiers gain ground on early high-rarity rolls. Stop the
  // extra growth at tier 10 so late and postgame rolls stay in range.
  const growth = Math.min(6, Math.max(0, tier - 4)) * .65
  const primary = Math.max(1, Math.round(base + scale * (tier - 1 + growth + quality * 2.18)))
  const rolls = {}
  const stats = { [main]: starter ? primary : (rolls[main] = rollRange(primary, rand(seed, 10))).value }
  const it = {
    id,
    slot,
    quality,
    tier,
    stats,
    rolls,
    luck: seed,
    rank: 0,
    requires: slot === 0 || kind !== 'vanguard' ? kind : null,
  }
  if (slot === 0) it.form = starter ? 0 : Math.floor(rand(seed, 8) * forms[kind].length)
  // Draw types without replacement. The last two rolls are independent
  // of the name and draw from a fresh category where possible.
  const add = (list, field, index) => {
    let choices = list.filter(([, key]) => !(key in stats))
    if (index > 2) {
      const used = Object.keys(stats).map(category)
      const other = choices.filter(([, key]) => !used.includes(category(key)))
      if (other.length) choices = other
    }
    const [name, key] = choices[Math.floor(rand(seed, index) * choices.length)]
    const base = bonusAmount(key, quality, tier)
    const greater = quality >= 2 && rand(seed, 30 + index) < 0.05
    rolls[key] = rollRange(index > 2 ? Math.ceil(base * 0.68) : base, rand(seed, 10 + index), greater)
    stats[key] = rolls[key].value
    if (field) it[field] = name
  }
  if (!starter) {
    if (quality === 0) add([...prefixes, ...suffixes], null, 1)
    it.gift = rollsFor(seed, quality, g.area)
    if (quality >= 2) add(prefixes, 'prefix', 1)
    if (quality >= 1) add(suffixes, 'suffix', 2)
    if (quality >= 3) add([...prefixes, ...suffixes], null, 3)
    if (quality >= 4) add([...prefixes, ...suffixes], null, 4)
  }
  it.name = (starter ? 'Wanderer’s ' : '') + nameBase(it, kind)
  return it
}
export function gearIcon(it) {
  return (
    weapons[it.weapon]?.icon || (it.slot === 0 && it.requires === 'arcanist' ? 'bolt' : symbols[it.slot])
  )
}
