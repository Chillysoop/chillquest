import { trialControls, trialSummary } from './trial-ui.js'
import {
  dangers,
  depthBudget,
  dangerRule,
  routes,
  expeditionId,
  writId,
  families,
  itineraryFor,
  unlocked,
  waresByRoute,
} from './expeditions.js'
import {
  school,
  schoolsOfPower,
  capstone,
  temperInfo,
  temperTypes,
  birthrights,
  troves,
} from './legacies.js'
export function masteryPanel(g, btn, ico) {
  const classes = schoolsOfPower[g.archetype],
    active = school(g)
  const free = !g.idle && (!g.enemies.length || g.phase === 'dead')
  return `<div class="reactIntro"><div><strong>${g.heroName} · Class mastery</strong><p>${g.idle ? 'Idle chooses untrained paths for your active preset.' : !free ? 'Change your path between battles.' : 'Choose one school at level 5, then one capstone at level 9. Switching schools clears its capstone. Each loadout remembers your path.'}</p></div>${btn('talents', 'Skill trees', 0, 'mini')}</div>
 <div class="powerColumns">${classes
   .map(
     (
       s,
       i,
     ) => `<article class="powerPane ${active === s ? 'powered' : ''}"><div class="powerTitle">${ico((['arcanist', 'ranger'].includes(g.archetype) ? ['fire', 'snow'] : ['shield', 'cut'])[i])}<div><small>LEVEL 5</small><h3>${s[0]}</h3></div></div><p>${s[1]}</p>
 ${btn('school', active === s ? '◆ Active school' : 'Choose ' + s[0], i, 'mini', g.level < 5 || !free || active === s)}
 <div class="capline">Level 9 · Choose one</div>
 ${s
   .slice(3)
   .map(
     ([title, desc, key], j) =>
       `<button class="capcard" aria-pressed="${capstone(g) === key}" data-act="school" data-id="${j + 2}" ${g.level < 9 || !free || active !== s ? 'disabled' : ''}><b>${capstone(g) === key ? '◆ ' : ''}${title}</b>${desc}</button>`,
   )
   .join('')}</article>`,
   )
   .join('')}</div>
 <div class="actions">${btn('school', 'Clear school', 4, 'mini', !active || !free)} ${btn('synergies', 'Reactions')} ${btn('traits', 'Traits')} ${btn('loadouts', 'Loadouts')}</div>`
}
export function birthInfo(it) {
  let s = ''
  if (it.birthright != null) {
    const rare = it.birthright >= 6
    s += `<strong>◆ ${rare ? 'Crown treasure' : 'Guardian trophy'} · ${birthrights[it.birthright][0]} · ${birthrights[it.birthright][1]}</strong>`
  }
  if (it.temper)
    s += `<small>Temper ${it.temper.rank} / 3 · ${temperTypes[it.temper.type][0]} · +${it.temper.value} ${['attack', '% spell power', 'armor'][it.temper.type]}</small>`
  return s
}
export function temperPanel(g, slot, btn, info) {
  const it = g.gear[slot]
  const { n, gold, cost, risk } = temperInfo(it)
  return `<div class="powerColumns"><div>${info(it)}</div><section class="powerPane"><small>FORGE · TEMPER ${n} / 3</small><h3>${n === 3 ? 'Fully tempered' : Math.round((1 - risk) * 100) + '% chance of success'}</h3>
 <p>${n === 3 ? 'This item has reached the maximum temper rank.' : Math.round(risk * 100) + '% chance to fail. ' + (n ? 'A failure removes one temper rank.' : 'At rank zero, a failure only costs materials.') + ' Each attempt costs ' + gold + ' gold and ' + cost + ' crystals. Your original stats, maker and power are safe.'}</p>
 ${temperTypes.map(([name, key, amount], i) => (n && it.temper.type !== i ? '' : btn('temper', name + ' · +' + amount + [' attack', '% spell power', ' armor'][i], i, '', n === 3 || it.locked || g.idle || g.gold < gold || g.gems < cost))).join('')}
 <p>Choose your bonus at rank zero. Higher ranks improve the same stat. Idle never takes this risk.</p>
 ${btn('backForge', 'Back to forge', slot, 'mini')}</section></div>`
}

import { nameAt } from './atlas.js'
export function expeditionPanel(g, btn, allowed) {
  const p = itineraryFor(g)
  if (!p)
    return `<p class="soft">Discover a cave or dungeon to chart an expedition.</p>${btn('dismiss', 'Return')}`
  const budget=depthBudget(g,p)
  const base=depthBudget(g,{...p,depth:1})
  const scale=(life,damage)=>'Life ×'+life.toFixed(2)+' · Damage ×'+damage.toFixed(2)
  const pressure=g.postgame?
    '<details class="depthScale"><summary>Enemy strength compared with depth 1</summary><p>Groups · '+
    scale(budget.life*budget.groupLife/base.groupLife,budget.damage*budget.groupDamage/base.groupDamage)+
    '<br>Boss · '+scale(budget.life,budget.damage*budget.guardianDamage/base.guardianDamage)+'</p></details>':
    scale(budget.life,budget.damage)
  const rest=g.idle && g.lastContract===g.cycle
  const limit=g.idle && p.risk>g.contractRisk
  const status=limit?'Above Idle risk limit':rest?(g.postgame?'Return to town before the next Idle contract':'Idle has taken a contract this chapter'):allowed?'No entry cost':'Walk to a cave or dungeon entrance'
  const hints=[
    'Storm rings have a safe center.',
    'Move out of the marked fire.',
    'Stay clear of frost bursts at close range.',
    'Watch for alternating storm rings and fire.'
  ]
  const list = (type, items, active) =>
    items
      .map(
        ([title, desc], i) =>
          `<button class="capcard" data-act="${type}" data-id="${i}" aria-pressed="${i === active}" ${(type === 'danger' && i === 3 && !unlocked(g)) || (type === 'family' && p.danger === 3) ? 'disabled' : ''}><b>${i === active ? '◆ ' : ''}${title}</b>${desc}</button>`,
      )
      .join('')
  return `<div class="powerLink"><div><b>${nameAt({ ...g, area: p.area }, p.kind)} · Risk ${p.risk}</b><span>${dangers[p.danger][0]} · ${p.family===3 && p.danger!==3 ? 'Epic or Mythic ' : 'Mythic '}${families[p.family][0]} · ${status}</span>${trialSummary(p)}</div>${btn('contract', 'Begin expedition', expeditionId, 'goldbtn', !allowed || rest)}</div>
 <div class="powerPane"><small>DEPTH · BEST ${g.bestDepth || 0} / 10</small><div class="depthChoices">${Array.from({ length: 10 }, (_, i) => btn('depth', String(i + 1), i + 1, p.depth === i + 1 ? 'goldbtn mini' : 'mini', i > (g.bestDepth || 0))).join('')}</div><p>${budget.bonus?'<strong>Reward tier +'+budget.bonus+'</strong> · ':''}${p.depth > 1 ? 'Guaranteed inscription and ' + p.depth + ' ore' : 'Clear to unlock guaranteed inscriptions'}${p.depth > (g.bestDepth || 0) ? ' · +' + (2 * p.depth) + ' crystals on first clear' : ''}</p>${pressure}</div>
 ${g.postgame?'<div class="powerLink"><div><b>Postgame</b><span>Expect endgame enemies at every entrance. Sidestep ranged attacks.'+(p.depth>=4?' '+hints[p.danger]+' Interrupt the cast to prevent the follow-up.':'')+'</span></div></div>':''}
 ${trialControls(g,p)}
 <div class="powerColumns"><section class="powerPane"><h3>Danger</h3>${list(
   'danger',
   dangers.map(([t, , r], i) => [
     (g.expeditionWins?.[i] && p.danger !== i ? '✓ ' : '') + t + ' · Risk ' + r,
     dangerRule(g,i),
   ]),
   p.danger,
 )}
 <p>Clear all three standard dangers to awaken the Unbound. ${[0, 1, 2].filter((i) => g.expeditionWins?.[i]).length} / 3 mastered.</p></section>
 <section class="powerPane"><h3>Reward</h3>${list(
   'family',
   families.map(([t, d], i) => [
     t,
     i === 3
       ? troves[p.area].slice(0, 2).join(' or ') +
         ' · ' +
         birthrights[6 + Math.floor(p.area / 3)][0] +
         (p.danger === 3 ? ' · Favored' : ' · Crown treasure')
       : d,
   ]),
   p.family,
 )}
 <p>Idle follows your selection within the risk limit in Settings.${g.postgame?' Visiting town lets Idle take another contract.':''}</p></section></div>`
}
export function writPanel(g, btn, allowed) {
  if (g.storehouse) {
    const route = routes[g.storehouse.route]
    return `<article class="powerPane powered"><small>THE FORGED WRIT · RESOLVED</small><h3>${route[0]}</h3><p>Pass patrol · ${route[3]}. The merchant stocks ${waresByRoute[g.storehouse.route][0]}. ${g.lioSafe && !g.storehouse.witness ? 'Lio has since confirmed the forgery.' : ''}</p></article>`
  }
  return `<div class="powerPane"><small>KILNREACH · THE FORGED WRIT</small><h3>The toll collector’s seal</h3><p>A teamster shows you a writ taxing every load twice. ${g.lioSafe ? 'Lio turns it toward the light. “Look at the notches. I can get us inside.”' : 'The missing witness in Hearthmere may know this mark. Complete the Guild commission to bring Lio here.'}</p><p>${allowed ? 'Choose a route. The result becomes permanent when you recover the writ.' : 'Reach the dungeon entrance in Kilnreach’s district to choose a route.'}</p></div>
 ${routes.map(([title, desc, prize], i) => `<div class="powerLink"><div><b>${title}</b><span>${desc}</span><span>Mythic · ${prize} · Shop unlock · ${waresByRoute[i][0]}</span></div>${allowed ? btn('contract', !i && !g.lioSafe ? 'Find Lio' : 'Take route', writId + i, 'mini', !i && !g.lioSafe) : ''}</div>`).join('')}`
}
