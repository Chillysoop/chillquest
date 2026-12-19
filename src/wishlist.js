import { imprintMark } from './class-relics.js'
import { accepts, suffixes, suitSlot, giftMarks } from './equipment.js'
import { infusionMark } from './drops.js'

// Campaign-wide by design. A gear pin describes an effect, never a world target
// or an item ID. Both heroes see the same matches after changing the leader.
export const pinLimit = 3
export function signature(it) {
  return !!(it.signature || it.bossTrait)
}
export const imprintSuffixes = [...suffixes, ['Barbs', 'bleed'], ['Venom', 'venom'], ['Dusk', 'void']]
export function imprintSuffix(it) {
  if (!it || it.empty || it.quality !== 2 || it.relic || it.suit || it.faction || signature(it)) return
  if (it.reforged?.field === 'prefix') return
  const key = imprintSuffixes.find(([name]) => name === it.suffix)?.[1]
  return key && it.rolls?.[key] && key in it.stats ? key : undefined
}
export function fitsRecipe(it, slot, type) {
  return !!imprintSuffix(it) && accepts(it, slot) && (!type || !it.requires || type === it.requires)
}
// Potential mark sources are discoverable even before their required
// skill or trigger is available. A bonus to elemental damage is not a source.
const relicMarks = {
  ...imprintMark,
  thorns: 'venom',
  venomheart: 'venom',
  spore: 'venom',
  bloodthorn: 'bleed',
  bloodletter: 'bleed',
  hoarfrost: 'chill',
}
const inherited = {
  1: ['venom'],
  4: ['void'],
  5: ['chill'],
  6: ['bleed'],
  7: ['venom'],
  8: ['void', 'chill'],
}
export function matchesPin(pin, it) {
  if (!it || it.empty) return false
  const { kind, key, slot, type } = pin
  switch (kind) {
    case 'mark':
      return (
        giftMarks[it.gift?.key] === key ||
        infusionMark(it.infusion) === key ||
        relicMarks[it.relic] === key ||
        !!inherited[it.birthright]?.includes(key)
      )
    case 'gift':
      return it.gift?.key === key
    case 'set':
      return it.suit === key && suitSlot(it.slot) === slot
    case 'recipe':
      return fitsRecipe(it, slot, type)
    case 'stat':
      return !!it.rolls?.[key]
    case 'bossTrait':
    case 'infusion':
    case 'relic':
      return it[kind] === key
    default:
      return false
  }
}
export function pinReason(g, it) {
  return g.lootPins?.find((pin) => matchesPin(pin, it))?.label || ''
}
export function pinned(g, pin) {
  return !!g.lootPins?.some((p) => p.kind === pin.kind && p.key === pin.key && p.slot === pin.slot)
}
export function pinEffect(g, pin) {
  if (!pin || !pin.label || pinned(g, pin) || g.lootPins?.length >= pinLimit) return false
  ;(g.lootPins ??= []).push({ ...pin })
  return true
}
export function removePin(g, index) {
  if (!Number.isInteger(index) || !g.lootPins?.[index]) return false
  g.lootPins.splice(index, 1)
  return true
}
