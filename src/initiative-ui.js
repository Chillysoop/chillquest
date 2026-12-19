import { currentDetour, enabled, priorities } from './initiative.js'
import { memory } from './atlas.js'
import { html } from './tactics.js'
export function detourLink(g, btn) {
  const d = currentDetour(g)
  const count = priorities.filter(([k]) => enabled(g, k)).length
  return `<div class="detourLink">${btn('detours', 'Detours · ' + count + '/4', 0, 'mini')}${d ? '<span>' + html(d.label) + '</span>' : ''}</div>`
}
export function roadClock(g, d) {
  const b = memory(g)
  const q = b?.event
  if (d.key === 'star' && q && !q.ended) return Math.max(0, 3 - (q.time || 0)).toFixed(1) + ' s'
  if (d.key === 'rescue' && b?.traffic?.trade === 'danger')
    return Math.ceil(Math.max(0, b.traffic.until - g.seconds)) + ' s'
  return ''
}
export function detourView(g, ico, btn) {
  const d = currentDetour(g)
  const hold = g.manual
    ? 'Manual combat'
    : g.explore.pin
      ? 'Following a pin'
      : g.explore.retreat
        ? 'Retreating'
        : null
  const status = hold
    ? 'On hold'
    : d
      ? g.phase === 'fight'
        ? 'In combat'
        : 'On the way'
      : 'While wandering'
  const detail = hold
    ? 'Your orders take priority.'
    : d
      ? d.why
      : 'Your hero will consider short detours, then return to the trail.'
  const color = ['#ffbc75', '#c39aff', '#95e7b0', '#83ccff']
  return `<div class="detourPage">
  <div class="detourNow"><div class="detourStamp">${ico('map')}</div><div><small>${status}</small>
  <h3>${html(hold || d?.label || 'Watch the road')}</h3><p>${html(detail)}</p></div>
  ${d && !hold && !g.enemies.length && g.phase === 'walk' ? btn('passDetour', 'Skip once', 0, 'mini') : ''}</div>
  <div class="detourList">${priorities
    .map(([key, icon, title, desc], i) => {
      const on = enabled(g, key)
      return `<button type="button" data-act="preference" data-id="${i}" class="detourChoice" style="--ink:${color[i]}" role="switch" aria-label="${title}" aria-checked="${on}">
    <span class="choiceBadge">${ico(icon)}</span><span><strong>${title}</strong><span>${desc}</span></span>
    <span class="switchEnd"><i></i>${on ? 'On' : 'Off'}</span></button>`
    })
    .join('')}</div>
  <div class="detourReserve"><div><strong>Minimum potions</strong><p>Before a rescue or siege</p></div><div class="reserveButtons">${[0, 1, 2, 3].map((k) => btn('roadReserve', k ? '' + k : 'Any', k, 'mini ' + ((g.priorities?.reserve || 0) === k ? 'goldbtn' : ''))).join('')}</div></div>
  <p class="detourHelp">Wander + Auto only. Pins, jobs and retreats come first. Your hero can still pass up dangerous fights and distant events.</p>
  <div class="footline"><span>Saved with this campaign</span>${btn('backToMap', 'Back to map', 0, 'goldbtn')}</div></div>`
}
