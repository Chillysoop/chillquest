import { packCapacity } from './equipment.js'
import { pinLimit, pinReason, pinned } from './wishlist.js'
import { possessions, reliesOn, wishOptions, trayTotal, transferBlock, transferOptions } from './trade.js'
import { positions } from './equipment.js'
import { displayName } from './callings.js'
import { rating, relics, stones } from './loot.js'
import { reforgeCost } from './crafting.js'
import { goldValue } from './item-values.js'
import { stat, rarity, colors } from './game.js'
import { html } from './tactics.js'
import { here } from './road.js'

export function matchText(g, it) {
  const label = pinReason(g, it)
  return label
    ? '<small class="wishMatch">Pinned · ' + html(label) + ' · ' + html(reliesOn(g, it)) + '</small>'
    : ''
}
export function wishView(g, it, { btn, showItem }) {
  const pins = g.lootPins || []
  const options = wishOptions(g, it)
  const rows = pins.length ? possessions(g).filter((r) => pinReason(g, r.it)) : []
  const group = (label, pred) => {
    const buttons = options
      .map((option, i) => {
        if (!pred(option)) return ''
        const on = pinned(g, option)
        return btn(
          'wishAdd',
          (on ? '✓ ' : '+ ') + html(option.label),
          i,
          'mini',
          on || pins.length >= pinLimit,
        )
      })
      .join('')
    return buttons ? `<div class="wishGroup"><span>${html(label)}</span><div>${buttons}</div></div>` : ''
  }
  const sections = ['Pack', 'Held', 'Chest', 'Worn']
    .map((source) => {
      const list = rows.filter((row) => row.source === source)
      if (!list.length) return ''
      const openChest = here(g, 'stash')
      const hint = source === 'Chest' && !openChest ? ' · Visit a town chest to take gear' : ''
      return `<div class="wishSection"><div class="subhead">${source} · ${list.length}${hint}</div>
      ${list
        .map(({ it, owner }) => {
          const link =
            source === 'Pack'
              ? btn('wishPack', 'Compare', it.id, 'mini')
              : source === 'Held'
                ? btn('heldLoot', 'Inspect', it.id, 'mini')
                : source === 'Chest' && openChest
                  ? btn(
                      'wishTake',
                      g.bag.length >= packCapacity ? 'Pack full' : 'Take',
                      it.id,
                      'mini',
                      g.bag.length >= packCapacity,
                    )
                  : ''
          return '<div class="wishRow">' + showItem(it, owner || g) + link + '</div>'
        })
        .join('')}</div>`
    })
    .join('')
  return `<div class="wishHead"><div class="subhead">Loot pins · ${pins.length} / ${pinLimit}</div>${btn('wishBack', 'Back', 0, 'mini')}</div>
    <p>Watch for an effect on equipment. Matches stay visible through filters and safe from automatic sales. Pins never change drops or travel.</p>
    ${pins.map((pin, i) => '<div class="wishSaved"><b>' + html(pin.label) + '</b>' + btn('wishRemove', 'Unpin', i, 'mini') + '</div>').join('')}
    <div class="wishBoard">
      ${group(it?.name, (o) => !['mark', 'recipe'].includes(o.kind))}
      ${group('Gear that can apply or spread a mark', (o) => o.kind === 'mark')}
      ${group('Bases for learned imprints', (o) => o.kind === 'recipe')}
      <small>${pins.length >= pinLimit ? 'Unpin one effect to track another.' : 'Inspect a piece to pin its gift, roll, power or missing set pieces.'}</small>
    </div>
    ${sections || (pins.length ? '<p>No matches in your equipment, pack, held loot or chest yet.</p>' : '')}`
}

export function trayView(g, tray, { btn, money, showItem }) {
  if (!tray || !here(g, tray.counter)) return ''
  const sale = tray.counter === 'shop'
  const value = (n) => (sale ? money(n) : money(0, n))
  const count = tray.selected.size
  const payout = trayTotal(tray)
  const action = sale ? 'Sell' : 'Salvage'
  const free = packCapacity - g.bag.length - g.overflow.length + count
  const space = free > 0
    ? free + ' free pack slot' + (free === 1 ? '' : 's')
    : 'Pack full' + (free < 0 ? ' · ' + -free + ' held' : '') + ' · Use Store all at a town chest.'
  const rare = tray.rows.some(({it})=>it.quality===2 && tray.selected.has(it.id))
  return `<p>Only ordinary duplicates. The highest scoring spare for each class and slot stays with you.</p>
    <details class="itemFold" data-fold="safety"><summary>What stays safe?</summary>Upgrades, close tradeoffs, new techniques, locked items, saved builds, pins, recipe bases, Greater rolls and special finds. Storage stays untouched.</details>
    <div class="wishHead trayBar">
      <small>After review · ${space}</small>
      ${rare ? btn('trayKeepRare','Exclude Rare',0,'mini') : ''}
      ${btn('trayCancel', 'Cancel', 0, 'mini')}
      ${tray.rows.length ? btn('trayToggle', count ? 'Exclude all' : 'Include all', 0, 'mini') : ''}
      ${btn('trayCommit', 'Confirm · ' + action + ' ' + count + (count ? ' for ' + value(payout) : ''), 0, 'goldbtn', !count)}
    </div>
    ${
      tray.rows
        .map(({ it, kept, source, value: amount }) => {
          const selected = tray.selected.has(it.id)
          return `<section class="wishRow trayRow ${selected ? '' : 'skipped'}"><div>
        <small>${source} · ${positions[it.slot]} · ${it.requires ? displayName(it.requires) : 'All classes'}</small>
        <details data-fold="spare${it.id}"><summary><b style="color:${colors[it.quality]}">${html(it.name)}</b> · ${rarity[it.quality]} ${value(amount)}</summary>
        ${showItem(it)}
        <small>Base score ${rating(it).toFixed(1)} · Keeping ${html(kept.name)}${goldValue(kept)} (${rating(kept).toFixed(1)})</small>
        ${showItem(kept)}</details>
        </div>${btn('trayLine', selected ? 'Exclude' : 'Include', it.id, 'mini')}</section>`
        })
        .join('') || '<p>There are no unprotected duplicates in your pack or held loot.</p>'
    }`
}

export function transferView(g, slot, selected, { btn, money, showItem }) {
  const host = g.gear[slot]
  const reason = transferBlock(g, host)
  const options = transferOptions(g, slot)
  const row = options.find((r) => r.donor === selected?.donor && r.field === selected.field)
  let preview = ''
  if (row) {
    const { key, before, result, donor, field, regular } = row
    preview = `<div class="wishBoard transferProof"><div class="eyebrow">One permanent transfer · ${field}</div>
      <h3>${stat(before, host.stats[before])} → ${stat(key, result.stats[key])}</h3>
      <p>${before === key ? 'Current roll' : 'Normal reforge'} · ${stat(key, regular)}${before === key ? '' : ' for ' + money(...reforgeCost(host))}</p>
      <div class="eyebrow">Before · Tier ${host.tier} · Rank ${host.rank}</div>
      ${showItem(host)}
      <div class="wishSaved"><b>After transfer${host.stone != null ? ' · ' + stones[host.stone][0] + ' retained' : ''}</b></div>
      ${showItem(result)}
      <p>${html(relics[host.relic][3])} The power, other rolls, maker, trigger, rank and sockets stay unchanged.</p>
      <div class="eyebrow">Consumed · ${g.bag.includes(donor) ? 'Pack' : 'Held'} · Tier ${donor.tier}</div>
      ${showItem(donor)}
      <p>The entire donor is lost.${Object.values(donor.rolls).some((r) => r.greater) ? ' Its Greater bonus is lost too.' : ''} No gold or crystals are needed. Only this affix can be reforged afterward.</p>
      <div class="actions">${btn('transferCancel', 'Cancel', 0, 'mini')}${btn('transferCommit', 'Consume donor & transfer', donor.id, 'goldbtn')}</div></div>`
  }
  return `<div class="wishHead"><div class="subhead">${html(host.name)}${goldValue(host)} · ${positions[slot]}</div>${btn('transferCancel', 'Back to forge', 0, 'mini')}</div>
    ${preview}
    <p>${reason || 'Transfer once per relic. Bring an ordinary, unmodified piece for the same slot with a top-quarter prefix or suffix. Only rolls stronger than a normal reforge qualify. Greater bonuses cannot transfer. Locked, pinned and saved donors are excluded.'}</p>
    ${
      options
        .map(
          ({ donor, key, before, result }, i) => `<div class="wishRow"><div>
      <b>${html(donor.name)}${goldValue(donor)} · ${stat(key, donor.stats[key])}</b><small>${stat(before, host.stats[before])} → ${stat(key, result.stats[key])} on the relic</small>
      </div>${btn('transferPreview', 'Preview', i, 'mini')}</div>`,
        )
        .join('') || '<p>No eligible transfers in the pack or held loot.</p>'
    }`
}
