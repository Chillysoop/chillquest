import { aspects } from './paths.js'
import { trials, selections, record, trialName, eligibleTrial, canFocus, focusPool, needsOverlap } from './trials.js'

const best = (g, mask) => record(g, mask) === 10 ? '★ Depth 10' : record(g, mask) ? 'Best depth ' + record(g, mask) : 'Uncleared'
const summary = 'Each guard reduces your damage by 40%. Counter it to deal 10% extra damage for 4s instead.'
const goal = (mask,depth) => needsOverlap(mask,depth) ? 'Have all guards open at the same time at least once.' : 'Open each guard at least once.'
const unlocks = 'Complete a solo Ascension expedition for the first inscription, then reach depth 4 for the second. From depth 5, combined guards must open together. Depth 6 links a pair’s inscriptions for future solo runs.'
function ascensionGuide(g) {
  return '<div class="techNote"><b>Ascension · '+trialName(g.ascension)+'</b><br>Enemies hit harder. Guards activate at level 4. '+summary+'<br>'+selections(g.ascension).map(t=>t.rule).join(' ')+'</div>'
}
export function trialSummary(p) {
  if (!p.trial) return ''
  return '<span>' + trialName(p.trial) + ' · ' + (p.focus >= 0 ? aspects[p.focus][0] : p.depth >= 2 ? 'Random inscription' : 'No focus') + '</span>'
}
function card(act, id, title, text, selected, locked) {
  return '<button type="button" class="capcard" data-act="' + act + '" data-id="' + id +
    '" aria-pressed="' + selected + '"' + (locked ? ' disabled' : '') + '><b>' +
    (selected ? '◆ ' : '') + title + '</b>' + text + '</button>'
}
export function trialControls(g, p) {
  if (!((g.cycle > 1 || g.ascension) && g.contractsOpen)) return ''
  const mask = p.trial || 0
  const options = g.ascension ? selections(mask).map(t=>'<p><b>'+t.name+' · </b>'+t.rule+'</p>').join('') : trials.map(t => {
    const next = mask ^ t.bit, locked = next && !eligibleTrial(g, next)
    return card('trial', next, t.name, t.rule + ' <small>' + best(g, t.bit) +
      (locked ? next === 7 ? ' · Clear all pairs' : ' · Clear both alone' : '') + '</small>', !!(mask & t.bit), locked)
  }).join('')
  const focus = focusPool(g,mask).flatMap(t => t.aspects.map((id, i) =>
    card('trialFocus', id, aspects[id][0], canFocus(g, mask, id) ? aspects[id][1] :
      t.name + ' alone · Depth ' + (i ? 4 : 1), p.focus === id, !canFocus(g, mask, id)))).join('')
  return `<section class="powerPane trials"><h3>Ascension · ${mask ? best(g,mask) : 'Off'}</h3>
    <div class="trialGrid">${g.ascension ? '' : card('trial',0,'Standard','No guards or extra risk.', !mask, false)}${options}</div>
    ${mask ? `<p>${summary} <b>${goal(mask,p.depth)}</b> Finish the vault to earn credit. Miss the goal and keep the standard reward.</p><p><b>${trialName(mask)}</b> · Risk +${selections(mask).length} · Bonus ${p.depth * selections(mask).length} ore</p>
    ${p.depth >= 2 ? '<h3>Inscription on success</h3><div class="trialGrid">' +
      card('trialFocus', -1, 'Random', 'Any inscription.', p.focus === -1, false) + focus + '</div>' :
      '<p>Inscription focus applies from depth 2.</p>'}` : ''}
    <details><summary>Ascension progression</summary><p>${unlocks}</p></details></section>`
}
export function trialJournal(g) {
  if (g.ascension && !g.contractsOpen) return ascensionGuide(g)
  if (!((g.cycle > 1 || g.ascension) && g.contractsOpen)) return ''
  const active = g.contract?.trial
  const list = [1,2,4,3,5,6,7].filter(m => eligibleTrial(g,m)).map(mask => {
    const solo = trials.find(t => t.bit === mask)
    const bonus = solo ? solo.aspects.map((id,i) => (canFocus(g, mask, id) ? '✓ ' : 'Depth ' + (i ? 4 : 1) + ' · ') + aspects[id][0]).join(' / ') : ''
    return '<p><b>' + trialName(mask) + '</b> · ' + best(g,mask) +
      (solo ? '<br>' + solo.rule + '<br>' + bonus : selections(mask).length === 2 && record(g,mask) >= 6 ? ' · Inscriptions linked' : '') + '</p>'
  }).join('')
  return (g.ascension ? ascensionGuide(g) : '') + (active ? '<div class="techNote">' + (active.result || (active.overlap && active.synced ? '✓ Guards opened together.' : goal(active.mask,g.contract.expedition.depth)) + '<br>' + selections(active.mask).map(t =>
    '<b>' + (active.proved & t.bit ? '✓ ' : '') + t.name + '</b> · ' + t.rule).join('<br>')) + '</div>' : '') +
    '<details class="journalFold trials"><summary>Ascension · Records</summary><p>Expeditions use your Ascension rules at cave and dungeon entrances.</p><p>' +
    summary + '</p><p>' + unlocks + '</p>' + list + '</details>'
}
