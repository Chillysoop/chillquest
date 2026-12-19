import { factions } from './factions.js'
import { found, gateAt, towns } from './settlements.js'
import { commerce, control } from './living.js'
import { canPin, placePin } from './scout.js'
import { decision } from './decisions.js'

const tracked = (g, t) => t && found(g, t) && g.rivals?.[t.id]?.state === 'raid'
export function markRaid(g, index) {
  const t = towns[index]
  if (!tracked(g, t) || !canPin(g) || decision(g) || g.contract) return false
  const p = gateAt(t.area, g.worldSeed)
  // Pin outside the gate. Never warp to the settlement or clear the battlefield.
  return placePin(g, { x: p.x, z: p.z + 4 })
}
export function marketNews(g, t) {
  const value = commerce(g, t.id),
    guild = control(g, t.id)
  if (value < 0)
    return `<div class="roadWarning">The road is under siege. Defeat ${g.rivals[t.id].name} outside the gate to restore market discounts.</div>`
  if (!guild) return ''
  return `<div class="roadWarning tradeNews">${factions[guild].short} controls the road. ${value ? 'Market discount of at least ' + value + '%.' : 'Only their allies receive a market discount.'}</div>`
}
export function news(g, btn, ico) {
  if (!Number.isInteger(g.worldSeed)) return ''
  const now = g.atlas[g.area]?.traffic
  const rivalList = towns
    .map((t, i) => {
      const r = g.rivals?.[t.id]
      if (!r) return ''
      const status = r.state,
        visible = found(g, t),
        place = visible ? t.name : 'an undiscovered settlement'
      const state = { slain: 'Defeated', marching: 'On the march', raid: 'Siege', fighting: 'In combat' }[
        status
      ]
      const claim =
        status === 'slain'
          ? 'Bounty collected. This captain will never return.'
          : status === 'marching'
            ? 'Moving against ' + place + ' · ' + Math.ceil(Math.max(0, r.returns - g.seconds)) + 's'
            : status === 'raid'
              ? 'Attacking ' + place + '. Market discounts suspended.'
              : r.rank === 1
                ? 'Stun or root during smoke. Set Control to Stop escapes in Tactics.'
                : 'Bring a different damage type to break through.'
      const pin = tracked(g, t) && canPin(g) && !g.contract && !decision(g)
      return `<article class="nemesis ${status}"><div class="sealBadge">${ico(status === 'slain' ? 'shield' : 'attack')}<strong>${r.rank}</strong></div>
  <div><small>${state} · ${r.band}</small>
  <h4>${r.name}</h4>
  <p>${claim}</p>
  ${r.scar ? '<p>Resists ' + r.scar + ' · 28% less damage</p>' : ''}
  <small>${r.encounters} encounter${r.encounters === 1 ? '' : 's'} · ${r.escapes} escaped · ${r.victories} won</small>
  </div><div class="roadReward">${status === 'slain' ? '✓ Claimed' : 25 + 15 * r.rank + ' gold + Epic gear'}
  ${pin ? btn('defendRoad', 'Pin gate road', i, 'mini goldbtn') : status === 'raid' && g.town && visible ? '<p>Leave by the gate to defend the road.</p>' : ''}</div></article>`
    })
    .join('')
  const delivery = now?.spotted
    ? {
        danger: 'Ambush · ' + Math.ceil(Math.max(0, now.until - g.seconds)) + 's to save the cargo',
        journey: 'Raiders closing in',
        lost: 'Cargo lost',
        saved: 'Safe · Approach to trade',
        selling: 'Trading · 25% off',
        leaving: 'Safe passage',
        delivered: 'Delivery complete',
      }[now.trade]
    : ''
  const title = now?.seen
    ? now.winner
      ? factions[now.winner].short + ' holds the road'
      : 'Patrols fighting for control'
    : 'No patrol in sight'
  return `<div class="roadNews"><div class="subhead">Road news <span>World ${g.worldSeed}</span></div>
 <div class="dispatch"><div>${ico('shop')}<span>${delivery ? '<b>' + now.merchant.name + '’s caravan</b>' + delivery : '<b>Traveling merchants</b>Look for striped wagons.'}</span></div>
 <div>${ico('shield')}<span><b>${title}</b>${now?.winner && now.seen ? 'Friendly patrols fire on nearby enemies.' : 'Standing and alliances help patrols win.'}</span></div></div>
 ${rivalList ? '<div class="rivalTitle">Nemeses</div>' + rivalList : ''}</div>`
}
