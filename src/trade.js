import { changesPlay } from './gear-picks.js'
import { fits, relics } from './loot.js'
import { displayName } from './callings.js'
import { duplicates, ordinary, reserved } from './loadouts.js'
import { replaceable, replacements } from './crafting.js'
import { accepts, gifts, positions, suits, suitSlot, bonusAmount, rollRange } from './equipment.js'
import { traitText } from './bosses.js'
import { infusions } from './drops.js'
import { pinReason } from './wishlist.js'
import { here } from './road.js'
import { refillPack } from './town.js'
import { sell, salvage, recalc, statNames } from './game.js'

export function wishOptions(g, it) {
  const options = []
  if (it && !it.empty) {
    if (it.relic)
      options.push({
        kind: 'relic',
        key: it.relic,
        label: it.relic === 'thorns' ? 'Thornhide · Poison on ward absorption' : relics[it.relic][0],
      })
    if (it.bossTrait) options.push({ kind: 'bossTrait', key: it.bossTrait, label: traitText(it.bossTrait) })
    if (it.infusion != null)
      options.push({ kind: 'infusion', key: it.infusion, label: infusions[it.infusion].title + ' infusion' })
    if (it.gift) options.push({ kind: 'gift', key: it.gift.key, label: gifts[it.gift.key][0] })
    if (it.suit) {
      // Freeze the target slot. Finding it must not undo the protection it earned.
      const slots = suits[it.suit].slots
      for (const slot of slots) {
        if (g.gear.some((worn) => worn.suit === it.suit && suitSlot(worn.slot) === slot)) continue
        options.push({
          kind: 'set',
          key: it.suit,
          slot,
          label: suits[it.suit].name + ' · ' + positions[slot],
        })
      }
    }
    for (const key of Object.keys(it.rolls || {})) {
      options.push({ kind: 'stat', key, label: statNames[key] + ' roll' })
    }
  }
  for (const [key, name] of Object.entries({
    venom: 'Poison',
    chill: 'Chilled',
    bleed: 'Bleed',
    void: 'Void seal',
  }))
    options.push({ kind: 'mark', key, label: name + ' source' })
  for (const key of g.recipes) {
    const [name, slot, , , type] = relics[key]
    options.push({
      kind: 'recipe',
      key,
      slot,
      type,
      label: 'Rare ' + positions[slot].toLowerCase() + ' for ' + name,
    })
  }
  return options
}

export function possessions(g) {
  return [
    ...g.bag.map((it) => ({ it, source: 'Pack' })),
    ...g.overflow.map((it) => ({ it, source: 'Held' })),
    ...g.storage.map((it) => ({ it, source: 'Chest' })),
    ...[g]
      .filter(Boolean)
      .flatMap((owner) => owner.gear.filter((it) => !it.empty).map((it) => ({ it, source: 'Worn', owner }))),
  ]
}

export function reliesOn(g, it) {
  const wearers = [],
    planned = [],
    compatible = []
  for (const who of [g].filter(Boolean)) {
    if (fits(who, it)) compatible.push(who.heroName)
    if (who.gear.some((v) => v.id === it.id)) wearers.push(who.heroName)
    for (const [kind, sets] of Object.entries(who.loadouts || {})) {
      sets.forEach((set, i) => {
        if (set?.ids.includes(it.id))
          planned.push(who.heroName + ' · ' + displayName(kind) + ' loadout ' + (i + 1))
      })
    }
  }
  if (planned.length || wearers.length)
    return [...wearers.map((name) => 'Worn by ' + name), ...planned].join(' · ')
  return compatible.length ? 'Fits ' + compatible.join(' or ') : displayName(it.requires)+' only'
}

// The tray exists only while the merchant/forge window is open. Revalidate
// identities and values at commit so a stale preview can't consume new items.
const service = (g) => (here(g, 'shop') ? 'shop' : here(g, 'forge') ? 'forge' : null)
export function openTray(g) {
  const counter = service(g)
  if (!counter) return null
  const held = new Set(g.overflow.map((it) => it.id))
  const owners = [g].filter(Boolean)
  const rows = duplicates(g).filter(({it})=>!owners.some(who=>changesPlay(who,it))).map(({ it, kept }) => ({
    it,
    kept,
    source: held.has(it.id) ? 'Held' : 'Pack',
    value: counter === 'shop' ? sell(it) : salvage(it),
  }))
  return { counter, rows, selected: new Set(rows.map(({ it }) => it.id)) }
}
export function trayTotal(tray) {
  return tray.rows.reduce((n, row) => n + (tray.selected.has(row.it.id) ? row.value : 0), 0)
}
export function commitTray(g, tray) {
  if (!tray?.selected.size || tray.counter !== service(g)) return false
  const current = new Map(openTray(g).rows.map((row) => [row.it.id, row]))
  const selected = tray.rows.filter((row) => tray.selected.has(row.it.id))
  if (
    selected.length !== tray.selected.size ||
    selected.some(({ it, kept, value }) => current.get(it.id)?.it !== it || current.get(it.id).kept !== kept || current.get(it.id).value !== value)
  )
    return false
  const total = trayTotal(tray)
  for (const items of [g.bag, g.overflow]) {
    for (let i = items.length - 1; i >= 0; i--) {
      if (tray.selected.has(items[i].id)) items.splice(i, 1)
    }
  }
  if (tray.counter === 'shop') g.gold += total
  else g.gems += total
  refillPack(g)
  tray.selected.clear()
  return true
}

export function transferBlock(g, it, keep = reserved(g)) {
  if (!it?.relic) return 'Equip a named relic first.'
  if (it.transferred) return 'This relic has already received a roll.'
  if (it.locked || keep.has(it.id)) return 'Unlock this relic or remove it from saved loadouts first.'
  if (!replaceable(it).some(({ key }) => it.rolls?.[key] && !it.rolls[key].greater))
    return 'No ordinary prefix or suffix can be replaced.'
  return ''
}

// Use the destination's legal affix family, budget, ranks and range. A donor
// can change a stat AND its roll quality. Reforging can change only its type.
export function transferOptions(g, slot) {
  if (!here(g, 'forge')) return []
  const host = g.gear[slot],
    keep = reserved(g)
  if (transferBlock(g, host, keep)) return []
  const options = []
  for (const { field, key: before } of replaceable(host)) {
    const old = host.rolls?.[before]
    if (!old || old.greater) continue
    const swaps = replacements(host, field)
    for (const donor of [...g.bag, ...g.overflow]) {
      if (
        !accepts(donor, slot) ||
        !ordinary(donor) ||
        keep.has(donor.id) ||
        pinReason(g, donor) ||
        donor.id === g.keepsake?.id ||
        donor.id === g.review?.item
      )
        continue
      const key = replaceable(donor).find((v) => v.field === field)?.key
      const roll = donor.rolls?.[key]
      if (!roll || !(roll.percentile >= 0.75 && roll.percentile <= 1 && roll.percentile > old.percentile))
        continue
      const base = key === before ? host : swaps.find((it) => it.reforged.key === key)
      if (!base) continue
      const next = rollRange(bonusAmount(key, host.quality, host.tier), roll.percentile)
      const delta = next.value - base.rolls[key].value
      if (delta <= 0) continue
      const result = {
        ...base,
        rolls: { ...base.rolls, [key]: next },
        stats: { ...base.stats, [key]: base.stats[key] + delta },
        transferred: { key, donor: donor.name },
        reforged: { key, field, times: (host.reforged?.times || 0) + 1 },
      }
      options.push({ donor, field, key, before, host, result, regular: base.stats[key] })
    }
  }
  return options
}
export function commitTransfer(g, slot, choice) {
  if (!choice || g.idle) return false
  const row = transferOptions(g, slot).find(
    (v) =>
      v.host === choice.host &&
      v.donor === choice.donor &&
      v.key === choice.key &&
      v.field === choice.field &&
      v.result.stats[v.key] === choice.result.stats[choice.key],
  )
  if (!row) return false
  const bag = g.bag.includes(row.donor) ? g.bag : g.overflow
  bag.splice(bag.indexOf(row.donor), 1)
  Object.assign(row.host, row.result)
  refillPack(g)
  recalc(g)
  return true
}
