import {offerCard,rivalName,reunion} from './road-rivals.js'
import {trialName as ascentName} from './trials.js'
import {shortlist} from './gear-picks.js'
import {sourced} from './boss-guide.js'
function waitingGear(){
 if(g.idle||g.manual||!g.bag.length)return ''
 const count=shortlist(g).filter(row=>row.best&&!row.held).length
 return count?'<button class="btn" data-act="gearPicks">'+count+' upgrade'+(count===1?'':'s')+' waiting · Review</button>':''
}
import {extraIcons} from './extra-icons.js'
import {activeWindow} from './extra-combat.js'
import {timing} from './skill-timing.js'
import {inside as withinWarning} from './battle.js'
import {playtest} from './playtest.js'
import {catchupProgress, startAway, advanceAway, finishAway, heldFinds} from './away.js'
import { hasFactions } from './participation.js'
import {training,pointLabel} from './field-ui.js'
import { packCapacity } from './equipment.js'
import {inKeep,halls,hallAt,keepHint} from './keep.js'
import { visitHall, inHall } from './guild-hall.js'
import { complete, register } from './chronicle.js'
import { trialHUD } from './trials.js'
import { alertText, urgent } from './combat-feedback.js'
import {budget} from './frame-budget.js'
import {arrivals} from './crown.js'
import { onBank } from './far-bank.js'
import { likeness } from './river-book.js'
import { goldValue } from './item-values.js'
import { goal, mainStop, openingLead, bearing, beginVoyage, completeScene, act as voyageAct } from './voyage.js'
import { bindVoice, speaking, resetVoice, readAside, readPrompt, pauseVoice } from './voices.js'
import { showingScene, holdsTravel, updateScene, replayScene } from './cinematics.js'
import { fightingWeight, actionDetails } from './weight.js'
import { addGlossary, showGlossary, glossaryOpen } from './glossary.js'
import { avatarKey } from './appearance.js'
import { answerOpening, openingScene, playTip, visitFriend } from './hearth.js'
import { visitMarket } from './town.js'
import { entranceRank, travelButtons, reminders } from './field-ui.js'
import { instincts, chooseInstinct } from './instinct.js'
import { battleBar } from './boss-guide.js'
import { portrait as classPortrait } from './callings.js'
import { canAdvance } from './treasures.js'
import { factions, eligible, ranks, standing } from './factions.js'
import { decision } from './decisions.js'
import { downloadBackup } from './backup.js'
import { unread } from './homecoming.js'
import { stageText, posting, objective as contractObjective } from './contracts.js'
import { actions as moves, kit, affixes, exposed, weakness } from './mobility.js'
import { ground } from './loot.js'
import { ended, tierName } from './difficulty.js'
import { turns, sky } from './frontier.js'
import { zoneLabel } from './sequences.js'
import { plan, html as escapeText } from './tactics.js'
import {
  localStories,
  canDecide,
  decisions,
  townAt,
  towns,
  found,
  anyFound,
  byId,
  jobFor,
  objectiveText,
  gateAt,
} from './settlements.js'
import { themes, stake, floorPower } from './labyrinth.js'
import { clearPath, pinFloor, floorMarker } from './scout.js'
import {
  townChoice,
  restoreOpening,
  streetView,
  home,
  place,
  requestTown,
  walkTown,
  orderStreet,
  areaName,
  loadCount,
  arriveInTown,
  local,
} from './town.js'
import { makeWorld } from './world'
import * as G from './game'
import { open, action, active, close, backPanel, redraw } from './menus'
const $ = (s) => document.querySelector(s)
import { rune, marks } from './runes.js'
import { schools, cooldown } from './skills.js'
import { here, labels } from './road.js'
import { questTracker } from './quest-tracker.js'
import { story, objective, depth, brief, trailPlan, trailGoal } from './quests.js'
import { CLICK, canPin, placePin, travelStyle, order, nav } from './scout.js'
import { drawMap } from './minimap.js'
import { policies, nameAt } from './atlas.js'
import { heading } from './scout.js'
import { gateAdvice, gateName } from './gates.js'
import { createOpening } from './opening.js'
import { loadArchives, clearRetired, writeSlot, changedSlot, storageKey } from './library.js'
import { modeText, autoRetry } from './participation.js'
import { roadClock } from './initiative-ui.js'
import { currentDetour } from './initiative.js'
export let g = G.fresh()
export let paused = false
export let campaignSlot = null
let lastSave=0, catchingUp=false
let opening,
  generation = 0,
  savedOK = true

let stale=false, resetClock=false, orderTimer, lastOrderSave=-Infinity
// Apply every input now. Checkpoint the first order immediately and the
// latest in a burst within half a second. Any other save flushes it first.
function saveOrder(){
  const now=performance.now()
  if(now-lastOrderSave>=500){
    lastOrderSave=now
    return save()
  }
  orderTimer??=setTimeout(()=>{lastOrderSave=performance.now();save()},500-(now-lastOrderSave))
}
function checkSlot(){
  if(!campaignSlot || stale || !changedSlot(campaignSlot,g))return stale
  stale=true
  if(catchingUp){ finishAway(g); catchingUp=false }
  pauseVoice()
  silenceActions(g)
  music(audio,g,true)
  const dialog=document.createElement('dialog')
  dialog.id='staleSave'
  dialog.setAttribute('aria-labelledby','staleTitle')
  dialog.innerHTML='<strong id="staleTitle">Campaign changed in another tab</strong><p>This tab has stopped playing and saving. Download a backup to keep your progress from this tab. Returning to the menu will discard this copy.</p><button>Download this copy</button><button>Return to main menu</button>'
  dialog.oncancel=e=>e.preventDefault()
  dialog.querySelector('button').onclick=()=>downloadBackup({...g,userPaused:true})
  if(g.hardcore){
    dialog.querySelector('p').textContent='This Hardcore campaign changed elsewhere. This tab has stopped to protect the latest save.'
    dialog.querySelector('button').remove()
  }
  dialog.lastElementChild.onclick=()=>location.reload()
  document.body.append(dialog)
  dialog.showModal()
  return true
}
new ResizeObserver(([entry])=>{
  const box=entry.target.getBoundingClientRect()
  document.body.style.setProperty('--warning-space',(box.bottom+4)+'px')
}).observe($('#saveWarning'))
let retrySaveAt=0
function showSaveProblem(failed){
  const warning=$('#saveWarning')
  warning.hidden=!failed
  if(!failed)return
  warning.querySelector('span').textContent=campaignSlot===0?'Temporary game · Saving unavailable.':
    'Progress unsaved · Check browser storage. Retrying every 10 seconds.'
  const button=warning.querySelector('button')
  button.hidden=!!g.hardcore
  button.onclick=()=>{if(!g.hardcore)downloadBackup({...g,userPaused:true})}
}
export function save() {
  clearTimeout(orderTimer)
  orderTimer=undefined
  if (stale || campaignSlot === null || opening?.visible()) return false
  const now=performance.now()
  if(!campaignSlot || now<retrySaveAt)return false
  g.userPaused = paused
  lastSave=now
  const ok = writeSlot(campaignSlot, g)
  if (!ok && checkSlot()) return false
  if (complete(g)) register(g)
  retrySaveAt=ok?0:performance.now()+10000
  if(ok!==savedOK)showSaveProblem(!ok)
  savedOK = ok
  return ok
}
function launch(data, id, reviewNotes = false) {
  lastOrderSave=-Infinity
  clearTimeout(toastTimer)
  $('#toast').classList.remove('show')
  resetVoice()
  if(g)silenceActions(g)
  g = data
  restoreOpening(g)
  if (!g.voyage && !g.cycle) {
    beginVoyage(g,!!g.town?.prologue)
    // In a campaign already underway, let the journal catch people up.
    if(!g.town?.prologue && (g.seconds>0 || g.phase==='win')) {
      while(g.voyage.seen < voyageAct(g)) completeScene(g,g.voyage.seen+1,0)
    }
  }
  if (g.sound || g.musicLevel || g.voiceLevel!==0) enableAudio()
  campaignSlot = id
  generation++
  savedOK = !!id
  retrySaveAt=0
  showSaveProblem(!savedOK)
  paused = !!g.userPaused
  close(true)
  tour = -1
  lastTour = ''
  aiming = false
  cursor = null
  over = null
  $('#tip').classList.remove('show')
  bagSeen = g.seq
  oldLog = -1
  oldBuild = mobilityKey = oldPhase = ''
  oldStance = -1
  pickingInstinct=false
  mapTick = 0
  $('#world').focus({preventScroll:true})
  update(true)
  if(g.awayReview)open('away')
  else if ((g.phase === 'dead' && !G.adventuring(g)) || g.phase === 'win') open('result')
  else if (reviewNotes) {
    open('quests')
    save()
  } else if (g.town?.prologue || g.firstLight?.entry) return
  else if (unread(g)) toast('Quests · Since you looked')
}
function finishMode(applied) {
  if(!applied && !complete(g))open('settings')
  if (applied) {
    save()
    if (savedOK) toast(modeText(g) + ' · Play style updated')
  }
  update(true)
  if ((g.phase === 'dead' && !G.adventuring(g)) || g.phase === 'win') open('result')
}
export function ico(name, cls = '') {
  if (name === 'face') return classPortrait(g.archetype, g)
  return '<img class="ico ' + cls + '" draggable="false" alt="" src="' + (extraIcons[name]||art[name]) + '">'
}
const paths = {
  cog: 'M9 2h6v3h3V4h2v2h1v3h-3v6h3v3h-1v2h-2v-1h-3v3H9v-3H6v1H4v-2H3v-3h3V9H3V6h1V4h2v1h3z M9 9v6h6V9z',
  gear: 'M9 1h6v3h2V3h3v2h2v4h-3v6h3v4h-2v2h-3v-1h-2v3H9v-3H7v1H4v-2H2v-4h3V9H2V5h2V3h3v1h2z M10 8v1H8v6h2v1h4v-1h2V9h-2V8z',
  pause: 'M5 4h5v16H5zM14 4h5v16h-5z',
  play: 'M5 3l16 9-16 9z',
  heart: 'M2 5h2V3h6v2h4V3h6v2h2v8h-2v2h-2v2h-2v2h-2v2h-4v-2H8v-2H6v-2H4v-2H2z',
  star: 'M10 1h4v5h2v2h6v4h-3v3h-2v3h2v4h-4v-2h-2v-1h-2v1H9v2H5v-4h2v-3H5v-3H2V8h6V6h2z',
  skull: 'M6 2h12v2h3v3h2v10h-5v5h-3v-3h-2v3h-2v-3H9v3H6v-5H1V7h2V4h3zM5 9v5h5V9zM14 9v5h5V9z',
  up: 'M10 5h4v2h2v2h2v2h2v2h2v3h-5v-3h-2v-2h-2V9h-2v2H9v2H7v3H2v-3h2v-2h2V9h2V7h2z',
  down: 'M2 7h5v2h2v2h2v2h2v-2h2V9h2V7h5v3h-2v2h-2v2h-2v2h-2v2h-4v-2H8v-2H6v-2H4v-2H2z',
  close:
    'M3 3h4v2h2v2h2v2h2V7h2V5h2V3h4v4h-2v2h-2v2h-2v2h2v2h2v2h2v4h-4v-2h-2v-2h-2v-2h-2v2H9v2H7v2H3v-4h2v-2h2v-2h2v-2H7V9H5V7H3z',
  check: 'M1 11h4v2h2v2h2v-2h2v-2h2V9h2V7h2V5h2V3h4v5h-2v2h-2v2h-2v2h-2v2h-2v2h-2v2H7v-2H5v-2H3v-2H1z',
  plus: 'M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z',
  lock: 'M7 2h10v2h2v6h2v12H3V10h2V4h2zM8 6v4h8V6zM11 14v4h2v-4z',
}
export function pix(name) {
  return (
    '<svg class="pixel" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" fill="currentColor" d="' +
    paths[name] +
    '"/></svg>'
  )
}
function fireLogo() {
  const pat = [
    '..........r.........',
    '.........ro.........',
    '........roo.........',
    '.....r..roor........',
    '.....or.rooor.......',
    '....rorroyoor..r....',
    '....roooyyyorroo....',
    '...roooyyyyyooyo....',
    '...rooyyyywyyooor...',
    '..roooyywwwyyyoor...',
    '..rooyyywwwyyyoor...',
    '..rroyywwwwwyyorr...',
    '...rooywwwwyyyor....',
    '....rroyyyyyoor.....',
    '..bb.rroooorr..bb...',
    '.bhlbbbbrrrbbblhhb..',
    '.bhhllbbbblllhhlbb..',
    '..bbhhlllllhhbbb....',
    '....bbbllhhlllhhb...',
    '...bhhllbbbhhllhb...',
    '...bbbbb...bbbbbb...',
  ]
  const cols = {
    r: '#e95021',
    o: '#ff891b',
    y: '#ffd53c',
    w: '#fff6a1',
    b: '#532624',
    h: '#b2582e',
    l: '#fa9c43',
  }
  return (
    '<svg id="flame" viewBox="0 0 20 21" shape-rendering="crispEdges">' +
    pat
      .map((line, y) =>
        [...line]
          .map((c, x) =>
            cols[c]
              ? '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + cols[c] + '"/>'
              : '',
          )
          .join(''),
      )
      .join('') +
    '</svg>'
  )
}
let toastTimer
export function toast(txt) {
  if($('#panel')?.classList.contains('sheet') && active())return
  const o = $('#toast')
  o.textContent = txt
  o.classList.add('show')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => o.classList.remove('show'), 2200)
}
let pickingInstinct = false
function ui() {
  document.title = 'Chillquest'
  $('header').innerHTML = `
  <button id="logo" data-act="mainMenu" aria-label="Save and return to main menu" data-tip="Main menu|Save this campaign and return to the title screen.">${fireLogo()}<span>Chillquest</span></button>
  <nav>${[
    ['map', 'Adventure', 'home'],
    ['face', 'Hero', 'heroes'],
    ['bag', 'Inventory', 'bag'],
    ['bolt', 'Progression', 'talents'],
    ['defend', 'Tactics', 'tactics'],
    ['leaf', 'Quests', 'quests'],
    ['shop', 'Towns', 'town'],
  ]
    .map(
      ([icon, title, m]) =>
        `<button data-act="${m}" aria-label="${title}" class="navbtn ${m === 'home' ? 'current' : ''}">${ico(icon)}<span>${title}</span>${m === 'bag' ? '<i id="bagDot" hidden></i>' : ''}</button>`,
    )
    .join('')}</nav>
  <div id="bank"><div data-tip="Gold|Visit merchants in town or on the road.">${ico('coin')}<b id="gold"></b></div><div data-tip="Crystals|Salvage gear for crafting materials.">${ico('gem')}<b id="gems"></b></div><button class="bookKey" aria-label="Glossary" title="Glossary · G" data-act="glossary"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M2 4.4Q7 3 12 6q5-3 10-1.6v15Q17 18 12 21 7 18 2 19.4Z"/><path d="M12 6v15M5 9l4 1m6 0 4-1M5 13l4 1m6 0 4-1"/></svg></button><button data-act="settings" aria-label="Settings" data-tip="Settings|Decision pauses, Idle preferences, sound and saves.">${pix('gear')}</button></div>`
  $('#overlay').innerHTML = `
 <button class="plate profile" data-act="talents" aria-label="Hero skills" data-tip="Hero|Each skill point spent adds 2 base attack and 6 max HP. Equip new gear in Inventory.">
   <div class="portrait">${ico('face')}</div>
   <div class="vitals">
     <div class="name"><span id="heroName">Rowan</span> <small id="level"></small><i>${pix('plus')}</i></div>
     <div class="meter hp"><div id="health"></div><b id="hp"></b>${pix('heart')}</div>
     <div class="meter exp"><div id="exp"></div><b id="xp"></b>${pix('star')}</div>
   </div>
 </button>
 <div id="spend" hidden aria-label="Available upgrades"></div>
 <aside id="questWatch" aria-label="Active quests" hidden>
  <button class="questFold" type="button" aria-expanded="true" aria-controls="questRows">${ico('leaf')} Quests <small></small></button>
  <div class="questRows" id="questRows"></div>
 </aside>
 <button class="zone" data-act="map" aria-label="Campaign map" data-tip="World map|Pan, zoom or place a pin for your hero.">
   <div class="stage"><i></i><span id="stage"></span><span id="bearing"></span><i></i></div>
   <div id="location"></div>
   <div id="journey"><span id="trailText"></span><span id="trailDist"></span><em id="trailFill"></em></div>
 </button>
 <div class="fieldSidebar"><button id="phoneTools" class="plate" data-act="phoneTools" aria-expanded="false">Map & controls ▾</button>
 <div class="playback plate">
   <button data-act="pause" id="pause" class="plate" title="Pause or resume (Space)"></button>
   <div class="plate speeds" role="group" aria-label="Game speed">${G.speeds.map((n) => `<button data-act="speed" data-id="${n}" aria-label="${n === 0.5 ? 'Half speed' : n + 'x speed'}">${n === 0.5 ? '½' : n}×</button>`).join('')}</div>
 </div>
 <button class="plate" id="minimap" aria-label="Open world map"><canvas width="400" height="220"></canvas><span id="pinHint">Map</span></button>
 <div id="roam" class="plate" role="group" aria-label="Travel mode"></div>
 <button class="plate" id="cancelPin" hidden aria-label="Clear map pin">× Clear pin</button>
 <div class="sideGap"></div>
 <button id="notice" class="plate" data-act="town" hidden></button>
 <button id="combat" class="plate" data-act="combat" role="switch" aria-label="Manual combat" data-tip="Combat · C|Switch between Auto and Manual. Right-click to move. Basic attacks repeat on the selected enemy in range. Use 2–4 for skills. From level 2 use E to move and D to push or pull.">${ico('attack')}<span>Combat</span><b>Auto</b></button>
 <button id="auto" data-act="idle" role="switch" aria-label="Idle mode" aria-describedby="awayHint" data-tip="Idle mode|Automate training, gear and trade. Only Idle catches up when you return to a hidden tab. Pausing or closing the game stops progress."><i></i><span>Idle</span><b aria-hidden="true">Off</b><small id="awayHint">Idle only · Catch up to 30 min when you return to this tab.</small></button>
 </div>
 <button id="loose" class="plate" data-act="bag" hidden></button>
 <div id="combatTools"><button id="sidestep" data-act="sidestep" class="btn" hidden>Sidestep</button><div id="targetCue" hidden></div></div><button id="journal" data-act="log" aria-label="Battle log"></button>
 <div id="townSigns"></div>
 <aside id="tour" class="plate" hidden aria-live="polite"></aside>
 <div id="status" aria-live="polite" hidden></div>
 <div id="boss" hidden></div>`
  const tag = (str, extra = '') => `<div class="tag"><i></i>${str}${extra}<i></i></div>`
  $('footer').innerHTML = `
  <section class="tactics">${tag('Battle stance')}<div class="controls">
   ${G.stances.map(([name, icon, desc], i) => `<button class="tile" data-act="stance" data-id="${i}" data-tip="${name}|${desc}">${ico(icon)}<span>${name}</span></button>`).join('')}
  </div></section>
  <div class="sep"></div>
  <section class="skills">${tag('<span id="skillLabel">Auto skills</span>')}<div id="skillRow" class="controls"></div></section>
  <div class="sep"></div>
  <section id="mobility" hidden>${tag('Mobility')}<div id="moveRow" class="controls"></div></section>
  <div class="sep motionSep" hidden></div>
  <section class="potions">${tag('Auto potion')}<div class="controls">
    <button class="tile flask" data-act="potion" aria-label="Potion settings" data-tip="Health potion|Heals 44% of max health. Three charges refill each stage.">${ico('potion')}<b id="potcount"></b></button>
    <button class="use" data-act="potion"><span>Use below</span><strong id="trigger"></strong></button>
  </div></section>
  `
}
function townUI(force) {
  const t = g.town
  const button = $('nav [data-act=town]')
  const changed = document.body.classList.contains('inTown') !== !!t
  if (changed || force || (t && $('#townSigns').dataset.town !== t.id+'-'+g.cycle)) {
    document.body.classList.toggle('inTown', !!t)
    if (!active()) {
      button.classList.toggle('current', !!t)
      $('nav [data-act=home]').classList.toggle('current', !t)
    }
    button.dataset.tip = t
      ? 'Waypoints|Walk to the waypoint to visit another settlement.'
      : 'Towns · N|Discover settlements to unlock travel. Press P to visit your last town.'
    $('.zone').dataset.tip = t
      ? 'Street map|Walk to a place your hero has discovered or head back to the trail.'
      : 'World map|Pan, zoom or place a pin for your hero.'
    $('.zone').setAttribute('aria-label', t ? 'Street map' : 'Campaign map')
    if (t && $('#townSigns').dataset.town !== t.id+'-'+g.cycle) {
      document.body.dataset.region = home(g).region
      $('#townSigns').dataset.town = t.id+'-'+g.cycle
      const places = home(g).places
      $('#townSigns').innerHTML = places
        .map(
          (p, i) =>
            `<button hidden data-act="visit" data-id="${i}" data-place="${p.kind}" aria-label="Walk to ${p.title}">${p.owner && p.kind !== 'localJob' ? p.owner + ' · ' : ''}${p.title}<i></i></button>`,
        )
        .join('')
    }
  }
  const note = $('#notice')
  const rift = !t && g.phase === 'walk' && G.canUsePortal(g)
  const msg = rift
    ? '◈ Return portal ›'
    : g.contract
      ? 'Contract · View steps ›'
      : g.pendingTown
        ? 'Portal queued · Cancel'
        : loadCount(g) >= packCapacity
          ? g.homeId ? 'Pack full · Go sell ›' : 'Pack full · Visit town'
          : g.salts
            ? 'Ember salts · Shield'
            : g.tonic
              ? 'Oakskin · −25% damage'
              : ''
  note.hidden = !!t || !msg || ['dead', 'win'].includes(g.phase)
  if (!note.hidden) {
    val('#notice', msg)
    note.dataset.act = rift
      ? 'askPortal'
      : g.contract
        ? 'quests'
        : !g.pendingTown && g.homeId && loadCount(g) >= packCapacity ? 'sellTrip' : g.pendingTown || loadCount(g) >= packCapacity
          ? 'town'
          : 'potion'
  }
  if (!t) return
  if (t.depart == null) {
    note.hidden = false
    note.dataset.act = 'portal'
    val('#notice', t.foot ? 'Leave by gate ›' : 'Return to trail ›')
  }
  val(
    '#stage',
    t.auto
      ? 'Idle visit'
      : g.alliance === t.id
        ? factions[t.id].short + ' · Allied'
        : G.regionNames(g)[home(g).region],
  )
  const count = local(g).jobs.filter((s) => s === 'done').length
  const jobSign = $('#townSigns [data-place=localJob]')
  const signTitle =
    (count === local(g).jobs.length && !canDecide(g, home(g)) ? '✓ ' : '! ') + home(g).keeper
  if (jobSign.firstChild.nodeValue !== signTitle) jobSign.firstChild.nodeValue = signTitle
  val('#location', home(g).name)
  const n = Object.keys(local(g).seen).length
  const label =
    t.message ||
    (t.depart != null
      ? 'Leaving by the gate'
      : t.target === 'order'
        ? 'Moving to order'
        : t.target === 'gate'
          ? 'Back to the trail'
          : t.target === 'browse'
            ? t.visited[t.path.at(-1)?.key]
              ? 'Backtracking'
              : 'Exploring streets'
            : t.target
              ? 'To ' + place(g, t.target)?.title
              : t.exploring
                ? 'Exploring streets'
                : t.at
                  ? place(g, t.at)?.title
                  : 'Choose a destination')
  $('#journey').classList.remove('onDetour')
  val('#trailText', label)
  val('#trailDist', '')
  $('#trailFill').style.width = (n * 100) / 7 + '%'
  const selected = t.target || t.at || ''
  if (force || $('#townSigns').dataset.current !== selected) {
    $('#townSigns').dataset.current = selected
    document
      .querySelectorAll('[data-place]')
      .forEach((el) => el.classList.toggle('visiting', el.dataset.place === selected))
  }
}
let oldLog = -1,
  oldBuild = '',
  mapTick = 0,
  oldStance = -1,
  oldPhase = '',
  bagSeen = g.seq
const val = (sel, v) => {
  const node = $(sel)
  if (node.textContent !== String(v)) node.textContent = v
}
function levelLinks() {
  if (!g.pendingLevel) return ''
  const {skills:points,picks:newTrait,passives}=training(g,G.traits(g))
  return `<div class="levelLinks">${points ? '<button class="btn goldbtn" data-act="reviewSkills">'+ico('bolt')+(g.level===2?'Choose a skill':'Spend points')+'</button>':''}${passives?'<button class="btn" data-act="passives">'+pointLabel(passives,'passive')+'</button>':''}${[5, 9].includes(g.level) ? '<button class="btn" data-act="mastery">Mastery</button>' : ''}${newTrait ? '<button class="btn" data-act="traits">Choose trait</button>' : ''}</div>`
}
function factionOffer() {
  if (!g.invitation) return ''
  const t = byId[g.invitation]
  return `<button class="btn fateLink" data-act="factions" data-id="${t.region}">${factions[t.id].short} · Review alliance ›</button>`
}
function reviewCard() {
  const r = g.review
  if (!r && g.invitation)
    return `<div class="roadcard plate offer"><div class="eyebrow">Honored · Alliance offered</div><h3>${factions[g.invitation].short}</h3><p>You can pledge to one ally per campaign. Decide now or later in Factions.</p>${levelLinks()}${factionOffer()}<div class="actions"><button class="btn" data-act="continueReview">Decide later</button></div></div>`
  if (!r) {
    const points = g.points
    const find = g.level===2 && !g.cycle ? g.bag.findIndex(it=>it.origin==='First find') : -1
    const ring = find < 0 || g.firstLight?.compared ? '' : '<button class="levelRing" data-act="bag" data-id="'+find+'">'+ico('ring')+'<span>Compare '+escapeText(g.bag[find].name)+goldValue(g.bag[find])+'</span></button>'
    const {picks,passives}=training(g,G.traits(g))
    const later = points||picks||passives ? 'Save for later' : 'Continue'
    const earned = points ? pointLabel(points,'skill') : picks||passives?'Choose an upgrade':'Training complete'
    const teach = (g.firstLight?.introduced || g.firstLight?.entry?.stops) && g.level===2 && points && g.slots.length===1 ?
      (g.manual?'Your new skill goes in the second slot. Tap it or press 2 to use it.':'Your hero uses learned skills automatically. Tactics sets when to use them.') : ''
    return '<div class="roadcard plate offer levelReview"><div class="levelMedal">'+
      classPortrait(g.archetype,g)+'<div><h3>Level '+g.level+'</h3><p>'+earned+'</p></div></div>'+
      (teach?'<p class="levelLesson">'+teach+'</p>':'')+ring+'<div class="levelOptions">'+levelLinks()+'<button class="btn '+(points?'':'goldbtn')+'" data-act="continueReview">'+later+'</button></div></div>'
  }
  const index = g.bag.findIndex((it) => it.id === r.item)
  const equipped = [g].find((hero) => hero?.gear.some((it) => it.id === r.item))
  const extra = g.overflow.find((it) => it.id === r.item)
  const rewardItem = g.bag[index] || extra || equipped?.gear.find(it=>it.id===r.item) || g.storage.find(it=>it.id===r.item)
  const council = r.council && canDecide(g, byId[r.council])
  const favor = r.favor
  const rep = favor && hasFactions(g)
    ? `<button class="favorCredit" data-act="factions" data-id="${byId[favor.id].region}" style="color:${factions[favor.id].color}">+${favor.points} ${factions[favor.id].short} · ${favor.promoted ? ranks[favor.rank] : standing(g, favor.id) + '/100'} ›</button>`
    : ''
  const prizes = [
    r.gold && '+' + r.gold + ' gold',
    r.gems && '+' + r.gems + ' crystals',
    r.xp && '+' + r.xp + ' XP',
    g.pendingLevel && 'Level ' + g.level,
  ].filter(Boolean)
  return `<div class="roadcard plate offer payout${r.keeper ? '' : ' questPaper'}">
     <div class="eyebrow">${r.keeper ? 'Keeper' : r.contract ? 'Contract' : 'Quest'} complete</div>
     <h3>${r.title}</h3>
     ${r.ending ? '<p>' + r.ending + '</p>' : ''}
     <div class="prize"><div class="gift" style="color:${G.colors[r.quality]}">${ico(G.icons[r.slot])}${r.name}${goldValue(rewardItem,true)}</div>
     ${prizes.length ? '<div>' + prizes.join(' · ') + '</div>' : ''}
     ${extra ? '<small>Pack full · Held safely for storage</small>' : equipped ? '<small>Equipped by ' + equipped.heroName + '</small>' : ''}</div>
     ${rep}
     ${levelLinks()}
     ${factionOffer()}
     ${council ? '<button class="btn fateLink" data-act="council">' + onBank(g,byId[r.council]).name + ' · Choose a town outcome ›</button>' : ''}
     <div class="actions">${index >= 0 ? '<button class="btn" data-act="bag" data-id="' + index + '">Compare item</button>' : extra ? '<button class="btn" data-act="heldLoot" data-id="' + r.item + '">Compare item</button>' : ''}<button class="btn goldbtn" data-act="continueReview">${council || g.invitation ? 'Decide later' : 'Continue'}</button></div></div>`
}

import * as Couriers from './couriers.js'
import {villages,jobOf} from './outposts.js'
import { tales, availableTale, taleTarget } from './tales.js'
function portalCard(timer) {
  const d = g.deep,
    { floor, limit, purse } = d.run,
    town = G.portalTown(g)
  const early = !d.taken.vault
  const reward = early
    ? (g.contract
        ? 'Leaving now ends the challenge without its reward.'
        : d.tale ? 'Leaving now ends the story before you can finish it.' : 'Leaving now skips the unopened vault.') + (purse ? ' You lose ' + purse + ' unbanked ore.' : '')
    : g.find.detail
  const autoTown = g.idle && town && loadCount(g) >= packCapacity
  return `<div class="roadcard plate offer exitCard">
 <div class="eyebrow">Return portal · Floor ${floor} / ${limit}</div>
 <h3>${d.portal.name} defeated</h3>
 ${d.bossPrize ? '<div class="bossPrize">◆ ' + escapeText(d.bossPrize) + '</div>' : ''}
 ${!early && d.tale && g.find.ending ? '<p class="taleEnd">' + escapeText(g.find.ending) + '</p>' : ''}
 <p class="${early ? 'raidWarning' : 'spoils'}">${reward}</p>
 <div class="actions">
 <button data-act="gateEntrance" class="btn ${early ? '' : 'goldbtn'}">Entrance${!autoTown && !early ? timer : ''}</button>
 <button data-act="gateTown" class="btn" ${town ? '' : 'disabled'}>Town${autoTown ? timer : ''}</button>
 ${early ? '<button data-act="keepExploring" class="btn goldbtn">Keep exploring</button>' : ''}
 </div>
 <small>${town ? 'Town portal to ' + town.name : 'Discover a town to unlock the town portal.'}</small>
 </div>`
}
function roadLesson(held){
  const road=g.firstLight.entry, foe=g.enemies[0], manual=g.manual
  const btn=(act,label,id=0,primary=true)=>'<button class="btn '+(primary?'goldbtn':'')+'" data-act="'+act+'" data-id="'+id+'">'+label+'</button>'
  if(held==='level')return reviewCard()
  if(held==='roadGear'){
    const i=g.bag.findIndex(it=>it.origin==='First find')
    const worn=g.gear.some(it=>it.origin==='First find')
    const title=worn?'Ring equipped':i<0?'Ready to move on?':escapeText(g.bag[i].name)
    const text=worn?'Its bonuses are active in your next fight.':i<0?'The next stretch of road is clear.':'Compare the ring with what you wear. You can keep it in your pack.'
    return '<div class="roadcard plate offer roadLoot"><h3>'+title+'</h3><p>'+text+'</p><div class="actions">'+
      (i<0?'':btn('bag','Compare',i,!g.firstLight.compared))+btn('roadNext','Move on',0,i<0||g.firstLight.compared)+'</div></div>'
  }
  const ready=!!G.target(g)
  const skill=g.slots[1]!=null?schools(g)[g.slots[1]].name:null
  const stage=road.index
  const stance=G.stances[g.stance][0]
  const card=(icon,title,detail,action='')=>'<div class="plate approachCard">'+ico(icon)+'<div><strong>'+title+'</strong><span>'+detail+'</span></div>'+action+'</div>'
  if(!foe){
    if(stage===0)return card('bag','Your first drop',g.idle||g.assistance?.gear?'Your hero compares new gear and equips upgrades.':'You can change gear in Inventory at any time.')
    if(stage===1)return card('defend','Battle stance','Balanced reduces damage. Aggressive trades defense for faster attacks.')
    if(stage===2)return card('bolt',skill?escapeText(skill):'Your first skill',skill?(manual?'Use the second skill button or press 2 in the next fight.':'Your hero will use this skill when its conditions are met.'):'Spend your skill point in Progression whenever you’re ready.')
    return card('map','Road clear',g.idle?'Your hero follows the main quest and handles decisions.':'Follow the main quest at the top of the screen.')
  }
  if(!manual&&g.plans[g.tactic]?.rules?.[0]==='off')return card('attack','Basic attacks off','Switch to Manual to attack, or enable basic attacks in Tactics.',btn('combat','Manual'))
  if(manual&&!ready){
    const tip=['Tap the enemy or press 1 to attack.','Start attacking, then watch for a circle on the ground.','Pick a stance below or keep yours. Tap the enemy to fight.',skill?'Start attacking, then tap your new skill or press 2.':'Tap the enemy or press 1 to attack.']
    return card('attack',stage?'Next opponent':'Choose your target',tip[stage],btn('cast','Attack'))
  }
  if(foe.wind){
    if(!withinWarning(g.hero,foe.wind))return card('defend','Outside the circle','Stay clear until the attack lands.')
    return card('run','Move clear',manual?'Right-click to move or tap Sidestep. From level 2, E aims movement and D uses force.':'The circle marks where the hit will land. Watch your hero’s position.',manual&&!road.step?btn('roadStep','Sidestep'):'')
  }
  if(stage===0)return card('attack',manual?'Target selected':'Auto combat',manual?'Basic attacks repeat while the enemy is in range.':g.idle?'Your hero fights and equips upgrades in Idle.':'Your hero attacks on sight. Switch to Manual to take over.')
  if(stage===1)return card('defend',road.evaded==null?'Watch the ground':road.evaded?'Attack avoided':'Inside the circle',
    road.evaded==null?'A circle warns you before a heavy hit.':road.evaded?'Moving clear kept you out of the blast.':'Move beyond the edge to avoid the hit next time.')
  if(stage===2)return card(G.stances[g.stance][1],stance+' stance',[
    'Faster attacks, but hits hurt more.','Take less damage and stay close to your target.','Move faster between slower strikes.'
  ][g.stance]+' Try a different stance below.')
  if(!skill)return card('bolt','Skill point ready','Learn a skill now or keep fighting with your basic attack.',btn('reviewSkills','Skills'))
  return card('bolt',escapeText(skill),manual?'Press 2 or tap your new skill. The icon shows when it’s ready again.':'Watch the skill icon refill. Tactics controls when your hero uses it.')
}
function approachCue(){
  const foe=g.enemies[0], manual=g.manual, ready=!!G.target(g)
  const drop=g.bag.find(it=>it.origin==='First find')
  const disabled=!manual && g.plans[g.tactic]?.rules?.[0]==='off'
  const title=!foe?'Road clear':disabled?'Basic attacks off':manual?(ready?'Target selected':'Choose your target'):'Auto combat'
  const body=!foe ? (drop ? 'New gear in your pack. Compare it after you leave town.' : 'Heading into town.') :
    disabled ? 'Switch to Manual to attack, or enable basic attacks in Tactics.' : manual ? (ready ? 'Basic attacks repeat while the enemy is in range.' : 'Tap the enemy or press 1 to attack.') :
    g.idle ? 'Your hero fights and equips upgrades in Idle.' : 'Your hero attacks on sight. Switch to Manual to take over.'
  const action=manual&&!ready&&foe?'<button class="btn goldbtn" data-act="cast" data-id="0">Attack</button>':''
  return '<div class="plate approachCard">'+ico(foe?'attack':drop?'bag':'map')+'<div><strong>'+title+'</strong><span>'+body+'</span></div>'+action+'</div>'
}
function prompt(held) {
  if(g.firstLight?.entry) return g.firstLight.entry.stops ? roadLesson(held) : approachCue()
  if(g.town?.prologue) return openingScene(g)
  if (held === 'regroup') {
    const p = g.explore.regroup
    const town = g.homeId && found(g, byId[g.homeId])
    return `<div class="roadcard plate offer fallbackCard">
   <div class="eyebrow">${g.pendingLevel?"Level "+g.level+" · ":""}Back on safe ground</div>
   <h3>Regroup · ${gateName(p.area)}</h3>
   <p>${gateAdvice(g, p.area, p.escort)}</p>
   <div class="actions"><button class="btn" data-act="tactics">${ico('defend')} Tactics</button><button class="btn" data-act="bag">Inventory</button><button class="btn ${g.points?'goldbtn':''}" data-act="talents">Progression${g.points?" · "+g.points:""}</button></div>
   <div class="actions fallbackRoutes">${p.detour ? '<button class="btn" data-act="saferJob">' + ({ quest: 'Visit the quest giver', cave: 'Explore the cave', dungeon: 'Search the ruins', shrine: 'Visit the wildspring' }[p.detour.kind] || 'Look for treasure') + '</button>' : ''}
   ${town ? '<button class="btn" data-act="returnTown">Visit town</button>' : ''}<button class="btn goldbtn retryGate" data-act="continueReview">${g.policy === CLICK || g.manual ? 'Continue' : 'Return to fight'}</button></div>
  </div>`
  }
  if (held === 'alliance' || held === 'level' || held === 'reward') return reviewCard()
  if (held === 'trade') { 
    const k = g.town.trade,
      p = place(g, k)
    return `<div class="roadcard plate offer"><div class="eyebrow">${home(g).name} · ${p.owner}</div><h3>${ico(k)} ${k === 'shop' ? home(g).market : p.title}</h3>
    <div class="actions"><button class="btn" data-act="continueReview">Move on</button><button class="btn goldbtn" data-act="${k}">${k === 'shop' ? 'Browse shop' : 'Use forge'}</button></div></div>`
  }
  if (g.town?.invite) {
    const { index, wait } = g.town.invite
    const t = home(g),
      job = localStories(g, t)[index]
    return `<div class="roadcard plate offer questPaper">${likeness(t.keeper)}<div class="eyebrow">${t.keeper} · ${t.role}</div>
    <h3>${job.title}</h3><p>“${job.line}”</p><div class="gift">${ico(G.icons[job.slot])} ${job.gift}${goldValue({quality:job.quality,tier:G.jobTier(g,job),rank:0},true)}<span class="questPay">+${job.gold} gold</span></div>
    ${index === 0 && !local(g).raid ? '<p class="raidWarning">Declining lets ' + decisions[t.id].raid + ' occupy the gate road.</p>' : ''}
    <div class="actions"><button data-act="skipLocal" class="btn">Decline</button><button data-act="goLocal" class="btn goldbtn">Accept${held ? '' : ' · ' + Math.ceil(wait) + 's'}</button></div></div>`
  }
  const q = story(g)
  const timer =
    !held && (g.phase !== 'dead' || autoRetry(g))
      ? ' · ' + Math.ceil(g.wait / (g.idle || g.phase === 'dead' ? G.pace(g) : 1)) + 's'
      : ''
  const take = g.idle ? g.idleQuests : g.baseQuests !== false
  if (g.phase === 'door') {
    const rank = entranceRank(g)
    const tale = availableTale(g,g.site)
    return `<div class="roadcard plate offer entrance"><div class="eyebrow">${tale?'Story dungeon':g.site==='postern'?'Hidden entrance':g.site==='cave'?'Cave':'Dungeon'} discovered</div>
      <h3>${nameAt(g,g.site)}</h3>${tale?'<p class="storyName">'+tale.title+'</p>':''}<p class="threatRank ${rank}">${rank} · Current build</p>${waitingGear()}
      <div class="actions"><button class="btn" data-act="pass">Leave</button><button class="btn goldbtn" data-act="enter">Enter${held?'':timer}</button></div></div>`
  }
  if (g.phase==='offer' && g.site==='rival')return offerCard(g,likeness,take,timer)
  if (g.phase === 'offer' && g.deep?.tale) {
    const t=tales[g.deep.tale]
    return `<div class="roadcard plate offer taleCard questPaper">
      ${likeness(t.npc)}<div class="eyebrow">${t.npc} · ${t.role}</div><h3>${t.title}</h3>
      <p>${t.guardian?t.line+(g.deep.tale===17?'</p><p>'+arrivals(g.deep):''):'“'+t.line+'”'}</p><div class="actions">${t.choices.map((text,i)=>
      '<button class="btn '+(i?'goldbtn':'')+'" data-act="'+(i?'accept':'decline')+'">'+text+(!!i===take?timer:'')+'<small>'+t.costs[i]+'</small></button>').join('')}</div></div>`
  }
  if(g.phase==='offer'&&g.site==='village'){
    const v=g.atlas[g.area].outpost,q=jobOf(v)
    const talk=Couriers.scene(g,v)
    if(talk){
      const [who,title,body,yes,no]=talk
      const vote=g.parley==='vote'
      const button=(id,text)=>'<button class="btn goldbtn" data-act="accept" data-id="'+id+'">'+text+'</button>'
      return '<div class="roadcard plate offer roadTalk questPaper">'+likeness(who)+'<div class="eyebrow">'+who+' · '+v.name+'</div><h3>'+title+'</h3>'+
       (vote?'<p class="soft">'+villages[v.id][8][3]+' Local gear is now 30% off.</p>':'')+
       '<p>'+body+'</p>'+(vote?'<p class="gift">Watch · refill potions every 90s<br>Trade · import gear to '+Couriers.homePort(g,v.id)+'</p>':'')+
       '<div class="actions">'+button(1,yes+timer)+(vote?button(2,no):'')+(no?'<button class="btn" data-act="decline">Later</button>':'')+'</div></div>'
    }
    return `<div class="roadcard plate offer questPaper">${likeness(villages[v.id][2])}<div class="eyebrow">${villages[v.id][2]} · ${v.name} · ${v.stage+1} / 3</div>
    <h3>${q[0]}</h3>${v.stage?'<p class="soft">'+villages[v.id][5+v.stage][3]+'</p>':''}<p>${q[1]}</p><div class="gift">${25*(v.stage+1)} gold${v.stage===2?' · 30% off local gear':''}</div>
    <div class="actions"><button class="btn" data-act="decline">Later</button><button class="btn goldbtn" data-act="accept">Accept quest${timer}</button></div></div>`
  }
  if (g.phase === 'offer') {
    return `<div class="roadcard plate offer questPaper">${likeness(q.npc)}<div class="eyebrow">${q.npc} · ${q.job}</div>
   <h3>${q.title}</h3><p>“${q.line}”</p><div class="trailBrief">${brief[trailPlan(g)]}</div>
   <div class="gift">${ico(G.icons[q.slot])} ${q.reward}${goldValue({quality:q.quality,tier:G.trailTier(g),rank:0},true)}<span class="questPay">${q.xp} XP · +${q.gold} gold</span></div>
   <div class="actions"><button data-act="decline" class="btn">Decline${take ? '' : timer}</button><button data-act="accept" class="btn goldbtn">Accept quest${take ? timer : ''}</button></div></div>`
  }
  if (g.phase === 'stop') {
    const shop = g.site === 'shop'
    return `<div class="roadcard plate offer">${g.marketVillage!=null?likeness(villages[g.marketVillage][1]):g.caravan ? likeness(g.caravan) : ''}<h3>${ico(g.site)} ${g.marketVillage!=null?villages[g.marketVillage][3]+' · '+villages[g.marketVillage][1]:g.caravan ? g.caravan + ' · Caravan sale −25%' : inKeep(g)?shop?'Armoury shop':'Royal forge':labels[g.site]}</h3>
   ${inKeep(g)&&reunion(g,shop)?'<p>'+reunion(g,shop)+'</p>':''}
   ${g.tradeReason ? '<p>' + escapeText(g.tradeReason) + '</p>' : ''}
   <div class="actions"><button data-act="leave" class="btn">Move on${timer}</button><button data-act="${g.site}" class="btn goldbtn">${shop ? 'Browse shop' : 'Use forge'}</button></div></div>`
  }
  if (
    held === 'exit' ||
    (g.phase === 'discover' && g.deep?.portal && (g.site === 'portal' || g.site === 'bounty'))
  )
    return portalCard(timer)
  if (g.phase === 'discover') {
    if (g.site === 'descent') {
      const { floor, purse, limit } = g.deep.run,
        next = floor + 1,
        threat = floorPower(next)
      return `<div class="roadcard plate offer descentCard"><div class="eyebrow">Portal open · Floor ${floor} / ${limit}</div>
      <h3>Bank ${purse} star ore?</h3>
      <p class="threatRank ${entranceRank(g,g.deep.kind,next)}">${entranceRank(g,g.deep.kind,next)} · Next floor</p>
      <p>${g.find.detail}</p><p>Your loot is safe. Risk the ore for ${stake(next)} total on floor ${next}.</p>
      <div class="gift">Foes · +${Math.round(threat.life * 100) - 100}% life · +${Math.round(threat.damage * 100) - 100}% damage</div>
      <div class="actions"><button class="btn goldbtn" data-act="cashOut">Bank · Entrance${!held && !G.wouldContinue(g) ? timer : ''}</button>${G.portalTown(g) ? '<button class="btn" data-act="gateTown">Bank · Town</button>' : ''}<button class="btn" data-act="deeper">Descend${!held && G.wouldContinue(g) ? timer : ''}</button></div></div>`
    }
    if (g.site === 'portal' || g.site === 'find' || g.site === 'bounty')
      return (
        '<span class="milestone reward">' + g.find.title + '<small>' + g.find.detail + '</small></span>'
      )
    if (g.site === 'reward')
      return (
        '<span class="milestone reward">Quest complete · ' +
        q.title +
        '<small>' +
        q.npc +
        ' · “' +
        q.ending +
        '”</small><small>' +
        q.reward + goldValue({quality:q.quality,tier:G.trailTier(g),rank:0}) +
        ' · Camp unlocked</small></span>'
      )
    if (g.site === 'return') return '<span class="milestone">Return to ' + q.npc + '</span>'
    return (
      '<span class="milestone">' +
      (g.site === 'chest' ? 'Hidden cache found!' : 'Wildspring · Restored') +
      '</span>'
    )
  }
  if (ended(g))return '<span class="plate">Hardcore · Run ended</span>'
  if (g.phase === 'dead')
    return (
      '<button class="plate" data-act="result">' +
      (autoRetry(g) ? 'Regroup' + timer : 'Journey paused') +
      ' · Review build</button>'
    )
  return ''
}
// The optional walkthrough observes real inputs. It never creates enemies,
// advances quests, or changes a control unless the player asks it to.
let tour = -1,
  lastTour = '',
  priorMode
const tourPaused=()=>tour!==-1 && !$('#tour').hidden
function guideInput(event) {
  if (tour < 0) return
  if (event === ['mode', 'pin', 'order', 'manual', 'target', 'cast'][tour]) tour++
}
function tourView() {
  const panel = $('#tour')
  // Offer the guide once per Active campaign, after the introduction has
  // returned the full HUD. This pause is separate from the saved pause flag.
  if (tour===-1 && g.mode==='active' && !g.activeTourSeen && !g.idle &&
     !g.firstLight?.entry && !g.town?.prologue && !g.town?.open && !g.enemies.length && !decision(g) &&
     !active() && !showingScene() && !paused && g.phase==='walk') tour=-2
  if(tour===-2) {
    panel.hidden=false
    if(lastTour==='offerControls')return
    lastTour='offerControls'
    panel.innerHTML='<div><b>Active mode · Paused</b></div><strong>Learn the controls?</strong><p>Try movement, targeting and skills while the game is paused. Press ? to return anytime.</p><div><button data-act="tourExit">Skip</button><button data-act="tourStart">Start tour</button></div>'
    return
  }
  if(tour===-1){
    const tip=playTip(g)
    panel.hidden=!tip
    if(!tip)return
    const [key,,title,body,act,label,id=0]=tip
    if(lastTour===key && panel.dataset.source===String(id))return
    panel.dataset.source=String(id)
    lastTour=key
    panel.innerHTML='<div><strong>'+escapeText(title)+'</strong><button data-act="hideHearthTip" aria-label="Dismiss tip">×</button></div><p>'+body+'</p><div><button class="tipLink" data-act="'+act+'" data-id="'+id+'">'+label+'</button><button class="endHints" data-act="quietHearth">End tips</button></div>'
    return
  }
  panel.hidden = tour < 0 || g.phase === 'win' || g.phase === 'dead' || !!decision(g)
  if (panel.hidden) return
  if (tour === 0 && priorMode !== g.policy) guideInput('mode')
  if (tour === 1 && g.policy !== CLICK && g.explore.pin) guideInput('pin')
  if (tour === 3 && g.manual && g.mode!=='active') guideInput('manual')
  const out = !canPin(g) || g.minimap === false
  const key = [tour, g.policy, out, g.manual, paused].join('-')
  if (key === lastTour) return
  lastTour = key
  const tips = [
    [
      'Choose how to travel',
      'Press R or choose below the minimap. Direct follows roads, Wander leaves them and Explore all searches forks.',
    ],
    [
      'Send a map ping',
      g.policy === CLICK
        ? 'Press R for Direct before placing a temporary pin.'
        : out
          ? 'Pins work in the wilderness. Skip this step for now.'
          : 'Open the minimap and tap explored ground. Your hero goes there, then resumes exploring.',
    ],
    [
      'Give a lasting order',
      'Right-click or tap the ground. Auto guards that spot until your next order. This ends Idle.',
    ],
    [
      'Take over combat',
      g.manual?'Manual is on. You control targeting, movement, skills and dodges.':'Press C to switch to Manual.',
    ],
    [
      'Choose a target',
      g.manual
        ? 'After training, basic attacks target the nearest foe. Tap an enemy to switch. Right-click to move.'
        : 'Switch Combat to Manual with C first.',
    ],
    [
      'Use a skill',
      g.manual
        ? 'Use 2–4 or tap a learned skill. Press 1 to order a basic attack. At level 2, E moves and D pushes or pulls.'
        : 'Switch Combat to Manual with C first.',
    ],
    [
      g.mode==='active'?'Ready to play':'Return to Auto',
      g.mode==='active'?'Finish with your current controls. Press ? to revisit the tour.':'Let your hero fight and explore again.',
    ],
  ]
  const [title, body] = tips[tour]
  panel.innerHTML = `<div><b>Controls · ${tour + 1} / 7 · Paused</b><button aria-label="Close guide" data-act="tourExit">×</button></div><strong>${title}</strong><p>${body}</p>
  <div><span>${policies[g.policy]} · ${g.manual ? 'Manual' : 'Auto'}</span>${tour === 6 ? '<button data-act="tourResume">'+(g.mode==='active'?'Finish':'Auto + Wander')+'</button>' : '<button data-act="tourNext">Next ›</button>'}</div>`
}
let trackQuests
function update(force = false) {
  const held = decision(g)
  const lesson=g.firstLight?.entry
  document.body.classList.toggle('stanceLesson',lesson?.index===2&&g.phase==='fight' || lesson?.index===1&&g.phase==='walk')
  document.body.classList.toggle('onApproach',!!g.firstLight?.entry)
  document.body.classList.toggle('startingOut',!!g.firstLight && !g.cycle && g.level===1)
  document.body.classList.toggle('byFerry', !!g.town?.prologue)
  document.body.classList.toggle('atNell', g.town?.prologue === 'talk')
  tourView()
  let h = g.hero
  const trees = schools(g)
  val('#heroName', g.heroName)
  if(g.ascension)val('#location','Ascension · '+ascentName(g.ascension))
  for (const name of ['arcanist', 'ranger', 'reaver'])
    document.body.classList.toggle(name, g.archetype === name)
  const portrait = $('.profile .portrait')
  const crew = $('.navbtn[data-act="heroes"]')
  const identity = g.heroName + g.archetype + g.appearance?.identity
  if (portrait && portrait.dataset.kind !== identity) {
    portrait.dataset.kind = identity
    portrait.innerHTML = classPortrait(g.archetype, g)
  }
  const shown = g
  if (crew.dataset.member !== shown.heroName + shown.archetype + shown.appearance?.identity) {
    crew.dataset.member = shown.heroName + shown.archetype + shown.appearance?.identity
    crew.querySelector('.ico').outerHTML = classPortrait(shown.archetype, shown)
  }
  val('.navbtn[data-act="heroes"] span', 'Hero')
  crew.dataset.tip = 'Hero · H|View your build or customize your appearance.'
  val('#gold', g.gold.toLocaleString('en-US'))
  val('#gems', g.gems)
  val('#level', 'Lv. ' + g.level)
  $('.navbtn[data-act="quests"]').classList.toggle(
    'pending',
    unread(g) || towns.some((t) => canDecide(g, t) || eligible(g, t.id)),
  )
  $('#bagDot').hidden = !g.bag.some((it) => it.id > bagSeen) && !g.overflow.some((it) => it.id > bagSeen)
  val('#hp', h.hp + ' / ' + h.max)
  $('#health').style.width = (h.hp / h.max) * 100 + '%'
  val('#xp', g.xp + ' / ' + G.need(g.level) + ' XP')
  $('#exp').style.width = (g.xp / G.need(g.level)) * 100 + '%'
  reminders(g,$('#spend'),G.traits(g),force)
  const stamp = performance.now()
  if(force || !mapTick || stamp - mapTick > 100) trackQuests(g)
  townUI(force)
  travelButtons(g,$('#roam'),pickingInstinct)
  if (held) $('#notice').hidden = true
  if (force || held || !mapTick || stamp - mapTick > 100) {
    drawMap(streetView(g), $('#minimap canvas'))
    const count = ground(g).length
    if (count) val('#loose', '◆ Pick up · ' + count)
    $('#loose').hidden = !count
    const can = !held && (canPin(g) || floorMarker(g)) && !g.explore.retreat
    val('#cancelPin', g.policy === CLICK ? '× Stop here' : '× Clear pin')
    $('#cancelPin').hidden = !can || !nav(g).pin || g.minimap === false
    mapTick = stamp
  }
  if (!g.town) {
    const quest = story(g)
    const hint = heading(g)
    const state = g.phase
    const c = g.contract
    const area = c
      ? c.name
      : g.outing
        ? jobFor(g).title
        : g.deep
          ? nameAt(g, g.deep.kind)
          : g.trip
            ? quest.place
            : G.areaNames(g)[g.area]
    val(
      '#stage',
      c
        ? c.trial ? trialHUD(c.trial) : posting(c.id, byId[c.townId]).type + ' · ' + (c.stage + 1) + '/' + c.steps.length
        : g.outing
          ? byId[g.outing.townId].name + ' · Quest'
          : g.deep
            ? g.deep.tale ? tales[g.deep.tale].title : themes[g.deep.theme].name + ' · ' + g.deep.run.floor + '/' + g.deep.run.limit
            : g.trip
              ? openingLead(g)&&g.area===0?'Main quest':'Side quest'
              : G.regionNames(g)[Math.floor(g.area / 3)] +
                ' · ' +
                turns[sky(g)] +
                (g.difficulty ? ' · ' + tierName(g) : ''),
    )
    if(!c && g.ascensionFight) val('#stage',trialHUD(g.ascensionFight))
    if(g.cycle===1 && g.area===8 && !c && !g.deep && !g.trip && !g.outing && g.atlas[8]?.ascent && !g.atlas[8].guardian && g.enemies.some(e=>e.company!=null||e.boss))
      {
        const guard=g.enemies.find(e=>e.openingGuard>0)
        val('#location','Gauntlet · '+(1+g.atlas[8].ascent.step)+' / 4'+(inKeep(g)?' · '+halls[g.atlas[8].ascent.step===3?4:g.atlas[8].ascent.step].name:'')+(guard?' · Guard '+Math.ceil(guard.openingGuard)+'s':''))
      }
    else val('#location', inKeep(g)?halls[hallAt(g.hero.x)]?.name||'Castle of Silence':area)
    // Keep the local destination and distance visible under the chapter objective.
    if (!c && !g.trip && !g.outing && !g.deep && g.phase==='walk' && !g.explore.retreat && !g.explore.regroup)
      val('#stage', goal(g))
    const label =
      held === 'reward'
        ? c
          ? 'Contract complete'
          : 'Quest complete · Camp unlocked'
        : c
          ? stageText(c)
          : g.outing
            ? objectiveText(g)
            : state === 'discover' && g.site === 'settlement'
              ? onBank(g,townAt(g.area)).name
              : g.trip
                ? objective(g)
                : state === 'door'
                  ? nameAt(g, g.site)
                  : state === 'stop'
                    ? g.marketVillage!=null ? villages[g.marketVillage][3] : g.caravan
                      ? g.caravan + ' · Traveling merchant'
                      : inKeep(g)?(g.site==='shop'?'Armoury shop':'Royal forge'):labels[g.site]
                    : state === 'offer'
                      ? g.site==='rival'?rivalName(g)+' · Rival challenge':g.site==='village' ? (Couriers.scene(g,g.atlas[g.area].outpost)?.[0]||villages[g.atlas[g.area].outpost.id][2])+' · Side quest' : g.deep?.tale ? tales[g.deep.tale].npc + ' · Choose' : quest.npc + (openingLead(g)&&g.area===0?' · Main quest':' · Side quest')
                      : state === 'win'
                        ? 'Victory'
                        : state === 'fight'
                          ? g.manual
                            ? G.target(g)
                              ? '1–4 · Use skill'
                              : 'Select a target'
                            : g.policy === CLICK && nav(g).pin
                              ? 'Moving to order'
                              : zoneLabel(g) || 'In combat'
                          : state === 'discover'
                            ? g.site === 'portal'
                              ? 'Return portal open'
                              : 'Discovery'
                            : hint.label
    const stop=g.trip&&trailGoal(g)
    const distance = stop
      ? Math.ceil(Math.hypot(stop.x-g.hero.x,stop.z-g.hero.z))
      : hint.distance
    val(
      '#trailText',
      state === 'walk' && g.policy === CLICK && nav(g).pin && !g.trip && !g.outing
        ? 'Moving to order'
        : state === 'walk' && g.deep?.tale && g.policy !== CLICK && !g.deep.pin ? taleTarget(g.deep)[1] : label,
    )
    if(inKeep(g)&&state==='walk'&&g.policy!==CLICK&&!nav(g).pin)val('#trailText',keepHint(g))
    const detour = !g.castle&&state === 'walk' && !g.deep && !g.trip && !g.outing && !c && currentDetour(g)
    $('#journey').classList.toggle('onDetour', !!detour)
    val(
      '#trailDist',
      (detour && roadClock(g, detour)) || (state === 'walk' && distance > 0 ? distance + ' m' : ''),
    )
    $('#trailFill').style.width =
      (detour?.key === 'star'
        ? Math.min(100, ((g.atlas[g.area]?.event?.time || 0) * 100) / 3)
        : c
          ? c.paid
            ? 100
            : c.stage * 25
          : g.trip
            ? (g.trip.returning ? 2 - g.trip.depth / depth : g.trip.depth / depth) * 50
            : g.deep
              ? Math.min(100, (Object.keys(g.deep.taken).length * 100) / (g.deep.rooms.length - 1))
              : Math.min(100, (g.cleared * 100) / 9)) + '%'
  }
  // Keep the campaign bearing separate from transient movement and combat messages.
  let destination=mainStop(g)
  if(g.town) {
    const t=g.town
    const k=t.prologue==='gate'||t.prologue==='talk'?'localJob':t.target||t.at
    destination=t.order || (k==='gate'?home(g).nodes?.gate:place(g,k)) || t.path.at(-1)
    if(t.prologue) val('#stage',goal(g))
  } else if (destination) val('#stage',g.trip?.plan?brief[g.trip.plan].split(' · ')[0]:g.trip?objective(g):goal(g))
  if(g.firstLight?.entry){
    const r=g.firstLight.entry
    val('#stage',r.stops?'South road · '+(r.index+1)+' / '+r.stops.length:goal(g))
    val('#location',r.stops?goal(g):'Hearthmere · South road')
    val('#trailText',held==='roadGear'?'Check your gear':held==='level'?'Level up':g.enemies.length?G.enemyName(g,g.enemies[0]):r.next?'Moving ahead':'Walking to the gate')
    val('#trailDist','')
  }
  if(g.ascension && $('#location'))val('#location','Ascension · '+ascentName(g.ascension))
  val('#bearing',g.trip?.defending?'':bearing(g.hero,destination))
  const setup = kit(g)
  const weight = fightingWeight(g.gear)
  const unlocked = g.level >= 2 && !g.town
  if (held || !g.manual || !unlocked || active() || !['walk', 'fight'].includes(g.phase)) aiming = false
  const dodge=$('#sidestep'), cue=$('#targetCue')
  dodge.hidden=!g.manual || !unlocked || !!lesson || !!held
  dodge.disabled=!!g.hero.stepCD || !!g.hero.motion
  if(!dodge.hidden)val('#sidestep',dodge.disabled&&g.hero.stepCD?'Sidestep · '+Math.ceil(g.hero.stepCD)+'s':'Sidestep')
  const marked=g.manual && g.phase==='fight' && !lesson && !held && G.target(g)
  cue.hidden=!marked
  if(marked)val('#targetCue',G.enemyName(g,marked)+' · Tap a foe to switch')
  const moveKey = [setup.step, setup.force, g.manual, unlocked, weight.load].join('/')
  if (mobilityKey !== moveKey) {
    mobilityKey = moveKey
    $('#mobility').hidden = $('.motionSep').hidden = !unlocked
    document.body.classList.toggle('mobileSkills', unlocked)
    $('#moveRow').innerHTML = ['step', 'force']
      .map((key, i) => {
        const id = setup[key],
          a = moves[id],
          details = actionDetails(weight, id, a),
          letter = i ? 'D' : 'E'
        return `<button class="tile motionTile" id="mob${i}" data-act="maneuver" data-id="${i}" aria-label="${a.name}" style="--tint:${a.tint}" data-tip="${a.name} · ${details.cd}s · ${weight.label}|${details.desc} ${g.manual ? (i ? 'D to use now.' : 'E toward cursor or select and tap ground.') : 'K to change tactics.'}">${ico(id)}<em></em><b></b>${g.manual ? '<kbd>' + letter + '</kbd>' : ''}<span>${a.name}</span></button>`
      })
      .join('')
  }
  if (unlocked) {
    for (const [i, key] of ['step', 'force'].entries()) {
      const cd = g.hero[key + 'CD'] || 0,
        tile = $('#mob' + i)
      tile.querySelector('em').style.height = 100 * Math.min(1, cd / (key === 'step' && g.hero.stepDuration || moves[setup[key]].cd)) + '%'
      val('#mob' + i + ' b', cd > 0.04 ? (cd < 1 ? cd.toFixed(1) : Math.ceil(cd)) : '')
      tile.classList.toggle('aiming', !i && aiming)
    }
  }
  document.body.classList.toggle('aimingMove', aiming)
  const sk =
    g.heroName +
    g.archetype +
    g.slots.join('-') +
    g.points +
    '|' +
    g.manual + '|' + !!g.firstLight?.entry +
    '|' +
    g.build.map((b) => b.rune).join(',') + '|' + (g.build[0].technique || 0)
  if (oldBuild !== sk || force) {
    oldBuild = sk
    document.body.classList.toggle('handsOn', !!g.manual)
    $('#combat').setAttribute('aria-checked', !!g.manual)
    val('#combat b', g.manual ? 'Manual' : 'Auto')
    val('#skillLabel', g.firstLight?.entry && g.level===1 ? 'Basic attack' : g.manual ? 'Manual skills' : 'Auto cast')
    $('#skillRow').innerHTML = Array.from({ length: 4 }, (_, i) => {
      const id = g.slots[i],
        a = trees[id],
        r = a && rune(g, id)
      return a
        ? `<button class="tile skill skill${id}" data-act="${g.manual ? 'cast' : 'talents'}" data-id="${g.manual ? i : id}" aria-label="${a.name}" data-skill="${id}" data-tip="${g.manual ? i + 1 + ' · ' : ''}${a.name}${r ? ' · ' + r.name : ''}|${g.manual && id === 0 ? 'Attack the nearest target. Basic attacks repeat in range.' : a.root}${r ? ' ' + r.desc : ''}">${ico(a.icon)}${r ? ico(marks[r.mark].shape, 'runeMini') : ''}<em></em><b></b>${g.manual ? '<kbd>' + (i + 1) + '</kbd>' : ''}</button>`
        : `<button class="tile slot-empty ${g.points ? 'available' : ''}" data-act="talents" data-id="${trees.findIndex((t, k) => !g.build[k].known)}" aria-label="Choose skill" data-tip="Empty skill slot|${g.points ? 'Choose a new skill for 1 skill point.' : 'Earn a skill point to unlock a skill.'}">${pix('plus')}</button>`
    }).join('')
  }
  if (oldLog !== g.logId || force) {
    if(oldLog && oldLog!==g.logId && !force && !g.idle && !active() && !g.town?.prologue)
      readAside(g.log[0]?.msg)
    oldLog = g.logId
    $('#journal').innerHTML = g.log
      .slice(0, 3)
      .reverse()
      .map((row) => `<div style="color:${row.color}">${ico(row.icon)}${row.msg}</div>`)
      .join('')
  }
  if (oldStance !== g.stance || force) {
    oldStance = g.stance
    document.querySelectorAll('[data-act=stance]').forEach((o, i) => {
      o.classList.toggle('chosen', g.stance === i)
      o.setAttribute('aria-pressed', g.stance === i)
    })
  }
  if (force) {
    document.querySelectorAll('[data-act=speed]').forEach((o) => {
      const selected = Number(o.dataset.id) === G.pace(g)
      o.classList.toggle('chosen', selected)
      o.setAttribute('aria-pressed', selected)
    })
    $('#auto').setAttribute('aria-checked', g.idle)
    $('#auto b').textContent = g.idle ? 'On' : 'Off'
    $('#trigger').innerHTML = (g.threshold ? g.threshold + '% HP' : 'Off') + pix('down')
  }
  g.slots.forEach((i) => {
    const cd = g.cds[i]
    const b = $('.skill' + i)
    if(i===7){
      const w=activeWindow(g)
      if(w&&b.dataset.charges!==String(w.charges))b.dataset.charges=w.charges
      else if(!w&&b.dataset.charges)delete b.dataset.charges
    }
    if(b===over && $('#tip').classList.contains('show')){
      const text=timing(g,i),node=$('#tip .skillTimer')
      if(node && node.textContent!==text){
        node.textContent=text
        positionTip(b,$('#tip'))
      }
    }
    b.querySelector('em').style.height = Math.min(100, (100 * cd) / cooldown(g, i)) + '%'
    const c = canAdvance(g, i) ? '−8%' : cd > 0.12 && i ? Math.ceil(cd) : ''
    if (b.querySelector('b').textContent !== String(c)) b.querySelector('b').textContent = c
  })
  val('#potcount', g.kit + ' / 3')
  const leader=g.enemies.find(e=>e.hp>0&&e.bossKey&&e.boss) ||
    g.enemies.find(e=>e.hp>0&&(e.bossKey||e.marshal||e.boss))
  const boss = leader || G.target(g) || g.enemies.find(e=>e.elite)
  const hazard = urgent(g)
  const pursuit =
    !g.town &&
    !g.deep &&
    !g.trip &&
    !g.outing &&
    (g.enemies.some((e) => e.pursuit) || g.explore.retreat?.scout || g.explore.safeRoute?.scout)
  const advantage =
    !g.town && !g.deep && !g.trip && !g.outing && g.enemies.some((e) => g.atlas[g.area]?.plans?.[e.pack])
  $('#boss').hidden = !boss && !hazard && !pursuit
  const meter = $('#boss')
  if (!leader && meter.dataset.encounter) {
    delete meter.dataset.state
    delete meter.dataset.cast
    delete meter.dataset.encounter
    meter.replaceChildren()
  }
  const signal=leader && battleBar(meter,leader,hazard,g,G.enemyName(g,leader),
    g.manual && setup.force==='pull' && leader.wind ? G.forceTarget(g) : null)
  if(unlocked)$('#mob1').classList.toggle('counterReady',!!signal?.ready && g.manual)
  if (!leader) {
  if (hazard)
    val('#boss', '⚠ ' + alertText(g.hero, hazard))
  else if (pursuit && !boss) val('#boss', 'Outrider · Seize the battle plans')
  else if (boss?.boss && boss.below)
    val('#boss', 'Boss · ' + G.enemyName(g, boss) + ' · ' + Math.ceil((boss.hp * 100) / boss.max) + '%')
  else if (boss?.namedLeader) {
    val(
      '#boss',
      boss.smoke > 0
        ? 'Fleeing · Interrupt now'
        : boss.title + ' · Rank ' + boss.renown + (boss.adapted ? ' · Resists ' + boss.adapted : ''),
    )
  }
  else if (boss)
    val(
      '#boss',
      (boss.affix
        ? (boss.hunter ? boss.title + ' · ' : '') +
          affixes[boss.affix].name +
          ' · ' +
          (exposed(boss) ? 'Exposed +20%' : sourced('Weak to ' + weakness(boss)))
        : G.enemyName(g, boss)) +
        (boss.stage ? ' · Phase ' + boss.stage : '') +
        (boss.enraged && !boss.stage ? ' · Phase 2' : '') +
        (advantage ? ' · Plans +30%' : '') +
        '  ·  ' +
        Math.ceil((100 * boss.hp) / boss.max) +
        '%',
    )
  }
  const key =
    g.phase + (leader?.id||'') + g.bag.length +
    held +
    paused +
    Math.ceil(g.wait / (g.idle || g.phase === 'dead' ? G.pace(g) : 1)) +
    g.auto +
    g.idle +
    g.site +
    Math.ceil(g.town?.invite?.wait || 0) + (g.town?.prologue || '') +
    (g.firstLight?.entry ? ['approach',g.manual,!!G.target(g),g.enemies.length,lesson.index,!!g.enemies[0]?.wind,g.enemies[0]?.wind && withinWarning(g.hero,g.enemies[0].wind),lesson.evaded,!!lesson.step,g.stance,g.slots[1],g.firstLight.compared].join('/') : '')
  if (key !== oldPhase || force) {
    oldPhase = key
    const playback = $('#pause')
    playback.innerHTML = pix(paused && !held ? 'play' : 'pause')
    playback.disabled = !!held || tourPaused()
    playback.title = tourPaused() ? 'Paused for the controls tour' : held ? 'Paused for your decision' : 'Pause or resume (Space)'
    playback.setAttribute('aria-label', held ? playback.title : paused ? 'Resume' : 'Pause')
    let html = prompt(held)
    if (paused && !held) html = '<button class="plate" data-act="pause">' + pix('play') + ' Paused</button>'
    else if (!html && g.phase === 'win')
      html = '<button class="plate" data-act="result">Victory! · View results</button>'
    if(g.phase==='fight'&&leader&&!held&&!paused)html+=waitingGear()
    if(held==='descent')html+=waitingGear()
    $('#status').innerHTML = html
    readPrompt($('#status'),g)
    $('#status').hidden = !html
    $('#status').classList.toggle('waiting', !!held)
    if (held && !g.town?.prologue)
      $('#status .roadcard')?.insertAdjacentHTML(
        'afterbegin',
        '<div class="pauseRibbon">' + pix('pause') + ' Paused</div>',
      )
  }
}
import { prepare, sound, fieldSound, music, warmSounds, silenceActions } from './sound.js'
let audio
function enableAudio() {
  if (!window.AudioContext || navigator.userActivation?.hasBeenActive === false) return
  try {
    audio ??= new AudioContext()
    bindVoice(audio,g)
    prepare(audio)
    warmSounds(audio,g)
    if (audio.state === 'suspended' || audio.state === 'interrupted') audio.resume().catch(() => {})
  } catch {
    toast('Audio unavailable · Continuing silently')
  }
}
function choiceReminder() {
  toast('Paused · Resolve the current choice first')
}
function go(act, id, o) {
  if (opening?.visible() || glossaryOpen()) return
  if(catchingUp)return
  if(act==="playtest")return playtest(g)
  if(ended(g)){
    if(!['mainMenu','dismiss'].includes(act))return
    act='mainMenu'
  }
  if(g.awayReview){
    if(act==='awayLock'){
      const it=heldFinds(g)[id]
      if(it){it.locked=!it.locked;redraw();save()}
    }else if(['awayDone','awayOff','dismiss'].includes(act)){
      delete g.awayReview
      if(act==='awayOff' && g.idle)G.quickIdle(g)
      close(true)
      update(true)
      save()
      if(g.phase==='win'||(g.phase==='dead'&&!G.adventuring(g)))open('result')
      else $('#world').focus({preventScroll:true})
    }
    return
  }
  if(act==='pause' && tourPaused())return
  if(act==='tourStart' && g.firstLight?.entry)return toast('Controls tour available after entering town')
  if(act==='tourStart' && decision(g))return choiceReminder()
  if(complete(g) && (act==='dismiss'||act==='adventure')){
    if(G.continueAdventure(g)){
      close(true)
      paused=false
      update(true)
      save()
      $('#world').focus({preventScroll:true})
    }
    return
  }
  if (act === 'glossary') {
    $('#tip').classList.remove('show')
    showGlossary()
    return
  }
  if(act!=='fieldInstinct'&&act!=='fieldTravel') pickingInstinct=false
  if (act === 'replayScene') return replayScene(g,id)
  if (act === 'appearance') {
    opening.dress(id)
    return
  }
  if (act === 'backup') {
    if(g.hardcore)return
    downloadBackup({ ...g, userPaused: paused })
    toast('Backup requested · Check your downloads')
    return
  }
  if (act === 'playStyle') {
    close(true)
    silenceActions(g)
    opening.show('edit')
    return
  }
  if (act==='guild' && (complete(g) || (g.town && here(g,'waypoint')))) return visitHall(g.town?g:null)
  if (act === 'mainMenu' || act === 'new' || (act==='ascend' && complete(g))) {
    if (campaignSlot === 0) {
      if (
        !confirm(
          'Leave this temporary campaign? Progress will be lost because browser storage is unavailable.',
        )
      )
        return
    } else if (!save()) {
      toast('Could not save. Staying in your campaign.')
      return
    }
    close(true)
    campaignSlot = null
    showSaveProblem(false)
    silenceActions(g)
    opening.show(act==='ascend'?'ascend':act === 'new' ? 'new' : 'home')
    return
  }
  const held = decision(g)
  if(act==='phoneTools'){
    const expanded=$('.fieldSidebar').classList.toggle('toolsOpen')
    $('#phoneTools').setAttribute('aria-expanded',String(expanded))
    val('#phoneTools',expanded?'Hide controls ▴':'Map & controls ▾')
    return
  }
  if (held === 'trade' && act === 'visit' && home(g).places[id]?.kind === g.town.trade) act = g.town.trade
  if (
    held &&
    !(held === 'door' && act === 'contract' && G.atEntrance(g)) &&
    [
      'pause',
      'cast',
      'maneuver',
      'visitBoard',
      'orderContract',
      'useStone',
      'crossChapter',
      'contract',
      'takeJob',
      'setOutJob',
      'declineJob',
      'depart',
      'scoutTown',
      'warp',
      'town',
      'visitFriend',
      'sellTrip',
      'portal',
      'visit',
      'quitContract',
      'tracePassage',
      'defendRoad',
      'start',
      'unpin',
    ].includes(act)
  )
    return choiceReminder()
  if (held && g.town && ['shop', 'forge', 'home'].includes(act)) {
    if (g.town.trade === act) open(act)
    else if (act === 'home') open('directory')
    else choiceReminder()
    return
  }
  if (g.sound || g.musicLevel || g.voiceLevel!==0 || act === 'voice' || act === 'sound' || act === 'music') enableAudio()
  $('#tip').classList.remove('show')
  if (g.idle && act === 'stance' && g.stance !== id) G.setIdle(g, false)
  if (act === 'hearthAnswer' && held === 'hearth') {
    if(answerOpening(g,id)) paused=false
  } else if (act === 'hideHearthTip' || act==='quietHearth') {
    if(g.firstLight){
      if(act==='quietHearth') g.firstLight.quiet=true
      else { g.firstLight.tips[lastTour]=g.seconds-20; g.firstLight.tips.dismissed=g.seconds }
    }
  } else if (act==='sellTrip'||act==='visitFriend'){
    if(act==='sellTrip' ? visitMarket(g) : visitFriend(g,id)){
      close(true)
      paused=false
      if(g.pendingTown) toast('Town portal queued · Travel after combat')
    }
  } else if (act === 'factionBook')
    open(
      'factions',
      (byId[g.invitation || g.alliance] || towns.find((t) => eligible(g, t.id)) || home(g)).region,
    )
  else if (act === 'saferJob' && held === 'regroup') G.returnToGate(g, true)
  else if (act === 'returnTown' && held === 'regroup') {
    if (found(g, byId[g.homeId]) && G.returnToGate(g)) requestTown(g)
  } else if (act==='continueJourney' && held==='level' && !g.points){
    close(true)
    G.continueReview(g)
  } else if (act==='roadNext' && held==='roadGear') G.resumeRoad(g)
  else if(act==='sidestep'&&!held){const note=G.sidestep(g);if(note)toast(note)}
  else if(act==='gearPicks')open('gearPicks')
  else if(act==='roadStep') G.roadStep(g)
  else if (act === 'continueReview') G.continueReview(g)
  else if (act==='progressTab') open(['talents','traits','passives'][id])
  else if (act === 'reviewSkills')
    open(
      'talents',
      g.slots.length < 4
        ? Math.max(
            0,
            g.build.findIndex((t) => !t.known),
          )
        : 0,
    )
  else if (act === 'council' && g.review?.council) open('council')
  else if (act === 'tourStart') {
    if (active()) close()
    if(g.mode==='active')g.activeTourSeen=true
    priorMode = g.policy
    tour = 0
    lastTour = ''
  } else if (act === 'tourExit') {
    if(g.mode==='active')g.activeTourSeen=true
    tour = -1
    lastTour=''
  }
  else if (act === 'tourNext') tour = tour >= 6 ? -1 : tour + 1
  else if (act === 'tourResume') {
    if(g.mode!=='active') {
      G.setManual(g, false)
      travelStyle(g, 1)
    }
    tour = -1
  } else if (act === 'goLocal') {
    if(G.acceptJob(g,g.town?.invite?.index)) open('localJob')
  } else if (act === 'skipLocal') townChoice(g,false)
  else if (act === 'combat') {
    G.setManual(g, !g.manual)
    toast(
      g.manual
        ? 'Manual · Select to attack · Right-click to move · 2–4 skills · E / D mobility'
        : 'Auto combat · ' + G.stances[g.stance][0],
    )
  } else if (act === 'maneuver') {
    if (!g.manual) open('tactics', g.tactic)
    else if (id) castMove('force')
    else if (g.hero.stepCD > 0) toast('Ready in ' + g.hero.stepCD.toFixed(1) + 's')
    else {
      aiming = !aiming
      if (aiming) toast(moves[kit(g).step].name + ' · Choose a landing spot')
    }
  } else if (act === 'cast') {
    const error = G.castSkill(g, id)
    if (error) toast(error)
    else {
      guideInput('cast')
      tourView()
    }
    save()
    return
  } else if(act==='fieldTravel'||act==='fieldInstinct'){
    if(held) return choiceReminder()
    if(act==='fieldTravel' && id===1) {
      pickingInstinct=true
      travelButtons(g,$('#roam'),true)
      return
    }
    pickingInstinct=false
    if(act==='fieldInstinct'){
      chooseInstinct(g,id)
      travelStyle(g,1)
      toast('Wander · '+instincts[id][0])
    } else {
      if(g.idle&&id===CLICK)G.setIdle(g,false)
      travelStyle(g,id)
      toast(policies[id])
    }
    guideInput('mode')
  } else if (act === 'cycle') {
    if (g.idle && (g.policy + 1) % policies.length === CLICK) G.setIdle(g, false)
    travelStyle(g, (g.policy + 1) % policies.length)
    toast(policies[g.policy] + (g.policy === CLICK ? ' · Holding here' : ''))
  } else if (act === 'visitBoard') {
    if (!g.town && !requestTown(g, null, towns[id].id)) return
    if (g.town && walkTown(g, 'waypoint')) {
      close()
      paused = false
    }
  } else if (act === 'orderContract' && g.contract) {
    const target = contractObjective(g)
    if (target && order(g, target)) {
      close()
      paused = false
    }
  } else if (act === 'contract') {
    if (G.startContract(g, id)) {
      close()
      paused = false
    }
  } else if (act === 'takeJob') {
    if (G.acceptJob(g,id)) open('localJob')
  } else if (act === 'setOutJob') {
    if (g.town && local(g).jobs[id]==='accepted' && G.startJob(g, id)) {
      close()
      paused = false
    }
  } else if (act === 'declineJob') {
    G.declineJob(g, id)
    open('localJob')
  } else if (act === 'depart') {
    if (G.leaveGate(g)) {
      close()
      paused = false
    }
  } else if (act === 'scoutTown') {
    const t = onBank(g,towns[id])
    if (
      t &&
      g.area === t.area &&
      !g.town &&
      !g.outing &&
      !g.deep &&
      !g.trip &&
      ['walk', 'fight'].includes(g.phase)
    ) {
      if (g.idle) G.setIdle(g, false)
      if (g.policy === CLICK) travelStyle(g, 0)
      g.explore.pin = null
      g.explore.safeRoute = null
      g.explore.ramble = null
      g.pendingTown = false
      if (g.explore.roam) {
        g.explore.roam.retrace = []
        g.explore.roam.leg = null
      }
      clearPath(g)
      g.explore.seek = true
      close()
      paused = false
      toast(found(g, t) ? 'Walking to ' + t.name : 'Following the town signs')
    }
  } else if (act === 'warp') {
    const t = onBank(g,towns[id])
    if (t && arriveInTown(g, t.id)) {
      close()
      paused = false
      if (g.pendingTown) toast(t.name + ' after combat · P to cancel')
    }
  } else if (act === 'crossChapter') {
    if(G.crossChapter(g,id)){
      close(true)
      paused=false
      toast('Waypoint · '+home(g).name)
    } else toast('Visit a town waypoint between trips.')
  } else if (act === 'useStone') {
    if (G.useStone(g, id)) {
      close()
      paused = false
    }
  } else if (g.contract && ['town', 'portal'].includes(act)) open('quests')
  else if (act === 'town' && !g.pendingTown) {
    if (g.town) {
      if (active()) close()
      if (!local(g).seen.waypoint) open('directory')
      else walkTown(g, 'waypoint')
      paused = false
    } else open('waypoint')
  } else if (act === 'visit' || (g.town && ['home', 'portal', 'shop', 'forge'].includes(act))) {
    const kind =
      act === 'visit'
        ? id === 4 && !o.closest('#townSigns')
          ? 'return'
          : home(g).places[id]?.kind
        : ['portal', 'home'].includes(act)
          ? 'return'
          : act
    if (walkTown(g, kind)) {
      if (active()) close()
      paused = false
    }
  } else if (act === 'town' || act === 'portal') {
    if (g.town) open('directory')
    else if (!anyFound(g)) open('waypoint')
    else if (requestTown(g, null, g.pendingTown || g.homeId)) {
      if (active()) close()
      if (g.town) paused = false
      else toast(g.pendingTown ? 'Town after combat · P to cancel' : 'Town portal canceled')
    } else toast('Discover a town gate to unlock travel.')
  } else if (act === 'home') open('map')
  else if (act === 'cameraDistance' && !active()) {
    g.closeView = !g.closeView
    toast(g.closeView ? 'Close view · Z to pull back' : 'Standard view · Z to zoom in')
  }
  else if (act === 'pause') paused = !paused
  else if (act === 'speed') G.setSpeed(g, id)
  else if (act === 'idle') {
    G.quickIdle(g)
    toast(g.idle ? 'Idle on · Full automation' : modeText(g) + ' · Idle off')
  } else if (act === 'accept' || act === 'decline') G.decide(g, act === 'accept',g.site==='rival'?id:g.parley==='vote'?(id===2?'trade':'guard'):undefined)
  else if (['enter', 'pass', 'delve', 'longDelve'].includes(act))
    G.door(g, act !== 'pass', act === 'longDelve' || (act==='enter' && !g.idle && g.level>=5 && !availableTale(g,g.site)) ? 5 : act === 'delve')
  else if (act === 'askPortal' || act === 'keepExploring') G.askPortal(g, act === 'askPortal')
  else if (act === 'gateEntrance' || act === 'gateTown' || act === 'cashOut')
    G.exitDungeon(g, act === 'gateTown' ? 'town' : 'entrance')
  else if (act === 'deeper') G.resolveVault(g, true)
  else if (act === 'leave') G.leave(g)
  else if ((act === 'shop' || act === 'forge') && !here(g, act)) return
  else if (act === 'stance' && g.stance !== id) {
    g.stance = plan(g).stance = id
    G.recalc(g)
    G.log(g, G.stances[id][1], G.stances[id][0] + ' stance')
  } else if (act === 'tactics') open('tactics', g.tactic)
  else if (act === 'bag') {
    const compare=g.firstLight && g.bag[id]?.origin==='First find' && o?.matches('.tipLink,.levelRing,.roadLoot button')
    bagSeen = g.seq
    open('bag', id)
    if(compare && $('#panel.bag .packSide .compareHeading') && $('#panel.bag .packSide [data-act=equip]')?.dataset.id===String(id)){
      g.firstLight.compared=true
      $('#panel.bag .packSide .detail').scrollIntoView({block:'start'})
    }
  } else if (act === 'talents' && o?.id === 'spend' && g.slots.length < 4)
    open(
      'talents',
      g.build.findIndex((t) => !t.known),
    )
  else if (
    ['heroes', 'talents', 'forge', 'shop', 'map', 'settings', 'log', 'result', 'potion', 'quests'].includes(
      act,
    )
  )
    open(act, id)
  else action(act, id, o)
  if (act==='sound' && !g.sound) silenceActions(g)
  if (g.sound) sound(audio, ['quests','log','treasures','map'].includes(act) ? 'page' : 'click')
  update(true)
  save()
}
function positionTip(t,tip){
  const rect=t.getBoundingClientRect()
  tip.style.left=Math.max(8,Math.min(innerWidth-tip.offsetWidth-8,rect.x+rect.width/2-tip.offsetWidth/2))+'px'
  const top=rect.top>tip.offsetHeight+16 ? rect.top-tip.offsetHeight-10 : rect.bottom+10
  tip.style.top=Math.max(8,Math.min(innerHeight-tip.offsetHeight-8,top))+'px'
}
let over = null
let mobilityKey = '',
  aiming = false,
  cursor = null
function castMove(slot, point) {
  const error = G.maneuver(g, slot, point)
  if (error) toast(error)
  aiming = false
  update(true)
  save()
}
let world
function events() {
  $('#panel').addEventListener('submit', (e) => e.preventDefault())
  // Touch click events can arrive after the camera moved. Resolve the world
  // coordinates and target on contact, but only issue orders on a completed tap.
  let contact
  const field=$('#world')
  // Only direct hits on the play surface are orders. The HUD also owns
  // summaries, nested canvases, SVGs and the padding around controls.
  const land=$('#land'), effects=$('#float')
  const groundHit=e=>e.target===land || e.target===effects
  field.addEventListener('pointerdown',e=>{
    contact=null
    if(e.pointerType!=='touch'||!e.isPrimary||!world||active()||decision(g)||!groundHit(e))return
    const hit=world.pickOrder(g,e)
    contact={x:e.clientX,y:e.clientY,hit,g,area:g.area,deep:g.deep}
  })
  field.addEventListener('pointercancel',()=>{contact=null})
  field.addEventListener('pointerup',e=>{
    if(contact)contact.up=performance.now()
  })
  function command(e, right) {
    const tap=contact
    contact=null
    if (decision(g)) return
    if (
      !world ||
      active() ||
      !groundHit(e) ||
      !['walk', 'fight', 'town'].includes(g.phase)
    )
      return
    // WebKit labels a click synthesized from a touch as a mouse click.
    const touch=!right&&(e.pointerType==='touch'||(tap?.up!=null&&performance.now()-tap.up<650))
    const valid=touch&&tap?.up!=null&&tap.g===g&&tap.area===g.area&&tap.deep===g.deep&&performance.now()-tap.up<650
    if(valid&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>14)return
    const {point,unit,portal,person}=valid?tap.hit:world.pickOrder(g,e)
    if(valid){
      budget.input(performance.now()-tap.up)
      if(unit&&g.manual&&(!unit.hp||!(g.enemies.includes(unit)||g.wild.includes(unit))))return
    }
    if(g.firstLight?.entry){
      if(aiming && !right && g.level>=2 && g.enemies.length) return castMove('step',unit||point)
      if((right || (touch&&!unit)) && G.roadStep(g,point)){update(true);save();return}
      if(!right && unit===g.enemies[0] && unit && g.manual){
        G.selectTarget(g,unit.id)
        update(true)
        save()
      }
      return
    }
    if (!right && !aiming && person) {
      if (typeof person!=='string') return changePin(person)
      const sign=$('#townSigns [data-place="'+person+'"]')
      if(sign) sign.click()
      return
    }
    if (!right && !aiming && portal && G.askPortal(g, true)) {
      update(true)
      save()
      return
    }
    if (aiming) {
      if (!right) {
        castMove('step', unit || point)
        return
      }
      aiming = false
    }
    const beforeIdle=g.idle, beforePolicy=g.policy
    if (!right && g.manual && (unit || !touch)) {
      G.selectTarget(g, unit?.id ?? null)
      if (g.targetId != null) guideInput('target')
    } else {
      const switching = g.policy !== CLICK
      if (!(g.town ? orderStreet(g, point) : order(g, point))) {
        toast(g.explore.retreat ? 'Retreating to safety' : 'No path to that spot')
        return
      }
      if (g.sound) sound(audio,'pin')
      guideInput('order')
      if (switching) toast('Click to move · M to choose a travel mode')
    }
    // Ordinary orders do not change the skill bar, journal or settings.
    // A paused preview still needs its new pin on the minimap right away.
    if(paused)mapTick=0
    update(beforeIdle!==g.idle || beforePolicy!==g.policy)
    saveOrder()
  }
  $('#world').addEventListener('pointermove', (e) => {
    cursor = !groundHit(e)
      ? null
      : { clientX: e.clientX, clientY: e.clientY }
  })
  $('#world').addEventListener('pointerleave', () => {
    cursor = null
  })
  $('#world').addEventListener('click', (e) => command(e, false))
  $('#world').addEventListener('contextmenu', (e) => {
    e.preventDefault()
    command(e, true)
  })
  const mini = $('#minimap')
  function changePin(p) {
    if(g.firstLight?.entry)return toast('Finish the fight before setting a route')
    if (decision(g)) return choiceReminder()
    if (g.deep ? pinFloor(g, p) : placePin(g, p)) {
      if (p && g.firstLight) g.firstLight.pinUsed=true
      if (p && g.sound) sound(audio,'pin')
      if (p) guideInput(g.policy === CLICK ? 'order' : 'pin')
      toast(
        g.policy === CLICK
          ? p
            ? 'Order set · Move and hold'
            : 'Holding here'
          : p
            ? 'Pin set · On the way'
            : 'Pin cleared · Exploring',
      )
      update(true)
      save()
    } else toast('No safe footing here')
  }
  mini.addEventListener('click', () => open('map'))
  $('#cancelPin').addEventListener('click', () => changePin(null))
  document.addEventListener('click', (e) => {
    if (e.target === $('#veil')) {
      if(complete(g)||g.awayReview||catchingUp)return
      close()
      return
    }
    const o = e.target.closest('button[data-act]')
    if (o) {
      go(o.dataset.act, Number(o.dataset.id || 0), o)
      o.blur()
    }
  })
  document.addEventListener('keydown', (e) => {
    if (stale || inHall() || showingScene() || opening?.visible() || campaignSlot === null || glossaryOpen()) return // dialog owns keyboard input
    if (!active() && (e.code === 'Space' || e.key === ' ') &&
        !e.ctrlKey && !e.altKey && !e.metaKey && !e.target.closest('input,textarea,select,[contenteditable=true]')) {
      // Suppress native button activation on keyup, including repeated keydowns.
      e.preventDefault()
      if (!e.repeat) go('pause')
      return
    }
    if (
      e.repeat ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      (e.key !== 'Escape' && ['INPUT', 'SELECT'].includes(e.target.tagName))
    )
      return
    if (e.key === 'Escape') {
      if (tourPaused() && !active()) return go('tourExit')
      if (aiming) {
        aiming = false
        update(true)
        return
      }
      if(e.repeat)return
      if(catchingUp)return
      if(ended(g))return go('mainMenu')
      if(g.awayReview)return go('awayDone')
      if(active() && backPanel())return
      if (complete(g)) return go('adventure')
      if (active()) {
        close()
        update(true)
      } else go('pause')
      return
    }
    if (active()) return
    if (e.key === '?') {
      go(tour < 0 ? 'tourStart' : 'tourExit')
      return
    }
    if (['KeyE', 'KeyD'].includes(e.code)) {
      if (decision(g)) return choiceReminder()
      e.preventDefault()
      if (!g.manual) {
        toast('C for Manual · K for mobility tactics')
        return
      }
      if (e.code === 'KeyD') castMove('force')
      else if (cursor && world) {
        const { point, unit } = world.pickOrder(g, cursor)
        castMove('step', unit || point)
      } else if (g.level < 2) toast('Mobility unlocks at level 2')
      else go('maneuver', 0)
      return
    }
    if (g.manual && /^[1-4]$/.test(e.key)) {
      e.preventDefault()
      go('cast', Number(e.key) - 1)
      return
    }
    if (['1', '2', '3'].includes(e.key)) go('stance', Number(e.key) - 1)
    const k = {
      h: 'heroes',
      k: 'tactics',
      c: 'combat',
      z: 'cameraDistance',
      r: 'cycle',
      n: 'town',
      p: 'portal',
      i: 'bag',
      t: 'talents',
      m: 'map',
      q: 'quests',
      l: 'factionBook',
      f: 'forge',
      b: 'shop',
    }[e.key.toLowerCase()]
    if (k) go(k)
  })
  document.addEventListener('pointerout', (e) => {
    if (!e.relatedTarget) {
      $('#tip').classList.remove('show')
      over = null
    }
  })
  document.addEventListener('pointermove', (e) => {
    const t = e.target.closest('[data-tip]')
    if (e.pointerType === 'touch' || over === t) return
    over = t
    const tip = $('#tip')
    if (!t) {
      tip.classList.remove('show')
      return
    }
    showTip(t)
  })
  function showTip(t) {
    const tip = $('#tip')
    const [title, body] = t.dataset.tip.split('|')
    const duration=t.dataset.skill!=null?timing(g,+t.dataset.skill):''
    tip.innerHTML = '<b>' + title + '</b><div>' + body + '</div>'+(duration?'<div class="skillTimer">'+escapeText(duration)+'</div>':'')
    positionTip(t,tip)
    tip.classList.add('show')
  }
  window.addEventListener('storage',e=>{
    if(campaignSlot && (e.key===null || e.key===storageKey(campaignSlot)))checkSlot()
    if(e.key?.startsWith('chillquest.campaign.v3'))loadArchives()
  })
  window.addEventListener('pageshow',()=>{resetClock=true;checkSlot()})
  window.addEventListener('pagehide', () => {
    if(catchingUp)stopCatchup()
    else if(!document.hidden || !savedOK)save()
  })
  let hiddenAt=0
  const eligible=()=>campaignSlot!==null && !opening?.visible() && g.idle && !active() &&
    !paused && !tourPaused() && !holdsTravel() && !decision(g) && g.phase!=='win'
  document.addEventListener('visibilitychange',()=>{
    resetClock=true
    if(checkSlot())return
    pauseVoice()
    if(document.hidden){
      silenceActions(g)
      music(audio,g,true)
      if(catchingUp)stopCatchup()
      else save()
      hiddenAt=eligible()?Date.now():0
      return
    }
    if(hiddenAt && eligible() && startAway(g,Date.now()-hiddenAt)){
      catchingUp=true
      open('away')
    }
    hiddenAt=0
  })
}
function stopCatchup(){
  finishAway(g)
  catchingUp=false
  silenceActions(g)
  close(true)
  update(true)
  if(ended(g))open('result')
  else if(g.awayReview)open('away')
  else if(unread(g))toast('Quests · Since you looked')
  save()
}
async function init() {
  clearRetired()
  const pending=loadArchives()
  if(pending)await pending
  ui()
  addGlossary()
  events()
  // Touch buttons can wrap, especially on tablets. Lay out the next prompt
  // from the real button edge, without measuring the DOM in the render loop.
  trackQuests = questTracker($('#questWatch'))
  const arrangeHUD = () => {
    const edge = (e) => e.offsetHeight ? e.offsetTop + e.offsetHeight + 11 + 'px' : ''
    $('#tour').style.setProperty('--belowAlerts',edge($('#spend')))
    const overlay=$('#overlay')
    overlay.style.setProperty('--belowTitle',edge($('.zone')) || '86px')
    const meter=$('#boss')
    overlay.style.setProperty('--meterHeight',meter.dataset.encounter && meter.offsetHeight ? (meter.offsetHeight+7)+'px' : '0px')
    const watch=$('#questWatch')
    const bottomOf=el=>el.offsetHeight ? el.offsetTop+el.offsetHeight : 0
    const narrow=overlay.clientWidth<=610
    const top=Math.max(bottomOf($('.profile')),bottomOf($('#spend')),bottomOf($('#tour')),
      narrow?bottomOf($('.zone')):0,narrow&&meter.dataset.encounter?bottomOf(meter):0)+10
    const bound=el=>el.offsetHeight ? el.offsetTop : overlay.clientHeight
    const limit=Math.min(bound($('#journal')),overlay.clientWidth<800?bound($('#combatTools')):Infinity,
      narrow&&!meter.dataset.encounter?bound(meter):Infinity,
      narrow&&$('#status > button[data-act=pause]')?bound($('#status')):Infinity)
    const room=Math.max(0,limit-top-8)
    watch.style.top=top+'px'
    watch.style.maxHeight=room+'px'
    watch.classList.toggle('shortWatch',room<119)
  }
  const resizeHUD = new ResizeObserver(arrangeHUD)
  for(const el of ['#spend','#overlay','.zone','#boss','.profile','#journal','#combatTools','#tour','#status'])resizeHUD.observe($(el))
  opening = createOpening({ ico, logo: fireLogo, launch, current: () => g, finish: finishMode, redrawHero: () => { update(true); save();open("heroes") } })
  update(true)
  try {
    world = makeWorld()
  } catch (e) {
    console.error(e)
    opening.show('graphics')
    return
  }
  opening.show()
  let last = performance.now(),
    lastHud = 0
  let phase = g.phase,
    painted = false,
    lastView = ''
  let viewed = -1
  function frame(t) {
    if(stale)return
    if(resetClock){last=t;resetClock=false}
    if (inHall() || opening.visible() || campaignSlot === null) {
      if(speaking())resetVoice()
      music(audio, g, true)
      last = t
      requestAnimationFrame(frame)
      return
    }
    if (generation !== viewed) {
      viewed = generation
      phase = g.phase
      painted = false
      lastView = ''
      last = lastSave = t
      if (g.sound || g.musicLevel || g.voiceLevel!==0) enableAudio()
    }
    const dt = Math.max(0, Math.min(0.22, (t - last) / 1000))
    last = t
    if(catchingUp){
      const until=performance.now()+14
      do{
        if(!advanceAway(g,G.playStep,100)){stopCatchup();break}
      }while(performance.now()<until)
      const meter=catchingUp && $('#panel.away progress')
      if(meter)meter.value=catchupProgress(g)
      last=performance.now()
      requestAnimationFrame(frame)
      return
    }
    if(retrySaveAt && t>=retrySaveAt && !stale)save()
    const guided=tourPaused()
    if(!g.awayReview)updateScene(g,dt,!document.hidden && ((!guided && !paused && !active() && !decision(g)) || g.phase==='win'),save)
    const running =
      !guided && !holdsTravel() &&
      !document.hidden &&
      !paused &&
      !active() &&
      !decision(g) &&
      (g.phase !== 'dead' || G.adventuring(g)) &&
      g.phase !== 'win'
    music(audio, g, guided || paused || g.phase === 'dead' || g.phase === 'win', speaking() || !!active() || !!decision(g))
    if (running) {
      let left = dt * G.pace(g)
      while (left > 0) {
        const sec = Math.min(1 / 40, left)
        if (!G.playStep(g, sec)) break
        left -= sec
      }
      fieldSound(g, audio, speaking())
      if (decision(g) || g.phase !== phase || t - lastHud >= 40 || g.town?.open) {
        update()
        lastHud = t
      }
      // Phase transitions below only need an immediate checkpoint at a
      // decision or major boundary, not for every fight and discovery.
      if (phase===g.phase && !g.town?.open && (decision(g) || t-lastSave>=10000))save()
    }
    if (g.town?.open && !active() && !decision(g)) {
      const kind = g.town.open
      g.town.open = null
      open(kind)
      save()
    }
    if (phase !== g.phase) {
      const previous=phase
      phase = g.phase
      if(g.firstLight?.entry||decision(g)||phase==='win'||phase==='dead'||phase==='town'||previous==='town'||t-lastSave>=10000)save()
      if (!g.awayReview && (phase === 'win' || (phase === 'dead' && !G.adventuring(g)))) open('result')
    }
    const view =
      innerWidth +
      'x' +
      innerHeight +
      ':' +
      g.manual +
      ':' +
      g.detail + ':' +
      g.steady +
      ':' +
      g.closeView +
      ':' +
      (aiming ? 'aim' + cursor?.clientX + 'x' + cursor?.clientY : '') +
      ':' +
      g.targetId +
      ':' +
      g.policy +
      ':' +
      nav(g).order?.x +
      ':' +
      nav(g).order?.z +
      ':' +
      g.area +
      ':' +
      g.town?.id +
      ':' + g.cycle + ':' +
      g.heroName +
      g.archetype +
      (running ? '' : avatarKey(g))
    if (running || !painted || lastView !== view || window.dirtyInk) {
      world.render(g, running ? dt * G.pace(g) : 0, aiming ? { cursor } : null,!running)
      window.dirtyInk=false
      lastView = view
      painted = !running
    }
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
init()
