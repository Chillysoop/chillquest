import { partnersFor, missingSkills } from './class-relics.js'
import { schools } from './skills.js'
import { huntReady, huntClasses, focusGoal } from './crafting.js'
import { category, positions, symbols } from './equipment.js'
import { allStats, relics, fitsPower } from './loot.js'
import { keeperPool, keepers, firstHunt, treasureKeys, findSite } from './treasures.js'
import { caves, tombs } from './atlas.js'
const color = {
  Attack: '#ffaca1',
  Defense: '#83d9ff',
  Utility: '#84e3bd',
  Spells: '#d6b2ff',
  Ailments: '#dddf88',
}
const unit = (k) => (['hp', 'def', 'atk'].includes(k) ? '' : '%')
export const greater = (it) => Object.values(it.rolls || {}).some((a) => a.greater)
export function inspection(it, chip, names, rarityColor, compact=false, value='') {
  const entries = Object.entries(it.rolls || {})
  if (!entries.length) return ''
  const total = allStats(it)
  const extras = Object.entries(total)
    .filter(([k, v]) => v !== (it.rolls[k]?.value || 0))
    .map(([k, v]) => '+' + (v - (it.rolls[k]?.value || 0)) + unit(k) + ' ' + names[k])
    .join(' · ')
  const label=(it.requires ? it.requires[0].toUpperCase() + it.requires.slice(1) : 'All classes')+(it.sourceKeeper != null ? ' · ' + keepers[it.sourceKeeper].name : '')
  const heading=compact ? '<small class="itemClass">'+label+'</small>' : `<div class="rollHead">${chip(it)}<div><strong style="color:${rarityColor}">${it.name}${it.rank ? ' +' + it.rank : ''}</strong>${value}<small>${label}</small></div></div>`
  return `${heading}
 <div class="rollList">${entries
   .map(([key, a], i) => {
     const tone = category(key)
     const p = a.greater || a.max===a.min ? 100 : Math.round(((a.value - a.min) / (a.max - a.min)) * 100)
     return `<div style="--stat:${color[tone]};--value:${p}%" class="rollLine ${a.greater ? 'exceptional' : ''}">
 <span>${i === 0 ? 'Base' : tone}</span><b>+${a.value}${unit(key)} ${names[key]}${a.greater ? ' ✦' : ''}</b>
 <i aria-hidden="true"></i><small>${a.min}–${a.max}${unit(key)}</small></div>`
   })
   .join('')}</div>
 ${greater(it) ? '<div class="beyond">✦ Greater roll · Exceeds the normal range</div>' : ''}
 ${extras ? '<div class="additions">Other bonuses · ' + extras + '</div>' : ''}`
}
export function pairingText(g,k){
  const pair=partnersFor[k]
  if(!pair)return ''
  const owner=[g].find(w=>w?.archetype===relics[k][4])
  const needs=owner?missingSkills(owner,k):[]
  return '<small class="pairNote">'+(needs.length?'Needs '+needs.map(i=>schools(owner)[i].name+(owner.build[i]?.known?' (off in Auto)':'')).join(' + ')+'<br>':'')+'Pairs with '+pair.map(key=>(owner?.gear.some(it=>it.relic===key)?'✓ ':'')+relics[key][0]).join(' or ')+'</small>'
}
export function relicBook(g, which, btn, ico, atBoard, town, travel) {
  const allKeys = Object.keys(relics)
  const keys = allKeys.filter(k => fitsPower(g,k))
  const collected = (key) => g.collection?.[key] || g.recipes.includes(key)
  const owned = keys.filter(collected).length
  const kindTab = which > keepers.length ? g.archetype : null
  const old = which >= keepers.length
  const forClass = kind => keys.filter(k=>relics[k][4]===kind)
  const q = keepers[which] || keepers[0]
  const a = findSite(g, q.index)
  const known = a != null
  const location = known
    ? (q.kind === 'cave' ? caves : tombs)[a]
    : g.rumors?.[q.index]
      ? 'Traveler’s lead'
      : 'Undiscovered'
  const selected = treasureKeys[g.wantedRelic - firstHunt]
  const pair = kindTab ? forClass(kindTab) : old ? keys.filter((k) => !treasureKeys.includes(k)) : keeperPool(g,q.index)
  const render = (k) => {
    const [name, slot, tag, power, kind] = relics[k]
    const count = g.collection?.[k]?.count
    const id = firstHunt + treasureKeys.indexOf(k)
    const focused = g.hunt?.focus === k
    const tracked = k === selected || focused
    const focus = kind && huntReady(g) ? btn('focusRelic', (focused?'Focused':'Focus hunt')+' · '+(g.focusProgress?.[k]||0)+'/'+focusGoal,allKeys.indexOf(k),'mini'+(focused?' goldbtn':''),focused) : ''
    return `<div class="trophy ${tracked ? 'tracked' : ''}"><div class="relicName"><span>${ico(slot === 0 && kind ? 'skill_'+kind+'_0' : symbols[slot])}</span><div><small>${kind ? kind[0].toUpperCase() + kind.slice(1) : 'All classes'} · ${positions[slot]} · ${tag}</small><h3>${name}</h3></div></div><p>${power}</p>${pairingText(g,k)}
   <div class="relicActions"><small>${collected(k) ? '✓ Found' + (count ? ' ×' + count : '') : 'Not found'}${g.recipes.includes(k) ? ' · Recipe learned' : ''}</small>
   ${!treasureKeys.includes(k) ? focus : btn('trackRelic', tracked ? '★ Tracked' : 'Track', id, 'mini')}</div></div>`
  }
  return `<div class="recordHead">${ico('pendant')}<div><b>${owned} / ${keys.length} powers found</b><div class="libraryBar"><i style="width:${(100 * owned) / keys.length}%"></i></div></div>
 <span>${selected ? '★ ' + relics[selected][0] : 'Choose a power to track'}</span></div>
 <div class="classShelf">${[null,g.archetype].map((kind)=>{const all=kind?forClass(kind):[];return '<button data-act="relicBook" data-id="'+(kind?keepers.length+1+huntClasses.indexOf(kind):0)+'" aria-pressed="'+(kind?kindTab===kind:!kindTab)+'">'+(kind?kind[0].toUpperCase()+kind.slice(1)+' <small>'+all.filter(collected).length+'/'+all.length+'</small>':'All sources')+'</button>'}).join('')}</div>
 <div class="libraryBody${kindTab?' classOnly':''}"><div class="libraryNav">${keepers
   .map((v) => {
     const seen = findSite(g, v.index) != null
     const pool = keeperPool(g,v.index)
     return `<button data-act="relicBook" data-id="${v.index}" aria-pressed="${which === v.index}">${ico(seen ? 'map' : g.rumors?.[v.index] ? 'leaf' : v.kind === 'dungeon' ? 'helm' : 'gem')}<span>${v.name}<small>${['Briarwood', 'Ember Vale', 'Starfall'][v.region]} · ${seen ? 'Open' : g.rumors?.[v.index] ? 'Rumor' : 'Unknown'}</small></span><b>${pool.filter(collected).length}/${pool.length}</b></button>`
   })
   .join(
     '',
   )}<button data-act="relicBook" data-id="${keepers.length}" aria-pressed="${old}">${ico('bag')}Other relics</button></div>
 <div class="keeperList">${
   kindTab ? '<div class="libraryTip">'+(huntReady(g)?'Focus a power to earn it within '+focusGoal+' hunt rewards. Stats roll each time. Your find locks automatically, then the slot hunt continues. Switching saves your progress.':'Focus hunts unlock at level 4.')+'</div>' : old
     ? '<div class="eyebrow">World drops, quest rewards and recipes</div>'
     : `<div class="keeperRumor"><div class="eyebrow">${location} · ${q.kind === 'dungeon' ? 'Dungeon' : 'Cave'}</div>
 <h3>${q.name}</h3><p>${known || g.rumors?.[q.index] ? '“' + q.rumor + '”' : 'Speak to travelers in this region. Follow their clues or stumble across the lair on your own.'}</p>
 ${!known ? '' : `<small>Risk 2 · Walk to the lair and open Quest routes in Quests. ${pair.length>1?'The keeper favors your chosen relic, but either treasure can drop.':'This relic matches your class.'}</small>`}</div>`
 }
 ${pair.map(render).join('')}
 ${old ? '' : `<div class="libraryTip">${known ? 'Use Settings → Idle contracts → Tracked relic with risk 2 to hunt on arrival at the lair.' : 'Defeat this keeper or clear its lair to open a repeatable bounty. Tracking never reveals a path through fog.'}</div>`}
 </div></div>
 <div class="actions">${btn('bag', 'Inventory', 0, 'mini')}${huntReady(g) ? btn('hunt', 'Loot hunt', 0, 'mini') : ''}${atBoard ? btn('waypoint', 'Waypoint', 0, 'mini') : travel ? btn('visitBoard', 'Visit waypoint', town.region, 'mini goldbtn') : ''}</div>`
}
