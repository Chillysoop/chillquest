import { HARD } from './difficulty.js'
import { packCapacity } from './equipment.js'
import { classRelics, needsSkill } from './class-relics.js'
import { trophies } from './treasures.js'
import { sourceReport } from './combinations.js'
import { pinReason } from './wishlist.js'
import { restored } from './marches.js'
import { plan } from './tactics.js'
import { here } from './road.js'

import {
  pools,
  positions,
  blank,
  weapons,
  nameBase,
  isRing,
  accepts,
  setsAt,
  dress,
  rand,
} from './equipment.js'
import { families } from './heirlooms.js'
import { compareBuild } from './build-fit.js'
export { pools }
export const slotNames = (g) => pools[g.archetype] || pools.vanguard
export const relics = {
  ferry: [
    'Ferryman’s Treads',
    3,
    'movement',
    'Move 4 m during combat. Your next basic hit grants an 8% shield for 3s. Recharges in 8s.',
  ],
  embers: [
    'Cinderwake',
    0,
    'crowd',
    'Nova deals 20% less upfront and leaves a burning circle for 2s.',
    'vanguard',
  ],
  glass: [
    'Glasswing Loop',
    2,
    'boss',
    'Chain Spark strikes one fewer foe but its first hit deals 35% more.',
    'vanguard',
  ],
  thaw: ['Thawguard', 1, 'defense', 'Breaking your ward slows nearby enemies for 2s. Ward lasts 1s less.'],
  bell: [
    'Bellows Edge',
    0,
    'sustain',
    'Three consecutive basic hits on one foe heal 4% HP. Recharges in 3s.',
    'vanguard',
  ],
  dawn: [
    'Starfall Signet',
    2,
    'recovery',
    'Your heal clears slows and grants 1s immunity. Immediate healing is reduced by 20%.',
  ],
  comet: ['Cometglass', 0, 'crowd', 'Starfall leaves a burning circle for 2s.', 'arcanist'],
  lens: ['Prism of Dusk', 2, 'boss', 'Storm Ray hits elite enemies 40% harder.', 'arcanist'],
  silk: ['Cloudweave', 1, 'defense', 'Mirror Veil grants an additional 12% shield.', 'arcanist'],
  mist: ['Rainstep', 3, 'sustain', 'Each Arc Dart restores 2% max health.', 'arcanist'],
  stormcaller: [
    'Stormcaller',
    0,
    'crowd',
    'Chain Spark arcs back to its first surviving target for 80% attack after hitting two foes.',
    'vanguard',
  ],
  bloodthorn: [
    'Bloodthorn',
    0,
    'boss',
    'Critical hits bleed for 12% attack per second for 3s. Stacks three times.',
    'vanguard',
  ],
  ashwalk: ['Ashwalker’s Boots', 3, 'movement', 'Evade a heavy attack to leave a burning trail for 2s.'],
  laststand: ['The Last Stand', 11, 'defense', 'Deal up to 40% more damage as you lose health.'],
  ...trophies,
  shepherd: ['Shepherd’s Ring', 2, 'recovery', 'Receive 20% more healing.'],
  spore: [
    'Spore Crown',
    5,
    'crowd',
    'Lose 10% direct damage. A direct kill on a poisoned foe sprouts a 2.6 m patch for 3s. It poisons foes once a second. Up to three patches at once.',
  ],
  ...classRelics,
}
export const stones = [
  ['Reed', 'Hearthmere', { speed: 8 }, '8% haste'],
  ['Cinder', 'Kilnreach', { atk: 6 }, '6 attack'],
  ['Northstar', 'Starwatch', { crit: 9 }, '9% critical chance'],
  ['Nightshade', 'Hearthmere', { venom: 25 }, '25% venom damage'],
  ['Garnet', 'Kilnreach', { bleed: 25 }, '25% bleed damage'],
  ['Darkglass', 'Starwatch', { void: 25 }, '25% void damage'],
  ['Sunsteel', 'Runa', { atk: 5, bleed: 18 }, '5 attack · +18% bleed damage'],
  ['Witchglass', 'Runa', { speed: 6, void: 18 }, '6% haste · +18% void damage'],
]
export function initGear(g) {
  g.archetype ??= 'vanguard'
  g.heroName ??= 'Rowan'
  g.drops ??= []
  g.recipes ??= []
  g.stones ??= []
  while (g.stones.length < stones.length) g.stones.push(0)
  g.reserve ??= 0
  g.contractRisk ??= 0
  g.lootFilter ??= { min: 0, fit: false, upgrade: false, special: false }
}
export function stamp(it, key) {
  const [name, slot, , , type] = relics[key]
  if (!accepts(it, slot)) throw Error('Wrong slot for ' + key)
  it.relic = key
  delete it.suit
  if (it.slot === 0) nameBase(it, type || 'vanguard')
  it.name = name
  it.requires = type || null
  return it
}
export const fits = (g, it) => !it.requires || it.requires === (g.archetype || 'vanguard')
export const has = (g, key) =>
  g.gear[relics[key][1]]?.relic === key || (isRing(relics[key][1]) && g.gear[10]?.relic === key)
// Keep the slot and source of a scripted reward. Choose a class power before
// stamping so that the ability, weapon form and requirement always agree.
export const fitsPower = (g,key) => !!relics[key] && (!relics[key][4] || relics[key][4] === (g.archetype || 'vanguard'))
const counterparts = {
  embers: { arcanist:'comet', ranger:'swiftwing', reaver:'harrow' },
  glass: { arcanist:'lens', ranger:'sparkpin', reaver:'marrow' },
  bell: { arcanist:'astral', ranger:'farpine', reaver:'due' },
  mist: { vanguard:'ashwalk', ranger:'recoil', reaver:'pilgrim' },
  silk: { vanguard:'rampart', ranger:'hedgerow', reaver:'kiln' },
  comet: { vanguard:'stormcaller', ranger:'swiftwing', reaver:'harrow' },
  lens: { vanguard:'glass', ranger:'sparkpin', reaver:'marrow' },
}
export const classPrize = (g,key) => counterparts[key]?.[g.archetype || 'vanguard'] || key
export const vaultPower = (g,id) => classPrize(g,id ? 'glass' : 'embers')
export function rollDrop(g, it) {
  // Preserve the seed, universal branch and stat rolls. Learned or equipped
  // skills never influence eligibility.
  const id = it.luck ?? it.id
  if (
    it.quality >= 3 &&
    it.aspect == null &&
    rand(id, 408) < (it.quality === 4 ? 0.42 : 0.19) + 0.09 * (g.difficulty===HARD ? 1 : 0)
  )
    it.aspect = Math.floor(rand(id, 409) * 6)
  const r = rand(id, 40)
  const pool = r < 0.78 ? (g.archetype || 'vanguard') : null
  // Marches field gear gains one additional stat.
  if (g.cycle && it.quality >= 2) {
    const stats = ['speed', 'def', 'crit', 'hp', 'atk'].filter((k) => !(k in it.stats))
    const bonus = stats.length ? stats[(Math.imul(it.id, 2246822519) >>> 0) % stats.length] : 'warding'
    it.stats[bonus] = (it.quality + (it.slot < 4 ? 5 : 1)) * (bonus === 'hp' ? 5 : 1)
  }
  const keys = Object.keys(relics).filter((k) => fitsPower(g,k) && accepts(it, relics[k][1]))
  const sets = setsAt(it.slot)
  if (keys.length && it.quality >= 1 && rand(id, 41) < (it.quality >= 3 ? 0.42 : 0.21))
    return stamp(it, keys[Math.floor(rand(id, 43) * keys.length)])
  if (sets.length && it.quality >= 1 && rand(id, 47) < (it.quality >= 2 ? 0.42 : 0.24))
    return dress(it, sets[Math.floor(rand(id, 49) * sets.length)])
  it.requires = pool || (it.slot === 0 ? (g.archetype || 'vanguard') : null)
  it.name = nameBase(it, it.requires)
  if (pool)
    it.classBonus =
      pool === 'ranger'
        ? { speed: 2 }
        : pool === 'reaver'
          ? { bleed: 5 }
          : pool === 'arcanist'
            ? { crit: 2 }
            : { hp: 6 }
  return it
}
export function allStats(it) {
  const vals = { ...it.stats }
  const f=families[it.legacy?.family]
  if(f)vals[f[1]]=(vals[f[1]]||0)+f[2]
  if (it.enchant) vals[it.enchant.key] = (vals[it.enchant.key] || 0) + it.enchant.value
  if (it.temper) vals[it.temper.key] = (vals[it.temper.key] || 0) + it.temper.value
  if (it.classBonus) for (const [k, v] of Object.entries(it.classBonus)) vals[k] = (vals[k] || 0) + v
  if (it.bossStats) for (const [k, v] of Object.entries(it.bossStats)) vals[k] = (vals[k] || 0) + v
  if (it.factionStats) for (const [k, v] of Object.entries(it.factionStats)) vals[k] = (vals[k] || 0) + v
  if (it.weapon) for (const [k, v] of Object.entries(weapons[it.weapon].bonus)) vals[k] = (vals[k] || 0) + v
  if (it.stone != null)
    for (const [k, v] of Object.entries(stones[it.stone][2])) vals[k] = (vals[k] || 0) + v
  return vals
}
const weights = {
  ferocity: 0.38,
  mastery: 0.65,
  warding: 0.28,
  focus: 1.35,
  atk: 2,
  hp: 0.24,
  def: 1.65,
  crit: 1.18,
  speed: 1.3,
  leech: 2.85,
  fire: 0.49,
  frost: 0.49,
  storm: 0.49,
  venom: 0.34,
  bleed: 0.34,
  void: 0.34,
  fireRes: 0.4,
  frostRes: 0.4,
  stormRes: 0.4,
}
const scoreStats = (stats) => Object.entries(stats).reduce((s, [k, n]) => s + (weights[k] || 0) * n, 0)
export function dormant(it, g) {
  if (['thorns', 'hoarfrost', 'spore'].includes(it.relic) && g.slots && g.gear) {
    const after = sourceReport(g.root || g, { owner: g, item: it, slot: it.slot })
    if (it.relic === 'spore') return after.have.has('venom') ? 0 : -2
    return after.canAbsorb(g) ? 0 : -3
  }
  const req = needsSkill(it.relic) ?? { undertow: 1, furnace: 1, anvil: 4, stormheart: 2 }[it.relic]
  if (req && !g.build?.[req]?.known) return req
  if ((it.relic === 'pilgrim' || it.relic === 'pact') && !g.build?.[1]?.known && !g.build?.[2]?.known)
    return -1
  return 0
}
export function rating(it, g) {
  if (!it || it.empty) return 0
  const weapon = weapons[it.weapon]
  const tempo = weapon ? (weapon.tempo - 1) * 36 : 0
  const stats = allStats(it)
  let affinity = it.aspect != null ? 14 : 0
  if (g?.build) {
    const spell = g.build[1]?.known || g.build[2]?.known
    if (!spell) affinity -= (stats.mastery || 0) * weights.mastery
    if (!g.build[4]?.known) affinity -= (stats.warding || 0) * weights.warding
    if (it.gift?.part === 2 && !spell) affinity -= it.gift.chance * 0.45 * 0.32
    const mark = it.gift?.key
    if (
      (g.build[1]?.known && mark === 'nettle') ||
      (g.build[2]?.known && mark === 'scar') ||
      (spell && mark === 'dusk')
    )
      affinity += 3
  }
  return (
    scoreStats(stats) +
    (it.gift ? it.gift.chance * [1, 0.74, 0.45, 0.56, 0.6][it.gift.part] * 0.32 : 0) +
    affinity +
    tempo +
    (it.legacy ? (it.legacy.count>=18?10:4) : 0) +
    (it.bossTrait ? 6 : 0) +
    (it.infusion != null ? (it.resonant ? 15 : 5) : 0) +
    (it.birthright != null ? (it.birthright >= 6 ? 45 : 12) : 0) +
    (it.relic && !(g && dormant(it, g)) ? (g && plan(g).tag === relics[it.relic][2] ? 16 : 6) : 0)
  )
}
export function valueAt(g, it, i, compareLocked = false) {
  const old = g.gear[i]
  if (!old || (old.locked && !compareLocked)) return -Infinity
  return compareBuild(g,it,i).delta
}
// A lock blocks automatic replacement. It must not hide an upgrade from stash protection.
export function improvesGear(g, it) {
  if (!it || it.empty || !fits(g, it)) return false
  return valueAt(g, it, it.slot, true) > 0 ||
    (isRing(it.slot) && valueAt(g, it, it.slot === 2 ? 10 : 2, true) > 0)
}
export function destination(g, it) {
  if (!isRing(it.slot)) return it.slot
  const alt = it.slot === 2 ? 10 : 2
  return valueAt(g, it, alt) > valueAt(g, it, it.slot) ? alt : it.slot
}
export function gain(g, it) {
  if (!it || it.empty || it.locked || !fits(g, it)) return -Infinity
  const delta = valueAt(g,it,it.slot)
  return isRing(it.slot) ? Math.max(delta,valueAt(g,it,it.slot===2?10:2)) : delta
}
// Filters affect presentation only. A hidden drop still enters the shared pack.
export function passes(g, it) {
  const f = g.lootFilter
  if (
    !f ||
    pinReason(g, it) ||
    it.legacy ||
    it.aspect != null ||
    it.sourceKeeper != null ||
    it.bossKey ||
    it.worldItem != null ||
    it.locked ||
    it.hunted ||
    it.faction ||
    g.review?.item === it.id
  )
    return true
  if (f.maker && it.gift?.maker !== f.maker - 1) return false
  if (f.greater && !Object.values(it.rolls || {}).some((v) => v.greater)) return false
  if (
    it.quality < f.min ||
    (f.special && it.infusion == null && !it.suit && !it.relic && it.birthright == null)
  )
    return false
  if (!f.upgrade && !f.fit) return true
  return [g].some((owner) => owner && fits(owner, it) && (!f.upgrade || gain(owner, it) > 0.001))
}
export function place(g) {
  if(g.castle&&!g.town)return 'castle'
  if (g.contract) return 'contract-' + g.contract.id
  return g.town
    ? 'town-' + g.town.id
    : g.deep
      ? 'below-' + g.area + g.deep.kind
      : g.outing
        ? 'job-' + g.outing.townId + g.outing.index
        : g.trip
          ? 'trail-' + g.area
          : 'overland'
}
export function dropGear(g, id) {
  const worn = id < 0
  const it = worn ? g.gear[-id - 1] : g.bag[id]
  if (!it || it.empty || it.locked) return false
  if (worn) g.gear[it.slot] = blank(it.slot)
  else g.bag.splice(id, 1)
  g.drops.push({ it, place: place(g), x: g.hero.x, z: g.hero.z })
  return true
}
export const ground = (g) =>
  g.drops?.filter((p) => p.place === place(g) && Math.hypot(p.x - g.hero.x, p.z - g.hero.z) < 4) || []
export function pickup(g, id) {
  const p = ground(g).find((d) => d.it.id === id)
  if (!p || g.bag.length >= packCapacity) return false
  g.bag.unshift(p.it)
  g.drops.splice(g.drops.indexOf(p), 1)
  return true
}
// Leaving a temporary map sends items to the permanent town chest.
export function reclaim(g, all = false) {
  g.drops = g.drops.filter((p) => {
    if (!all && p.place !== place(g)) return true
    g.storage.unshift(p.it)
    return false
  })
}
export const knows = (g, i) =>
  i >= 6
    ? !!g.settlements.kilnreach.smith
    : g.settlements[['hearthmere', 'kilnreach', 'starwatch'][i % 3]].unlocked
export const recoveryCost = (g) => (g.town?.id === 'starwatch' && restored(g, 'starwatch', 1) ? 0 : 2)
export function socket(g, slot, index, owner = g) {
  if (!here(g, 'forge') || owner !== g) return false
  const it = owner.gear[slot]
  if (!it || it.empty || it.locked) return false
  if (index === -1) {
    if (it.stone == null || g.gems < recoveryCost(g)) return false
    g.stones[it.stone]++
    g.gems -= recoveryCost(g)
    delete it.stone
  } else {
    if (!stones[index] || it.stone != null) return false
    if (g.stones[index] > 0) g.stones[index]--
    else {
      if (!knows(g, index) || !canSpend(g, 24) || g.gems < 5) return false
      g.gold -= 24
      g.gems -= 5
    }
    it.stone = index
  }
  return true
}
export function salvageRelic(g, it) {
  if (it.stone != null) g.stones[it.stone]++
  if (it.relic && !g.recipes.includes(it.relic)) g.recipes.push(it.relic)
}
export const canSpend = (g, price) => price <= g.gold - (g.idle || g.assistance?.trade ? g.reserve || 0 : 0)
