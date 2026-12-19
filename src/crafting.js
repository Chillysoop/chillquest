import { treasureKeys } from './treasures.js'
import {
  bonusAmount,
  rollRange,
  prefixes,
  rand,
  nameBase,
  rollItem,
  setsAt,
  dress,
  accepts,
  positions,
} from './equipment.js'
import { relics, stamp, valueAt, canSpend } from './loot.js'
import { here } from './road.js'
import { imprintSuffixes, imprintSuffix } from './wishlist.js'

export const huntReady = g => g.level >= 4 || !!g.hunt
export const huntGoal = 20
export const huntClasses = ['vanguard', 'arcanist', 'ranger', 'reaver']
export function setHunt(g, slot, kind = g.archetype) {
  if (slot === -1) {
    delete g.hunt
    return true
  }
  if (!huntReady(g) || !Number.isInteger(slot) || !positions[slot] || kind !== g.archetype || !huntClasses.includes(kind)) return false
  g.hunt = { slot, kind }
  return true
}
export const focusGoal = 3
export function focusHunt(g,key) {
  const spec = relics[key]
  if (!spec?.[4] || treasureKeys.includes(key) || !setHunt(g,spec[1],spec[4])) return false
  g.hunt.focus = key
  return true
}
// Redirect legacy targets without spending banked points. Only transfer a
// focused counter when another focusable power exists in the same slot.
export function alignHunt(g) {
  for (const t of [g.hunt,g.idleHunt]) {
    if (!t) continue
    t.kind = g.archetype
    if (!t.focus || relics[t.focus]?.[4] === t.kind) continue
    const key = huntRelics(t).find(k => relics[k][4] && !treasureKeys.includes(k))
    const points = g.focusProgress?.[t.focus]
    if (key && points) {
      g.focusProgress[key] = Math.max(points, g.focusProgress[key] || 0)
      delete g.focusProgress[t.focus]
    }
    if (key) t.focus = key
    else delete t.focus
  }
}
// An explicit target always earns the full rate. Once Idle has filled every
// unlocked slot, automatic hunts earn points from tougher enemies only.
export const selectiveHunt = g => g.idle && !g.hunt && !g.gear.some(it=>it.empty && !it.locked)
export function autoTarget(g) {
  const options = []
  const recent = g.recentHunts || []
  for (const [slot, it] of g.gear.entries()) {
    if (it.locked) continue
    const weak = it.empty ? -100 + slot :
      it.tier + it.rank * 0.7 + it.quality * 1.8 + (it.relic ? 4 : 0) + (it.suit ? 2 : 0)
    options.push({ slot, kind: g.archetype, weak })
  }
  // Fill empty slots first. Rotate through weak slots before repeating,
  // even when very few slots are unlocked. Never reroll an item for fit.
  return options.sort((a,b) =>
    Number(!!g.gear[b.slot].empty) - Number(!!g.gear[a.slot].empty) ||
    recent.indexOf(a.slot) - recent.indexOf(b.slot) || a.weak - b.weak)[0]
}
export function huntTarget(g) {
  if(!huntReady(g))return null
  if (g.hunt) {
    if (g.hunt.kind !== g.archetype) alignHunt(g)
    return g.hunt
  }
  if (!g.idle) return null
  const t = g.idleHunt
  if (t && t.kind === g.archetype && g.gear[t.slot] && !g.gear[t.slot].locked) return t
  return autoTarget(g)
}
export function huntRelics({ slot, kind }) {
  return Object.keys(relics).filter(
    (k) => accepts({ slot }, relics[k][1]) && (!relics[k][4] || relics[k][4] === kind),
  )
}
export function progressHunt(g, e, tier) {
  const target = huntTarget(g)
  if (!target) return null
  const { slot, kind } = target
  if (selectiveHunt(g) && !e.elite && !e.boss && !e.pursuit) return null
  if (!g.hunt) g.idleHunt = { slot, kind }
  g.huntPoints = (g.huntPoints || 0) + (e.boss || e.pursuit ? 6 : e.elite ? 4 : 1)
  if (g.huntPoints < huntGoal) return null
  g.huntPoints -= huntGoal
  if (!g.hunt) g.recentHunts = [...(g.recentHunts || []).filter(i => i !== slot),slot].slice(-3)
  delete g.idleHunt
  // Keep a pending hunt stable on reload but vary it between campaigns.
  const seed = (g.atlas[0].seed ^ Math.imul(g.seq + 1, 2654435761)) >>> 0
  const roll = rand(seed, 311)
  const q = roll < 0.08 ? 4 : roll < 0.4 ? 3 : 2
  const it = rollItem(g, slot, q, tier, false, rand(seed, 312))
  it.hunted = true
  it.requires = kind
  it.name = nameBase(it, kind)
  const keys = huntRelics(target)
  const sets = setsAt(slot)
  const key = target.focus
  const focused = key && keys.includes(key) && relics[key][4] === kind && !treasureKeys.includes(key)
  if (focused) {
    g.focusProgress ??= {}
    g.focusProgress[key] = (g.focusProgress[key] || 0) + 1
  }
  if (focused && g.focusProgress[key] >= focusGoal) stamp(it,key)
  else if (keys.length && rand(seed, 313) < 0.2) stamp(it, keys[Math.floor(rand(seed, 314) * keys.length)])
  else if (sets.length && rand(seed, 315) < 0.25) dress(it, sets[Math.floor(rand(seed, 316) * sets.length)])
  if (focused && it.relic === key) {
    delete g.focusProgress[key]
    delete g.hunt.focus
    it.locked = true
  }
  return it
}

const affixes = {
  prefix: prefixes,
  suffix: imprintSuffixes,
}
export function replaceable(it) {
  if (!it || it.empty) return []
  const main = Object.keys(it.stats)[0]
  return Object.keys(affixes).flatMap((field) => {
    const key = affixes[field].find(([name]) => it[field] === name)?.[1]
    return key && key !== main && key in it.stats && (!it.reforged || it.reforged.field === field)
      ? [{ field, key }]
      : []
  })
}
export const reforgeCost = (it) => [18 + 2 * it.tier + 8 * (it.reforged?.times || 0), 2 + it.quality]
export function replacements(it, field) {
  const old = replaceable(it).find((o) => o.field === field)
  if (!old) return []
  return affixes[field]
    .filter(([, k]) => !(k in it.stats))
    .map(([name, key]) => {
      const stats = {}
      const rolls = { ...it.rolls }
      const previous = rolls[old.key]
      if (previous) {
        delete rolls[old.key]
        rolls[key] = rollRange(bonusAmount(key, it.quality, it.tier), previous.percentile, previous.greater)
      }
      // Retain stat order so future upgrades still affect the same affix.
      for (const [k, value] of Object.entries(it.stats)) {
        if (k === old.key) {
          const ranks = Object.keys(stats).length === 1 ? Math.floor(it.rank / 2) : 0
          stats[key] =
            (rolls[key]?.value ?? bonusAmount(key, it.quality, it.tier)) + ranks * (key === 'hp' ? 6 : 1)
        } else stats[k] = value
      }
      const next = {
        ...it,
        [field]: name,
        rolls,
        stats,
        reforged: { field, key, times: (it.reforged?.times || 0) + 1 },
      }
      if (!it.suit && !it.relic && !it.bossKey && it.worldItem == null && it.birthright == null) {
        const label = field === 'prefix' ? it.prefix + ' ' : ' of ' + it.suffix
        if (field === 'prefix' && it.name.startsWith(label))
          next.name = name + ' ' + it.name.slice(label.length)
        if (field === 'suffix' && it.name.endsWith(label))
          next.name = it.name.slice(0, -label.length) + ' of ' + name
      }
      return next
    })
}
export function reforge(g, owner, id, field, key) {
  if (!here(g, 'forge') || ![g].includes(owner) || !owner) return false
  const it = owner.gear.find((v) => v.id === id)
  if (!it || it.locked || it.empty) return false
  const next = replacements(it, field).find((it) => it.reforged.key === key)
  const [gold, gems] = reforgeCost(it)
  if (!next || !canSpend(g, gold) || g.gems < gems) return false
  g.gold -= gold
  g.gems -= gems
  Object.assign(it, next)
  return true
}
// Idle makes at most one first-time change per hero and forge visit.
export function bestReplacement(g, owner) {
  let best
  for (const it of owner.gear) {
    if (it.locked || it.empty || it.reforged) continue
    const [gold, gems] = reforgeCost(it)
    if (!canSpend(g, gold) || g.gems < gems) continue
    for (const { field } of replaceable(it))
      for (const next of replacements(it, field)) {
        const delta = valueAt(owner, next, it.slot)
        if (delta > (best?.delta ?? 3)) best = { id: it.id, field, key: next.reforged.key, delta }
      }
  }
  return best
}

// A learned power replaces exactly the suffix of an equipped Rare.
// Preserve the item ID so a saved loadout can still find the host.
export const imprintPrice = [48, 8]
export function imprintOptions(g, it) {
  const lost = imprintSuffix(it)
  if (!lost || it.locked) return []
  return g.recipes
    .filter(
      (k) => relics[k] && accepts(it, relics[k][1]) && (!relics[k][4] || relics[k][4] === g.archetype),
    )
    .map((key) => ({ key, lost }))
}
export function imprint(g, slot, key) {
  if (!here(g, 'forge') || g.idle || !canSpend(g, imprintPrice[0]) || g.gems < imprintPrice[1]) return false
  const it = g.gear[slot]
  const match = imprintOptions(g, it).find((o) => o.key === key)
  if (!match) return false
  const original = it.name
  delete it.stats[match.lost]
  delete it.rolls[match.lost]
  delete it.suffix
  it.relic = key
  it.imprinted = original
  it.requires = relics[key][4] || it.requires
  it.name = 'Echo of ' + relics[key][0]
  g.gold -= imprintPrice[0]
  g.gems -= imprintPrice[1]
  return true
}
