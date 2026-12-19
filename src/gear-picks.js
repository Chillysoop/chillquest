import { compareBuild } from './build-fit.js'
import { fits, relics, dormant } from './loot.js'
import { gifts, isRing, pieceCount, suits, giftLabel } from './equipment.js'
import { links, pairs } from './heirlooms.js'
import { setGifts } from './legacies.js'
import { mainArt, supportArt, techniques } from './techniques.js'
import { infusions } from './drops.js'

// Compare the two complete outfits. Only call a bonus lost when its last source goes away.
export function changes(who, it, slot) {
  const before = who.gear, old = before[slot], after = before.slice()
  after[slot] = it
  const lines = []
  const add = (up, name, note = '', key = '') => lines.push({ up, name, note, key })
  for (const suit of new Set([it.suit, old.suit].filter(Boolean))) {
    const a = pieceCount(before, suit), b = pieceCount(after, suit)
    for (const n of [4, 2]) {
      if ((a >= n) === (b >= n)) continue
      add(b >= n, suits[suit].name + ' · ' + n + ' pieces', n === 4 ? setGifts[suit] : '', 'set:' + suit + n)
    }
  }
  const prev = links(before), next = links(after)
  pairs.forEach(([, , name, text], i) => {
    if ((prev ^ next) & (1 << i)) add(!!(next & (1 << i)), name, text, 'pair:' + i)
  })
  for (const up of [true, false]) {
    const piece = up ? it : old, other = up ? before : after
    const key = piece.relic
    if (key && !other.some(v => v.relic === key)) {
      const inactive = dormant({...piece, slot}, who)
      add(up, relics[key][0], (inactive ? 'Conditional · ' : '') + relics[key][3], inactive ? '' : 'power:' + key)
    }
    const infusion = piece.infusion
    if (infusion != null && !other.some(v => v.infusion === infusion))
      add(up, infusions[infusion].title + ' infusion',infusions[infusion].effect)
    const gift = giftLabel(piece)
    if (gift && gift !== giftLabel(up ? old : it)) add(up, gift,gifts[piece.gift.key][1])
  }
  for (const find of [mainArt, supportArt]) {
    const a = find(who, before), b = find(who, after)
    if (a === b) continue
    if (b) add(true, techniques[b].name, 'Technique', 'art:' + b)
    if (a) add(false, techniques[a].name, 'Technique', 'art:' + a)
  }
  return lines
}

// Rank independently for each wearer. Only compare the best available hand per ring.
// A different play style is a reason to inspect gear even when the estimate falls.
export function shortlist(g) {
  const rows = []
  const loose = g.bag.concat(g.overflow)
  for (const [ally, who] of [g].entries()) {
    if (!who) continue
    const winners = new Map()
    for (const [index, it] of loose.entries()) {
      if (it.locked || it.empty || !fits(who, it)) continue
      let report, slot
      for (const k of isRing(it.slot) ? [it.slot, it.slot === 2 ? 10 : 2] : [it.slot]) {
        if (who.gear[k].locked) continue
        const fit = compareBuild(who, it, k)
        if (!report || fit.delta > report.delta) { report = fit; slot = k }
      }
      if (!report) continue
      const lines = changes(who, it, slot)
      const options = lines.filter(v => v.up && v.key)
      const held = index >= g.bag.length
      const row = { it, index, held, who, ally, slot, report, options, best: false }
      function offer(key) {
        const old = winners.get(key)
        if (!old || report.delta > old.report.delta || (report.delta === old.report.delta && old.held && !held))
          winners.set(key, row)
      }
      if (report.delta > .001) offer('slot:' + slot)
      for (const v of options) offer(v.key)
    }
    for (const row of new Set(winners.values())) {
      row.best = winners.get('slot:' + row.slot) === row
      rows.push(row)
    }
  }
  return rows.sort((a,b) => Number(b.best)-Number(a.best) || b.report.delta-a.report.delta)
}

export function changesPlay(who, it) {
  if (!fits(who,it)) return false
  return (isRing(it.slot) ? [2,10] : [it.slot]).some(slot =>
    compareBuild(who,it,slot).sidegrade || changes(who,it,slot).some(v => v.up && v.key))
}

