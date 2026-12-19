import { hasFactions } from './participation.js'
import { packCapacity } from './equipment.js'
import {
  commission,
  contractStanding,
  factions,
  rank,
  ranks,
  standing,
  thresholds,
  eligible,
  relation,
  recipeCost,
} from './factions.js'
import { towns, found } from './settlements.js'
import { recordFor } from './contracts.js'
import { here } from './road.js'
import { decision } from './decisions.js'

// Small pixel pennants stay crisp at both journal and full-page sizes.
export function crest(t) {
  const mark = [
    '<path d="M17 10h2v13h-2zM15 12v10H7v-2h2v-2h2v-2h2v-2h1v-2zM21 13v9h7v-2h-2v-2h-2v-3h-2v-2zM6 24h24v2h-3v2H10v-2H8v-1H6z"/><path fill="currentColor" d="M11 30h5v1h4v-1h5v2h-5v1h-4v-1h-5z"/>',
    '<path d="M7 17h9v-2h13v5h-3v2h-4v4h3v2h2v2H10v-2h3v-2h2v-4h-4v-2H9v-1H7zM9 10h7v4H9zM12 13h2v3h-2zM23 8h2v3h-2zM20 11h2v2h-2zM26 10h2v2h-2z"/>',
    '<path d="M17 8h2v5h2v4h4v2h5v2h-5v2h-4v4h-2v5h-2v-5h-2v-4h-4v-2H6v-2h5v-2h4v-4h2zM9 11h3v3H9zM24 11h3v3h-3zM9 26h3v3H9zM24 26h3v3h-3z"/><path d="M16 18h4v4h-4z" fill="#604194"/>',
  ][t.region]
  return `<svg aria-hidden="true" class="crest" viewBox="0 0 36 44" shape-rendering="crispEdges" style="color:${factions[t.id].color}">
  <path fill="#100f1c" d="M2 2h32v29h-3v3h-3v3h-4v2h-3v2h-6v-2h-3v-2H8v-3H5v-3H2z"/>
  <path fill="currentColor" d="M4 3h28v27h-3v3h-4v3h-4v2h-6v-2h-4v-3H7v-3H4z"/>
  <path fill="#252338" d="M6 5h24v24h-3v3h-4v2h-3v2h-4v-2h-3v-2H9v-3H6z"/>
  <path fill="currentColor" opacity=".24" d="M6 6h12v30h-2v-2h-3v-2H9v-3H6z"/>
  <path fill="#ce964e" d="M0 1h36v4H0z"/><path fill="#ffe7a1" d="M1 1h34v2H1zM4 0h2v6H4zM30 0h2v6h-2z"/>
  <g fill="#ffedb8">${mark}</g></svg>`
}
export function guildLink(g, t) {
  if(!hasFactions(g))return ''
  const id = t.id,
    f = factions[id],
    known = found(g, t) || standing(g, id) > 0
  return `<button data-act="factions" data-id="${t.region}" class="guildLink" style="--crest:${f.color}">${crest(t)}<span><small>Factions · L</small><b>${known ? f.short : 'Settlement alliances'}</b></span><span>${eligible(g, id) ? 'Alliance offered' : known ? ranks[rank(g, id)] + ' · ' + standing(g, id) + '/100' : 'View standing'} ›</span></button>`
}
export function recipes(g, t, btn, money, ico, icons, stat) {
  const id = t.id,
    n = rank(g, id)
  if (n < 2) return ''
  const f = factions[id]
  return `<div class="guildRecipes" style="--crest:${f.color}"><div class="subhead">${f.short} recipes ${btn('factions', ranks[n], t.region, 'mini')}</div>
  ${f.goods
    .map(([name, slot, stats], i) => {
      if (!i || n < i + 1) return ''
      const [gold, gems] = recipeCost(g, id, i)
      return `<div class="recipeRow">${ico(icons[slot])}<div><strong>${name}</strong><small>${Object.entries(
        stats,
      )
        .map(([k, v]) => stat(k, v))
        .join(' · ')}</small></div>
    ${btn('guildCraft', g.bag.length >= packCapacity ? 'Pack full' : 'Forge ' + money(gold, gems), i, 'mini goldbtn', g.bag.length >= packCapacity || g.gold < gold || g.gems < gems)}</div>`
    })
    .join('')}</div>`
}
function roadThreat(g, f) {
  const h = g.reprisal?.cycle === g.cycle ? g.reprisal : null
  if (h?.defeated) return f.hunter + ' defeated. This band won’t hunt you again until the next journey.'
  if (h?.area != null)
    return (
      f.hunter + ' is stalking district ' + (h.area + 1) + '. Defeat the hunter for 60 gold and 5 crystals.'
    )
  return (
    f.enemy +
    ' will send ' +
    f.hunter +
    ' after about ' +
    Math.ceil(h?.left ?? 18) +
    ' m of open travel. Defeat the hunter for 60 gold and 5 crystals.'
  )
}
function allianceText(t) {
  const f = factions[t.id]
  return `<b>${f.benefit}</b> Your ${f.patrol} covers you on the main roads. Pay 20 less gold for this faction’s recipes. The ${factions[f.rival].short} charge 20 more for theirs.`
}
export function pledgeView(g, t, btn) {
  const f = factions[t.id]
  return `<section class="pledgeView" style="--crest:${f.color}">${crest(t)}<div class="eyebrow">Campaign alliance</div>
  <h3>Pledge to the ${f.short}?</h3>
  <p>${allianceText(t)}</p><p class="reprisal">${roadThreat(g, f)}</p>
  <p>Only one ally per campaign. This choice carries into the next chapter. You can still earn every rank, item and commission with the other two factions.</p>
  <div class="actions">${btn('factions', 'Go back', t.region)}${btn('pledge', 'Confirm alliance', t.region, 'goldbtn', !eligible(g, t.id))}</div></section>`
}

export function factionView(g, t, btn, ico, icons, stat) {
  const id = t.id,
    f = factions[id],
    points = standing(g, id),
    step = rank(g, id),
    seen = found(g, t)
  const state = relation(g, id),
    active = recordFor(g, t, commission),
    signed = g.alliance === id
  const canTravel =
    seen &&
    !decision(g) &&
    !g.deep &&
    !g.trip &&
    !g.outing &&
    !g.contract &&
    (g.town ? g.town.id === id && g.town.depart == null : g.phase === 'walk' && !g.hero.motion)
  const atBoard = canTravel && here(g, 'waypoint')
  const path =
    state === 'Rival'
      ? 'Rival · +20 gold per faction recipe'
      : signed
        ? 'Ally · −20 gold per faction recipe'
        : f.benefit
  const tabs = towns
    .map((other) => {
      const k = other.id,
        fk = factions[k]
      return `<button data-act="factions" data-id="${other.region}" aria-pressed="${k === id}" style="--crest:${fk.color}">${crest(other)}<span><b>${fk.short}</b><small>${relation(g, k) !== 'Independent' ? relation(g, k) : ranks[rank(g, k)]} · ${standing(g, k)}</small></span></button>`
    })
    .join('')
  const gain = contractStanding(g, id, commission)
  const work = active?.paid
    ? 'Completed this journey'
    : step < 1
      ? 'Reach Friendly to unlock'
      : !seen
        ? 'Find the settlement'
        : active
          ? 'Stage ' + (active.stage + 1) + ' of 4'
          : 'Available at the waypoint'
  return `<section class="factionView" style="--crest:${f.color}"><div class="guildTabs">${tabs}</div>
  <div class="guildHero">${crest(t)}<div><div class="eyebrow">${seen ? t.name : 'Settlement undiscovered'} · ${state}</div>
  <h3>${seen ? f.name : 'The ' + f.short}</h3><p>${f.story}</p></div></div>
  <div class="renownHead"><strong>${ranks[step]} · ${points}/100</strong><span>${step === 3 ? 'Highest rank' : thresholds[step + 1] - points + ' to ' + ranks[step + 1]}</span></div>
  <div class="renownTrack"><i style="width:${points}%"></i>${thresholds.map((n, i) => `<b class="${i <= step ? 'reached' : ''}" style="left:${n}%"></b>`).join('')}</div>
  <div class="guildSplit"><div>
  <div class="eyebrow">Standing rewards</div>
  ${f.goods
    .map(
      (
        [name, slot, stats],
        i,
      ) => `<div class="guildItem ${i >= step ? 'muted' : ''}">${ico(icons[slot])}<div>
  <small>${i < step ? '✓ ' : ''}${ranks[i + 1]} · ${thresholds[i + 1]} · ${['Market', 'Forge', 'Mythic forge'][i]}</small>
  <strong>${name}</strong><span>${Object.entries(stats)
    .map(([k, v]) => stat(k, v))
    .join(' · ')}</span></div></div>`,
    )
    .join('')}
  </div><div>
  <div class="eyebrow">Faction commission${gain && !active?.paid ? ' · +' + gain : ''}</div>
  <h4>${f.mission.name}</h4>
  <p>${f.mission.rule}</p>
  <p class="guildStatus">${work} · ${active?.paid ? 'Claimed' : 'Earn'} ${f.goods[2][0]}</p>
  ${canTravel && step >= 1 && !active?.paid ? btn(atBoard ? 'contract' : 'visitBoard', atBoard ? (active ? 'Resume commission' : 'Take commission') : 'Visit waypoint', atBoard ? commission : t.region, 'mini') : ''}
  </div></div>
  <div class="charter"><div><div class="eyebrow">${signed ? 'Your alliance' : g.alliance ? 'Trade terms' : 'Alliance · Honored'}</div>
  <p>${signed ? f.benefit + ' Your ' + f.patrol + ' covers the main roads. ' + path + '.' : g.alliance ? (state === 'Rival' ? path + '.' : 'Standard recipe prices. You can still earn all rewards.') : allianceText(t)}</p>
  ${signed ? '<p class="reprisal">' + roadThreat(g, f) + '</p>' : ''}
  </div>${!g.alliance ? btn('oath', step < 2 ? 'Requires 50' : !seen ? 'Find town' : g.enemies.length || g.phase === 'dead' ? 'After combat' : 'Review alliance', t.region, 'goldbtn', !eligible(g, id) || g.enemies.length || g.phase === 'dead') : ''}</div>
  <div class="footnote guildHelp">Trail quests +5 · Local jobs +15 · Town decisions +5 · Raid leaders +10 · Treasure +15 · Bounties +20 · Vaults +5 each, once per journey. Revered patrols deal 50% more damage. Only you can pledge.</div>
  <div class="actions">${btn('quests', 'Quest journal', 0, 'mini')}${btn('dismiss', 'Close', 0, 'mini')}</div></section>`
}
