import {rivalJournal} from './road-rivals.js'
import {connections, progressRows, storyChapter, nextChapter, campaignEnd} from './campaign.js'
import {trialName as ascentName} from './trials.js'
import {hideHint} from './glossary.js'
import {applyPlan as useRecommended} from './tactics.js'
import {explainStats} from './hero-stats.js'
import {timing} from './skill-timing.js'
import {heldFinds} from './away.js'
import {training,pointLabel} from './field-ui.js'
import { packCapacity, packNearFull, packPageSize } from './equipment.js'
import { shortlist, changes } from './gear-picks.js'
import { advice as gearAdvice, reason } from './gear-advice.js'
import { compareBuild } from './build-fit.js'
import { finale } from './laurels.js'
import { trialJournal } from './trial-ui.js'
import {skillView,techniquePanel,techniqueNote,savedTechniques,configure as setTechnique} from './technique-panel.js'
import { weaponBadge } from './weapon-badges.js'
import {performanceNote} from './frame-budget.js'
import {guestCard,talkAtMarket} from './visitors.js'
import {reunion} from './crown.js'
import { onBank, welcomeBack } from './far-bank.js'
import { riverBook, likeness } from './river-book.js'
import { glossaryOpen, addGlossary } from './glossary.js'
import { portrait as classPortrait } from './callings.js'
import { fightingWeight, itemWeight, fitsWeight, proposedWeight, weightNames } from './weight.js'
import { hearthJournal, neighborAt, talk, relay } from './hearth.js'
import { treasures as lootJournal, infusionLine } from './loot-journal.js'
import { guide as bossGuide, guideLink } from './boss-guide.js'
import { rumorFor } from './treasures.js'
import { traitText } from './bosses.js'
import { greater, inspection, relicBook, pairingText } from './treasure-ui.js'
import { bountyRule, keeperPool, keepers, treasureKeys, firstHunt, keeperFor } from './treasures.js'
import { decision } from './decisions.js'
import { homeNotes, locateFind, markRead } from './homecoming.js'
import { commission, contractStanding, factions, rank, ranks, eligible } from './factions.js'
import { factionView, guildLink, pledgeView, recipes } from './faction-ui.js'
import { caseNumber, posting, recordFor, terms, boardVisible, stageText } from './contracts.js'
import {
  imprintOptions,
  imprintPrice,
  imprint,
  huntGoal, huntReady, selectiveHunt,
  huntClasses,
  huntRelics,
  huntTarget,
  setHunt, focusHunt, focusGoal,
  replaceable,
  replacements,
  reforgeCost,
} from './crafting.js'
import {
  allStats,
  dormant,
  recoveryCost,
  relics, fitsPower, vaultPower,
  stones,
  fits,
  passes,
  destination,
  gain,
  slotNames,
  ground,
  dropGear,
  pickup,
  knows,
  stamp,
  socket,
  salvageRelic,
} from './loot.js'
import {
  giftLabel,
  gifts,
  makers,
  parts,
  isRing,
  accepts,
  gearIcon,
  positions,
  symbols,
  suits,
  suitKeys,
  pieceCount,
  setsAt,
  dress,
  weapons,
  weaponFor,
  elements,
  elementNames,
  elementColors,
  counter,
} from './equipment.js'
import { setsFor, saveSet, inspectSet, restoreSet, reserved } from './loadouts.js'
import { pinEffect, pinReason, removePin, signature } from './wishlist.js'
import { wishOptions, possessions, openTray, commitTray, trayTotal, transferOptions, commitTransfer } from './trade.js'
import { wishView, matchText, trayView, transferView } from './trade-ui.js'
import { callings, displayName } from './callings.js'
import {
  passivePage,
  aspectInfo,
  inscription,
  exchangePanel,
  watch,
  realmPage,
} from './phase-ui.js'
import { pick as pickPath } from './paths.js'
import { tierName, ended } from './difficulty.js'
import { renderSequence, beginSequence, editSequence } from './strategy-ui.js'
import { plan, planView, savePlan, className, isMage, html } from './tactics.js'
import { towns, found, objectiveText, jobState } from './settlements.js'
import * as G from './game'
import { gateAdvice, supportOf } from './gates.js'
import { district,hasFactions,hasContracts,hasRunes,style, modes, modeText, autoRetry, autoTrade, autoTrain, autoEquip } from './participation.js'
import { g, save, campaignSlot, ico, pix, toast } from './main'
import { pickSchool, school, setGifts } from './legacies.js'
import { planTrip, families, expeditionId, writId } from './expeditions.js'
import { expeditionPanel, writPanel, masteryPanel, temperPanel, birthInfo } from './expansion-ui.js'
import { branchFor, canSpecialize, paths as specializations, specialize } from './specialties.js'
import { marks, reactions, choices, rune, rangerTechniques, study, glowmawKills } from './runes.js'
import { sourceReport, swapLine, skillLine, planAlerts } from './combinations.js'
import { schools, spent, removeRune, refund, learn, canLearn } from './skills.js'
import { here, progress } from './road.js'
import { decisions, canDecide, townDecision, hasPassage, passagePoint } from './settlements.js'
import { byId, localStories } from './settlements.js'
import { quests, story, objective, brief, trailPlan } from './quests.js'
import { news, markRaid, marketNews } from './living-ui.js'
import { borrowClapper, displayReplica, identifyTally, markWharf } from './shore.js'
import { shoreJournal, itemStory, atCounter } from './shore-ui.js'
import { chooseInstinct, instinctPanel } from './instinct.js'
import { togglePriority, passDetour, setReserve } from './initiative.js'
import { detourLink, detourView } from './initiative-ui.js'
import {lookoutName,notes as vistaNotes,affinity as vistaAffinity} from './lookouts.js'
import { policies, advice, memory, cache, nameAt } from './atlas.js'
import { themes, ruinChoices } from './labyrinth.js'
import { floorPoint, bindFloor } from './minimap.js'
import { floorMarker, pinFloor, CLICK, canPin, placePin, travelStyle, countFinds } from './scout.js'
import { mapCamera, bindCamera } from './cartography.js'
import { drawMap } from './minimap.js'
import {
  home,
  streetView,
  place,
  areaName,
  loadCount,
  stock,
  restock,
  refillPack,
  storeItems,forOtherClasses,storageList,
  offers,
  stocked,
  remedy,
  local,
} from './town.js'
import { goldValue, orderedItems, sortBar } from './item-values.js'
const $ = (s) => document.querySelector(s)
let vaultTab = 0,
  ringChoice = null
let menu = '',
  chosen = 0,
  slot = 0
export function active() {
  return !!menu || glossaryOpen()
}
import {readPanel,volume} from './voices.js'
const parents=[]
const progression=['talents','traits','passives']
const panelGroup=id=>progression.includes(id)?'progression':id
let skillTab=0
export function backPanel(){
  const prior=parents.pop()
  if(!prior)return false
  ;({menu,chosen,slot,packPage,ringChoice,forgeTab,vaultTab}=prior)
  redraw(true)
  $('#panel .inner').scrollTop=prior.scroll
  $('#toast').classList.remove('show')
  return true
}
export function close(force = false) {
  hideHint()
  parents.length=0
  // The defeat screen stays reachable after inspecting or editing a build.
  if (!force && ended(g))return
  if (!force && campaignEnd(g) && menu==='result')return
  if (!force && g.phase === 'dead' && !autoRetry(g) && menu && menu !== 'result') return open('result')
  menu = ''
  readPanel(null,g,'')
  $('#veil').hidden = true
  for (const el of document.querySelectorAll('header,main,footer')) el.inert = false
  document
    .querySelectorAll('.navbtn')
    .forEach((b) => b.classList.toggle('current', b.dataset.act === (g.town ? 'town' : 'home')))
}
export function open(id, index) {
  hideHint()
  if(id==='settings' && menu!==id)settingsPage=0
  if(id==='waypoint' && menu!==id)wayPage=g.contract?1:0
  if(ended(g))id='result'
  if(id==='factions'&&!hasFactions(g))return
  if (g.town && id === 'map') id = 'directory'
  if (g.outing && id === 'travel') return
  if (
    ['localJob', 'waypoint', 'exitGate'].includes(id) &&
    g.town &&
    !here(g, id === 'exitGate' ? 'waypoint' : id)
  )
    return
  if (!g.town && id === 'directory') return
  if (['forge', 'shop', 'stash', 'brew'].includes(id) && !here(g, id)) return
  if (id === 'map' && menu !== 'map') mapCamera(g, 'center')
  if(id==='forge'&&!['forge','temperMenu','imprintPanel','inscription','transferRoll','refit'].includes(menu)) forgeTab=0
  smithNotice=''
  if (!menu||id==='sheet') $('#toast').classList.remove('show')
  if(menu==='talents')skillTab=chosen
  if(menu&&panelGroup(menu)!==panelGroup(id)){
    const prior=parents.findIndex(p=>panelGroup(p.menu)===panelGroup(id))
    if(prior>=0)parents.length=prior
    else parents.push({menu,chosen,slot,packPage,ringChoice,forgeTab,vaultTab,scroll:$('#panel .inner')?.scrollTop||0})
  }
  if(id==='talents' && index==null && progression.includes(menu))index=skillTab
  menu = id
  if(id==='bag')packPage=0
  for (const el of document.querySelectorAll('header,main,footer')) el.inert = true
  vaultTab = 0
  ringChoice = null
  chosen = index || 0
  slot = 0
  $('#veil').hidden = false
  document.querySelectorAll('.navbtn').forEach((b) => b.classList.toggle('current', b.dataset.act === id))
  redraw(true)
}
const sig = (act, id = 0) => 'data-act="' + act + '" data-id="' + id + '"'
function btn(act, label, id = 0, cls = '', disabled = false) {
  return `<button type="button" class="btn ${cls}" ${sig(act, id)} ${disabled ? 'disabled' : ''}>${label}</button>`
}
const money = (n, gem = 0) =>
  `<span class="money">${n ? ico('coin') + ' ' + n : ''}${gem ? ico('gem') + ' ' + gem : ''}</span>`
const cost = (it) => money(...G.upgradeCost(it, g))
function chip(it, who = g) {
  const badge=weaponBadge(it)
  if (it.empty) return '<span class="chip unfilled">' + ico(symbols[it.slot]) + '</span>'
  return `<span class="chip${pinReason(g,it) ? ' wishChip' : ''}${it.gift ? ' made' : ''}" style="--maker:${it.gift ? makers[it.gift.maker].color : 'transparent'};--c:${it.suit ? '#77eab3' : G.colors[it.quality]}">${it.infusion != null ? '<i class="pulseBadge">✦</i>' : ''}${it.suit ? '<i class="setBadge">◆</i>' : ''}${greater(it) ? '<i class="highRoll">✦</i>' : it.relic ? '<i class="relicMark">◆</i>' : ''}${it.locked ? '<i class="starLock" aria-label="Locked">★</i>' : ''}${badge ? '<img class="ico weaponBadge" alt="" draggable="false" src="'+badge+'">' : ico(gearIcon(it))}${!fits(who, it) ? '<i class="classBadge" title="Requires '+displayName(it.requires)+'">'+displayName(it.requires)+'</i>' : ''}${it.rank ? '<b>+' + it.rank + '</b>' : ''}</span>`
}
const name = (it) => (it.locked ? '★ ' : '') + it.name + (it.rank ? ' +' + it.rank : '')
function detailed(it, compact=false) {
  return (
    (!compact ? pieceWeight(it) : '') +
    (it.origin ? '<small class="itemOrigin">' + html(it.origin) + '</small>' : '') +
    itemStory(g, it) +
    infusionLine(it) +
    (it.trophy
      ? '<div class="trophyOrigin">◆ Won from ' +
        html(it.trophy) +
        (it.bossTrait ? ' · ' + traitText(it.bossTrait) : '') +
        '</div>'
      : '') +
    (inspection(it, chip, G.statNames, G.colors[it.quality], compact, goldValue(it,menu==='shop')) || showItem(it))
  )
}
function ledger() {
  const t = home(g)
  const can =
    !decision(g) && !g.contract && !g.deep && !g.outing && !g.trip && found(g, t) && g.town?.depart == null
  return relicBook(
    g,
    whichKeeper,
    btn,
    ico,
    can && here(g, 'waypoint'),
    t,
    can && (g.town || (g.phase === 'walk' && !g.hero.motion)),
  )
}
let whichKeeper = 0
function bookLink() {
  const target = treasureKeys[g.wantedRelic - firstHunt]
  return btn(
    'journalRelics',
    ico('pendant') + ' ' + (target ? '★ ' + relics[target][0] : 'Relic journal'),
    0,
    'mini',
  )
}
function giftInfo(it) {
  const v = it.gift,
    maker = makers[v.maker]
  return `<div class="giftLine" style="--aura:${maker.color}">
  <div>${ico(maker.icon)} <b>${maker.name} · ${parts[v.part][0]}</b><small>${maker.city} · ${maker.cd}s</small></div>
  <strong>${giftLabel(it)}</strong> · ${gifts[v.key][1]} ${v.maker === 0 ? 'Charge ' + (it.charges || 0) + '/' + v.period : maker.perk}</div>`
}
import * as Couriers from './couriers.js'
import {villages,jobOf,jobLabel,stepOf} from './outposts.js'
import { links as paired, pairs, legacyText } from './heirlooms.js'
function bondList(gear){
 const mask=paired(gear)
 return '<details class="bondGuide"><summary>Component pairs · '+pairs.filter((_,i)=>mask&(1<<i)).length+' active</summary><p class="soft">Equip both stones on the same hero. Pairs work across slots.</p>'+
 pairs.map(([a,b,title,note],i)=>'<div class="pickup"><div><b>'+(mask&(1<<i)?'◆ Active · ':'')+title+'</b><p>'+[a,b].map(id=>(gear.some(it=>it.stone===id)?'✓ ':'')+stones[id][0]).join(' + ')+'</p><p>'+note+'</p></div></div>').join('')+'</details>'
}
function gearInfo(it, pin=true) {
  if (it.empty) return ''
  const v = relics[it.relic]
  const owner = g
  const pairing = pairingText(g,it.relic)
  const needs = pairing && it.relic!=='hoarfrost' ? 0 : dormant(it, owner)
  return (
    '<div class="gearInfo">' +
    (it.legacy?'<small>'+legacyText(it)+' · Matching kills count triple.</small>':'')+
    (it.rolls ? matchText(g, it) : '') +
    (it.transferred ? '<small>Roll transferred from ' + html(it.transferred.donor) + '</small>' : '') +
    birthInfo(it) +
    aspectInfo(it) +
    (it.imprinted ? '<small>Imprinted on ' + it.imprinted + '</small>' : '') +
    (needs === -2
      ? '<small>Supply venom before the killing blow. The direct damage penalty always applies.</small>'
      : needs === -3 ? '<small>Needs an enemy hit absorbed by a shield from gear, skills or passives.</small>'
      : needs
      ? '<small>Power inactive · Learn ' +
        (needs < 0 ? 'a fire or storm skill' : schools(owner)[needs].name) +
        '</small>'
      : '') +
    (it.hunted ? '<small>◆ Loot hunt reward</small>' : '') +
    (it.faction ? '<small>◆ ' + factions[it.faction].short + '</small>' : '') +
    (it.reforged ? '<small>Reforged · ' + G.statNames[it.reforged.key] + '</small>' : '') +
    (it.gift ? giftInfo(it) : '') +
    (it.gift?.part === 2 && !owner.slots.some(i=>i===1||i===2||i>=5)
      ? '<small>Prism inactive · Learn an offensive skill beyond your basic attack</small>'
      : '') +
    suitLine(it) +
    (it.weapon
      ? '<small>' +
        weapons[it.weapon].name +
        ' · ' +
        weapons[it.weapon].reach +
        ' m reach · ' +
        Math.round(weapons[it.weapon].tempo * 100) +
        '% base attack rate</small>' +
        (['axe', 'maul'].includes(it.weapon)
          ? '<small>Heavy impact · Critical hits and every third basic attack knock ordinary foes back. Walls stun them.</small>'
          : '')
      : '') +
    (v ? '<strong>◆ Legendary · ' + v[3] + '</strong>' + pairing : '') +
    (it.stone != null
      ? '<small>◈ ' + stones[it.stone][0] + ' · +' + stones[it.stone][3] + '</small>'
      : '') +
    (fits(g,it) ? '' : '<small class="itemRating">'+'For another class. Sell or salvage it.'+'</small>') +
    (pin && ['bag', 'shop', 'heldLoot', 'forge'].includes(menu)
      ? btn('lootPins', pinReason(g,it) ? 'View loot pins' : 'Pin effect', it.id, 'mini wishBtn')
      : '') + '</div>'
  )
}
function itemActions(it, id) {
  return it.empty
    ? ''
    : '<div class="actions">' +
        btn('lockGear', it.locked ? '★ Unlock' : '☆ Lock', id, 'mini') +
        btn('dropGear', 'Drop', id, 'mini', it.locked) +
        '</div>' +
        (it.locked
          ? '<p class="protection">★ Locked · Safe from sale, salvage, forging and automatic swaps.</p>'
          : reserved(g).has(it.id)
            ? '<p class="protection">In a loadout · Idle will keep this item.</p>'
            : '')
}
function nearby() {
  const items = ground(g)
  return items.length
    ? '<div class="module"><div class="subhead">On the ground</div>' +
        items
          .map(
            ({ it }) =>
              '<div class="pickup">' +
              itemView(it,false,comparisonsFor(it)) +
              btn('pickup', 'Pick up', it.id, 'mini', g.bag.length >= packCapacity) +
              '</div>',
          )
          .join('') +
        '</div>'
    : ''
}
function itemText(it, stored=false) {
  return `<div class="itemtext"><strong style="color:${G.colors[it.quality]}">${name(it)}</strong>${goldValue(it,menu==='shop')}${stored?'<span class="itemType">'+G.rarity[it.quality]+' · '+(isRing(it.slot)?'Ring':positions[it.slot])+'</span>':''}${matchText(g,it)}<div>${Object.entries(
    allStats(it),
  )
    .map(([k, v]) => G.stat(k, v))
    .join(
      '  ·  ',
    )}${it.requires ? ' · ' + displayName(it.requires) : ''}</div>${it.bossTrait ? '<small class="trophyOrigin">' + traitText(it.bossTrait) + '</small>' : ''}${it.gift ? '<small style="color:' + gifts[it.gift.key][2] + '">' + makers[it.gift.maker].name + ' ' + parts[it.gift.part][0] + ' · ' + giftLabel(it) + ' · ' + gifts[it.gift.key][1] + '</small>' : ''}</div>`
}
function showItem(it, who = g) {
  return '<div class="itemrow">' + chip(it, who) + itemText(it) + '</div>'
}
function wallet() {
  return '<div class="wallet">' + ico('coin') + g.gold + ico('gem') + g.gems + '</div>'
}
// Use the same item values and multipliers as combat. A preview never
// mutates the worn item or the gear array referenced by a party member.
function pieceWeight(it, tiny = false) {
  const n = itemWeight(it)
  if (!n) return ''
  const title = 'Weight ' + n
  const ticks = [1, 2, 3].map(i => '<i' + (n >= i ? ' class="filled"' : '') + '></i>').join('')
  return '<span class="pieceWeight" data-weight="' + n + '" title="' + title + '">' +
    '<span class="weightTicks" aria-hidden="true">' + ticks + '</span>' +
    (tiny ? '' : title) + '</span>'
}
function weightEffects(w) {
  if (w.label === 'Medium') return '<span>Standard cooldowns and push distances</span>'
  const change = (factor, label, higher) => {
    const pct = Math.round((factor - 1) * 100)
    const up = pct > 0
    return '<span>' + label + ' <b class="' + (higher === up ? 'better' : 'worse') + '">' +
      (up ? '+' : '−') + Math.abs(pct) + '%</b></span>'
  }
  return change(w.step, 'Dash & Blink cooldown', false) +
    change(w.push, 'Push distance', true) + change(w.knock, 'Knockback taken', false)
}
function weightSummary(gear, expanded = false) {
  const w = fightingWeight(gear)
  const ticks = Array.from({ length: 9 }, (_, i) => '<i' + (w.load > i ? ' class="filled"' : '') + '></i>').join('')
  const pieces = [0, 1, 3].map(i => '<span>' + positions[i] + ' <b>' + itemWeight(gear[i]) + '</b></span>').join('')
  return `<details class="weightSummary" data-load="${w.load}" data-band="${w.label}" data-fold="weight" ${expanded ? 'open' : ''}>
    <summary><span>Combat weight</span><span class="weightTicks" aria-hidden="true">${ticks}</span><b>${w.label} · ${w.load}</b></summary>
    <div class="weightDetails">
      <div class="weightParts">${pieces}</div>
      <div class="weightEffects">${weightEffects(w)}</div>
      ${w.label === 'Heavy' ? '<p>Dash knocks ordinary enemies aside.</p>' : ''}
      <p>Light 0–5 · Medium 6 · Heavy 7–9</p>
      <p>Adjust chest and boot weight for free at a forge.</p>
    </div></details>`
}
function weightSwap(it, owner, where) {
  const weight = itemWeight(it)
  if (!weight || !fits(owner, it)) return ''
  const before = fightingWeight(owner.gear)
  const after = proposedWeight(owner.gear, where, weight)
  if (before.load === after.load) return ''
  const changed = before.label !== after.label
  const label = 'Combat weight'
  return `<div class="weightSwap" data-band="${after.label}" data-load="${after.load}">
    <div><span>${label}</span> <span>${changed ? before.label + ' ' : ''}${before.load} → <b>${after.label} ${after.load}</b></span></div>
    ${changed ? '<div class="weightEffects">' + weightEffects(after) + '</div>' : ''}
  </div>`
}
function stats() {
  const s = g.stats
  return `<div class="statline">${[
    ['Attack', s.atk],
    ['Max HP', s.hp],
    ['Armor', s.def],
    ['Crit', s.crit + '%'],
    ['Haste', s.speed + '%'],
    ['Leech', s.leech + '%'],
  ]
    .map(([k, v]) => `<div>${k}<strong>${v}</strong></div>`)
    .join('')}</div>`
}
function controlNote() {
  const auto = [autoTrain(g) && 'skills', autoEquip(g) && 'gear', autoTrade(g) && 'trade'].filter(Boolean)
  if (!auto.length) return ''
  return '<div class="controlNote aiBuild">'+ico('leaf')+'<div><b>' +
    (g.idle ? 'Idle manages your gear. Lock items to keep them.' : 'Automatic · '+auto.join(', ')) +
    '</b></div></div>'
}
function loadouts() {
  return (
    controlNote() +
    buildCompare() +
    `<div class="subhead">${g.heroName} · ${className(g)} <span>Loadouts</span></div>
  <div class="savedBuilds">${[0, 1]
    .map((i) => {
      const { set, slots, error } = inspectSet(g, i)
      return `<section class="detail"><div class="eyebrow">Loadout ${i + 1}</div><h3>${set ? html(set.preset?.name||g.plans[set.tactic].name) : 'Empty loadout'}</h3>
    ${
      set
        ? `<div class="savedItems">${slots.map(({ it }, j) => (it?.empty ? '' : it ? '<div class="setPart">' + chip(it) + '<div><b style="color:' + G.colors[it.quality] + '">' + name(it) + '</b>'+goldValue(it)+'<small>' + (it.relic ? relics[it.relic][3] : it.suit ? suits[it.suit].name : positions[j]) + '</small></div></div>' : '<p>' + set.names[j] + '</p>')).join('')}</div>
    <div class="repertoire">${set.slots.map((k) => '<span>' + ico(schools(g)[k].icon) + schools(g)[k].name + (rune({ ...g, build: set.build }, k) ? ' · ' + rune({ ...g, build: set.build }, k).name : '') + '</span>').join('')}</div>
    <div class="repertoire">${set.discipline ? '<span>' + school({ ...g, discipline: set.discipline })?.[0] + '</span>' : ''}${reactions.flatMap((r) => (set.specs?.[r.id] ? ['<span>' + specializations[r.id][set.specs[r.id] - 1][0] + '</span>'] : [])).join('')}</div>
    ${savedTechniques(set,slots)}
    ${set.preset?'<p>Restores tactics slot '+(set.tactic+1)+', replacing any later edits.</p>':''}
    <p>${error || set.spent + ' points · ' + set.traits.filter((n) => n === 0 || n === 1).length + ' traits'}</p>`
        : '<p>Save your equipment, skills, traits, mastery, reactions and tactics preset here.</p>'
    }
    <div class="actions">${btn(
      'saveBuild',
      set ? 'Replace' : 'Save current',
      i,
      set ? '' : 'goldbtn',
      g.gear.every((it) => it.empty),
    )}${set ? btn('restoreBuild', 'Restore', i, 'goldbtn', !!error) : ''}</div></section>`
    })
    .join('')}</div>
  <p class="footnote">Restore between fights. Visit a vault for stored pieces. Idle never sells saved gear.</p>
  <div class="actions">${btn('bag', 'Inventory')}${btn('talents','Progression')}${btn('tactics', 'Tactics')}</div>`
  )
}
function outfitGrid(active, act) {
  return (
    '<div class="outfit">' +
    g.gear
      .map(
        (
          it,
          i,
        ) => `<button class="itemSocket ${i === active ? 'selected' : ''}" ${sig(act, i)} title="${name(it)}">
   ${chip(it)}<span><small>${positions[i]}${pieceWeight(it, true)}${goldValue(it)}</small><b style="color:${it.empty ? '#9c9ab1' : it.suit ? '#83f9c0' : G.colors[it.quality]}">${it.empty ? 'Empty' : name(it)}</b></span>
   </button>`,
      )
      .join('') +
    (act === 'wear' ? btn('appearance', 'View on hero', 0, 'mini') : '') +
    '</div>'
  )
}
const describe = (stats) =>
  Object.entries(stats)
    .map(([k, v]) => G.stat(k, v))
    .join(' · ')
function suitLine(it, owner = g) {
  if (!it.suit) return ''
  const suit = suits[it.suit],
    n = pieceCount(owner.gear, it.suit)
  return `<div class="suitInfo"><b style="color:${suit.color}">${suit.name} · ${n} equipped · Any 4 complete the set</b>
    ${suit.bonuses.map((b, i) => `<small class="${n >= (i + 1) * 2 ? 'lit' : ''}">${(i + 1) * 2} pieces · ${describe(b)}</small>`).join('')}<small class="${n >= 4 ? 'lit' : ''}">◆ 4 pieces · ${setGifts[it.suit]}</small></div>`
}
const sheetRows = [
  ['atk', 'Attack'],
  ['crit', 'Critical chance', '%'],
  ['speed', 'Haste', '%'],
  ['interval', 'Attack interval', ' s', 2],
  ['reach', 'Reach', ' m', 2],
  ['leech', 'Life steal', '%'],
  ['hp', 'Max health'],
  ['def', 'Armor'],
  ['block', 'Armor reduction', '%', 1, 100],
  ['fireRes', 'Fire resist', '%'],
  ['frostRes', 'Frost resist', '%'],
  ['stormRes', 'Storm resist', '%'],
  ['fire', 'Fire damage', '%'],
  ['frost', 'Frost damage', '%'],
  ['storm', 'Storm damage', '%'],
  ['bleed', 'Bleed damage', '%'],
  ['venom', 'Venom damage', '%'],
  ['void', 'Void damage', '%'],
  ['ferocity', 'Bonus crit damage', '%'],
  ['mastery', 'Fire & storm skills', '%'],
  ['focus', 'Cooldown recovery', '%'],
  ['warding', 'Ward strength', '%'],
]
const displayStat = (s, [k, , unit = '', digits = 0, scale = 1]) =>
  Number((s[k] * scale).toFixed(digits)) + unit
function sheet() {
  const breakdown=explainStats(g)
  function statRow(row,element=false){
    const [k,label,unit='',digits=0,scale=1]=row
    const amount=displayStat(breakdown.stats,row)
    const values=(breakdown.rows[k]||[]).map(([source,d])=>{
      const num=+Math.abs(d*scale).toFixed(Math.max(digits,2))
      return num?source+' '+(d>0?'+':'−')+num+unit:''
    }).filter(Boolean)
    const detail=(values.join(' · ')||'Base 0'+unit)+' = '+amount
    const icon=element?ico(marks[k].shape):''
    return '<details class="statExplain"'+(element?' style="--tone:'+marks[k].color+'"':'')+'><summary class="numberRow" data-tip="'+html(label+'|'+detail)+'">'+icon+label+'<b>'+amount+'</b></summary><small>'+html(detail)+'</small></details>'
  }
  const w = weaponFor(g)
  const rows = (from, to) =>
    sheetRows
      .slice(from, to)
      .map(row=>statRow(row))
      .join('')
  return `<div class="sheetHero">${classPortrait(g.archetype,g)}<div><small>Level ${g.level} · ${className(g)}</small><strong>${g.heroName}</strong></div><div class="stanceNote">${html(plan(g).name)} · ${G.stances[g.stance][0]}<small>${g.gear[0].empty ? 'Empty main hand' : w.name} · ${(1 / g.stats.interval).toFixed(2)} attacks/s</small></div></div>
  ${weightSummary(g.gear, true)}
  <div class="sheetCols">
   <section><h3>${ico('attack')}Offense</h3>${rows(0, 6)}${rows(18, 19)}</section>
   <section><h3>${ico('defend')}Defense</h3>${rows(6, 12)}${rows(21, 22)}</section>
   <section><h3>${ico('bolt')}Elements</h3>${rows(12, 15)}${rows(19, 21)}
   ${elements.map((k) => `<div class="numberRow"><span style="color:${elementColors[k]}">◆ ${elementNames[k]} foe</span><b>Use ${elementNames[counter[k]]}</b></div>`).join('')}</section>
  </div><p class="footnote">Elemental bonuses add damage to basic hits and boost matching skills. Foes take 25% less of their own element and 25% more from its counter. Resistance caps at 75%. Life steal restores up to 10% of max health per second.</p>
  <div class="runeStats">${sheetRows
    .slice(15, 18)
    .map(row=>statRow(row,true))
    .join('')}${btn('synergies', 'Synergies', 0, 'mini')}</div>
  <div class="subhead">Equipment sets <span>Duplicate rings count once</span></div>
  <div class="sheetCols">${suitKeys
    .map((key) => {
      const suit = suits[key],
        count = pieceCount(g.gear, key)
      return `<section class="suitCard"><div class="pieces">${suit.slots.map((i) => `<span title="${positions[i]}" class="${g.gear.some((it) => it.suit === key && accepts(it, i)) ? 'owned' : ''}">${ico(symbols[i])}</span>`).join('')}</div>
    ${suitLine({ suit: key })}<p>${suit.slots.map((i) => (isRing(i) ? 'Ring' : positions[i])).join(' · ')}</p></section>`
    })
    .join('')}</div>
  ${
    g.gear.some((it) => it.relic)
      ? '<div class="subhead">Active relic effects</div>' +
        g.gear
          .filter((it) => it.relic)
          .map(
            (it) =>
              '<div class="equippedEffect">' +
              chip(it) +
              '<div><b>' +
              name(it) +
              '</b>'+goldValue(it)+'<div>' +
              relics[it.relic][3] +
              '</div></div></div>',
          )
          .join('')
      : ''
  }
  <div class="actions">${btn('bag', 'Inventory')}${btn('loadouts', 'Loadouts')}${btn('traits', 'Traits')}</div>`
}
let huntSlot,
  sourceIndex = 0,
  targetIndex = 0
const huntIcon = (kind, i) => i === 0 ? 'skill_'+kind+'_0' : gearIcon({ slot: i, requires: kind })
function huntBar(t, link = false) {
  const label = t ? className({ archetype: t.kind }) + ' · ' + (t.focus ? relics[t.focus][0]+' · '+(g.focusProgress?.[t.focus]||0)+'/'+focusGoal : positions[t.slot]) : g.idle ? 'Paused · All slots locked' : 'Choose a slot'
  const points = g.huntPoints || 0
  const meter =
    '<span class="tally">' +
    Array.from({ length: huntGoal }, (_, i) => '<i class="' + (i < points ? 'filled' : '') + '"></i>').join(
      '',
    ) +
    '</span>'
  const body =
    ico(t ? huntIcon(t.kind, t.slot) : 'map') +
    '<span><strong>' +
    (link ? 'Loot hunt' : 'Current hunt') +
    ' <b>' +
    points +
    ' / ' +
    huntGoal +
    '</b></strong>' +
    meter +
    '<small>' +
    (g.idle && !g.hunt && t ? 'Idle · ' : '') +
    label +
    '</small></span>'
  return link
    ? '<button class="huntBar" data-act="hunt">' + body + '<em>›</em></button>'
    : '<div class="huntBar">' + body + '</div>'
}
function hunt() {
  const huntClass = g.archetype
  const t = { kind: huntClass, slot: huntSlot }
  const current = huntTarget(g)
  const special = [...huntRelics(t).map((k) => relics[k][0]), ...setsAt(huntSlot).map((k) => suits[k].name)]
  const chosenClass = className(g)
  const already = !g.hunt?.focus && g.hunt?.slot === huntSlot && g.hunt.kind === huntClass
  const selective = selectiveHunt(g)
  const hint = !current && g.idle ? 'Unlock an item or pick a slot to resume.' :
    selective ? 'Idle rotates weaker slots. Pick a slot to earn points from every foe.' :
    g.idle && !g.hunt ? 'Idle fills empty slots first. Then only elites, bosses and outriders count.' :
    'Change targets anytime. You keep the points.'
  const classButton=btn('relicBook','Choose class power',keepers.length+1+huntClasses.indexOf(huntClass),'mini')
  return `<section class="huntSteps"><strong>Choose a reward</strong><p>Pick a slot for your ${chosenClass}. Earn 20 points in combat for a matching Rare or better.</p>${classButton}</section><div class="huntIntro">${huntBar(current)}<div><strong>${selective ? 'Idle hunt points' : 'How to earn hunt points'}</strong><span>${selective?'':'Foe +1 · '}Elite +4 · Boss or outrider +6</span><small>${hint}</small></div></div>
 <div class="huntLayout"><div>
 <div class="huntSlots">${positions.map((label, i) => '<button ' + sig('huntSlot', i) + ' aria-pressed="' + (i === huntSlot) + '">' + ico(huntIcon(huntClass, i)) + '<span>' + label + '</span></button>').join('')}</div>
 </div><div class="huntPrize">
 <div class="eyebrow">Next reward</div>
 ${ico(huntIcon(huntClass, huntSlot))}
 <strong>${positions[huntSlot]}</strong><b>${chosenClass} · Rare or better</b>
 <div>One tier above the region where you finish.</div>
 ${special.length ? '<div class="huntNames"><b>Possible special finds</b><br>' + special.join(' · ') + '</div>' : '<div class="huntNames">Can roll two bonus stats. Visit a forge to replace one.</div>'}
 ${btn('huntStart', already ? 'Hunting this slot' : (g.hunt?.focus?'Switch to ':'Hunt ') + positions[huntSlot].toLowerCase(), 0, 'goldbtn', already)}
 </div></div>
 <div class="footline huntFoot">${bookLink()}<div class="actions">${g.hunt ? btn('huntStop', g.idle ? 'Let Idle choose' : 'Stop hunt') : ''}${btn('bag', 'Inventory')}</div></div>`
}
function smithChoices() {
  const it = g.gear[chosen]
  const available = replaceable(it)
  const old = available[sourceIndex]
  const list = replacements(it, old?.field)
  return { it, old, list, next: list[targetIndex], available }
}
function refit() {
  const { it, old, list, next, available } = smithChoices()
  if (!old || !next || !here(g, 'forge')) return btn('forge', 'Back to forge', chosen)
  const [gold, gems] = reforgeCost(it)
  const key = next.reforged.key
  const stat = (item, k) => G.stat(k, item.stats[k])
  return `<div class="smithTop">${showItem(it)}<div>${positions[chosen]} · Rank ${it.rank} / 5</div></div>
 <div class="subhead">1 · Choose a bonus to replace</div>
 <div class="chooseBonus">${available.map((a, i) => '<button ' + sig('fromBonus', i) + ' aria-pressed="' + (i === sourceIndex) + '">' + stat(it, a.key) + '</button>').join('')}</div>
 <div class="subhead">2 · Choose a new stat</div>
 <div class="newBonuses">${list.map((v, i) => '<button ' + sig('toBonus', i) + ' aria-pressed="' + (i === targetIndex) + '">' + stat(v, v.reforged.key) + '</button>').join('')}</div>
 <div class="smithPreview"><div class="eyebrow">After reforging</div>
 ${showItem(next)}${effectiveChange(next, g, chosen)}
 <small>Reforging keeps the roll percentile and any greater bonus. ${it.reforged ? 'You can change this bonus again.' : 'Only this bonus can be changed again.'} Rank, set, relic power and component stay intact.</small></div>
 <div class="footline huntFoot"><span>${it.locked ? 'Unlock this item first' : g.gold < gold || g.gems < gems ? 'Insufficient materials' : g.idle ? 'Reforging switches to Base.' : 'The preview shows the exact result.'}</span><div class="actions">${btn('forge', 'Back', chosen)}${btn('applyBonus', 'Reforge ' + money(gold, gems), it.id, 'goldbtn', it.locked || g.gold < gold || g.gems < gems)}</div></div>`
}
function filters() {
  const f = g.lootFilter
  return `<div class="subhead">Minimum rarity <span>${g.bag.filter((it) => passes(g, it)).length} of ${g.bag.length} visible</span></div>
 <div class="qualityChoices">${G.rarity.map((q, i) => `<button style="--tone:${G.colors[i]}" aria-pressed="${f.min === i}" ${sig('rarity', i)}><span>◆</span>${q}</button>`).join('')}</div>
 <div class="options">${[
   'Fits my class',
   'Upgrades only',
   'Sets, trophies, infusions and relics only',
 ]
   .map((v, i) => {
     const on = f[['fit', 'upgrade', 'special'][i]]
     return '<div>' + v + btn('filterFlag', on ? 'On' : 'Off', i, on ? 'goldbtn' : '') + '</div>'
   })
   .join('')}</div>
 <div class="options"><div>Maker ${btn('filterMaker', makers[(f.maker || 0) - 1]?.name || 'All makers')}</div><div>Greater rolls only ${btn('filterGreater', f.greater ? 'On' : 'Off', 0, f.greater ? 'goldbtn' : '')}</div></div>
 <div class="options"><div>Stash trips ${btn('bankRule',['Off','Hidden duplicates','All duplicates','All spares'][g.bankRule||0],0,g.bankRule?'goldbtn':'')}</div></div>
 <p class="footnote">${g.bankRule===3?'Near capacity, your hero visits a town chest to store spare gear of any rarity. Lock anything you want to carry.':'Duplicate trips store spare copies through Rare at a town chest when the pack nears capacity.'} Upgrades, locked gear, pinned finds and saved loadouts stay with you. Nothing is sold. Idle has separate rules.</p>
 <p class="footnote">These rules hide enemy drop alerts and backpack entries. Every drop is still collected. Locked items and hunt rewards always show. Quest rewards and vaults stay visible. Idle uses all available gear.</p>
 <div class="actions">${btn('clearFilters', 'Show everything')}${btn('bag', 'View backpack', 0, 'goldbtn')}</div>`
}
function powerChanges(who,it,slot) {
  return changes(who,it,slot).map(({up,name,note}) =>
    '<div class="powerShift"><b class="'+(up?'better':'worse')+'">'+(up?'Gains ':'Loses ')+html(name)+'</b>'+
    (note?' · '+html(note):'')+'</div>').join('')
}
function effectiveChange(it, owner, where, parts=null) {
  if (!fits(owner, it)) return ''
  const result=compareBuild(owner,it,where)
  const next=result.b.stats
  const diff = []
  for (const [key, label, unit = '', digits = 0, scale = 1] of sheetRows) {
    const value = +((next[key] - result.a.stats[key]) * scale).toFixed(digits)
    if (!value) continue
    const higher = key === 'interval' ? value < 0 : value > 0
    diff.push(
      `<b class="${higher ? 'better' : 'worse'}">${value > 0 ? '+' : '−'}${Math.abs(value)}${unit} ${label}</b>`,
    )
  }
  const weight = weightSwap(it, owner, where)
  const lead=gearAdvice(owner,it,where,false,result)
  const details=powerChanges(owner,it,where)+'<div class="diff">'+(diff.join('')||'No stat change')+'</div>'+
    weight+swapLine(g, owner, it, where)
  if(parts){
    parts.push(details)
    const effect=changes(owner,it,where).find(v=>v.up&&v.note&&v.note!=='Technique')
    return lead+(effect?'<p class="effectHelp">'+html(effect.name)+' · '+html(effect.note)+'</p>':'')
  }
  return lead+details
}
function buildCompare() {
  const ready = [0, 1].map((i) => inspectSet(g, i))
  if (ready.some((s) => !s.set || s.slots.some((v) => !v.it))) return ''
  const pair = ready.map(({ set, slots }) =>
    G.evaluate({ ...g, ...set, stance: set.preset?.stance??g.plans[set.tactic].stance, gear: slots.map((s) => s.it) }),
  )
  const rows = sheetRows
    .filter(([k]) => pair[0][k] !== pair[1][k])
    .map((row) => {
      const higher = pair[0][row[0]] > pair[1][row[0]] !== (row[0] === 'interval')
      return `<div><b class="${higher ? 'better' : ''}">${displayStat(pair[0], row)}</b><span>${row[1]}</span><b class="${higher ? '' : 'better'}">${displayStat(pair[1], row)}</b></div>`
    })
    .join('')
  const [a, b] = ready.map(({slots}) => fightingWeight(slots.map(s => s.it)))
  const weight = a.load === b.load ? '' :
    `<div><b>${a.label} ${a.load}</b><span>Combat weight</span><b>${b.label} ${b.load}</b></div>`
  return `<div class="pairStats"><div><b>Loadout 1</b><span>At level ${g.level}</span><b>Loadout 2</b></div>${weight + rows || '<div><span></span>No stat differences</div>'}</div>`
}
function itemView(it,pack=false,comparisons=[],stored=false){
  if(it.empty)return showItem(it)
  const parts=[]
  const verdict=comparisons.map(([who,where])=>effectiveChange(it,who,where,parts)).join('')
  const entries=Object.entries(allStats(it)).filter(([,v])=>v)
  const stats=entries.slice(0,3).map(([k,v])=>G.stat(k,v))
  const directPin = menu==='bag'
  const heading=pack?'':'<strong style="color:'+G.colors[it.quality]+'">'+html(name(it))+'</strong>'+
    (menu==='shop'?'<small> · Sells for '+money(G.sell(it))+'</small>':goldValue(it))+
    '<span class="itemType">'+(stored?G.rarity[it.quality]+' · ':'')+(isRing(it.slot)?'Ring':positions[it.slot])+'</span>'
  return heading+'<div class="itemStats">'+stats.join(' · ')+(entries.length>3?' · +'+(entries.length-3)+' more':'')+(it.requires?' · '+displayName(it.requires):'')+'</div>'+
    verdict+'<details class="itemFold" data-fold="item'+it.id+'"><summary>Details</summary>'+
    parts.join('')+detailed(it,pack)+gearInfo(it,!directPin)+'</details>'+
    (directPin ? btn('lootPins',pinReason(g,it)?'View loot pins':'Pin effect',it.id,'mini wishBtn') : '')
}
const comparisonsFor=it=>G.party(g).filter(who=>fits(who,it)).map(who=>[who,destination(who,it)])
function selectedGear(it) {
  const canLead = fits(g, it), who = g
  const where = ringChoice ?? destination(who, it)
  const current = who.gear[where]
  const rings = isRing(it.slot)
    ? '<div class="ringHand">' +
      [2, 10].map((i) => btn('ringHand', positions[i], i, where === i ? 'mini goldbtn' : 'mini')).join('') +
      '</div>'
    : ''
  return `<div class="compareHeading"><div><div class="eyebrow">${positions[where]} · ${G.rarity[it.quality]} · Tier ${it.tier}${pieceWeight(it)}</div><strong style="color:${G.colors[it.quality]}">${html(name(it))}</strong>${goldValue(it)}</div>
    ${btn('equip', 'Equip', chosen, 'goldbtn', !canLead || (g.phase !== 'dead' && g.hero.hp <= 0))}</div>
   <div class="quickCompare">${rings}<div class="compare">${current.empty?positions[where]+" · Empty":("Replaces "+html(name(current))+goldValue(current))}</div>
   </div>
   ${itemView(it,true,[[who,where]])}
   <div class="actions">${here(g, 'shop') ? btn('sell', 'Sell ' + money(G.sell(it)), chosen, '', it.locked) : ''}${here(g, 'forge') ? btn('salvage', (it.relic && !g.recipes.includes(it.relic) ? 'Learn recipe & salvage ' : 'Salvage ') + money(0, G.salvage(it)), chosen, '', it.locked) : ''}</div>${itemActions(it, chosen)}`
}
function heldLoot() {
  const items = g.overflow
  if (!items.length) return btn('bag', 'Inventory')
  const recent = [...items].sort((a, b) => b.id - a.id)
  const it = items.find((v) => v.id === chosen) ?? recent[0]
  const free = g.bag.length < packCapacity
  const next = items[0] === it
  const who = g
  const slot = destination(who, it)
  const current = who.gear[slot]
  return `<div class="subhead">Newest first · ${items.length} held ${btn('bag', 'Inventory', 0, 'mini')}</div>
 <p class="footnote">Sell, salvage or store gear to free space. Store all at a town chest to bank the entire pack and held loot.</p>
 <div class="gridpack">${recent
   .map(
     (v) =>
       `<button aria-label="${html(name(v))} · ${G.sell(v)} gold" title="${html(name(v))} · ${G.sell(v)} gold" ${sig('selectHeld', v.id)} class="${it === v ? 'selected' : ''}">${chip(v)}${goldValue(v)}${[g].some((owner) => owner && gain(owner, v) > 0.001) ? '<b class="upgradeMark">↑</b>' : ''}</button>`,
   )
   .join('')}</div>
 <div class="nextHeld"><span>Next in pack · <b>${html(items[0].name)}</b>${goldValue(items[0])}</span><div>${btn('lockHeld', it.locked ? 'Unlock' : 'Lock', it.id, 'mini')} ${btn('nextHeld', free ? 'Take now' : next ? 'Next in pack' : 'Take next', it.id, 'mini goldbtn', !free && next)}</div></div>
 <div class="detail"><div class="eyebrow">${positions[it.slot]} · ${G.rarity[it.quality]} · Tier ${it.tier}</div>
 ${itemView(it,false,[[who,slot]])}
 ${fits(who, it) ? '<div class="compare">Equipped · ' + who.heroName + ' · ' + html(name(current)) + goldValue(current) + '</div>' : '<div class="footnote">For another class</div>'}</div>`
}
const pickId = row => row.it.id * 2 + row.ally
function gearPicks() {
  const rows = shortlist(g)
  const active = rows.find(row=>pickId(row)===chosen) || rows[0]
  const top = '<div class="subhead">'+(active ? btn('jumpPicks','View list · '+rows.length+' ↓',0,'mini') : 'Pack & held loot')+btn('bag','Inventory',0,'mini')+'</div>'
  if (!active) return top + '<p>No unlocked upgrades or new build options. Locked gear stays out of this list.</p>'
  const {it,who,slot:where,held} = active
  const current = who.gear[where]
  const inspect = '<div class="detail pickPreview"><div class="eyebrow">'+html(who.heroName)+' · '+positions[where]+' · '+G.rarity[it.quality]+(held?' · Held':'')+'</div>'+
    '<div class="compareHeading"><div><strong style="color:'+G.colors[it.quality]+'">'+html(name(it))+'</strong>'+goldValue(it)+'</div>'+
    (held ? btn('heldLoot','Review held',it.id,'goldbtn') :
      btn('wearPick','Equip',pickId(active),'goldbtn',g.phase!=='dead'&&who.hero.hp<=0))+'</div>'+
    '<div class="compare">'+(current.empty?'Empty slot':'Replaces '+html(name(current)))+'</div>'+
    itemView(it,true,[[who,where]])+'</div>'
  function group(best, title) {
    const list = rows.filter(r=>r.best===best)
    if(!list.length)return ''
    return '<h3>'+title+'</h3><div class="pickGrid">'+list.map(row=>{
      const {it,who,report,options,slot,held}=row
      const label = options[0]?.name || reason(report,who) || 'Better fit'
      return '<button '+sig('inspectPick',pickId(row))+' aria-pressed="'+(active===row)+'">'+chip(it,who)+
        '<span><small>'+html(who.heroName)+' · '+positions[slot]+(held?' · Held':'')+'</small><b style="color:'+G.colors[it.quality]+'">'+html(name(it))+'</b>'+
        '<span>'+html(label)+'</span></span></button>'
    }).join('')+'</div>'
  }
  return top + inspect + '<p class="footnote pickList">Pack and held loot · Includes filtered items. Skips locked gear and slots.</p>'+
    group(true,'Best upgrades by slot') + group(false,'Other build options')
}
let packPage=0
function bag() {
  const visible = orderedItems(g.bag.map((it, i) => ({ it, i })).filter(({ it }) => passes(g, it)), g.packSort)
  if (chosen >= 0 && !visible.some((v) => v.i === chosen)) chosen = visible[0]?.i ?? -1
  const pickedIndex = visible.findIndex(v=>v.i===chosen)
  if(pickedIndex>=0) packPage=Math.floor(pickedIndex/packPageSize)
  const start=packPage*packPageSize
  const pick = g.bag[chosen]
  if (!pick || !isRing(pick.slot)) ringChoice = null
  const focus = pick ? (ringChoice ?? destination(g, pick)) : slot
  const eq = g.gear[focus]
  const hidden = g.bag.length - visible.length
  return `${controlNote()}${nearby()}<div class="two">
 <div class="wornSide">
  <div class="subhead">${g.heroName} · ${className(g)} ${btn('sheet', 'Character sheet', 0, 'mini')}</div>
  ${outfitGrid(focus, 'wear')}
  ${stats()}
  ${techniquePanel(g,ico)}
  ${weightSummary(g.gear)}
  <div class="actions">${g.level>=3?btn('loadouts','Loadouts'):''}${btn('talents', 'Progression')}${btn('tactics', 'Tactics')}</div>
 </div>
 <div class="packSide">
  <div class="subhead">${'Backpack'} <span>${g.bag.length} / ${packCapacity}  · ${Math.max(0,packCapacity-g.bag.length)} free</span>${btn('filters', hidden ? hidden + ' hidden' : 'Loot filter', 0, 'mini')}</div>
  <div class="wishTools">${g.bag.length||g.overflow.length?btn('gearPicks','Gear shortlist',0,'mini goldbtn'):''}${g.level>=3||g.bag.length>=10||g.lootPins?.length?pinLink():''}${trayLink()}</div>
  ${g.overflow.length ? '<button class="heldLink" data-act="heldLoot"><span>Held loot · ' + g.overflow.length + '</span><b>Review finds ›</b></button>' : ''}
  ${huntReady(g)?'<div class="huntPair">'+huntBar(huntTarget(g), true)+bookLink()+btn('treasures','Treasures',0,'mini')+'</div>':''}
  ${sortBar(g,false)}
  <div class="packPages" aria-label="Backpack pages">${Array.from({length:packCapacity/packPageSize},(_,i)=>'<button '+sig('packPage',i)+' aria-pressed="'+(packPage===i)+'">Slots '+(i*packPageSize+1)+'–'+((i+1)*packPageSize)+' <small>'+Math.max(0,Math.min(packPageSize,visible.length-i*packPageSize))+' shown</small></button>').join('')}</div>
  <div class="gridpack">${Array.from({ length: packPageSize }, (_, offset) => {
    const n=start+offset
    const entry = visible[n]
    if (!entry) return n < g.bag.length ? '<span class="empty filteredSlot" title="Item hidden by filter">Hidden</span>' : '<span class="empty" aria-label="Free slot"></span>'
    const { it, i } = entry
    return `<button aria-label="${html(name(it))} · ${G.sell(it)} gold" title="${html(name(it))} · ${G.sell(it)} gold" ${sig('select', i)} class="${i === chosen ? 'selected' : ''}"><i class="slotStamp">${ico(symbols[it.slot])}</i>${chip(it)}${goldValue(it)}${ [g].some((v) => v && gain(v, it) > 0.001) ? '<b class="upgradeMark">↑</b>' : ''}</button>`
  }).join('')}</div>
  <div class="detail">${
    pick
      ? selectedGear(pick)
      : `<div class="eyebrow">${positions[focus]} · ${eq.empty ? 'Empty' : G.rarity[eq.quality] + ' · Tier ' + eq.tier}</div>${itemView(eq)}${itemActions(eq, -1 - focus)}
     <p>${hidden && !visible.length ? 'Your loot filter hides all items.' : g.bag.length ? 'Select an item to compare.' : 'Your next find will appear here.'}</p>${here(g, 'forge') ? btn('forge', 'Use forge', focus) : ''}`
  }</div>
  </div></div><div class="footline storageHint"><span>${g.overflow.length ? g.overflow.length + ' extra drops held for storage. ' : ''}Stash · ${g.storage.length} items</span>${g.homeId&&!g.pendingTown&&!g.contract&&!decision(g)&&!here(g,'shop')&&g.town?.depart==null ? btn('sellTrip',g.town?'Walk to market':'Go sell · '+home(g).name,0,g.bag.length>=packCapacity?'mini goldbtn':'mini') : ''}${
    g.town
      ? btn(
          'visit',
          'Visit stash',
          home(g).places.findIndex((p) => p.kind === 'stash'),
          'mini',
        )
      : btn(
          'town',
          g.contract
            ? 'Contract details'
            : g.pendingTown
              ? 'Cancel portal'
              : g.phase === 'dead'
                ? 'Regroup in town'
                : 'Town portal',
          0,
          'mini',
        )
  }</div>`
}
function compare(it, eq) {
  it = { ...it, stats: allStats(it) }
  eq = { ...eq, stats: allStats(eq) }
  const list = Object.keys({ ...it.stats, ...eq.stats })
  return (
    list
      .map((k) => {
        const d = (it.stats[k] || 0) - (eq.stats[k] || 0)
        if (!d) return ''
        return (
          '<b class="' +
          (d > 0 ? 'better' : 'worse') +
          '">' +
          (d > 0 ? '+' : '−') +
          G.stat(k, Math.abs(d)).slice(1) +
          '</b>'
        )
      })
      .join('') || 'Same stats'
  )
}
function powerHint(mark, stats) {
  const hit = stats.atk * (1 + (stats[mark === 'chill' ? 'frost' : mark] || 0) / 100)
  return {
    bleed: Math.round(hit * 0.12) + ' per cut / s · 3s',
    venom: Math.round(hit * 0.1) + ' per dose / s · 4s',
    chill: Math.round(hit * 0.65) + ' on Shatter',
    void: Math.round(hit * 0.55) + ' on expiry · 3s',
  }[mark]
}
function rangerPanel() {
  const n = glowmawKills(g)
  if (!n || g.archetype !== 'ranger') return ''
  const basic = g.build[0]
  const old = choices(g, 0)[basic.rune]
  const pause = g.enemies.length && g.phase !== 'dead'
  const rule = !old ? 'Learn either basic rune to try a technique.' : pause ? 'Change techniques between fights.' :
    n < 2 ? (g.rangerStudy ? 'Defeat Glowmaw again to learn both techniques.' : 'Pick one now. Defeat Glowmaw again to learn the other.') : 'Both techniques learned. Use one at a time.'
  return `<section class="rangerTrophy"><div class="subhead">Glowmaw trophy · Briar shot</div>
  <div class="soft">${rule} ${old ? 'Your ' + old.name + ' rune stays learned.' : ''}</div>
  <div class="runePair">${rangerTechniques.slice(1).map((t,i) => {
    const current = basic.technique === i+1
    const locked = n < 2 && g.rangerStudy && g.rangerStudy !== i+1
    return `<div><b>${t.name}</b><p>${t.desc}</p>${btn('rangerStudy', current ? 'Restore ' + old.name : locked ? 'Rematch to learn' : 'Use ' + t.name, current ? 0 : i+1, current ? 'mini' : 'mini goldbtn', locked || pause || !old)}</div>`
  }).join('')}</div></section>`
}
function runeRow(i) {
  const active = rune(g, i)
  const message = !g.build[i].known
    ? 'Learn this skill first'
    : active
      ? active.technique ? active.name + ' equipped' : 'One rune equipped'
      : 'Choose one · 1 point'
  return `<section class="runeRow">
 <div class="subhead">Skill rune <span>${message}</span>${active ? btn('removeRune', 'Refund rune', i, 'mini') : ''}${btn('synergies', 'Synergies', i, 'mini')}</div>
 <div class="runePair">${choices(g, i)
   .map((r, k) => {
     const owned = r === active,
       available = canLearn(g, i, 8 + k),
       m = marks[r.mark]
     const pairs = { bleed: 'storm', venom: 'fire', void: 'fire or storm', chill: 'fire or crits' }
     return `<button class="runeCard ${owned ? 'set' : ''}" style="--tone:${m.color}" ${sig('learn', 8 + k)} aria-pressed="${owned}" ${available ? '' : 'disabled'}>
 <i>${ico(m.shape)}</i><div><div class="runeName"><strong>${r.name}</strong><small>${m.name}</small>${pix(owned ? 'check' : available ? 'plus' : 'lock')}</div>
 <div class="runeDesc">${r.desc}</div><div class="runeHint">≈ ${powerHint(r.mark, g.stats)} · Pair with ${pairs[r.mark]}</div></div></button>`
   })
   .join('')}</div></section>`
}
function synergies() {
  const team = [g]
  const suppliers = sourceReport(g).labels
  function suggestion(key) {
    if (key === 'fire' || key === 'storm') {
      const id = key === 'fire' ? 1 : 2
      return [id, schools(g)[id].name]
    }
    const i = [...new Set([...g.slots, 0, 1, 2, 3, 4, 5, 6, 7])].find((i) =>
      choices(g, i).some((r) => r.mark === key),
    )
    return [i, choices(g, i).find((r) => r.mark === key).name + ' · ' + schools(g)[i].name]
  }
  const recipe = (r, index) => {
    const selectedPath = branchFor(g, r.id)
    const paths = [['Classic', r.desc], ...specializations[r.id]]
    const states = paths
      .map(
        ([label, desc], j) =>
          `<button class="reactionPath" ${sig('specialize', index * 3 + j)} aria-pressed="${selectedPath === j}" ${canSpecialize(g) ? '' : 'disabled'}><b>${selectedPath === j ? '◆ ' : ''}${label}</b><span>${desc}</span></button>`,
      )
      .join('')
    const first = suppliers(r.mark)
    const other = r.id === 'fever' ? 'bleed' : r.id === 'red' ? 'storm' : 'fire'
    const second =
      r.id === 'rift'
        ? [...suppliers('fire'), ...suppliers('storm')]
        : r.id === 'shatter'
          ? selectedPath
            ? [schools(g)[0].name]
            : ['Critical hit', ...suppliers('fire')]
          : suppliers(other)
    const ready = first.length && second.length
    const [id, t] = suggestion(!first.length ? r.mark : other)
    return `<section class="reactionCard ${ready ? 'ready' : ''}" style="--tone:${r.color}">
    <div class="reactTitle"><div class="reactIcons">${ico(marks[r.mark].shape)}<span>+</span>${ico(other === 'fire' ? 'fire' : other === 'storm' ? 'bolt' : 'cut')}</div>
    <div><strong>${r.name}</strong><small>${marks[r.mark].name} + ${r.id === 'shatter' && selectedPath ? (selectedPath === 1 ? 'Basic hit' : 'Basic, fire or crit') : r.trigger}</small></div></div>
    <div class="reactBody">
    ${ready ? `<div class="sourceNote">✓ ${html(first.join(' / '))} + ${html(second.join(' / '))}</div>` : `<button class="tryRune" ${sig('talents', id)}>Try ${t} ›</button>`}</div><div class="pathGrid">${states}</div></section>`
  }
  return `<div class="reactIntro"><div><strong>${team.map((w) => w.heroName).join(' & ')} · ${team.length > 1 ? 'Shared marks' : 'Skill synergies'}</strong><p>${autoTrain(g) ? 'Auto training selects specializations. Your personal choices are saved.' : canSpecialize(g) ? 'Pick one effect per reaction for ' + g.heroName + '. Switch freely between fights. Save your choices with a loadout.' : 'Finish this fight to change specializations.'}</p></div>${btn('talents', 'Skill trees', chosen, 'mini')}</div>
 <div class="markBook">${Object.entries(marks)
   .map(
     ([k, m]) =>
       `<section style="--tone:${m.color}"><div>${ico(m.shape)}<strong>${m.name}</strong></div><span>${m.desc}</span><small>≈ ${powerHint(k, g.stats)}</small></section>`,
   )
   .join('')}</div>
 <div class="subhead">Reaction specializations <span>Each uses the triggering hero’s build.</span></div>
 <div class="reactionList">${reactions.map(recipe).join('')}</div>
 <p class="footnote">Briar, Thorn, Rime and Eclipse can mark foes. Ember and Tempest pulses leave marks intact. Only a later direct hit can spend a mark. Each infusion triggers once at most per swing.</p>
 `
}
function progressionTabs() {
  const {skills,picks,passives,total}=training(g,G.traits(g))
  return '<div class="progressTabs"><div role="group" aria-label="Progression">'+
    ['Skill trees','Traits','Passives'].map((label,i)=>{
      const n=[skills,picks,passives][i]
      return '<button data-act="progressTab" data-id="'+i+'" aria-pressed="'+(menu===progression[i])+'">'+label+(n?' <b>'+n+'</b>':'')+'</button>'
    }).join('')+'</div><strong>'+total+' to spend</strong></div>'
}
function talents() {
  const i = chosen,
    tree = skillView(g,i),
    build = g.build[i],
    earned = spent(g, i)
  function node(n, name, body, owned, blocked, klass = '') {
    const enabled = canLearn(g, i, n)
    const badge = owned ? pix('check') : blocked ? pix('lock') : enabled ? pix('plus') : ''
    return `<button class="treeNode ${klass} ${owned ? 'owned' : ''} ${enabled ? 'can' : ''} ${blocked && !owned ? 'locked' : ''}" ${sig('learn', n)} ${enabled ? '' : 'disabled'}><strong>${name}</strong><span>${body}</span><i>${badge}</i></button>`
  }
  const full = g.slots.length >= 4 && !build.known
  const mastery = [
    '+8% attack power',
    '+19% ' + schools(g)[1].name + ' damage',
    '+18% ' + schools(g)[2].name + ' damage',
    '+3% healing',
    '+2.5% shield strength',
  ][i] || '+10% skill damage'
  const early = !g.cycle && g.level < 4
  const count = pointLabel(g.points,'skill')
  const tabs = schools(g).map((t,k)=>
    '<button '+sig('inspect', k)+' aria-pressed="'+(i===k)+'" class="tile '+(i===k?'chosen':'')+'">'+
    ico(t.icon)+'<span>'+t.name+'</span>'+(g.build[k].known?pix('check'):'')+'</button>').join('')
  const limbs = '<div class="limbs">'+tree.branches.map(([name,desc,...leaves], k)=>{
    const blocked=!build.known || (build.path>=0 && build.path!==k)
    const children=leaves.map(([title,body],l)=>
      node(3+2*k+l,title,body,build.path===k && build.leaf===l,build.path!==k || (build.leaf>=0 && build.leaf!==l))).join('')
    return '<section>'+node(k+1,name,desc,k===build.path,blocked)+
      '<div class="limbs leaves">'+children+'</div></section>'
  }).join('')+'</div>'
  const masteryLabel = g.level<5?'Mastery at level 5':school(g)?.[0]||'Choose a mastery'
  const note=full?'Refund another skill to make room.':
    !build.known?(g.points?'Costs 1 point':'Earn a point to learn this skill'):
    build.leaf>=0?mastery+' per rank.':!g.points?'Earn another point to upgrade.':build.path<0?'Pick one branch. Refunds are free.':'Choose a specialization.'
  const status = build.known ? (i===0?'Basic attack':g.manual?'Slot '+(g.slots.indexOf(i)+1):'Auto cast · Slot '+(g.slots.indexOf(i)+1)) : 'New skill'
  const learnBtn=!build.known && !full?btn('learn','Learn '+tree.name,0,'goldbtn',!canLearn(g,i,0)):''
  const hero = '<div class="skillFocus skillTone'+i+'">'+ico(tree.icon)+
    '<div><small>'+status+' · '+timing(g,i)+'</small><h3>'+tree.name+'</h3><p>'+tree.root+'</p></div>'+
    (learnBtn?'<div class="learnAction">'+learnBtn+'<small>'+note+'</small></div>':'')+'</div>'
  const showTree = build.known || !early
  const runes = hasRunes(g)?runeRow(i):''
  return '<div class="overview spec">'+classPortrait(g.archetype,g)+'<div><strong>'+g.heroName+' · '+className(g)+'</strong><div>'+g.slots.length+' / 4 skills</div></div>'+
    (hasRunes(g)?btn('synergies','Synergies',i,'mini topSynergy'):'')+
    '<div class="right">'+count+'<small class="training">Training · '+g.stats.trained+' of '+(g.level-1)+'<br>+2 attack and +6 HP per skill point, up to level − 1</small></div></div>'+
    '<div class="skilltabs">'+tabs+'</div>'+hero+
    '<div class="footline skillfoot">'+(learnBtn?'':'<span>'+note+'</span>')+
    (build.leaf>=0?btn('learn','Skill rank '+build.rank+'/5',7,'mini goldbtn',!canLearn(g,i,7)):'')+
    (earned?btn('unlearn','Refund tree · '+earned,i,'mini'):'')+
    (decision(g)==='level'&&!g.points&&!training(g,G.traits(g)).passives&&!G.traits(g).some(([lv],j)=>lv<=g.level&&(g.traits?.[j]??-1)<0)&&g.level<5?
       btn('continueJourney','Continue',0,'goldbtn'):'')+'</div>'+
    (hasRunes(g)?techniquePanel(g,ico)+techniqueNote(g,i):'')+
    (showTree?limbs:
    '<details class="talentPeek" data-fold="branch'+i+'"><summary>Preview upgrades · '+tree.branches[0][0]+' or '+tree.branches[1][0]+'</summary>'+limbs+runes+'</details>')+
    skillLine(g,i)+(showTree?runes:'')+(i===0&&hasRunes(g)?rangerPanel():'')+
    '<div class="powerLink masteryInfo"><div><b>'+masteryLabel+'</b><span>'+
    (school(g)?.[3+g.discipline?.leaf]?.[0]||'Capstone at level 9')+'</span></div>'+btn('mastery','Masteries',0,'mini')+'</div>'
}
function imprintPanel() {
  const it = g.gear[chosen],
    options = imprintOptions(g, it)
  const lost = options[0]?.lost
  if (!lost) return btn('forge', 'Back to forge', chosen)
  const [n, s] = imprintPrice
  return `<div class="module">${itemView(it)}
    <div class="compare">Permanently replaces ${G.stat(lost, it.stats[lost])}</div>
    <p class="soft">Choose a learned power. The item stays Rare and keeps its maker, part, other rolls, rank and component. Each Rare accepts one imprint.</p>
    ${options.map(({ key }) => '<div class="pickup"><div><b>' + relics[key][0] + '</b><p>' + relics[key][3] + '</p></div>' + btn('imprint', 'Imprint ' + money(n, s), Object.keys(relics).indexOf(key), 'mini goldbtn', g.gold < n || g.gems < s) + '</div>').join('')}
    ${btn('forge', 'Back to forge', chosen, 'mini')}</div>`
}
function forgeExtras(it, recipesOnly) {
  const list = Array.from(new Set([...g.recipes, ...(knows(g, 1) ? ['thaw'] : [])])).filter(k=>fitsPower(g,k))
  if (!recipesOnly) return `<div class="module"><div class="subhead">Component · ${name(it)}${goldValue(it)}</div>${gearInfo(it)}
 ${
   it.empty
     ? 'Equip an item first.'
     : it.stone != null
       ? btn(
           'unsocket',
           'Recover component ' + (recoveryCost(g) ? money(0, 2) : '· Free'),
           chosen,
           '',
           g.gems < recoveryCost(g) || it.locked,
         )
       : stones
           .map(([stone, town, stats, desc], i) =>
             i >= 6 && !knows(g, i)
               ? ''
               : `<div class="pickup"><b>${stone} · +${desc}</b>${btn('socket', g.stones[i] ? 'Insert · ' + g.stones[i] + ' owned' : knows(g, i) ? 'Craft & insert ' + money(24, 5) : 'Discover ' + town, i, 'mini', it.locked || (!g.stones[i] && (!knows(g, i) || g.gold < 24 || g.gems < 5)))}</div>`,
           )
           .join('')
 }
 <p class="soft">One component per item. ${recoveryCost(g) ? 'Recover it for 2 crystals.' : 'Senn recovers it for free.'} Locked gear stays unchanged.</p>${bondList(g.gear)}</div>`
 return `<div class="module"><div class="subhead">Named recipes</div>
 ${list.map((k) => `<div class="pickup"><div><b>${relics[k][0]}</b><p>${relics[k][3]}</p></div>${btn('makeRelic', 'Craft ' + money(70, 12), Object.keys(relics).indexOf(k), 'mini', g.gold < 70 || g.gems < 12 || g.bag.length >= packCapacity)}</div>`).join('')}
 <p class="soft">Discover Kilnreach for Thawguard. Salvage a named relic to learn its recipe. Equip a Rare in the same slot to imprint its power in place of a suffix.</p></div>`
}
let forgeTab=0,smithNotice=''
function strikeFlash(message,fail=false){
  return '<div role="status" class="smithResult '+(fail?'failed':'')+'">'+html(message)+Array.from({length:18},(_,i)=>'<i style="--dx:'+Math.round(Math.cos(i*2.4)*175)+'px;--dy:'+Math.round(Math.sin(i*2.4)*75)+'px"></i>').join('')+'</div>'
}
function armorFit(it) {
  if (!fitsWeight(it)) return ''
  const current = itemWeight(it)
  const weight = fightingWeight(g.gear)
  const options = [1,2,3].map(n => {
    const w = proposedWeight(g.gear, chosen, n)
    return '<button type="button" '+sig('fitArmor',n)+' aria-pressed="'+(current===n)+'" '+
      (it.locked?'disabled':'')+'><b>'+weightNames[n]+' · '+n+'</b><small>→ '+w.label+' · '+w.load+'</small></button>'
  }).join('')
  return '<section class="smithSteps weightForge"><div><strong>Armor fit</strong><small>Free</small></div>'+
    '<p>Choose a fit. Each option shows your new combat weight.</p>'+
    '<div class="fitOptions" role="group" aria-label="Armor fit">'+options+'</div>'+
    '<div class="weightEffects">'+weightEffects(weight)+'</div></section>'
}
function forge() {
  const it = g.gear[chosen],
    maxed = it.empty || it.rank >= 5
  const [c, s] = G.upgradeCost(it, g)
  const preview = JSON.parse(JSON.stringify(it))
  if (!maxed) G.strengthen(preview)
  const nav='<div class="smithTabs">'+['Improve','Craft','Components','Recipes'].slice(0,district(g)===1&&!g.gear.some(it=>it.stone!=null)?1:4).map((v,i)=>'<button data-act="smithTab" data-id="'+i+'" aria-pressed="'+(forgeTab===i)+'">'+v+'</button>').join('')+'</div>'
  const select=outfitGrid(chosen,'select')
  const head=atCounter(g,btn,'forge')+nav+smithNotice
  if(forgeTab===2)return head+'<p>Select worn gear to add or remove a component.</p><div class="two"><div>'+select+'</div><div>'+forgeExtras(it,false)+'</div></div>'
  if(forgeTab===3)return head+forgeExtras(it,true)+(g.town?recipes(g,home(g),btn,money,ico,G.icons,G.stat):'')
  if(!forgeTab){
    const row=(title,explain,buttons)=>'<section class="smithSteps"><strong>'+title+'</strong><p>'+explain+'</p>'+buttons+'</section>'
    const locked=!!(it.empty||it.locked)
    return head+'<div class="two"><div><div class="subhead">Equipped gear</div>'+select+
      (it.empty?'<p>Equip an item or craft one first.</p>':itemView(it))+'</div><div>'+
      (locked?'<p>'+(it.empty?'Choose worn gear.':'Unlock this item in Inventory first.')+'</p>':'')+
      (it.empty?'':row('Upgrade · '+it.rank+' / 5',!maxed&&!c&&!s?'Bram’s gift for bringing Pip home.':'Raise base stats. Always succeeds.',
       '<div class="diff">'+(maxed?'Fully upgraded':compare(preview,it))+'</div>'+btn('enhance',maxed?'Max rank':!c&&!s?'Free upgrade':'Upgrade '+cost(it),chosen,'goldbtn',maxed||locked||g.gold<c||g.gems<s)))+
      armorFit(it)+
      (replaceable(it).length?row('Reforge','Replace one bonus. Keep the rest.',btn('refit','Replace bonus',chosen,'',locked)):'')+
      ((district(g)>=3||it.temper?.rank)&&it.quality>=2&&!it.empty?row('Temper · '+(it.temper?.rank||0)+' / 3','Gain attack, spell power or armor. Failure costs materials and may lower your temper rank.',btn('temperMenu','Review tempering',chosen,'',locked)):'')+
      (district(g)>1 && !it.empty && (g.level>=3||g.ore)?row('Runesmith','Spend star ore to carve a combat effect.',btn('inscription','View runes · '+(g.ore||0)+' ore',chosen,'mini',locked)):'')+
      (imprintOptions(g,it).length?row('Imprint','Apply a known relic power in place of a suffix.',btn('imprintPanel','Imprint power',chosen,'mini',locked)):'')+
      (it.quality===2&&!it.relic&&signature(it)?'<p>Signature gear cannot receive an imprint.</p>':'')+
      (it.quality===2&&!it.relic&&!signature(it)&&it.reforged?.field==='prefix'?'<p>Reforging the prefix locked the suffix against imprinting.</p>':'')+
      (it.relic?row('Transfer roll','Move one exceptional bonus onto this relic.',btn('transferRoll',it.transferred?'Already transferred':'Transfer roll',chosen,'mini',locked||!!it.transferred)):'')+'</div></div>'+trayLink(true)
  }
  return head+`<p>Choose a slot, then craft a random item or a set piece.</p>
    <div class="craft">
      ${ico('forge')}
      <h3>${slotNames(g)[slot]}</h3>
      <div class="craftslots">${G.icons.map((icon, i) => `<button aria-label="Craft ${slotNames(g)[i]}" class="tile ${i === slot ? 'chosen' : ''}" ${sig('craftType', i)}>${ico(icon)}</button>`).join('')}</div>
      <p>Tier ${G.gearTier(g)} · Random bonus<br><span style="color:${G.colors[2]}">Rare</span> · <span style="color:${G.colors[3]}">Epic</span> · <span style="color:${G.colors[4]}">Mythic</span></p>
      ${btn('craft', g.bag.length === packCapacity ? 'Backpack full' : 'Craft ' + money(35, 6), slot, 'goldbtn', g.gold < 35 || g.gems < 6 || g.bag.length >= packCapacity)}
      ${setsAt(slot)
        .map(
          (k) =>
            '<div class="setCraft"><b style="color:' +
            suits[k].color +
            '">' +
            suits[k].name +
            '</b>' +
            btn(
              'makeSet',
              'Craft ' + money(70, 10),
              suitKeys.indexOf(k),
              'mini',
              g.gold < 70 || g.gems < 10 || g.bag.length >= packCapacity,
            ) +
            '</div>',
        )
        .join('')}
    </div><div class="footline">${btn('bag', 'Inventory', 0, 'mini')}</div>
  `
}
function marketGuest(){
  if(!g.town)return ''
  const id=Couriers.regionId(g,home(g)),r=Couriers.link(g,id)
  if(!r)return ''
  const s=Couriers.routes[id]
  const imports=r.path==='trade'?'<p class="soft">Imports from '+villages[id][0]+' · '+s.item+'</p>':''
  if(r.step!=='settled')return imports
  const gift=r.thanks?'<p>'+(r.thanks==='tools'?'The new freight lift is running. We can restock here for 5 gold.':s.end)+'</p>':'<p>We saved you something for the road. What do you need?</p><div class="actions">'+
    btn('roadGift','3 star ore',0,'mini goldbtn')+btn('roadGift','8 crystals',1,'mini')+btn('roadGift','Freight lift · restock for 5 gold',2,'mini')+'</div>'
  return imports+'<section class="detail roadFriend"><div class="roadIdentity">'+likeness(s.name)+'<strong>'+s.name+' · '+Couriers.bond(r)+'</strong></div>'+gift+'</section>'
}
function shop() {
  const goSell = '<div class="hearthRow sellRoute">'+btn('bag', 'Sell items · '+g.bag.length+'/'+packCapacity,0,'goldbtn')+
    (g.town&&!decision(g)?btn('visit', 'Walk to stash', 3, 'mini')+btn('visit', g.town.foot?'Leave by gate':'Return to trail',4,'mini'):'')+'</div>'
  return `<div class="subhead">${g.marketVillage!=null&&!g.town?villages[g.marketVillage][3]+' · '+villages[g.marketVillage][1]:g.town ? home(g).market + ' · ' + place(g, 'shop').owner : g.caravan ? g.caravan + ' · Caravan sale' : 'Trader’s wares'} ${btn('refresh', 'Restock ' + money(Couriers.restockCost(g)), 0, 'mini', g.gold < Couriers.restockCost(g))}</div>
 ${goSell}
 ${marketGuest()}
 ${g.marketVillage!=null&&!g.town?'<p class="soft">'+villages[g.marketVillage][1]+' stocks '+villages[g.marketVillage][4]+' equipment · '+(memory(g).outpost.stage===3?'30% village discount':'10% village discount')+'</p>':''}
 ${trayLink(true)}
 ${g.town && hasFactions(g) ? marketNews(g, home(g)) + guildLink(g, home(g)) : ''}
 ${district(g)>1 && g.settlements.hearthmere.choice === 'supply' && g.town?.id === 'hearthmere' ? `<div class="module pickup"><b>Ferry shipment · Reed component · +8% haste</b>${btn('buyReed', 'Buy ' + money(14), 0, 'mini', g.gold < 14)}</div>` : ''}
 ${district(g)>1?exchangePanel(g, btn):''}<div class="cards shop">${stock(g)
   .map((it, i) => ({ it, i }))
   .sort(
     (a, b) =>
       Number(!!b.it?.faction) - Number(!!a.it?.faction) ||
       Number(!!b.it?.signature) - Number(!!a.it?.signature),
   )
   .map(({ it, i }) =>
     it
       ? `
  <div class="detail"><div class="buyPrice">Buy ${money(G.price(it))}</div><div class="eyebrow">${G.rarity[it.quality]} · Tier ${it.tier}${it.discount ? ' · −' + it.discount + '%' : ''}</div>${itemView(it,false,comparisonsFor(it))}
  ${btn('buy', g.bag.length >= packCapacity ? 'Backpack full' : 'Buy ' + money(G.price(it)), i, 'goldbtn', g.gold < G.price(it) || g.bag.length >= packCapacity)}</div>`
       : '<div class="detail sold">Sold</div>',
   )
   .join('')}</div>
 <div class="footline">${btn('bag', 'Sell items', 0, 'mini')}</div>`
}
function vaultUpgrades(other, picks) {
  const who = g
  const options = picks
    .map(
      ({ it, old, value, slot }) => `<div class="vaultPick">
 <div>${itemView(it,false,[[who,slot]])}</div>
 <div class="vaultSwap"><div class="eyebrow">Replaces</div>${itemView(old)}</div>
 <div class="vaultAction"><span>Best fit</span>${btn('vaultEquip', 'Equip ' + who.heroName, it.id, 'mini goldbtn')}</div></div>`,
    )
    .join('')
  return `<div class="vaultIntro"><b>${className(who)} · ${html(plan(who).name)}</b>
 <span>Best unlocked upgrade per slot for this build. Replaced gear stays in the chest.</span></div>
 ${options || '<p class="footnote">No upgrades for ' + who.heroName + ' in this chest. Locked items stay put.</p>'}`
}
function storage() {
  const spares=storageList(g,3).length
  const recent=new Set(g.lastDeposit||[])
  const lastCount=g.storage.filter(it=>recent.has(it.id)).length
  const offClass=forOtherClasses(g).length
  const filtersByClass = callings.filter(kind=>g.storage.some(it=>it.requires===kind && !fits(g,it)))
  const labels = ['All', ...positions.slice(0, 4), ...filtersByClass.map(displayName), ...positions.slice(4)]
  const lastFilter=labels.length
  if (chosen >= lastFilter + (recent.size ? 1 : 0)) chosen=0
  if(recent.size)labels.push('Last deposit · '+lastCount)
  const list = (bag, bank) => {
    const tag = bank ? 'withdraw' : 'deposit'
    const title = bank ? 'Town chest' : 'Backpack'
    const items = bag.map((it, i) => ({ it, i }))
    const matching =
      bank && chosen
        ? items
            .filter(({ it }) =>
              chosen===lastFilter ? recent.has(it.id) : chosen >= 5 && chosen < 5 + filtersByClass.length
                ? it.requires === filtersByClass[chosen - 5]
                : accepts(it, chosen >= 5 ? chosen - 1 - filtersByClass.length : chosen - 1),
            )
        : items
    if(bank && chosen && !g.vaultSort)for(const row of matching)row.fit=Math.max(...G.party(g).map(who=>gain(who,row.it)))
    const filtered = orderedItems(matching, bank ? g.vaultSort : g.packSort,
      bank && chosen ? (a,b)=>b.fit-a.fit : null)
    const filters = bank
      ? `<div class="stashFilter">${labels.map((label, i) => `<button ${sig('stashSlot', i)} aria-pressed="${chosen === i}">${label}</button>`).join('')}</div>`
      : ''
    const empty =
      bank && chosen
        ? 'No ' + labels[chosen].toLowerCase() + ' items stored'
        : bank
          ? 'Your stash is empty'
          : 'Backpack empty'
    return `<section class="storagePane"><div class="subhead">${title}<span>${bank && chosen ? filtered.length + ' of ' : ''}${bag.length}${bank ? '' : ' / '+packCapacity}</span></div>${sortBar(g,bank)}${filters}
   <div class="stored">${filtered.length ? filtered.map(({ it, i }) => `<div class="storedRow"><button ${sig('lootPins',it.id)} aria-label="Pin effects on ${html(it.name)}">${chip(it)}</button><div class="itemtext">${itemView(it,false,comparisonsFor(it),true)}</div>${bank ? '<button class="btn mini" ' + sig('lockStored', it.id) + ' aria-label="' + (it.locked ? 'Unlock ' : 'Lock ') + it.name + '">' + (it.locked ? '★' : '☆') + '</button>' : ''}${btn(tag, bank ? 'Take' : 'Store', i, 'mini', bank && g.bag.length >= packCapacity)}</div>`).join('') : `<div class="emptyBank">${ico('bag')}<strong>${empty}</strong><span>${bank ? 'Store gear here for a future build.' : 'Take an item from the stash to carry it.'}</span></div>`}</div></section>`
  }
  const members = [g].filter(Boolean)
  const picks = members.map((_, i) => G.vaultPicks(g, !!i))
  return `<div class="storeHead"><div>${home(g).name} vault <span>Global chest · Unlimited storage across towns in this campaign.</span></div>${btn('depositAll', 'Store all · ' + loadCount(g), 0, 'mini', !loadCount(g))}</div>
 <div class="vaultSweep">${btn('depositSpares','Store spares · '+spares,0,'mini goldbtn',!spares)}<span>Keep upgrades, locked items, pins and saved loadouts in your pack.</span>${lastCount?btn('lastDeposit','Last deposit · '+lastCount,0,'mini'):''}</div>
 ${g.overflow.length ? `<p>${g.overflow.length} extra drops are being held. They fill empty backpack slots as you store gear.</p>` : ''}
 <div class="wishTools">${pinLink()}<small>Tap a stored item icon to pin its effects.</small></div>
 <div class="vaultTabs">${['All items', ...members.map((v, i) => v.heroName + ' upgrades · ' + picks[i].length)].map((label, i) => `<button ${sig('vaultTab', i)} aria-pressed="${vaultTab === i}">${label}</button>`).join('')}</div>
 ${vaultTab ? vaultUpgrades(vaultTab === 2, picks[vaultTab - 1]) : '<div class="storeGrid">' + list(g.bag, false) + list(g.storage, true) + '</div>'}
 <div class="footline stashActions">${offClass ? btn('depositOther','Store other classes · ' + offClass,0,'mini') : ''} <span>Equipped items stay with your hero.</span> ${btn('bag', 'Inventory', 0, 'mini')}</div>`
}
function apothecary() {
  return `<div class="subhead">${place(g, 'brew').owner}’s remedies <span>${g.hero.hp} / ${g.hero.max} HP · ${g.kit} / 3 potions</span></div>
 ${atCounter(g, btn, 'brew')}
 <div class="remedies">${offers(g)
   .map(
     (r, i) =>
       `<section class="detail">${ico(r.icon, 'large')}<h3>${r.name}</h3><p>${r.text}</p>${btn('remedy', stocked(g, i) ? ['Full health', 'Full belt', 'Active'][i] || 'In effect' : 'Buy ' + money(r.gold), i, 'goldbtn', stocked(g, i) || g.gold < r.gold)}</section>`,
   )
   .join('')}</div>
 <p class="footnote">Remedies take effect immediately. Oakskin lasts until the next fight ends.</p>`
}
// A pixel skyline marks each branch of the waypoint network.
function skyline(t, known) {
  const j = t.region
  const [sky, hills, far, near, wall, roof, lamp] = [
    ['#7fcbc3', '#477f80', '#326661', '#1c4945', '#ffca80', '#b8432e', '#fff6b9'],
    ['#f79c63', '#bb5744', '#83383a', '#50283a', '#ef9853', '#2a485b', '#ffde6b'],
    ['#394a97', '#6462ae', '#413678', '#282344', '#b9bdf1', '#7560ca', '#7ffeff'],
  ][j]
  const rect = (x, y, w, h, color) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}"/>`
  const peak = (x, y, w, h, color) => `<path d="M${x - w} ${y}l${w} -${h} ${w} ${h}z" fill="${color}"/>`
  let s = rect(0, 0, 160, 62, sky)
  s += '<circle cx="119" cy="18" r="12" fill="' + lamp + '"/>'
  for (let k = 0; k < 8; k++) s += peak(k * 26 - 6, 50, 30, 22 + ((k * 13) % 21), hills)
  for (let k = 0; k < 16; k++) s += peak(10 * k, 52, 14, 10 + ((k * 7) % 22), far)
  if (known)
    for (let k = 0; k < 7; k++) {
      const x = k * 19 + 16,
        y = 31 + ((k * 11) % 9) - (k === 3 ? 11 : 0)
      s += rect(x, y, 16, 54 - y, wall) + rect(x + 11, y, 5, 54 - y, far)
      s += peak(x + 8, y, 12, j === 2 ? 17 : 10, roof) + rect(x - 4, y, 24, 2, near)
      for (let i = 0; i < 2; i++) s += rect(x + 3 + i * 6, y + 5, 3, 5, lamp)
      if (j === 1 && k % 2 === 0) s += rect(x + 10, y - 18, 5, 19, near) + rect(x + 9, y - 21, 7, 4, far)
      if (j === 2) s += rect(x + 7, y - 19, 2, 4, lamp)
    }
  for (let k = 0; k < 6; k++) s += peak(k < 3 ? k * 9 : 161 - (k - 3) * 9, 55, 10, 36 - (k % 3) * 8, near)
  s += rect(0, 51, 160, 11, near) + rect(0, 55, 160, 3, far)
  if (known) for (let k = 0; k < 8; k++) s += rect(15 + k * 19, 55, 3, 2, lamp)
  return `<svg aria-hidden="true" viewBox="0 0 160 62" shape-rendering="crispEdges">${s}</svg>`
}
function contractPrize(p, c) {
  if (p.key)
    return (
      'Epic or Mythic · ' +
      relics[p.key][0] +
      (keeperPool(g,p.keeper).length>1 ? '<span>Favored reward · The keeper may offer its other relic</span>' : '')
    )
  if (c?.expedition) return (c.expedition.family===3 && c.expedition.danger!==3 ? 'Epic or Mythic · ' : 'Mythic · ') + families[c.expedition.family][0] + (c.expedition.bonus?' · Reward tier +'+c.expedition.bonus:'')
  if (!p.field) return 'Mythic · ' + relics[vaultPower(g,c.id)][0]
  const extra = c.guildGold ? ' · Includes 30 Guild gold' : ''
  if (c.id === commission)
    return `Mythic · ${p.gear}<span>${money(c.gold, c.gems)} · ${c.xp} XP${extra}</span>`
  const gear = c.target
    ? className({ archetype: c.target.kind }) + ' ' + positions[c.target.slot]
    : p.gear + ' · ' + stones[towns.find((t) => t.id === c.townId)?.region ?? home(g).region][0]
  return `Epic · ${gear}<span>${money(c.gold, c.gems)} · ${c.xp} XP${extra}</span>`
}
function favorPrize(t, id) {
  if (id >= firstHunt) return ''
  const points = contractStanding(g, t.id, id)
  return points ? '<small>+' + points + ' ' + factions[t.id].short + ' standing</small>' : ''
}
function currentContract() {
  const c = g.contract,
    t = towns.find((t) => t.id === c.townId),
    p = posting(c.id, t, c.caseId)
  const manual = g.policy === CLICK
  const aim = manual && !c.paid && ['walk', 'fight'].includes(g.phase)
  return `<section class="module posting activePosting questPaper" data-type="${c.id}"><div class="postingTop">${ico(p.icon)}<div><div class="eyebrow">${t.name} · ${p.type} · Risk&nbsp;${c.expedition?.risk ?? p.risk}</div><h3>${c.name}</h3></div></div>
 <p>${c.paid ? 'Reward collected · ' + c.item : c.clue || (p.key ? bountyRule(g,p.key) : p.rule)}</p>
 <ol class="checkpoints">${c.steps.map(([, label], i) => `<li class="${c.paid || i < c.stage ? 'complete' : i === c.stage ? 'now' : ''}"><i>${c.paid || i < c.stage ? '✓' : i + 1}</i>${c.caseId!=null&&i===2&&c.stage<2?"Identify the leader":label}</li>`).join('')}</ol>
 ${c.id === 2 && c.stage === 2 ? `<p>${c.survey ? 'Survey map · Exact location known' : c.checked + ' / 3 sites searched'}</p>` : ''}
 <div class="postingLoot">${contractPrize(p, c)}${c.paid ? '' : favorPrize(t, c.id)}</div>
 <div class="actions">${c.paid ? '' : btn('quitContract', c.id === commission ? 'Pause commission' : c.field ? 'Pause hunt' : 'Leave vault')}${aim ? btn('orderContract', 'Move to objective', 0, 'goldbtn') : btn('dismiss', 'Continue', 0, 'goldbtn')}</div>
 <p class="footnote">${c.paid ? (c.field ? 'Returning to the waypoint.' : 'Choose the entrance or a discovered town at the portal.') : c.field ? 'Finished stages stay saved at this waypoint for the rest of the journey.' : 'Leaving resets this vault.'} ${manual && !c.paid ? 'Click mode waits for each order. Press R to change travel mode.' : ''}</p></section>`
}
function expansionLinks() {
  const end = g.contractsOpen && G.atEntrance(g),
    foundWrit = g.settlements.kilnreach?.unlocked
  if (!end && !foundWrit) return ''
  return `<div class="powerLink">${end ? btn('expeditionPanel', 'Expeditions', 0, 'mini') : ''}${foundWrit ? btn('writPanel', g.storehouse ? 'Forged writ · Resolved' : 'The forged writ', 0, 'mini') : ''}</div>`
}
function bountyBoard() {
  if (g.contract) return currentContract()
  const t = home(g)
  if (!found(g, t) || !boardVisible(g, t)) return ''
  const allowed = here(g, 'waypoint') && !g.outing && !g.trip && !g.deep && g.town.depart == null
  const ids = [2, 3, ...(rank(g, t.id) >= 1 ? [commission] : [])]
  const title = `<div class="subhead boardTitle"><div>${t.name} · Contract board</div>${allowed && menu === 'waypoint' ? btn('jumpTravel', 'Travel ↓', 0, 'mini') : '<span>' + (g.contractWins || 0) + ' cleared</span>'}</div>`
  if (!allowed) {
    const route =
      !g.outing &&
      !g.trip &&
      !g.deep &&
      g.town?.depart == null &&
      (g.town || ['walk', 'stop', 'win'].includes(g.phase)) &&
      !g.hero.motion
    return `<div class="module boardSummary">${title}<p>${ids
      .map((id) => {
        const c = recordFor(g, t, id)
        return (
          (c?.paid ? '✓ ' : c ? '◆ ' : '') +
          posting(id, t, caseNumber(g,t)).name +
          (c && !c.paid ? ' · ' + (c.stage + 1) + '/4' : '')
        )
      })
      .join(
        ' &nbsp; / &nbsp; ',
      )}</p>${route ? btn('visitBoard', 'Visit waypoint', t.region, 'mini') : 'Visit this waypoint between expeditions to take work.'}</div>`
  }
  return `<div class="board">${title}<div class="postingGrid">${ids
    .map((id) => {
      const p = posting(id, t, caseNumber(g,t)),
        record = recordFor(g, t, id),
        c = p.field ? terms(g, t, id) : null
      const active = record && !record.paid
      const text = active ? record.clue || p.rule : p.rule
      const bonus = c?.survey
        ? 'Passage survey · Exact dig site'
        : c?.bonus
          ? 'Town support · Includes 40 extra gold'
          : ''
      return `<section class="questPaper posting ${record?.paid ? 'cashed' : ''}" data-type="${id}"><div class="postingTop">${ico(p.icon)}<div><div class="eyebrow">${p.type} · Risk ${p.risk}</div><h3>${p.name}</h3></div></div>
 <p>${record?.paid ? 'Collected · ' + record.item : text}</p>
 <div class="postingNext">${record?.paid ? '✓ Complete this journey' : active ? 'Stage ' + (record.stage + 1) + '/4 · ' + p.steps[record.stage][1] : 'First lead · ' + p.steps[0][1]}</div>
 <div class="postingLoot">${contractPrize(p, c)}${record?.paid ? '' : favorPrize(t, id)}${bonus ? '<small>' + bonus + '</small>' : ''}</div>
 ${record?.paid ? '' : btn('contract', active ? (id === commission ? 'Resume commission' : 'Resume hunt') : id === 2 ? 'Follow the map' : id === 3 ? 'Take bounty' : id === commission ? 'Take commission' : 'Take contract', id, 'goldbtn')}
 </section>`
    })
    .join('')}</div>
 <p class="footnote">${g.contractWins || 0} contracts cleared · Four stages per contract. Local hunts refresh each journey. Underground challenges start at their entrances. Your Loot hunt target sets the treasure reward when you accept.</p></div>`
}
function surveyPage(entrance = false) {
  if (!g.contractsOpen) return ''
  const a = byId.kilnreach.area
  const seen = g.atlas[a]?.seen.dungeon
  const last = g.ruinPlans?.[a + ':dungeon']?.last
  const hint = seen
    ? 'The seal matches ' + nameAt({ ...g, area: a, deep: null }, 'dungeon') + '. Take the survey to its entrance.'
    : found(g, byId.kilnreach)
      ? 'A toll stamp matches the forged writ. Look for a dungeon in Kilnreach’s district.'
      : 'A faded toll stamp. Seek the town that issued the forged writ.'
  const can = entrance && G.surveyAvailable(g)
  return `<div id="ruinPlans" class="powerPane">
    <small>The forged writ · Recovered survey</small>
    <h3>${can ? 'Two ways past the seal' : 'A fold in the parchment'}</h3>
    <p>${can ? 'Choose one approach for this visit. Each leads to the guardian. Use Enter at the doorway for the ordinary route.' : hint}</p>
    ${last != null ? '<p>Last approach · ' + ruinChoices[last][0] + '</p>' : ''}
    ${can ? '<div class="powerColumns">' + ruinChoices.map(([title, detail], i) =>
      '<button class="capcard" data-act="surveyRoute" data-id="' + i + '"><b>' + title + '</b>' + detail + '</button>').join('') + '</div>' : ''}
    </div>`
}
function challenges() {
  if (!G.atEntrance(g)) return ''
  const ids = G.dungeonJobs(g)
  const links = ids
    .filter((id) => id < expeditionId)
    .map((id) => {
      const p = posting(id, home(g))
      return `<section class="powerPane"><small>${p.type} · Risk ${p.risk}</small><h3>${p.name}</h3><p>${p.key ? bountyRule(g,p.key) : p.rule}</p>${btn('contract', p.key ? 'Hunt keeper' : 'Take contract', id, 'goldbtn')}</section>`
    })
    .join('')
  return `<div class="subhead">${nameAt(g, g.site)}${btn('dismiss', '‹ Entrance', 0, 'mini')}</div>
 <div class="powerLink"><span>Finish underground or return here between fights.</span>
 ${g.contractsOpen ? btn('expeditionPanel', 'Expeditions', 0, 'mini goldbtn') : ''}
 ${ids.some((id) => id >= writId) ? btn('writPanel', 'The forged writ', 0, 'mini goldbtn') : ''}</div>
 ${G.surveyAvailable(g) ? surveyPage(true) : ''}
 <div class="powerColumns">${links}</div>`
}
function roadLinks() {
  if (!g.town || !here(g, 'waypoint')) return ''
  const stones = G.fieldStones(g),
    enabled = G.canUseStone(g)
  return `<section class="roadLinks"><div class="subhead">Wilderness waypoints<span>${stones.length} lit</span></div>
 <p>${!stones.length ? 'Walk near a blue road stone to light it for this journey.' : !enabled ? 'Finish the current trip or return to the trail before traveling.' : 'Travel to a lit stone on the road. Continue on foot or press M to pin a destination.'}</p>
 <div>${stones.map((s) => btn('useStone', '<span>◈ ' + s.title + '</span><small>' + G.areaNames(g)[s.area] + '</small>', s.id, 'stoneLink', !enabled)).join('')}</div></section>`
}
function waypoints(){
 const tabs=sections('wayPage',['Travel','Contracts','Factions','Writs','Relics'],wayPage)
 if(wayPage===1)return tabs+(bountyBoard()||'<p>Discover a contract board in town.</p>')
 if(wayPage===2)return tabs+(hasFactions(g)?factionView(g,home(g),btn,ico,G.icons,G.stat):'<p>Faction standing unlocks after the starting district.</p>')
 if(wayPage===3)return tabs+(expansionLinks()||'<p>No writs available yet.</p>')
 if(wayPage===4)return tabs+bookLink()
 return tabs+destinationList()
}
function chapterPassage(){
  const links=connections(g)
  if(!links.length)return ''
  const at=here(g,'waypoint'), ready=G.canCross(g)
  return '<div class="chapterRoutes">'+links.map(c=>{
    const w=g.journey.worlds[c.id]
    const town=onBank(c,towns.find(t=>t.id===w.home))
    const resume=c.id===storyChapter(g).id&&!g.postgame
    const hint=!at?'Visit a town waypoint to cross.':!ready?'Return to the open road before crossing.':resume?'Your return portal leads back to your trail.':'Your current trail stays open.'
    return `<section><div><small>${c.label}</small><h3>${town.name}</h3><p>${hint}</p></div>
      ${ready?btn('crossChapter',resume?'Resume campaign':'Travel here',c.cycle,'goldbtn') : ''}</section>`
  }).join('')+'</div>'
}
function journeySummary(){
  if(!g.journey)return ''
  const rows=progressRows(g)
  return '<details class="journalFold chapterLog"><summary>Campaign progress</summary>'+
    rows.map(c=>`<div><b>${c.label}</b><small>${c.done?'Complete':'In progress'}${c.active?' · Here':''}</small>
    <p>${c.districts} / ${c.areas.length} districts explored · Roadside quests completed ${c.quests} · Town waypoints ${c.ports}</p></div>`).join('')+
    (connections(g).length?'<p>Visit a town waypoint to travel between chapters.</p>':'')+'</details>'
}
function destinationList(){
  if(g.contract)return '<p>Travel resumes after the contract.</p>'+btn('wayPage','View contract',1)
  const hereId = g.town?.id
  const count = towns.filter((t) => found(g, t)).length
  return `${chapterPassage()}${hereId && here(g,'waypoint') ? '<div class="footline">Guild hall'+btn('guild','Visit Heroes’ Guild',0,'mini')+'</div>' : ''}${roadLinks()}<div class="subhead travelTitle">Settlement waypoints <span>${count} / 3 unlocked</span></div>
 <div class="destinations">${towns
   .map((t, i) => {
     t=onBank(g,t)
     const unlocked = found(g, t),
       current = hereId === t.id,
       record = g.settlements[t.id]
     const named = unlocked || g.atlas[t.area]?.seen.settlement
     const hinted = named || g.atlas[t.area]?.banners
     const revisit =
       hinted &&
       !g.town &&
       !g.outing &&
       !g.deep &&
       !g.trip &&
       g.area !== t.area &&
       g.high >= t.area &&
       g.phase !== 'fight'
     const desc = unlocked
       ? record.jobs.filter((k) => k === 'done').length +
         '/' +
         record.jobs.length +
         ' quests · ' +
         t.specialty
       : hinted
         ? 'Banners seen on ' + G.areaNames(g)[t.area] + '.'
         : 'Look for banners along the road.'
     const route =
       !g.town &&
       !g.outing &&
       !g.deep &&
       !g.trip &&
       g.area === t.area &&
       ['walk', 'fight'].includes(g.phase)
     return `<section class="dest ${unlocked ? '' : 'unknown'}" style="--accent:${t.accent}">
  ${skyline(t, named)}
  <div><div class="eyebrow">${G.regionNames(g)[i]}</div><h3>${named ? t.name : 'Unknown settlement'}</h3>
  <p>${named ? t.motto : 'Waypoint unlit'}</p><span>${desc}</span></div>
  ${route && unlocked ? btn('scoutTown', 'Walk to gate', i) : ''}
  ${current ? btn('dismiss', 'You are here', i, 'hereNow') : unlocked ? btn('warp', g.phase === 'fight' ? 'Portal after combat' : 'Travel here', i, 'goldbtn') : route ? btn('scoutTown', named ? 'Walk to gate' : 'Search for signs', i) : revisit ? btn('travel', 'Revisit trail', t.area) : btn('warp', pix('lock') + ' Undiscovered', i, '', true)}
  </section>`
   })
   .join('')}</div>
 <div class="footline">${g.town ? 'Return portal · ' + areaName(g) : 'Reach a town gate on foot to activate its waypoint.'}
 ${g.town?.foot ? btn('visit', 'Leave by gate', 4, 'mini') : g.town && !g.outing ? btn('exitGate', 'Leave by gate', 0, 'mini') : g.town ? btn('visit', 'Resume quest', 4, 'mini') : btn('map', 'World map', 0, 'mini')}</div>
 <p class="footnote">${g.town ? 'Travel between towns keeps your original return portal open.' : count ? 'Press P to revisit your last town. A portal requested during a fight opens afterward.' : 'Search for signs tells your hero to look for banners at nearby forks.'}</p>`
}
function council(t) {
  const v = g.settlements[t.id],
    key = townDecision(g, t),
    story = decisions[t.id]
  const option = story.options.find(([k]) => k === key)
  const raid =
    v.raid === 'active'
      ? '<div class="module dangerRoad"><b>' +
        story.raid +
        ' · ' +
        t.name +
        '</b><p>Raiders hold the road outside the gate. Defeat their leader for 40 gold and 4 crystals, or finish ' +
        localStories(g, t)[0].title +
        ' to drive them away.</p></div>'
      : ''
  if (!option && !canDecide(g, t)) return raid
  const heading = '<div class="eyebrow">' + t.name + ' · ' + t.keeper + '</div>'
  if (option) {
    const cleared = g.atlas[t.area]?.claimed.postern
    const passage = hasPassage(g, t)
    const pin =
      passage && !cleared && !g.contract && canPin(g)
        ? btn('tracePassage', 'Pin ' + story.passage, t.region, 'mini')
        : ''
    const outcome = {
      crossing: 'The ferry runs again',
      supply: 'Willow Market receives shipments',
      smith: v.smith ? 'Runa returned to Kilnreach' : 'A rescue trail opened',
      lift: 'The Cinder Lift is running',
      stair: 'The lens revealed the Moon Stair',
      watch: 'Sentries guard the pass',
    }[key]
    const extra = passage
      ? cleared
        ? 'Reliquary recovered.'
        : 'Look for a lit arch south of the town gate. A hidden reliquary holds an extra Epic item.'
      : key === 'smith'
        ? v.smith
          ? 'Runa is home. Sunsteel and Witchglass are available at every forge.'
          : 'Ask ' + t.keeper + ' for A Hammer in the Dark. Rescue Runa to learn two new component recipes.'
        : ''
    return (
      raid +
      `<div class="module fate settled" style="--hue:${t.accent}">${heading}<h3>${ico(option[1])}${outcome}</h3><p>${passage ? story.passage + ' leads to ' + nameAt({ ...g, area: t.area }, 'dungeon') + '.' : key === 'smith' ? '' : key === 'watch' ? 'You take 20% less damage from elites and bosses across Starfall.' : option[3]} ${extra}</p>${pin}${!t.region && g.pipLetter ? '<p>' + g.pipLetter + '</p>' : ''}</div>`
    )
  }
  return (
    raid +
    `<div class="module fate" style="--hue:${t.accent}">${heading}<h3>${story.title}</h3><p>${story.line}</p>
 <div class="fatePaths">${story.options
   .map(
     ([k, icon, title, detail], i) =>
       `<button ${sig('decideTown', t.region * 2 + i)}><strong>${ico(icon)}${title}</strong><span>${detail}${i ? '' : ' The reliquary holds an extra Epic item.'}</span></button>`,
   )
   .join('')}</div>
 <small>Choose once for this campaign. You can leave this open and decide later in Quests.</small></div>`
  )
}
function planForTown(t) {
  if (townDecision(g, t)) return ''
  const pref = g.settlements[t.id].preference
  const options = [['later', '', 'Ask me'], ...decisions[t.id].options]
  return `<div class="councilPlan"><div>Idle · ${t.name}</div><span>${options.map(([key, icon, title], i) => btn('townPlan', title, t.region * 3 + i, key === (pref || 'later') ? 'mini goldbtn' : 'mini')).join('')}</span></div>`
}
function jobsInTown() {
  const t = home(g),
    v = local(g)
  return `${guildLink(g, t)}${council(t)}<div class="subhead">${likeness(t.keeper)}${t.keeper} · ${t.role}<span>${t.name}</span></div>
 ${atCounter(g, btn, 'localJob')}
 ${guestCard(g,t,btn,likeness)}
 ${g.cycle?'<p class="bankMemory">'+welcomeBack(g,t)+'</p>':''}
 <div class="localStories">${localStories(g, t)
   .map((j, i) => {
     const state = jobState(g, t, i)
     const completed = state === 'done'
     return `<div class="questPaper detail ${g.town.reward === i ? 'on' : ''}">
  <div class="eyebrow">${completed ? 'Quest complete' : state === 'active' ? 'On the trail' : state === 'accepted' ? 'Accepted' : state === 'declined' ? 'Declined' : 'Local quest'}</div>
  <h3>${j.title}</h3><p>“${completed ? j.ending : j.line}”</p>${j.favor ? '<p class="townPerk">' + (completed ? '◆ Active · ' : '◇ Town benefit · ') + j.favor + '</p>' : ''}
  <div class="gift">${ico(G.icons[j.slot])} ${j.gift}${goldValue({quality:j.quality,tier:G.jobTier(g,j),rank:0},true)}<span class="questPay">+${j.gold} gold · ${j.xp} XP</span></div>
  ${i === 0 && state === 'available' && !v.raid ? '<p class="raidWarning">Declining lets ' + decisions[t.id].raid + ' occupy the gate road.</p>' : ''}
  <div class="actions">${completed ? '<span>✓ Reward collected</span>' : g.outing ? btn('visit', 'Resume outing', 4) : state === 'accepted' ? btn('setOutJob','Set out',i,'goldbtn') : btn('takeJob', state === 'declined' ? 'Reconsider' : 'Accept', i, 'goldbtn') + (state === 'available' ? btn('declineJob', 'Decline', i) : '')}</div></div>`
   })
   .join('')}</div>
 <p class="footnote">Accept to save a quest in your journal. Choose Set out here when you’re ready to leave. ${g.town.foot ? 'The gate leads back to the trail.' : 'The portal back to ' + areaName(g) + ' stays open.'}</p>`
}
function questDetails(task, text, rumor='') {
  return '<div class="nextAction">'+html(task)+'</div>'+
    (text?'<details class="questContext"><summary>What happened?</summary><p>“'+html(text)+'”</p></details>':'')+
    (rumor?'<details class="questContext"><summary>Local rumor</summary><p>'+html(rumor)+'</p></details>':'')
}
function settlementJournal() {
  const cards=[]
  for (const t of towns) {
    const state=g.settlements[t.id]
    if(!found(g,t)||!state.seen.localJob)continue
    const next=state.jobs.findIndex(x=>x!=='done'&&x!=='declined')
    for (const [i,job] of localStories(g,t).entries()) {
      const status=jobState(g,t,i)
      if(status!=='active' && status!=='accepted' && !(i===next && status==='available'))continue
      cards.push('<div class="questPaper detail '+(status==='active'?'on':'')+'"><div class="eyebrow">'+t.name+' · '+t.keeper+'</div><strong>'+job.title+'</strong>'+questDetails(status==='active'?objectiveText(g):status==='accepted'?'Accepted · Set out from '+t.keeper+' in '+t.name+'.':'Talk to '+t.keeper+' in '+t.name+'.',status==='active'||status==='accepted'?job.line:'')+'</div>')
    }
  }
  const contacts=hearthJournal(g,btn)
  return (contacts?'<details class="journalFold"><summary>Friends in Hearthmere</summary>'+contacts+'</details>':'')+shoreJournal(g,btn)+(cards.length?'<div class="subhead">In town</div><div class="joblist townsLog">'+cards.join('')+'</div>':'')
}

function directory() {
  const t = g.town,
    v = local(g)
  return `<div class="subhead">${home(g).name}<span>${Object.keys(v.seen).length} / 7 discovered</span></div>
  <div class="subhead">Town services · Walk to</div>
  <div class="streetLinks">${home(g)
    .places.map((s, i) =>
      s.kind !== 'portal'
        ? btn(
            'visit',
            ico(s.icon) + (s.owner && s.kind !== 'localJob' ? s.owner + ' · ' : '') + s.title,
            i,
            'mini',
            t.depart != null,
          )
        : '',
    )
    .join('')}
  ${btn('visit', t.foot ? 'Leave by gate' : 'Return to ' + areaName(g), 4, 'mini goldbtn', t.depart != null)}</div>
  <div class="parchment"><canvas id="atlasView" width="1732" height="724"></canvas></div>
  <p class="footnote">${t.depart != null ? 'Heading out on foot.' : t.exploring ? 'Your hero is exploring. Click a sign or a discovered place to walk there.' : 'Choose a destination or follow the trail back.'}</p>`
}
function potion() {
  return `<div class="center">${ico('potion', 'large')}<h3>${g.kit} / 3 charges</h3>
 <p>Your hero drinks a potion below the chosen health threshold. Each restores 44% health with a 5.5 second cooldown. Defeat guardians or discover springs to refill them.</p>
 <div class="actions">${[0, 20, 30, 40, 50, 60, 70].map((v) => btn('threshold', v ? v + '%' : 'Off', v, v === g.threshold ? 'goldbtn' : '')).join('')}</div></div>`
}
import { tales, taleTarget } from './tales.js'
function floorChart(d) {
  const { floor, limit, purse } = d.run,
    theme = themes[d.theme],
    valves = !d.valves ? 0 : d.valves === 3 ? 2 : 1
  const pick = floorMarker(g) && !decision(g)
  const hint = d.tale ? tales[d.tale].title + ' · ' + taleTarget(d)[1] : g.contract
    ? stageText(g.contract)
    : d.valves === 3
      ? d.taken.archive
        ? 'Treasury claimed'
        : 'Furnace quenched · Check the sluice passages for a treasury'
      : 'Visit both sluices to quench the vault furnace and open the treasury.'
  return `<section class="atlas floorChart" style="--biome:${theme.color}">
 <div class="atlasTitle"><h3>${nameAt(g, d.kind)} · ${floor}/${limit}</h3><div class="mapTools">${[1, 2, 3].map((i) => btn('floorZoom', i === 1 ? 'Fit' : i + '×', i, 'mini ' + ((d.zoom || 1) === i ? 'goldbtn' : ''))).join('')}</div></div>
 <div class="floorReadout"><strong>${d.tale ? tales[d.tale].title : theme.name}</strong>${d.survey != null ? '<span>' + ruinChoices[d.survey][0] + '</span>' : ''}<span>${Object.keys(d.seen).length} rooms seen</span>${d.sealed ? '<span>Sluices ' + valves + '/2</span>' : ''}${limit > 1 ? '<span>' + purse + ' ore at risk</span>' : ''}</div>
 <div class="parchment ${pick ? 'pick' : ''}"><canvas id="atlasView" width="1732" height="724" aria-label="Survey of ${theme.name}"></canvas></div>
 <div class="legend"><span style="color:#ffd074">━ Walked</span>${d.tale?'':'<span style="color:#72edff">☀ ☾ Sluices</span>'}<span>✦ Treasure</span><span style="color:#ffa079">☠ Boss</span>${d.portal ? '<span style="color:#74ffea">◉ Portal</span>' : ''}<span style="color:#98e8ac">✓ Visited</span></div>
 <div class="plans"><div>Exploration</div>${policies.map((t, i) => btn('policy', t, i, g.policy === i ? 'goldbtn' : '')).join('')}</div>
 <p class="explain">${hint}</p>
 <div class="footline scoutHelp">${guideLink(g, btn)}<span>${pick ? (d.zoom > 1 ? 'Drag to pan. ' : '') + 'Tap explored ground to ' + (g.policy === CLICK ? 'move and hold.' : 'pin a detour.') : 'Resolve the current objective to place a pin.'}</span>${pick && d.pin ? btn('clearFloorPin', 'Clear pin', 0, 'mini') : ''}</div>
 </section>`
}
function fieldNotes(){
  const entries=Object.entries(g.atlas).filter(([,b])=>b.lookout&&lookoutName(b.lookout.key))
  if(!entries.length)return ''
  return '<details class="vistaNotes"><summary>Landmarks · '+entries.length+'</summary>'+entries.map(([area,b])=>{
    const p=b.lookout,k=Math.floor(p.key/3)
    return '<article><b>'+lookoutName(p.key)+'</b> · '+G.areaNames(g)[area]+'<p>'+vistaNotes[k]+'</p><small>'+(p.charted?'Surrounding terrain charted':'Visit with '+vistaAffinity[k]+' damage to chart nearby terrain.')+'</small> '+btn('lookoutPin','Visit',area,'mini', !canPin(g)||!!decision(g)||!!g.contract)+'</article>'
  }).join('')+'</details>'
}
function chart() {
  if(g.castle&&!g.town)return '<h3>Castle of Silence</h3><div class="parchment pick"><canvas id="atlasView" width="1732" height="590" aria-label="Castle floor plan"></canvas></div><p>Tap a room to place a marker. Gates open as you clear the guards.</p>'+(g.phase==='walk'&&!decision(g)?btn('leaveKeep','Return outside · Hold position',0,'mini'):'')
  if (g.deep) return floorChart(g.deep)
  const b = memory(g),
    d = g.deep
  const found = Object.keys(b.claimed).filter(cache).length
  const title = d ? nameAt(g, d.kind) : G.areaNames(g)[g.area]
  const status = (k) => (b.claimed[k] ? 'Cleared' : b.seen[k] ? 'Found' : 'Unknown')
  const control =
    !decision(g) && canPin(g) && g.explore.pin
      ? btn('unpin', g.policy === CLICK ? 'Stop here' : 'Clear marker', 0, 'mini')
      : ''
  const hint = decision(g)
    ? 'Answer the current choice before placing a pin.'
    : d
      ? 'Defeat the boss to open a return portal.'
      : canPin(g)
        ? g.explore.pin
          ? g.policy === CLICK
            ? 'Order set · your hero will guard this spot.'
            : 'Marker placed. your hero will scout here when he is free.'
          : 'Tap to pin · Drag to pan · Scroll to zoom'
        : 'Scout markers are available while exploring the surface.'
  return `<section class="atlas">
   <div class="atlasTitle"><h3>${title}</h3>${g.outing ? btn('quests', 'Quest log', 0, 'mini') : d ? '' : '<div class="mapTools">' + ['−', '+', 'Center', 'World'].map((label, i) => btn('mapZoom', label, i, 'mini')).join('') + '</div>'}</div>
   <div class="plans"><div>Exploration</div>${policies.map((t, i) => btn('policy', t, i, g.policy === i ? 'goldbtn' : '')).join('')}</div>
   <p class="explain">${advice[g.policy]}</p>
   ${g.policy === 1 && !d && !g.contract && !g.outing ? '<div class="wanderTools">' + instinctPanel(g, btn) + (Number.isInteger(g.worldSeed) && !g.trip ? detourLink(g, btn) : '') + '</div>' : ''}
   <div class="parchment ${canPin(g) && !decision(g) ? 'pick' : ''}"><canvas id="atlasView" width="1732" height="724" aria-label="Map of ${title}"></canvas></div>
   <div class="legend">${Number.isInteger(g.worldSeed) ? '<span class="seedMark">Seed ' + g.worldSeed + '</span>' : ''}<span style="color:#86fff1">◈ Waypoint</span><span>Gold · Walked</span><span>Dim · Explored</span><span style="color:#62e1de">○ Untried turn</span><span style="color:#ff987d">! Danger</span></div>
   <div class="findings">
    <div><b>${Object.keys(b.claimed).filter((k) => k.startsWith('wild')).length}</b>Wilderness finds</div>
    <div><b>${status('cave')}</b>${b.seen.cave ? nameAt(g, 'cave') : 'Cave'}</div>
    <div><b>${status('dungeon')}</b>${b.seen.dungeon ? nameAt(g, 'dungeon') : 'Dungeon'}</div>
   </div>
   ${!decision(g) && canPin(g) && !g.contract ? '<div class="doorPins">' + ['cave', 'dungeon'].map((k, i) => (b.seen[k] ? btn('pinEntrance', 'Walk to ' + nameAt(g, k), i, 'mini') : '')).join('') + '</div>' : ''}
   ${fieldNotes()}
   <div class="footline scoutHelp"><span>${g.contract ? stageText(g.contract) : g.outing ? objectiveText(g) : hint}</span>${control}${btn('town', 'Waypoints', 0, 'mini')}</div>
   </section>`
}
function homecoming() {
  const notes = homeNotes(g)
  const recent = notes.length ? notes : homeNotes(g, true)
  if (!recent.length) return ''
  const rows = recent.map(({ index, text, target }) => {
    const action = { map:'World map', shore: 'Follow lead', towns: 'Town quests', relicBook: 'Relic journal',
      item: 'Inspect', treasures: 'Treasures', plans: 'Ruin plans' }[target] || 'View'
    return `<button class="homeNote" data-act="readNote" data-id="${index}">
      ${ico(['map', 'bag', 'leaf'][index])}<span>${html(text)}</span><b>${action}</b></button>`
  }).join('')
  if (!notes.length) return '<details class="homeNotes"><summary>Recent notes</summary>' + rows + '</details>'
  return '<section class="homeNotes"><div class="subhead">Since you looked</div>' + rows + '</section>'
}
function noteFind() {
  const info = locateFind(g, chosen)
  if (!info) return btn('treasures', 'Treasure journal')
  const { it, owner, place, index } = info
  const who = owner || (g)
  const slot = owner ? index : destination(who, it)
  const action = place === 'Pack' && passes(g, it) ? btn('bag', 'Inventory', index, 'goldbtn')
    : place === 'Held' ? btn('heldLoot', 'Held loot', it.id, 'goldbtn')
    : place === 'Town chest' ? (here(g, 'stash') ? btn('stash', 'Town chest') : 'Retrieve at a town chest')
    : owner ? btn('heroes', 'Hero') : btn('filters', 'Loot filter')
  return `<div class="detail"><div class="eyebrow">${html(owner ? 'Worn by ' + owner.heroName : place)}</div>
    ${itemView(it,false,owner?[]:[[who,slot]])}
    ${owner || !fits(who,it) ? '' : '<div class="compare">Equipped · ' + html(who.heroName) + ' · ' + html(name(who.gear[slot])) + goldValue(who.gear[slot]) + '</div>'}
    <div class="actions">${action}${btn('quests', 'Quests')}</div></div>`
}
import { voyageJournal } from './voyage.js'
function jobs() {
  const focus = towns.find((t) => eligible(g, t.id)) || towns.find((t) => t.id === g.alliance) || home(g)
  const town=found(g,focus), activeTown=g.settlements[focus.id]
  const board=(town && activeTown.seen.waypoint && !g.contract && (g.level>=3||g.contractWins))?bountyBoard():''
  const boardBtn=G.atEntrance(g)&&(g.contractsOpen||G.dungeonJobs(g).length||G.surveyAvailable(g)) ? btn('challenges','Quest routes',0,'mini'):''
  const history=guideLink(g,btn)
  const cases=towns.filter(t=>found(g,t)).map(t=>{
    const v=g.settlements[t.id]
    const passage=hasPassage(g,t)&&!g.atlas[t.area]?.claimed.postern
    const pending=canDecide(g,t)||v.raid==='active'||passage||(townDecision(g,t)==='smith'&&!v.smith)
    return {pending,card:council(t)}
  })
  const past=cases.filter(row=>!row.pending).map(row=>row.card).join('')
  return (
    (g.contract ? currentContract() : '') +
    (g.contract?.trial ? trialJournal(g) : '') +
    voyageJournal(g,btn,html) + rivalJournal(g,likeness) + journeySummary() + questList() + homecoming() +
    cases.filter(row=>row.pending).map(row=>row.card).join('')+
    (past?'<details class="journalFold"><summary>Town decisions</summary>'+past+'</details>':'')+
    (g.calendar?.name&&!g.calendar.paid ? watch(g,btn):'') +
    (boardBtn?'<div class="footline">Available at this entrance'+boardBtn+'</div>':'')+
    (!g.contract?.trial ? trialJournal(g) : '') +
    (g.contractsOpen ? surveyPage():'')+
    (board?'<details class="journalFold"><summary>Available contracts</summary>'+board+'</details>':'')+
    (town&&(g.alliance||g.invitation||eligible(g,focus.id)||g.level>=4)?guildLink(g,focus):'')+
    (district(g)>1||Object.keys(g.rivals||{}).length?'<details class="journalFold"><summary>News from the road</summary>'+news(g,btn,ico)+'</details>':'')+
    (history?'<div class="footline">'+history+'</div>':'')+
    (g.cycle
      ? '<div class="module"><div class="subhead">The nine seals <span>' +
        G.seals(g) +
        ' / 9</span></div><p>Find the seal keeper in each district. Each seal grants a relic, +7% damage dealt and −5% damage taken against that region’s guardian.</p><div class="sealTrack">' +
        G.regionNames(g)
          .map((r, i) => '<span>' + r + ' · ' + G.districtSeals(g, i) + '/3</span>')
          .join('') +
        '</div></div>'
      : '')
  )
}
function echoHint() {
  const p = g.deep?.inscription
  if (!p?.found || g.contract) return ''
  const clue = p.order.map((i) => p.pads[i].glyph).join(' · ')
  const challenge = [
    'Visit the den and passage',
    'Reach the vault · ' + Math.max(0, Math.ceil(60 - g.seconds + p.start)) + 's left',
    p.usedPotion ? 'Potion used · bonus lost' : 'Finish without a potion',
  ][p.objective]
  return `<div class="powerLink"><div><b>Echo stones · ${p.open ? 'Shortcut open' : p.pos + ' / 3'}</b><span>${p.open ? (p.start != null ? (p.usedPotion && p.objective === 2 ? challenge : challenge + ' for an Epic item') : 'Follow the new passage to the reliquary') : clue + ' · Read ' + (p.reverse ? 'right to left' : 'left to right') + ' and step on the stones. Wander and Explore All solve automatically.'}</span></div></div>`
}
function questList() {
  const cards=[]
  const archived=[]
  const canLead=!g.town&&!g.trip&&!g.deep&&!g.outing&&!g.contract&&!decision(g)&&canPin(g)
  for(const r of Object.values(g.roads||{})){
    const s=Couriers.routes[r.id],from=villages[r.id][0],to=villages[s.to][0]
    const target=Object.values(g.atlas).find(a=>a.outpost?.id===s.to)?.outpost
    const sameBank=(r.id>=3)===!!g.cycle
    const resolved=r.step==='settled'
    const hint=resolved?s.end:!target?'Look for '+s.name+' at the pump in '+to+' · '+G.regionNames({cycle:r.id>=3?1:0})[s.to%3]+'.':s[r.path]
    const busy=target?.active&&!target.stage&&!target.returning&&['sent','report'].includes(r.step)
    const action=resolved?(r.thanks?'':Couriers.objective(r)+' in '+Couriers.homePort(g,r.id)):
      target?(busy?'Collect the village evidence at the pump first.':btn('villagePin',Couriers.objective(r),target.area*10+Couriers.visitPoint(r),'mini goldbtn',!canLead)):''
    const line='<section class="questPaper detail"><div class="eyebrow">'+s.name+' · '+Couriers.bond(r)+' · '+from+' → '+to+'</div><strong>'+s.title+'</strong><p>'+hint+'</p><p class="soft">'+Couriers.power(g,r.id)+'</p>'+(sameBank?action:'')+'</section>'
    if(!sameBank||r.thanks)archived.push(line)
    else cards.push(line)
  }
  for(const a of Object.values(g.atlas)){
    const v=a.outpost
    if(!v)continue
    const [,merchant,local,market]=villages[v.id]
    const can=!g.town&&!g.trip&&!g.deep&&!g.outing&&!g.contract&&!decision(g)&&canPin(g)
    const entry='<section class="questPaper detail"><div class="eyebrow">'+v.name+' · '+local+'</div><strong>'+jobLabel(v)+'</strong><p>'+(v.active?jobOf(v)[1]:v.stage===3?villages[v.id][8][3]:'Local work available in the village square.')+'</p><p class="soft">'+merchant+' · '+market+'</p><div class="actions">'+btn('villagePin',v.active?'Follow quest':v.stage===3&&!Couriers.link(g,v.id)?'Decide village fund':'Talk to '+local,v.area*10+stepOf(v),'mini goldbtn',!can)+btn('villagePin','Visit shop',v.area*10+1,'mini',!can)+'</div></section>'
    if(v.stage===3&&Couriers.link(g,v.id))archived.push(entry)
    else cards.push(entry)
    for(let j=0;j<v.stage;j++)archived.push('<p><b>'+villages[v.id][6+j][0]+'</b> · '+villages[v.id][6+j][3]+'</p>')
  }
  const d=g.deep
  if (d?.tale && !d.taken.vault) {
    const t=tales[d.tale]
    cards.push('<div class="questPaper detail on"><div class="eyebrow">'+t.place+' · '+t.npc+'</div><strong>'+t.title+'</strong>'+questDetails(taleTarget(d)[1],d.taken.guide?t.line:'')+
      (d.answer!=null?'<p>'+t.choices[d.answer]+' · '+t.costs[d.answer]+'</p>':'')+'</div>')
  }
  for (const [k,v] of Object.entries(g.taleEndings || {})) {
    const t=tales[k]
    if (t) archived.push('<p><b>'+t.title+' · '+t.place+'</b></p><p>'+t.choices[v.answer]+' · '+t.end[v.answer]+'</p>')
  }
  // Returning to a chapter can supersede the summary from its first exit.
  const prior=g.journey?.worlds?.valley?.quests
  if(g.cycle)for(const i of g.idleMissed||[]){
    if(prior&&prior[i]!=='unseen')continue
    archived.push('<p>Chapter I · District '+(i+1)+' · Skipped during Idle. The quest giver was outside the route.</p>')
  }
  for (let i=0;i<quests.length;i++){
    const status=g.quests[i]
    if(status==='unseen' && (g.idle||g.missedIdle?.includes(i)||(!g.cycle&&g.idleMissed?.includes(i))) && (i<g.high||g.postgame||g.phase==='win') && !(i===g.area&&g.phase==='offer')){
      archived.push('<p>District '+(i+1)+' · Skipped by Idle · '+(!g.idleQuests?'Automatic acceptance was off.':'The route passed the district without starting this quest.')+'</p>')
      continue
    }
    if(!status || (status==='unseen' && !(g.phase==='offer'&&g.site==='quest'&&!g.deep&&i===g.area)))continue
    const q=story(g,i)
    const keeper=rumorFor({area:i})
    const hint=g.rumors?.[keeper.index]?keeper.rumor:''
    if(status==='done'||status==='declined'){
      archived.push('<p><b>'+q.title+'</b> · '+(status==='done'?q.ending:'Declined. Meet '+q.npc+' again to reconsider.')+'</p>'+(status==='done'&&hint?'<details class="questContext"><summary>Local rumor</summary><p>'+hint+'</p></details>':''))
      continue
    }
    cards.push('<div class="questPaper detail on"><div class="eyebrow">'+G.areaNames(g)[i]+' · '+q.npc+'</div><strong>'+q.title+'</strong>'+(status==='active'&&i===g.area&&!g.trip?.plan?'':'<div class="trailBrief">'+brief[trailPlan(g,i)]+'</div>')+questDetails(status==='active'&&i===g.area?objective(g)+(g.trip&&!g.trip.returning?' · '+q.place:''):'Meet '+q.npc+' in '+G.areaNames(g)[i]+'.',q.line,hint)+'<div class="gift">'+ico(G.icons[q.slot])+q.reward+goldValue({quality:q.quality,tier:G.trailTier(g,i),rank:0},true)+'<span class="questPay">+'+q.gold+' gold · '+q.xp+' XP</span></div></div>')
  }
  const next=g.voyage||cards.length||g.outing||g.contract||g.deep?'':'<div class="questPaper detail questLead"><div class="eyebrow">Next on the trail</div><strong>'+G.areaNames(g)[g.area]+'</strong><p>'+(g.town?'Talk to someone in town or head through the gate.':g.quests[g.area]==='unseen'?(g.explore.pin?.label==='Mira · Find Pip'?'Nell marked Mira’s ford on your map.':'Watch for a traveler along the road.'):'Take the road onward or explore off the trail.')+'</p></div>'
  const bram = g.firstLight?.bram==='ready' && !g.cycle
    ? '<div class="powerLink bramLead">'+ico('forge')+'<div><b>A favor from Bram</b><span>Bram will upgrade one piece of gear for free in Hearthmere.</span></div>'+
        (!g.contract && !g.pendingTown && !decision(g) && g.town?.depart==null && (!g.town||g.town.id==='hearthmere') ? btn('visitFriend','Visit Bram',2,'mini') : '')+'</div>'
    : ''
  return echoHint()+cards.join('')+bram+next+settlementJournal()+(g.contract?'':expansionLinks())+
    (archived.length?'<details class="journalFold pastQuests"><summary>Past quests · '+archived.length+'</summary>'+archived.join('')+'</details>':'')+'<div class="footline">'+btn('map',g.town?'Town map':'World map',0,'mini')+'</div>'
}
function log() {
  return `<div class="overview"><div><strong>${G.areaNames(g)[g.area]}</strong><div>${countFinds(g)} discoveries</div></div><div class="right">${g.kills} foes defeated</div></div><div class="history">${g.log.map((x) => `<div style="color:${x.color}">${ico(x.icon)} ${x.msg}</div>`).join('')}</div>`
}
let settingsPage=0,wayPage=0
function sections(key,names,current){
 return '<div class="choiceTabs">'+names.map((name,i)=>'<button class="btn mini" '+sig(key,i)+' aria-pressed="'+(current===i)+'">'+name+'</button>').join('')+'</div>'
}
function settings(){
 const part=[()=>`   <div>Difficulty · ${tierName(g)} ${btn('realm',g.hardcore?'Rules':'Change')}</div>
   <div>Playtest feedback ${btn('playtest','Give feedback')}</div>
   <div>Game terms · G ${btn('glossary','Glossary')}</div>
   <div><span>Play style · ${modeText(g)}<small class="gearMode">${autoEquip(g)?'Auto equip on':'You equip gear'}${!g.idle&&g.pauses?.skipMerchants?' · Skip merchants':''}</small></span> ${btn('playStyle', 'Customize', 0, 'goldbtn')}</div>
   <div>Control walkthrough · ? ${btn('tourStart', 'Start guide')}</div>
   <div>Adventure ${btn('help', 'How to play')}</div>`,
()=>`   ${hasContracts(g)?`<div>Contract risk ${btn('risk', ['Off', 'Risk 1', 'Up to risk 2'][g.contractRisk])}</div>
   <div>Contract type ${btn('contractMode', { any: 'Any', treasure: 'Treasure hunt', bounty: 'Bounty', commission: 'Commission', relic: 'Tracked relic', expedition: 'Expedition', vault: 'Vault' }[g.contractMode || 'any'])}</div>
   `:''}
   ${g.postgame?'<p class="footnote">Idle returns to a waypoint for repeat work. Off disables automatic contracts.</p>':''}
   ${towns.some((t) => !townDecision(g, t)) ? '<p class="footnote">Town choices are permanent. Pick Ask me to decide in Quests.</p>' : ''}
   ${towns.map(planForTown).join('')}
   ${g.contractMode === 'relic' ? '<div>Choose a discovered keeper · Risk 2 ' + bookLink() + '</div>' : ''}
   ${hasFactions(g)?'<p class="footnote">Choose your own ally in Factions (L).</p>':''}
   <div>Spare gear ${btn('tradePref', g.keepLoot ? 'Keep all' : 'Sell spares')}</div>
   <div>Gold reserve ${btn('reserve', g.reserve + ' gold')}</div>
<div>Automatic runes and enchants ${btn("autoRunes",g.manualRunes?"Off":"On")}</div><p class="footnote">Allow Idle to choose skill runes and spend ore on equipment. Some choices lock other effects.</p>`,
()=>`   <div>Voice acting ${btn('voice',['Off','Low','Medium','High'][g.voiceLevel??2],0,g.voiceLevel===0?'':'goldbtn')}</div>
   <div title="Corelli · La Follia, Op. 5 No. 12 (1700)">Adaptive music ${btn('music', ['Off', 'Low', 'Medium', 'High'][g.musicLevel || 0], 0, g.musicLevel ? 'goldbtn' : '')}</div>
   <div>Sound effects ${btn('sound', g.sound ? 'On' : 'Off', 0, g.sound ? 'goldbtn' : '')}</div>
   <div>Ambient sounds ${btn('ambience', g.ambience === false ? 'Off' : g.sound ? 'On' : 'Muted with effects', 0, g.sound && g.ambience !== false ? 'goldbtn' : '')}</div>`,
()=>`   <div>Graphics detail ${btn('detail',['Auto','Low','High'][g.detail||0])}</div>
   ${performanceNote()}
   <div>Battle camera ${btn('steady', (g.steady ?? window.matchMedia('(prefers-reduced-motion: reduce)').matches) ? 'Steady' : 'Dynamic')}</div>
   <div>Camera distance · Z ${btn('cameraDistance', g.closeView ? 'Close' : 'Standard', 0, g.closeView ? 'goldbtn' : '')}</div>
   <div>Minimap ${btn('miniMap', g.minimap === false ? 'Off' : 'On', 0, g.minimap === false ? '' : 'goldbtn')}</div>
   <div>Screen ${btn('full', document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen')}</div>`,
()=>`   <div>${campaignSlot ? 'Campaign ' + campaignSlot : 'Temporary game · Storage unavailable'} ${campaignSlot ? btn('save', 'Save now') : ''}</div>
   ${g.hardcore?'':'<div>Portable save '+btn('backup', 'Download backup')+'</div>'}
   <div>Saved games ${btn('mainMenu', campaignSlot ? 'Save & main menu' : 'Leave game')}</div>
   <div>Another campaign ${btn('new', 'New game')}</div>
 <p class="footnote">${g.hardcore?'Hardcore saves stay in this browser. Defeat permanently ends this campaign.':'Saves stay in this browser. Use a backup to switch devices.'}</p>`]
 return sections('settingsPage',['Game','Idle','Audio','Display','Saves'],settingsPage)+ '<div class="options">'+part[settingsPage]()+'</div>'
}
function recommended(){
 const [priority,stance,desc]={
  vanguard:['threat',1,'Hold the front and attack the biggest threat.'],
  arcanist:['cluster',2,'Keep distance and cast into groups.'],
  ranger:['healer',2,'Keep distance and pick off healers first.'],
  reaver:['weak',0,'Press forward and finish wounded enemies.']
 }[g.archetype]
 return {priority,stance,desc}
}
function tacticsHome(){
 const r=recommended()
 return '<div class="powerLink"><div><b>Recommended · '+className(g)+'</b><p>'+r.desc+'</p>Active preset · '+html(g.plans[g.tactic].name)+'</div>'+btn('classPlan','Use recommended',0,'goldbtn')+'</div><details class="advancedPlan" data-fold="advancedPlan"><summary>Advanced · Edit presets and combat rules</summary>'+planAlerts(g,chosen)+planView(g,chosen,schools(g),ico,btn)+'</details>'
}
function guide() {
  const mode=style(g)
  const controls=g.manual
    ? 'Select an enemy to repeat basic attacks in range. Right-click or tap the ground to move. You control skills and dodges.'
    : 'Auto combat handles attacks and skills. Change targets and skill priorities in Tactics.'
  const intro=mode==='active' ? controls :
    mode==='idle' ? (g.idle?'Your hero handles travel, combat, gear and upgrades. Lock items you want to keep.':'Idle is off. '+controls) :
    'Your hero follows your travel setting. '+controls
  const topics=[
    ['What do I do in '+modes[mode].name+'?', intro, 'Press Q to check your next objective. Space pauses the game. Press ? for the controls tour.'],
    ['How do I change the route?', 'Wander leaves the road. Explore all checks missed turns. Direct follows the main route. Click to move guards a spot. Change modes under the minimap or press R.', 'Tap the minimap or press M. Pin a destination to override wandering. The mint diamond marks a detour. Under Detours, set a potion minimum for rescues or skip a stop. Fog hides unexplored ground.'],
    ['Can I fight by hand?', 'Press C for Manual. Right-click or tap to move. Select a target to repeat basic attacks in range. Use keys 2–4 or tap a skill. At level 2, E moves toward the cursor and D pushes or pulls.', 'Press C again to let your hero fight. In Click to move, Auto defends the area within 6 m of your order. Potions use their own setting.'],
    ['How do I get home?', 'Press N for towns or P to return home between fights. Use B for a shop or F for a forge. Spend gold at the market or salvage gear at the forge.', 'Light road stones on foot. A town waypoint can send you to a lit stone. After a dungeon supply trip, take the blue portal back to the trail.'],
    ['Which gear should I keep?', 'Select gear in Inventory to compare it. Star a favorite to protect it from Idle. Smart Loot matches your class, including skills you haven’t learned yet. Check Held loot when your pack is full.', 'At level 4, pick a slot under Loot hunt. Every 20 points earns an extra item. At a forge, Replace bonus previews the stat change. Tempering Rare or better gear can cost materials and a rank.'],
    ['What does my gear weigh?', 'Your weapon, chest armor and boots set your combat weight. Pick a lighter fit at a forge for quicker Dash and Blink. A heavier fit helps you resist knockback and send enemies flying.', 'Try a heavy Dash through a pack or Push into the front rank. A body collision can knock another foe back. A wall stuns the first one.'],
    ['How do skills and tactics work?', 'Choose up to three skills alongside your basic attack. Each has a branch, specialization and optional rune. A mastery opens at level 5 and a capstone at 9. Choose reaction effects in Synergies.', 'Press K to set target priority, footwork and casting rules. Save & activate applies your preset. Each class has three presets. The skill wish list guides Idle.'],
    ['Why did my hero retreat?', 'A red ring marks a dangerous patrol. Improve your gear, level up, defeat five foes or beat the outrider to prepare for a rematch. Battle plans grant 30% more damage and 25% less damage taken against that patrol.', 'Check resistances and target healers first. Dodge warnings or interrupt with Push or Pull. Expose elites with a weakness. Guardians resist forced movement. Fire ignites oil and lightning electrifies water.'],
    ['What happens inside a dungeon?', 'The entrance rating compares the dungeon to your gear and skills. Enter now or pin it later. Ivory Chapel and the King’s Cellar each have a story on your first ordinary visit. Once you finish it, rooms change on a new visit.', 'Defeat the floor boss to open a portal to the entrance or a discovered town. Stay to search for the vault if you like. After the last guardian, start expeditions at a cave or dungeon entrance.'],
    ['Where do I find work?', 'Press Q for quests, clues and rewards. Discover a town waypoint to take a bounty or treasure hunt. Pause a hunt to return later in the same journey.', 'Help a town to earn standing. Friendly opens a commission, Honored offers a recipe and alliance, Revered unlocks Mythic crafting. You can pledge to one ally. Idle leaves that decision to you.'],
    ['Can I change my class?', 'Each hero keeps their class for the whole run. Start a new campaign to try a different class. You can still reset skills and change gear or tactics.', 'Press H to view your build or customize your hero. Press K for combat tactics.'],
    ['What does Idle handle?', 'Click Idle to switch automation on or off. Choose speed separately in the upper right. Idle chooses skills, equipment, purchases and upgrades. It retries after a defeat unless you play Hardcore. In Settings, choose how to handle quests, sales and town decisions.', 'Automatic sales spare locked gear, saved sets, relics, upgraded or socketed items, Epic or better gear and stored items. Choose Keep all to stop sales.']
  ]
  return '<div class="footline guideLinks">'+btn('tourStart','Try the controls',0,'goldbtn')+btn('glossary','Glossary · G')+'</div>'+
    topics.map(([q,...lines],index)=>'<details class="guideTopic" data-fold="help'+index+'"><summary>'+q+'</summary><div>'+
      lines.map(line=>'<p>'+line+'</p>').join('')+'</div></details>').join('')+
    '<div class="actions">'+btn('settings','Settings')+'</div>'
}
function traits() {
  const active = G.canChooseTrait(g)
  return `<div class="subhead">${g.heroName} · ${className(g)}<span>Level ${g.level}</span></div>
 ${stats()}
 ${district(g)>1||g.gear.some(i=>i.stone!=null)?bondList(g.gear):''}
 <div class="powerLink"><div>Class mastery · ${school(g)?.[0] || (g.level<5?'Unlocks at level 5':'Choose now')}</div>${btn('mastery', 'Masteries', 0, 'mini')}</div>
 ${G.traits(g)
   .map(
     ([level, ...opts], i) =>
       `<section class="traitRow"><span>Lv. ${level}</span>${opts
         .map(([name, text], j) => {
           const picked = g.traits?.[i] === j
           return `<button ${sig('trait', i * 2 + j)} aria-pressed="${picked}" class="${picked ? 'active' : ''}" ${!active || g.level < level ? 'disabled' : ''}><strong>${picked ? '◆ ' : ''}${name}</strong><small>${text}</small></button>`
         })
         .join('')}</section>`,
   )
   .join('')}
 <p class="footnote">${active ? 'Pick one per row. Select it again to undo. Idle fills empty rows.' : 'You can change traits between battles.'}</p>
 <div class="actions">${btn('heroes', 'Hero')}</div>`
}
function heroes() {
  const list = schools(g)
  const abilities = g.slots.map(i=>list[i]).filter(Boolean)
  return `<div class="subhead heroHeading">${classPortrait(g.archetype,g)}${html(g.heroName)} · Level ${g.level}<span>${className(g)}</span></div>
 <section class="calling ${g.archetype} enlisted">
   <div class="footline"><strong>${html(plan(g).name)} · ${G.stances[g.stance][0]}</strong>${btn('sheet','Character sheet',0,'mini')}</div>
   <div class="repertoire">${abilities.map(t=>'<span>'+ico(t.icon)+html(t.name)+'</span>').join('')}</div>
   <div class="lookActions">${btn('appearance', 'Customize ' + html(g.heroName), 0, 'mini goldbtn')}${btn('riverBook','Nell’s river book',0,'mini')}</div>
 </section>
 <div class="actions">${btn('bag', 'Inventory')}${btn('talents', 'Progression · ' + training(g,G.traits(g)).total+' to spend')}${btn('tactics', 'Tactics')}${btn('dismiss', 'Back to game', 0, 'goldbtn')}</div>`
}
function regroup() {
  const gate = g.enemies.find((e) => e.chillGate)
  const advice = gate ? gateAdvice(g, gate.chillGate, supportOf(g.enemies)) : ''
  const upgrades = g.bag
    .map((it, i) => ({ i, it, change: gain(g, it) }))
    .filter(({ it, change }) => change > 0.001 && passes(g, it))
    .sort((a, b) => b.change - a.change)
  const pick = upgrades[0]
  const town = !g.outing && !g.contract && towns.some((t) => found(g, t))
  const waiting = autoRetry(g)
    ? 'The hero will retry when you close this window.'
    : 'Your journey is paused. You keep your loot and XP.'
  return `<div class="regroup">
  <div class="fallen">
    <div class="portrait">${classPortrait(g.archetype,g)}</div>
    <div><div class="eyebrow">${G.areaNames(g)[g.area]} · Level ${g.level}</div>
    <h3>${html(g.heroName) + ' fell'}</h3></div>
  </div>
  <p>${waiting}${advice ? ' ' + advice : ''}</p>
  <div class="subhead">Prepare ${g.heroName}<span>${className(g)}</span></div>
  <div class="rebuild">
    <button ${sig('talents')}>${ico('bolt')}
      <span><strong>Progression${g.points ? ' · ' + g.points + ' point' + (g.points === 1 ? '' : 's') + ' available' : ''}</strong>
      <small>${g.points ? 'Each point spent adds 2 base attack and 6 max HP.' : 'Review your skill tree. Refunds are free.'}</small></span><b>›</b></button>
    <button ${sig('bag', pick?.i ?? 0)}>${ico('bag')}
      <span><strong>Inventory${pick ? ' · ' + upgrades.length + ' upgrade' + (upgrades.length === 1 ? '' : 's') : ''}</strong>
      <small>${pick ? 'Compare ' + html(name(pick.it)) : 'Compare gear or restore a saved loadout.'}</small></span><b>›</b></button>
  </div>
  <div class="actions support">${g.deep ? guideLink(g, btn) : ''}${btn('traits', 'Traits', 0, 'mini')}${btn('tactics', 'Tactics', 0, 'mini')}</div>
  <div class="actions resume">${town ? btn('town', 'Regroup in town') : ''}${btn('retry', g.contract?.entrance ? 'Return to entrance' : g.outing || g.contract ? 'Return to town' : 'Retry from checkpoint', 0, 'goldbtn')}</div>
  </div>`
}

function result() {
  if(ended(g))return `<div class="regroup">
    <div class="fallen"><div class="portrait">${classPortrait(g.archetype,g)}</div>
    <div><div class="eyebrow">Hardcore · Level ${g.level}</div>
    <h3>${html(g.heroName)} fell</h3></div></div>
    <p>This run is over. You can review it in Saved games.${g.postgame?' Your victory stays in the Heroes’ Guild.':''}</p>
    <div class="summary">${Math.floor(g.seconds/60)} min · ${g.kills} foes defeated · ${g.chronicle?.bosses||0} bosses</div>
    <div class="actions resume">${btn('mainMenu','Main menu',0,'goldbtn')}</div>
    </div>`
  if (g.phase === 'dead') return regroup()
  if (campaignEnd(g)) return finale(g,btn)
  return '<div class="center"><div class="chapterEnding"></div><h3>The beacon burns again!</h3>'+
    '<p>Ada’s chart shows nine silent districts beyond the river. Cross into the Hollow Marches and find out who took their voices. Keep your levels, gear and chest. '+(connections(g).length||towns.some(t=>found(g,t))?'Once you reach a town waypoint, you can return to explore unfinished trails.':'Discover a town before crossing if you want to return later.')+'</p>'+
    '<div class="summary">Chapter I complete · Act I continues · '+(g.ascension?'Ascension · '+ascentName(g.ascension)+' · ':'')+'Level '+g.level+' · '+g.kills+' foes · '+g.downs+' defeats</div>'+
    '<div class="actions">'+btn('bag','Inventory')+btn('talents','Progression')+btn('town','Visit town')+btn('journey','Enter the Marches',0,'goldbtn')+'</div></div>'
}
function confirm(title, desc, act, id = 0) {
  return `<div class="center"><h3>${title}</h3><p>${desc}</p><div class="actions">${btn('dismiss', 'Cancel')}${btn(act, 'Confirm', id, 'goldbtn')}</div></div>`
}
const tradeTools = { btn, money, showItem }
let tray, transfer, wishReturn, wishItem
function pinLink() {
  const count = g.lootPins?.length
  return btn('lootPins', count ? 'Loot pins · ' + count : 'Loot pins', 0, 'mini')
}
function trayLink(counter = false) {
  const preview = openTray(g)
  if (!preview) return ''
  const count = preview.rows.length
  const review = btn('openTray', 'Review duplicates · ' + count, 0, 'mini', !count)
  if (!counter) return review
  if (!count && g.bag.length < 32) return ''
  const held = g.overflow.length ? ' · ' + g.overflow.length + ' held' : ''
  const tip = g.bag.length + g.overflow.length - count >= 32 ? ' · Use Store all at a town chest.' : ''
  return `<div class="wishTools">${count ? review : ''}<small>Pack ${g.bag.length}/${packCapacity}${held}${tip}</small></div>`
}
function whileAway(){
  const r=g.awayReview
  if(!r)return '<label class="awayLoad">Catching up on your adventure…<progress max="1" value="0"></progress></label>'
  const time=Math.floor(r.seconds/60)+'m '+r.seconds%60+'s'
  const finds=heldFinds(g)
  const changed=G.party(g).flatMap(u=>u.gear.filter(it=>r.equipped?.includes(it.id)).map(it=>
    '<li><span>'+html(+positions[it.slot])+'</span><b>'+html(it.name)+(it.rank?' +'+it.rank:'')+'</b></li>'))
  const status=[r.retreats&&('Retreats · '+r.retreats),r.downs&&('Defeats · '+r.downs)].filter(Boolean)
  return `<div class="awayBody">
    <div class="awayTotals">${[[time,'Played'],[r.kills,'Enemies beaten'],['+'+r.levels,'Levels'],[(r.gold>0?'+':'')+r.gold,'Net gold']].map(([v,k])=>'<div><strong>'+v+'</strong>'+k+'</div>').join('')}</div>
    ${r.milestones?.length?'<p>'+r.milestones.map(html).join(' · ')+'</p>':''}
    ${r.stop==='progress'?'<p>Catch-up stopped at a campaign milestone. Continue when you’re ready.</p>':''}
    ${status.length?'<p>'+status.join('　')+'</p>':''}
    ${changed.length?'<details class="awayGear"><summary>New or upgraded gear · '+changed.length+'</summary><ul>'+changed.join('')+'</ul></details>':''}
    ${finds.length?'<p>Lock spare gear to keep Idle from selling or swapping it.</p>':''}
    ${finds.map((it,i)=>'<article>'+chip(it)+'<div><strong>'+html(it.name)+'</strong><small>'+html([g.storage.includes(it)?'Town chest':g.overflow.includes(it)?'Held loot':'Backpack',pinReason(g,it)?'Pinned effect':it.hunted?'Loot hunt':it.requires?displayName(it.requires):positions[it.slot]].join(' · '))+'</small>'+Object.keys(it.stats).slice(0,3).map(k=>G.stat(k,it.stats[k])).join(' · ')+'</div>'+btn('awayLock',it.locked?'Unlock':'Lock',i,it.locked?'goldbtn':'')+'</article>').join('')}
    <div class="actions">${btn('awayDone',g.phase==='win'?'See results':'Continue Idle',0,'goldbtn')}${g.phase==='win'?'':btn('awayOff','Turn off Idle')}</div>
  </div>`
}
const pages = {
  away:['While you were away','map',whileAway],
  lootPins: ['Loot pins', 'bag', () => wishView(g, wishItem, tradeTools)],
  gearPicks: ['Gear shortlist', 'bag', gearPicks],
  duplicateTray: ['Review duplicates', 'bag', () => trayView(g, tray, tradeTools)],
  transferRoll: ['Transfer roll', 'forge', () => transferView(g, chosen, transfer, tradeTools)],
  riverBook: ['Nell’s river book', 'leaf', () => riverBook(g,btn)],
  heroes: ['Hero', 'face', heroes],
  passives: ['Progression', 'bolt', () => passivePage(g, btn, ico)],
  realm: ['World & difficulty', 'map', () => realmPage(g)],
  inscription: ['Runesmith', 'forge', () => inscription(g, chosen, btn)],
  sequence: ['Combat sequence', 'defend', () => renderSequence(g, chosen, btn, ico)],
  tactics: [
    'Combat tactics',
    'defend',
    tacticsHome,
  ],
  bag: ['Inventory', 'bag', bag],
  writPanel: [
    'The forged writ',
    'map',
    () =>
      writPanel(
        g,
        btn,
        G.dungeonJobs(g).some((id) => id >= writId),
      ) + surveyPage(true),
  ],
  expeditionPanel: [
    'Expeditions',
    'map',
    () => expeditionPanel(g, btn, G.dungeonJobs(g).includes(expeditionId)),
  ],
  mastery: ['Class mastery', 'gem', () => masteryPanel(g, btn, ico)],
  temperMenu: ['Tempering', 'forge', () => smithNotice+temperPanel(g, chosen, btn, detailed)],
  traits: ['Progression', 'gem', traits],
  talents: ['Progression', 'bolt', talents],
  synergies: ['Runes & synergies', 'gem', synergies],
  sheet: ['Character sheet', 'face', sheet],
  filters: ['Loot filter', 'gem', filters],
  imprintPanel: ['Imprint power', 'forge', imprintPanel],
  heldLoot: ['Held loot', 'bag', heldLoot],
  treasures: ['Treasure journal', 'gem', () => lootJournal(g, btn, ico, G.areaNames(g)[g.area])],
  bossGuide: ['Dungeon bosses', 'helm', () => bossGuide(g, chosen, btn, ico, G.stat)],
  relicBook: ['Relic journal', 'pendant', ledger],
  hunt: ['Loot hunt', 'map', hunt],
  refit: ['Replace a bonus', 'forge', refit],
  loadouts: ['Loadouts', 'bag', loadouts],
  quests: ['Quest journal', 'leaf', jobs],
  noteFind: ['Notable find', 'bag', noteFind],
  factions: ['Factions', 'shield', () => factionView(g, towns[chosen], btn, ico, G.icons, G.stat)],
  oath: ['Alliance', 'shield', () => pledgeView(g, towns[chosen], btn)],
  council: ['Town outcome', 'leaf', () => council(home(g))],
  forge: ['Forge', 'forge', forge],
  shop: ['Shop', 'shop', shop],
  brew: ['Apothecary', 'potion', apothecary],
  stash: ['Town chest', 'bag', storage],
  directory: ['Street map', 'map', directory],
  localJob: ['Local quests', 'leaf', jobsInTown],
  challenges: ['At the entrance', 'map', challenges],
  waypoint: ['Waypoints', 'gem', waypoints],
  exitGate: [
    'Leave town',
    'map',
    () =>
      confirm(
        'Leave by the gate?',
        'Leave for ' +
          G.areaNames(g)[home(g).area] +
          ' on foot. Your portal will close and any active excursion will end. Explored ground and discoveries stay on the map.',
        'depart',
      ),
  ],
  settings: ['Settings', 'gear', settings],
  map: ['World map', 'map', chart],
  detours: ['Wander priorities', 'map', () => detourView(g, ico, btn)],
  log: ['Battle log', 'attack', log],
  potion: ['Auto potion', 'potion', potion],
  help: ['How to play', 'map', guide],
  result: ['Adventure results', 'defend', result],
  travel: [
    'Travel',
    'map',
    () =>
      confirm(
        'Walk back to ' + G.areaNames(g)[chosen] + '?',
        'your hero will follow his tracks on foot.',
        'start',
        chosen,
      ),
  ],
}
export function redraw(fresh = false) {
  if (!menu) return
  const [title, icon, view] =
      menu === 'map' && (g.deep || g.castle&&!g.town)
        ? ['Floor map', 'map', chart]
        : menu === 'result' && g.phase === 'dead'
          ? [ended(g)?'Run ended':'Regroup', 'defend', result]
          : pages[menu],
    el = $('#panel')
  el.setAttribute('aria-label', title)
  const expanded=fresh?[]:[...el.querySelectorAll('details[data-fold][open]')].map(d=>d.dataset.fold)
  const scroll = $('.inner')?.scrollTop || 0
  const pack = $('.gridpack')?.scrollTop || 0
  const banks = [...document.querySelectorAll('.stored')].map((el) => el.scrollTop)
  el.className =
    menu +
    (menu==='result' && campaignEnd(g) ? ' finished ' : ' ') +
    ([
      'away',
      'detours',
      'oath',
      'filters',
      'help',
      'log',
      'settings',
      'potion',
      'travel',
      'result',
      'new',
    ].includes(menu)
      ? 'narrow'
      : '')
  const bank = [
    'duplicateTray',
    'transferRoll',
    'inscription',
    'bag',
    'forge',
    'temperMenu',
    'imprintPanel',
    'refit',
    'shop',
    'brew',
  ].includes(menu)
  el.innerHTML = `<div class="topline"><div>${icon === 'gear' ? pix(icon) : ico(icon)} ${title}</div>${bank ? wallet() : ''}
   <button aria-label="Close" class="dismiss" ${sig('dismiss')}>${pix('close')}</button></div>
   <div class="inner">${progression.includes(menu)?progressionTabs():neighborAt(g,menu,btn)}${view()}</div>`
  for(const d of el.querySelectorAll('details[data-fold]')) if(expanded.includes(d.dataset.fold)) d.open=true
  addGlossary(el)
  readPanel(el,g,menu)
  if (menu === 'bossGuide') {
    const panel = el.querySelector('.bossTactic')
    if (panel) {
      const picker = panel.querySelector('select')
      picker.onchange = () => {
        const id = Number(picker.value)
        const key = 'boss:' + panel.dataset.boss
        g.matchups ??= {}
        if (id === -1) delete g.matchups[key]
        else if (g.plans[id]) g.matchups[key] = id
        save()
        toast('Auto combat · ' + picker.selectedOptions[0].textContent)
      }
    }
  }
  if (menu === 'directory') drawMap(streetView(g), $('#atlasView'), true)
  if (menu === 'map') {
    const canvas = $('#atlasView')
    drawMap(g, canvas, true)
    if(g.castle&&!g.town)canvas.onclick=e=>{
      if(decision(g)||!canPin(g))return toast('Resolve the current objective first')
      if(!placePin(g,floorPoint(canvas,e)))return toast('Choose open floor')
      save()
      redraw()
    }
    else if (g.deep)
      bindFloor(g, canvas, (e) => {
        if (!floorMarker(g) || decision(g)) return toast('Resolve the current objective first')
        if (!pinFloor(g, floorPoint(canvas, e))) return toast('Choose explored ground')
        save()
        redraw()
      })
    else
      bindCamera(
        g,
        canvas,
        () => drawMap(g, canvas, true),
        (p) => {
          if (decision(g)) return toast('Resolve the current choice before setting a pin')
          if (!canPin(g)) return
          if (placePin(g, p)) {
            if(g.firstLight) g.firstLight.pinUsed=true
            save()
            redraw()
          } else toast('That spot is blocked. Try a nearby clearing.')
        },
      )
  }
  if (!fresh) {
    $('.inner').scrollTop = scroll
    if ($('.gridpack')) $('.gridpack').scrollTop = pack
    document.querySelectorAll('.stored').forEach((el, i) => (el.scrollTop = banks[i] || 0))
  }
  if (fresh && menu === 'quests') markRead(g)
}
export function action(act, id) {
  if(act==='settingsPage'){settingsPage=id;return redraw(true)}
  if(act==='wayPage'){wayPage=id;return redraw(true)}
  if(act==='autoRunes'){g.manualRunes=!g.manualRunes;save();return redraw()}
  if(act==='classPlan'){
    const {priority,stance}=recommended()
    const p=g.plans[g.tactic]
    if(!window.confirm('Apply the class recommendation to '+p.name+'? This replaces its combat rules.'))return
    Object.assign(p,{priority,stance,threshold:40,footwork:'adapt',rules:Array(8).fill('normal'),fallback:true})
    delete p.sequence
    useRecommended(g,g.tactic);G.recalc(g);save();toast('Recommended tactics applied');return redraw(true)
  }
  smithNotice=''
  if(act==='smithTab' && menu==='forge') {forgeTab=id;return redraw(true)}
  if(act==='visitGuest' && menu==='localJob'){
    if(talkAtMarket(g,home(g),id)){window.dirtyInk=true;save();redraw(true)}
    return
  }
  if(act==='relay'){
    if(relay(g,id)){save();redraw(true)}
    return
  }
  if(act==='hearthTalk'){
    if(talk(g,id)) redraw(true)
    return
  }
  if (act === 'lootPins') {
    wishReturn = { menu, chosen, slot, vaultTab, ringChoice }
    wishItem = id > 0 ? menu === 'shop' && here(g,'shop')
      ? stock(g).find((it) => it?.id === id)
      : possessions(g).find((row) => row.it.id === id)?.it : null
    return open('lootPins')
  }
  if (menu === 'lootPins') {
    if (act === 'wishBack') {
      if (!wishReturn?.menu) return open('bag')
      open(wishReturn.menu, wishReturn.chosen)
      ;({ slot, vaultTab, ringChoice } = wishReturn)
      return redraw(true)
    }
    if (act === 'wishAdd' && pinEffect(g, wishOptions(g,wishItem)[id])) toast('Loot pin saved')
    if (act === 'wishRemove' && removePin(g,id)) toast('Loot pin removed')
    if (act === 'wishPack') {
      const i = g.bag.findIndex((it) => it.id === id)
      if (i >= 0) return open('bag',i)
    }
    if (act === 'wishTake' && here(g,'stash') &&
      storeItems(g,'withdraw',g.storage.findIndex((it) => it.id === id))) return open('bag',0)
  }
  if (act === 'gearPicks') return open(act)
  if (menu==='gearPicks' && act==='jumpPicks') {
    $('.pickList')?.scrollIntoView({block:'start'})
    $('.pickGrid button')?.focus({preventScroll:true})
    return
  }
  if (menu==='gearPicks' && act==='inspectPick') {
    chosen=id
    redraw(true)
    $('.pickPreview button')?.focus({preventScroll:true})
    return
  }
  if (menu==='gearPicks' && act==='wearPick') {
    const row = shortlist(g).find(r=>pickId(r)===id)
    if (!row || row.held || !G.equipFromPack(g,row.index,!!row.ally,row.slot)) return redraw(true)
    chosen=0
    toast('Equipped '+name(row.it)+' · '+row.who.heroName)
    return redraw(true)
  }
  if (act === 'openTray') {
    tray = openTray(g)
    if (tray) {
      tray.back = { menu, chosen, slot, ringChoice }
      return open('duplicateTray')
    }
    return
  }
  if (menu === 'duplicateTray' && tray) {
    if (act === 'trayCancel') {
      open(tray.back.menu, tray.back.chosen)
      ;({ slot, ringChoice } = tray.back)
      return redraw(true)
    }
    if (act === 'trayKeepRare')
      for (const {it} of tray.rows) if(it.quality===2) tray.selected.delete(it.id)
    if (act === 'trayToggle')
      tray.selected = tray.selected.size ? new Set() : new Set(tray.rows.map(({it}) => it.id))
    if (act === 'trayLine' && tray.rows.some(({it}) => it.id === id)) {
      if (tray.selected.has(id)) tray.selected.delete(id)
      else tray.selected.add(id)
    }
    if (act === 'trayCommit') {
      const n = tray.selected.size, total = trayTotal(tray)
      if (!commitTray(g,tray)) return toast('Items changed · Reopen your duplicate review')
      toast((tray.counter === 'shop' ? 'Sold ' : 'Salvaged ') + n + ' · +' + total +
        (tray.counter === 'shop' ? ' gold' : ' crystals'))
      return open(tray.counter, tray.back.menu === tray.counter ? tray.back.chosen : 0)
    }
  }
  if (act === 'transferRoll' && menu === 'forge' && here(g, 'forge')) {
    transfer = null
    return open('transferRoll',chosen)
  }
  if (menu === 'transferRoll' && here(g,'forge')) {
    if (act === 'transferCancel') return open('forge',chosen)
    if (act === 'transferPreview') {
      transfer = transferOptions(g,chosen)[id]
      return redraw(true)
    }
    if (act === 'transferCommit' && transfer?.donor.id === id) {
      if (g.idle) G.setIdle(g,false)
      if (!commitTransfer(g,chosen,transfer)) return toast('Items changed · Review the transfer again')
      toast('Transferred · ' + G.statNames[transfer.key] + ' to ' + g.gear[chosen].name)
      return open('forge',chosen)
    }
  }
  if (act === 'surveyRoute' && ['challenges', 'writPanel'].includes(menu)) {
    if (G.door(g, true, false, id)) close()
    return
  }
  if(act==='roadGift'&&menu==='shop'&&g.town&&here(g,'shop')){
    if(Couriers.thank(g,Couriers.regionId(g,home(g)),['ore','gems','tools'][id])){
      toast(['Received 3 star ore','Received 8 crystals','Market upgraded'][id]);save();return redraw(true)
    }
  }
  if(act==='leaveKeep'&&menu==='map'){
    if(!G.withdrawKeep(g))return toast('Finish the current action first')
    save()
    return close()
  }
  if(act==='lookoutPin'&&menu==='map'&&!decision(g)&&!g.contract&&canPin(g)){
    const p=g.atlas[id]?.lookout
    if(p&&placePin(g,{x:p.x,z:p.z}))return close()
  }
  if(act==='villagePin'&&menu==='quests'&&!decision(g)&&!g.contract&&canPin(g)){
    const v=g.atlas[Math.floor(id/10)]?.outpost
    if(v?.points[id%10]&&placePin(g,v.points[id%10]))return close()
  }
  if (act === 'readNote' && menu === 'quests') {
    const note = homeNotes(g, true).find(n => n.index === id)
    if (!note) return
    if(note.target==='village')return open('quests')
    if(note.target==='map')return open('map')
    if (note.target === 'item') return open('noteFind', note.id)
    if (note.target === 'treasures') return open('treasures')
    if (note.target === 'relicBook') return action('relicBook', Number(note.key.split('-').at(-1)))
    const anchors = { shore: '#shore-leads', towns: '.townsLog', plans: '#ruinPlans' }
    const target = anchors[note.target]
    if (target) $(target)?.scrollIntoView({block: 'start'})
    return
  }
  if (act === 'heldLoot') return open(act, id)
  if (menu === 'heldLoot' && ['lockHeld', 'nextHeld', 'selectHeld'].includes(act)) {
    const pos = g.overflow.findIndex((it) => it.id === id)
    if (pos < 0) return
    const it = g.overflow[pos]
    chosen = id
    if (act === 'lockHeld') it.locked = !it.locked
    if (act === 'nextHeld') {
      g.overflow.splice(pos, 1)
      if (g.bag.length < packCapacity) {
        g.bag.unshift(it)
        toast(it.name + (passes(g, it) ? ' · Added to pack' : ' · In pack behind loot filter'))
        return open('bag', 0)
      }
      g.overflow.unshift(it)
      toast(it.name + ' · Next in pack')
    }
  }
  if (act === 'riverBook') return open(act)
  if (act === 'treasures') return open('treasures')
  if (act === 'bossGuide') return open(act, id)
  if (act === 'editBossPlan' && menu === 'bossGuide') {
    const preset = Number($('.bossTactic select').value)
    return open('tactics', preset >= 0 ? preset : g.tactic)
  }
  if (act === 'challenges' && G.atEntrance(g)) return open('challenges')
  if (act === 'pinEntrance' && !decision(g) && canPin(g) && !g.contract) {
    const key = ['cave', 'dungeon'][id]
    const gate = g.stops.find((s) => s.kind === key)
    if (gate && memory(g).seen[key] && placePin(g, gate)) return close()
  }
  if (act === 'floorZoom' && g.deep) g.deep.zoom = id
  if (act === 'clearFloorPin') pinFloor(g, null)
  if (act === 'dismiss') {
    close()
    return
  }
  if (act === 'factions') return open('factions', id)
  if (act === 'oath' && eligible(g, towns[id].id)) return open('oath', id)
  if (act === 'pledge' && menu === 'oath' && id === chosen) {
    if (G.pledge(g, towns[id].id)) toast('Alliance sworn · ' + factions[towns[id].id].short)
    return open('factions', id)
  }
  if (act === 'journalRelics' || act === 'relicBook') {
    whichKeeper =
      act === 'relicBook'
        ? id
        : (keeperFor(treasureKeys[g.wantedRelic - firstHunt])?.index ??
          keepers.find((k) => g.keeperSites?.[k.index] != null)?.index ??
          0)
    return open('relicBook')
  }
  if (act === 'focusRelic' && focusHunt(g,Object.keys(relics)[id])) return action('hunt')
  if (act === 'trackRelic' && fitsPower(g,treasureKeys[id - firstHunt])) {
    if (g.wantedRelic === id) delete g.wantedRelic
    else g.wantedRelic = id
    // The journal header and the selected card both reflect tracking immediately.
  }
  if (act === 'hunt') {
    if(!huntReady(g))return toast('Loot hunts unlock at level 4')
    g.learnedHunt=true
    const t = huntTarget(g)
    huntSlot = t?.slot ?? slot
    return open('hunt')
  }
  if (act === 'huntSlot') huntSlot = id
  if (act === 'huntStart' || act === 'huntStop') {
    setHunt(g, act === 'huntStart' ? huntSlot : -1)
    toast(
      act === 'huntStart'
        ? 'Hunting ' + positions[huntSlot].toLowerCase()
        : g.idle
          ? 'Idle chooses the next slot'
          : 'Loot hunt paused',
    )
    return open('bag')
  }
  if (act === 'refit' && here(g, 'forge')) {
    sourceIndex = targetIndex = 0
    return open('refit', id)
  }
  if (act === 'fromBonus') {
    sourceIndex = id
    targetIndex = 0
  }
  if (act === 'toBonus') targetIndex = id
  if (act === 'loadouts') return open('loadouts')
  if (act === 'sheet' || act === 'filters' || act === 'synergies') return open(act, id)
  if(act==='bankRule')g.bankRule=((g.bankRule||0)+1)%4
  if (act === 'filterMaker') g.lootFilter.maker = ((g.lootFilter.maker || 0) + 1) % 4
  if (act === 'filterGreater') g.lootFilter.greater = !g.lootFilter.greater
  if (act === 'rarity') g.lootFilter.min = id
  if (act === 'filterFlag') {
    const k = ['fit', 'upgrade', 'special'][id]
    g.lootFilter[k] = !g.lootFilter[k]
  }
  if (act === 'clearFilters') g.lootFilter = { min: 0, fit: false, upgrade: false, special: false }
  if (act === 'ringHand') ringChoice = id
  if (
    g.idle &&
    [
      'restoreBuild',
      'trait',
      'planUse',
      'threshold',
      'learn',
      'unlearn',
      'removeRune',
      'rangerStudy',
      'equip',
      'vaultEquip',
      'enhance',
      'fitArmor',
      'applyBonus',
      'socket',
      'unsocket',
      'dropGear',
      'buy',
      'salvage',
      'makeRelic',
      'imprint',
      'makeSet',
      'guildCraft',
      'craft',
    ].includes(act)
  ) {
    G.setIdle(g, false)
    toast(modeText(g) + ' · You manage builds')
  }
  if (act === 'expeditionPanel' && g.contractsOpen && G.atEntrance(g)) return open(act)
  if (act === 'writPanel' && g.settlements.kilnreach?.unlocked) return open(act)
  if (menu === 'expeditionPanel' && G.atEntrance(g) && ['family', 'danger', 'depth', 'trial', 'trialFocus'].includes(act))
    planTrip(g, act, id)
  if (act === 'mastery') return open('mastery')
  if (act === 'school' && menu === 'mastery' && pickSchool(g, id)) G.recalc(g)
  if (act === 'temperMenu' && menu === 'forge' && here(g, 'forge') && g.gear[id]?.quality >= 2)
    return open('temperMenu', id)
  if (act === 'temper' && menu === 'temperMenu') {
    const result = G.temper(g, chosen, id)
    if (result) {
       smithNotice=strikeFlash(result,result.startsWith('Failed'))
       redraw(true)
       return
    }
  }
  if (act === 'backForge' && menu === 'temperMenu') return open('forge', chosen)
  if (act === 'imprintPanel' && menu === 'forge' && here(g, 'forge')) return open('imprintPanel', id)
  if (act === 'imprint' && menu === 'imprintPanel') {
    const it = g.gear[chosen]
    if (imprint(g, chosen, Object.keys(relics)[id])) {
      G.recalc(g)
      toast('Imprinted · ' + it.name)
      return open('forge', chosen)
    }
  }
  if (act === 'guildCraft' && menu === 'forge') {
    const it = G.forgeFaction(g, id)
    if (it) {
      toast('Forged ' + it.name)
      return open('bag', 0)
    }
  }
  if (act === 'applyBonus' && menu === 'refit') {
    const { it, old, next } = smithChoices()
    if (it.id === id && next && G.reforge(g, id, old.field, next.reforged.key)) {
      toast('Reforged · ' + G.stat(next.reforged.key, next.stats[next.reforged.key]))
      return open('forge', chosen)
    }
  }
  if (act==='technique' && ['bag','talents'].includes(menu)) setTechnique(g,id)
  if (act === 'saveBuild') {
    if (saveSet(g, id)) toast('Saved loadout ' + (id + 1))
  }
  if (act === 'restoreBuild' && restoreSet(g, id)) {
    refillPack(g)
    G.recalc(g)
    toast('Restored loadout ' + (id + 1))
  }
  if (act === 'lockStored' && here(g, 'stash')) {
    const it = g.storage.find((v) => v.id === id)
    if (it) it.locked = !it.locked
  }
  if (act === 'traits') return open('traits')
  if (act === 'trait') G.setTrait(g, id)
  if (act === 'sequence' && menu === 'tactics') {
    savePlan(g, id, $('#strategy'), false)
    G.recalc(g)
    beginSequence(g, id)
    return open('sequence', id)
  }
  if (menu === 'sequence' && act.startsWith('seq')) {
    if (act === 'seqCancel') return open('tactics', chosen)
    editSequence(g, chosen, act, id, $('#sequenceForm'))
    if (act === 'seqSave') {
      toast('Sequence saved')
      return open('tactics', chosen)
    }
  }
  if (act === 'passives' || act === 'realm') return open(act)
  if (menu === 'passives' && (act === 'pathPick' || act === 'resetPaths')) {
    if (pickPath(g, act === 'resetPaths' ? 20 : id)) G.recalc(g)
  }
  if (act === 'inscription' && here(g, 'forge')) return open(act, id)
  if (act === 'backForge' && here(g, 'forge')) return open('forge', chosen)
  if (act === 'etch' && menu === 'inscription' && G.enchant(g, chosen, id))
    toast('Inscribed · ' + g.gear[chosen].name)
  if (act === 'tradeWrit' && G.exchange(g, id)) toast('Guild writ exchanged')
  if(act==='keepTier')g.keepTier=true
  if (act === 'tier' && id!==(g.difficulty||0) && window.confirm('Change campaign difficulty? Changing ends eligibility for a full Hard clear this run.')) G.changeDifficulty(g,id)
  if (act === 'planTab') chosen = id
  if (act === 'planSave' || act === 'planUse') {
    savePlan(g, id, $('#strategy'), act === 'planUse')
    G.recalc(g)
    toast(g.tactic === id ? 'Active · ' + plan(g).name : 'Preset saved')
    if (act === 'planUse') return close()
  }
  if(act==='lastDeposit' && here(g,'stash')) { vaultTab=0;chosen=1+positions.length+callings.length }
  if(act==='depositSpares' && here(g,'stash') && storeItems(g,'depositSpares')){
    vaultTab=0;chosen=1+positions.length+callings.length
    toast('Spares stored · Showing last deposit')
  }
  if (act === 'depositOther' && here(g, 'stash')) {
    if(storeItems(g,'depositOther'))toast('Stored gear for other classes')
  }
  if (act === 'vaultTab' && here(g, 'stash')) vaultTab = id
  if (act === 'vaultEquip' && vaultTab && G.equipStored(g, id, vaultTab === 2))
    toast('Equipped · Previous item stored')
  if (act === 'tradePref') g.keepLoot = !g.keepLoot
  if ((act==='vaultSort' || act==='packSort') && ['bag','stash'].includes(menu)) {
    g[act] = g[act] === id ? -id : id
    const list = $(menu==='bag'?'.gridpack':act==='vaultSort'?'.storagePane:last-child .stored':'.storagePane:first-child .stored')
    if (list) list.scrollTop=0
    redraw()
    const bar = $('.itemSort [data-act="'+act+'"][data-id="'+(id||1)+'"]')
    bar?.focus({preventScroll:true})
    return
  }
  if (act === 'stashSlot') {
    chosen = id
    $('.storagePane:last-child .stored').scrollTop = 0
  }
  if (['withdraw', 'deposit', 'depositAll'].includes(act) && storeItems(g, act, id))
    toast(
      act === 'withdraw'
        ? 'Moved to backpack'
        : act === 'depositAll'
          ? 'Stored all spare gear'
          : 'Moved to stash',
    )
  if (act === 'remedy' && remedy(g, id)) toast(offers(g)[id].name)
  if (act === 'instinct' && menu === 'map') chooseInstinct(g, id)
  if (act === 'detours' && menu === 'map') return open('detours')
  if (menu === 'detours') {
    if (act === 'backToMap') return open('map')
    if (act === 'preference') togglePriority(g, id)
    if (act === 'roadReserve') setReserve(g, id)
    if (act === 'passDetour' && passDetour(g)) return close()
  }
  if (act === 'policy') {
    if (id === CLICK && g.idle) G.setIdle(g, false)
    travelStyle(g, id)
  }
  if (act === 'mapZoom') mapCamera(g, ['out', 'in', 'center', 'all'][id])
  if (act === 'unpin') placePin(g, null)
  if (act === 'inspect') chosen = id
  if (
    (['enhance', 'salvage', 'craft', 'craftType'].includes(act) && !here(g, 'forge')) ||
    (['buy', 'refresh', 'sell'].includes(act) && !here(g, 'shop'))
  )
    return
  if (act==='packPage' && menu==='bag') {
    packPage=id
    const list=orderedItems(g.bag.map((it,i)=>({it,i})).filter(({it})=>passes(g,it)),g.packSort)
    chosen=list[id*packPageSize]?.i ?? -1
    ringChoice=null
  }
  if (act === 'select') {
    chosen = id
    ringChoice = null
  }
  if (
    act === 'makeSet' &&
    here(g, 'forge') &&
    setsAt(slot).includes(suitKeys[id]) &&
    g.bag.length < packCapacity &&
    g.gold >= 70 &&
    g.gems >= 10
  ) {
    const it = dress(G.item(g, slot, 2, G.gearTier(g)), suitKeys[id])
    g.gold -= 70
    g.gems -= 10
    G.stash(g, it)
    smithNotice=strikeFlash('Crafted '+it.name)
  }
  if (act === 'craftType') slot = id
  if (act === 'wear') {
    slot = id
    chosen = -1
  }
  if (act === 'lockGear' || act === 'dropGear') {
    const it = id < 0 ? g.gear[-id - 1] : g.bag[id]
    if (!it || it.empty) return
    if (act === 'lockGear') it.locked = !it.locked
    else if (dropGear(g, id)) {
      G.recalc(g)
      chosen = Math.min(chosen, g.bag.length - 1)
      toast('Dropped · ' + it.name)
    }
  }
  if (act === 'pickup' && pickup(g, id)) chosen = 0
  if (act === 'socket' || act === 'unsocket') {
    if (socket(g, chosen, act === 'socket' ? id : -1)) G.recalc(g)
  }
  if (act === 'makeRelic' && here(g, 'forge') && g.gold >= 70 && g.gems >= 12 && g.bag.length < packCapacity) {
    const k = Object.keys(relics)[id]
    if (fitsPower(g,k) && (g.recipes.includes(k) || (k === 'thaw' && knows(g, 1)))) {
      const it = stamp(G.item(g, relics[k][1], 3, G.gearTier(g)), k)
      g.gold -= 70
      g.gems -= 12
      G.stash(g, it)
      toast('Crafted ' + it.name)
    }
  }
  if (act === 'equip' || act === 'sell' || act === 'salvage') {
    const it = g.bag[id]
    if (!it || (it.locked && act !== 'equip')) return
    if (act === 'equip') {
      if (!G.equipFromPack(g, id, false, ringChoice)) return
      slot=g.gear.findIndex(piece=>piece.id===it.id)
      if(slot<0)slot=it.slot
      chosen=-1
      toast('Equipped ' + name(it))
    } else {
      g.bag.splice(id, 1)
      if (act === 'sell') {
        g.gold += G.sell(it)
        toast('Sold for ' + G.sell(it) + ' gold')
      } else {
        salvageRelic(g, it)
        g.gems += G.salvage(it)
        toast('Salvaged for ' + G.salvage(it) + ' crystals')
      }
      refillPack(g)
      chosen = Math.min(id, g.bag.length - 1)
    }
  }
  if (act === 'learn' && learn(g, chosen, id)) G.recalc(g)
  if (act === 'rangerStudy' && menu === 'talents' && chosen === 0 && study(g, id))
    toast('Briar shot · ' + rune(g, 0).name)
  if (act === 'specialize') specialize(g, reactions[Math.floor(id / 3)]?.id, id % 3)
  if (act === 'removeRune' && removeRune(g, chosen)) G.recalc(g)
  if (act === 'unlearn') {
    refund(g, id)
    G.recalc(g)
  }
  if (['equip', 'salvage', 'sell', 'wear', 'dropGear', 'pickup'].includes(act))
    ringChoice = null
  if (act === 'refresh') restock(g)
  if (act === 'buy' && G.buy(g, id)) toast('Added to inventory')
  if (act === 'fitArmor' && menu==='forge' && !forgeTab && G.fitArmor(g, chosen, id)) {
    const weight = fightingWeight(g.gear)
    smithNotice = strikeFlash(positions[chosen]+' adjusted · '+weight.label+' build')
  }
  if (act === 'enhance' && G.forge(g, g.gear[id])) smithNotice=strikeFlash('Upgraded to ' + name(g.gear[id]))
  if (act === 'craft' && g.gold >= 35 && g.gems >= 6 && g.bag.length < packCapacity) {
    const p = Math.random(),
      it = G.item(g, id, p < 0.05 ? 4 : p < 0.3 ? 3 : 2, G.gearTier(g))
    g.gold -= 35
    g.gems -= 6
    G.stash(g, it)
    toast('Crafted ' + it.name)
  }
  if (act === 'threshold') {
    g.threshold = plan(g).threshold = id
    close()
  }
  if (['travel', 'new', 'help', 'exitGate'].includes(act)) {
    open(act, id)
    return
  }
  if (act === 'save') toast(save() ? 'Adventure saved' : 'Save unavailable. Check browser storage.')
  if (act==='detail')g.detail=((g.detail||0)+1)%3
  if (act === 'miniMap') g.minimap = g.minimap === false
  if (act === 'risk'){g.riskChosen=true;g.contractRisk = (g.contractRisk + 1) % 3}
  if (act === 'jumpTravel') {
    wayPage=0;redraw(true)
    return
  }
  if (act === 'contractMode')
    g.contractMode = {
      any: 'treasure',
      treasure: 'bounty',
      bounty: 'vault',
      vault: 'commission',
      commission: 'relic',
      relic: 'expedition',
      expedition: 'any',
    }[g.contractMode || 'any']
  if (act === 'quitContract') {
    G.finishContract(g)
    return close()
  }
  if (act === 'townPlan') {
    const t = towns[Math.floor(id / 3)]
    const pref = id % 3 === 0 ? 'later' : decisions[t.id].options[(id % 3) - 1][0]
    g.settlements[t.id].preference = pref
    G.applyTownPlans(g)
  }
  if (act === 'defendRoad' && menu === 'quests' && markRaid(g, id)) return close()
  if (act === 'shorePin' && menu === 'quests' && markWharf(g)) return close()
  if (act === 'shoreLoan' && menu === 'localJob' && borrowClapper(g, G.log)) toast('Take the bell clapper to the old landing')
  if (act === 'shoreFen' && menu === 'localJob' && identifyTally(g, G.log)) toast('Fen lit a lantern for her father')
  if (act === 'shoreCast' && menu === 'forge' && displayReplica(g, G.log)) toast('Runa hung the miniature above her anvil')
  if (act === 'tracePassage' && hasPassage(g, towns[id]) && placePin(g, passagePoint(towns[id])))
    return close()
  if (act === 'decideTown') {
    const t = towns[Math.floor(id / 2)]
    G.decideTown(g, t, decisions[t.id].options[id % 2][0])
  }
  if (
    act === 'buyReed' &&
    here(g, 'shop') &&
    g.town?.id === 'hearthmere' &&
    g.settlements.hearthmere.choice === 'supply' &&
    g.gold >= 14
  ) {
    g.gold -= 14
    g.stones[0]++
    toast('Reed added · Insert at the forge')
  }
  if (act === 'reserve') g.reserve = { 0: 50, 50: 100, 100: 250, 250: 500, 500: 0 }[g.reserve] || 0
  if (act === 'steady')
    g.steady = !(g.steady ?? window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  if (act === 'cameraDistance') g.closeView = !g.closeView
  if (act === 'voice') {
    g.voiceLevel=((g.voiceLevel??2)+1)%4
    volume(g)
  }
  if (act === 'music') g.musicLevel = ((g.musicLevel || 0) + 1) % 4
  if (act === 'ambience') g.ambience = g.ambience === false
  if (act === 'sound') g.sound = !g.sound
  if (act === 'full') {
    const p = document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen?.()
    if (p) p.then(() => redraw()).catch(() => toast('Fullscreen unavailable in this window'))
    else toast('Fullscreen unavailable in this window')
  }
  if (act === 'start' && !g.outing && !g.town && id <= g.high) {
    const b = g.atlas[id],
      p = b?.fog?.[0]
    if (p && placePin(g, p)) close()
  }
  if (act === 'retry') {
    G.retry(g)
    close()
  }
  if (act === 'journey' && nextChapter(g) && g.phase==='win') {
    G.advance(g)
    close()
  }
  redraw()
}
