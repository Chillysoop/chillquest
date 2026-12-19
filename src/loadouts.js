import { packCapacity } from './equipment.js'
import { blank, accepts, nameBase } from './equipment.js'
import { fits, rating, relics, improvesGear } from './loot.js'
import { pinReason, signature, fitsRecipe } from './wishlist.js'
import { here } from './road.js'
import { applyPlan } from './tactics.js'

// A loadout references physical items. Levels earned after saving stay unspent.
export const setsFor = (g) => g.loadouts?.[g.archetype] || []
export function saveSet(g, index) {
  if (![0, 1].includes(index) || g.gear.every((it) => it.empty)) return false
  g.loadouts ??= {}
  const sets = (g.loadouts[g.archetype] ??= [])
  sets[index] = {
    ids: g.gear.map((it) => (it.empty ? null : it.id)),
    names: g.gear.map((it) => it.name),
    tactic: g.tactic,
    preset: JSON.parse(JSON.stringify(g.plans[g.tactic])), 
    build: g.build.map((b) => ({ ...b })),
    weaponArt: !!g.weaponArt, supportArt: g.supportArt || '',
    specs: { ...g.specs },
    passives: [...(g.passives || [])],
    discipline: g.discipline ? { ...g.discipline } : null,
    traits: [...(g.traits || [])],
    slots: [...g.slots],
    spent: g.level - 1 - g.points,
  }
  return true
}
export function reserved(g) {
  const keep = new Set()
  for (const who of [g])
    for (const list of Object.values(who?.loadouts || {}))
      for (const entry of list) for (const id of entry?.ids || []) keep.add(id)
  return keep
}
function locate(g, id, slot) {
  if (id == null) return { it: blank(slot) }
  const worn = g.gear.find((it) => it.id === id)
  if (worn) return { it: worn }
  for (const list of [g.bag, g.overflow, g.storage]) {
    const index = list.findIndex((it) => it.id === id)
    if (index < 0) continue
    if (list === g.storage && !here(g, 'stash')) return { error: 'Visit a town vault' }
    return { list, index, it: list[index] }
  }
  return { error: 'Missing item' }
}
export function inspectSet(g, index) {
  const set = setsFor(g)[index]
  if (!set) return { error: 'Empty loadout' }
  // An older preset had no opinion about slots added after it was saved.
  const slots = g.gear.map((it, i) => i < set.ids.length ? locate(g, set.ids[i], i) : { it })
  const missing = slots.findIndex((s, i) => s.error || !accepts(s.it, i) || !fits(g, s.it))
  const error =
    missing >= 0
      ? (slots[missing].error || 'Incompatible') + ' · ' + set.names[missing]
      : g.phase !== 'dead' && (g.enemies.length || g.hero.hp <= 0)
        ? 'Restore between battles'
        : set.spent > g.level - 1
          ? 'Level too low'
          : ''
  return { set, slots, error }
}
export function restoreSet(g, index) {
  const { set, slots, error } = inspectSet(g, index)
  if (g.idle || error) return false
  const desired = new Set(slots.filter((s) => !s.it.empty).map((s) => s.it.id))
  if (desired.size !== slots.filter((s) => !s.it.empty).length) return false
  const spare = g.gear.filter((it) => !it.empty && !desired.has(it.id))
  // Fill holes in the original containers first. Unused empty slots go
  // back to the pack or overflow. Rings may exchange hands without a copy.
  for (const { list, index } of slots.filter((s) => s.list).sort((a, b) => b.index - a.index)) {
    if (spare.length) list[index] = spare.shift()
    else list.splice(index, 1)
  }
  for (const it of spare) (g.bag.length < packCapacity ? g.bag : g.overflow).unshift(it)
  g.gear = slots.map(({ it }, i) => {
    it.slot = i
    return it
  })
  delete g.hero.resonance
  g.build = set.build.map((b) => ({ ...b }))
  g.discipline = set.discipline ? { ...set.discipline } : null
  g.weaponArt=!!set.weaponArt
  g.supportArt=set.supportArt||''
  g.specs = { ...set.specs }
  g.passives = [...(set.passives || [])]
  g.traits = [...set.traits]
  g.slots = [...set.slots]
  g.points = g.level - 1 - set.spent
  if(set.preset) g.plans[set.tactic]=JSON.parse(JSON.stringify(set.preset))
  applyPlan(g, set.tactic)
  return true
}

// Only carried, unmodified base gear can be consumed. A changed name is also
// significant because several early quest prizes have no separate prize flag.
export function ordinary(it) {
  return !it.empty && !it.legacy && !it.locked && !it.hunted && !it.relic && !it.suit &&
    !signature(it) && !it.bossKey && !it.faction && it.worldItem == null &&
    it.birthright == null && it.aspect == null && it.stone == null &&
    it.infusion == null && !it.rank && !it.temper && !it.enchant &&
    !it.fittedWeight && !it.reforged && !it.transferred && it.sourceKeeper == null &&
    it.name === nameBase({ ...it }, it.requires)
}
const spareKey = (it) => (it.requires || 'any') + it.slot
export function duplicates(g) {
  const keep = reserved(g),
    best = new Map()
  const loose = [...g.bag, ...g.overflow]
  const members = [g].filter(Boolean)
  for (const it of loose) {
    const key = spareKey(it)
    if (!best.has(key) || rating(it) > rating(best.get(key))) best.set(key, it)
  }
  for (const it of best.values()) keep.add(it.id)
  return loose
    .filter((it) => !keep.has(it.id) && it.quality <= 2 && ordinary(it) &&
      !pinReason(g, it) && it.id !== g.review?.item && it.id !== g.keepsake?.id &&
      !Object.values(it.rolls || {}).some((roll) => roll.greater) &&
      !members.some(who => improvesGear(who, it)) &&
      !g.recipes?.some((key) => relics[key] && fitsRecipe(it, relics[key][1], relics[key][4])))
    .map((it) => ({ it, kept: best.get(spareKey(it)) }))
}
// Manual duplicate review never consults or overrides the Idle trade switch.
export function surplus(g) {
  return g.keepLoot ? [] : duplicates(g).map(({ it }) => it)
}
