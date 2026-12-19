// A plan is a preference. Combat and payout read only the contract snapshot.
export const trials = [
  { bit: 1, name: 'Tempo', rule: 'Switch between basic hits and attack skills within 3s.', aspects: [3, 0] },
  { bit: 2, name: 'Catalyst', rule: 'Trigger a damage reaction on an enemy.', aspects: [2, 1] },
  { bit: 4, name: 'Bastion', rule: 'Land a direct hit while shielded.', aspects: [5, 4] },
]
export const selections = mask => trials.filter(t => t.bit & mask)
export const record = (g, mask) => g.trialDepths?.[mask] || 0
export const trialName = mask => selections(mask).map(t => t.name).join(' + ')
export function eligibleTrial(g, mask) {
  if(g.ascension)return !!(g.cycle && g.contractsOpen && mask===g.ascension && mask>=1 && mask<=7)
  if (!(g.cycle > 1 && g.contractsOpen && Number.isInteger(mask) && mask >= 1 && mask <= 7)) return false
  if (mask === 7) return [3, 5, 6].every(pair => record(g, pair))
  const list = selections(mask)
  return list.length === 1 || list.every(t => record(g, t.bit))
}
export function focusPool(g, mask) {
  const active = selections(mask)
  // Mastering a pair links its inscription pools on later solo runs.
  if (active.length !== 1) return active
  return trials.filter(t => t.bit === mask || record(g, mask | t.bit) >= 6)
}
export const needsOverlap = (mask, depth) => depth >= 5 && (mask & (mask - 1)) !== 0
export const qualified = t => t.proved === t.mask && (!t.overlap || t.synced)
export function canFocus(g, mask, id) {
  return eligibleTrial(g, mask) && focusPool(g, mask).some(t =>
    record(g, t.bit) >= 1 && (id === t.aspects[0] || (record(g, t.bit) >= 4 && id === t.aspects[1])))
}
export function trialPlan(g, p, depth) {
  const trial = g.ascension || p.trial
  if (!eligibleTrial(g, trial)) return {}
  return { trial, focus: depth >= 2 && canFocus(g, trial, p.focus) ? p.focus : -1 }
}
export function beginTrial(c) {
  const mask = c.expedition.trial
  if (mask) c.trial = { mask, proved: 0, overlap: needsOverlap(mask,c.expedition.depth), synced: false, open: {}, swap: 0, call: 0 }
}
export function tickTrial(t, dt) {
  t.swap = Math.max(0, t.swap - dt)
  t.call = Math.max(0, t.call - dt)
  for (const {bit} of trials) if (t.open[bit]) t.open[bit] = Math.max(0, t.open[bit] - dt)
}
// The party shares openings. Secondary hits benefit without renewing them.
export function trialPower(t, source, reaction, ward, signal) {
  let factor = 1, changed = false, allOpen = true
  if (source != null && (t.mask & 1)) {
    changed = t.swap > 0 && t.basic !== (source === 0)
    t.basic = source === 0
    t.swap = 3
  }
  for (const {bit, name} of trials) {
    if (!(t.mask & bit)) continue
    const counter = source != null && (bit === 1 ? changed : bit === 2 ? reaction : ward > 0)
    if (counter) {
      if (!t.open[bit] && !t.call) {
        signal(name)
        t.call = 1.2
      }
      t.proved |= bit
      t.open[bit] = 4
    }
    if (!t.open[bit]) allOpen = false
    factor *= t.open[bit] ? 1.1 : 0.6
  }
  if (allOpen) t.synced = true
  return factor
}
export function settleTrial(g, c, it) {
  const t = c.trial
  if (!t || c.paid || t.result) return
  const {depth, focus} = c.expedition
  if (!qualified(t)) {
    t.result = 'Standard reward · ' + (t.proved === t.mask ? 'Guards did not overlap' : 'Missing ' + trialName(t.mask & ~t.proved))
    return
  }
  const best = record(g, t.mask), count = selections(t.mask).length
  ;(g.trialDepths ??= {})[t.mask] = Math.max(best, depth)
  const bonus = depth * count
  g.ore = (g.ore || 0) + bonus
  if (focus >= 0) it.aspect = focus
  const unlocked = count === 1 && (best === 0 || (best < 4 && depth >= 4))
  const linked = count === 2 && best < 6 && depth >= 6
  t.result = (depth > best ? 'New best' : 'Trial cleared') + ' · ' + trialName(t.mask) +
    ' · Depth ' + depth + ' · +' + bonus + ' ore' + (linked ? ' · Inscription pools linked' : unlocked ? ' · Inscription focus unlocked' : '')
}
export function trialHUD(t) {
  if (t.result) return qualified(t) ? 'Trial cleared' : 'Expedition complete'
  if (t.overlap && !t.synced) {
    const missing = selections(t.mask).filter(tier => !t.open[tier.bit])
    return 'Open together · ' + (missing.length === 1 ? 'Need ' + missing[0].name : missing.length + ' left')
  }
  return selections(t.mask).map(({bit,name}) =>
    t.open[bit] ? name + ' ' + Math.ceil(t.open[bit]) + 's' : (t.proved & bit ? '✓ ' : '') + name).join(' · ')
}

