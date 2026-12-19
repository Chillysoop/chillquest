import {currentChapter, visiting} from './campaign.js'
import {playtest} from './playtest.js'
import { tierName, HARD, HARDCORE, playable, startingTier, ended } from './difficulty.js'
const tips={
 gear:{0:'I choose keeps purchases and finds in your pack until you equip them. Auto combat only controls fighting.',1:'Auto equip can replace unlocked gear outside Idle. Each change appears in the adventure log.'},
 trade:{2:'Pass by skips prompts at both shops and forges.',4:'Skip automatic shop stops and still pause at forges. You can visit shops yourself.'},
 doors:{2:'With Story & danger, the game pauses for story routes, challenging entrances, direct orders, deeper floors and exits with a nearly full pack. Otherwise your hero goes through automatically.'},
 levels:{2:'With Key levels, the game pauses at levels 2, 5 and 9 or when two skill points are unspent.',3:'With Milestones, the game pauses only at levels 2, 5 and 9. Spend other points from the hero alerts.'}
}
function preference([k,name,values,keys],p){
 const notes=tips[k]
 return `<div><label>${name}<select data-setting="${k}" title="${notes?.[p[k]]||name}">${values.map((v,i)=>`<option value="${keys?.[i]??i}" ${(keys?.[i]??i)===p[k]?'selected':''} title="${notes?.[i]||v}">${v}</option>`).join('')}</select></label>${notes?`<details class="settingHelp"><summary>About ${name.toLowerCase()}</summary>${Object.values(notes).map(t=>'<p>'+t+'</p>').join('')}</details>`:''}</div>`
}
import { hardcoreUnlocked, guild, register, guildProgress, complete } from './chronicle.js'
import { visitHall } from './guild-hall.js'
import { ascensionOptions } from './laurels.js'
import { trialName } from './trials.js'
import { identities, indices, lineages, saveLook } from './appearance.js'
import { beginVoyage } from './voyage.js'
import { beginAtHearthmere } from './town.js'
import { lineup, tailor, newDesign, alter, previewer, figureOwner, stageProgress } from './creator.js'
import * as G from './game.js'
import { modes, options, modeText, choices, style, customized } from './participation.js'
import { downloadBackup, loadBackup } from './backup.js'
import { callings, displayName, portrait } from './callings.js'
import { catalog, readSlot, newest, free, erase, writeSlot } from './library.js'
import { createRoadmap, release } from './roadmap.js'
import { paintTitle } from './title-art.js'
import { html } from './tactics.js'
import { unread } from './homecoming.js'
const escape = (s) => html(String(s))
const homeHint = (town) => town ? 'Learn combat and gear step by step on the way to town.' : 'Begin in the wilds.'
function describeMode(mode, settings) {
  const preset = modes[mode]
  if (customized(mode, settings)) {
    const rules = [
      settings.combat ? 'Manual combat' : 'Auto combat',
      settings.skills ? 'Auto skills' : 'You choose skills',
      settings.gear ? 'Auto gear' : 'You choose gear',
    ]
    if (settings.trade === 1) rules.push('Auto trade spends gold and sells unlocked gear')
    return rules.join(' · ')
  }
  if (mode === 'active' && matchMedia('(pointer: coarse)').matches)
    return 'Tap to move. Tap an enemy to repeat basic attacks in range. Tap skills to use them.'
  return preset.summary
}
const date = (t) =>
  t
    ? new Date(t).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
    : 'Saved campaign'
const description = (g) =>
  `${escape(g.heroName)} · Lv. ${g.level} ${displayName(g.archetype)} · ${modeText(g)} · ${g.ascension?"Ascension · "+trialName(g.ascension):tierName(g)}`
const area = (g) =>
  g.phase === 'dead'
    ? ended(g)?'Run ended':'Regroup'
    : g.phase === 'win'
      ? g.cycle ? 'Act I complete' : 'Chapter complete'
      : visiting(g) ? currentChapter(g).label+' · Return visit' : g.postgame ? 'Free exploration' : g.town
        ? 'In town'
        : g.deep
          ? 'Underground'
          : G.areaNames(g)[g.area]
export function createOpening({ ico, logo, launch, current, finish, redrawHero }) {
  const el = document.createElement('dialog')
  el.id = 'opening'
  el.setAttribute('aria-label', 'Chillquest')
  el.innerHTML = '<canvas aria-hidden="true"></canvas><div class="dusk"></div><div class="portal"></div>'
  document.body.append(el)
  const root = el.querySelector('.portal')
  const newId=()=>crypto.randomUUID?.() || Date.now()+'-'+Math.random().toString(36).slice(2)
  const roadmap = createRoadmap(el, ico)
  const saveNotice = document.createElement('dialog')
  saveNotice.id = 'saveNotice'
  saveNotice.setAttribute('aria-labelledby','saveNoticeTitle')
  saveNotice.setAttribute('aria-describedby','saveNoticeBody')
  el.append(saveNotice)
  function explainSaves() {
    const temporary = list.some(s=>s.unavailable)
    const help = temporary
      ? 'Browser storage is blocked. Go back and allow site data before starting if you want to save.'
      : difficulty===HARDCORE
        ? 'Hardcore saves stay on this device. You can’t make a backup.'
        : 'For a backup, open <b>Saved games</b> on the main menu and choose <b>Backup</b>.'
    saveNotice.innerHTML = `<h2 id="saveNoticeTitle">${ico('defend')}${temporary?'Saving is unavailable':'How saving works'}</h2>
      <div id="saveNoticeBody">
        ${temporary?'<p><strong>Closing or reloading this tab will erase your progress.</strong></p>':
          '<p>Chillquest autosaves <strong>only in this browser on this device.</strong> Closing the tab before a save finishes can cost you recent progress.</p><p>Clearing site data or closing a private browsing session can erase the entire campaign.</p>'}
        <p class="backupHint">${help}</p>
      </div>
      <div class="saveActions">${btn('saveBack','Back')}${btn('saveOK','OK','primary')}</div>`
    saveNotice.showModal()
  }
  const stage = previewer()
  let design, actual, ascension=0, difficulty=0
  let page,
    list,
    drafts,
    preset,
    kind,
    selected,
    activeDelete,
    imported,
    error = '',
    expanded = false,
    edit = false,
    cancelPaint,
    backTo,
    seedText = '',
    atHearth = true,
    label = ''
  const btn = (a, text, cls = '', value = '') =>
    `<button type="button" class="entryBtn ${cls}" data-menu="${a}" data-value="${value}">${text}</button>`
  const title = (t) =>
    `<div class="entryHead"><h2 tabindex="-1">${t}</h2>${btn('back', 'Back', 'plain')}</div>`
  const record = (s) =>
    `${portrait(s.data.archetype, s.data)}<span class="record"><b>${escape(s.data.campaignName || 'Campaign ' + s.id)}</b><small>${description(s.data)}<br>${area(s.data)} · ${date(s.stamp)}</small></span>`
  function render(focus = false) {
    if(page!=='home' && el.querySelector('#roadmap[open]'))el.querySelector('#roadmap').close()
    const recent = newest(list),
      unused = free(list),
      unavailable = list.some((s) => s.unavailable)
    const note = unavailable
      ? 'Storage blocked. You can play without saving.'
      : 'Autosaves in this browser.'
    let body = ''
    if (page === 'classes') body = lineup(design)
    else if (page === 'look') body = tailor(design, actual)
    else if(page==='ascend') body='<section class="entryPane shelf ascPanel">'+title('Ascension')+ascensionOptions()+'</section>'
    else if (page === 'graphics') {
      body =
        '<section class="entryPane shelf"><div class="entryHead"><h2>WebGL 2 is unavailable</h2></div><p class="entryNote">Enable graphics acceleration in your browser and close other 3D tabs. Your saves are safe.</p>' +
        btn('restart', 'Try again', 'primary') +
        '</section>'
    } else if (page === 'home') {
      body = `<div class="welcome">
    <h1 tabindex="-1">${logo()}Chillquest</h1>
    <div class="startButtons">
    ${recent ? btn('resume', portrait(recent.data.archetype, recent.data) + '<span>Continue<small>' + escape(recent.data.campaignName || 'Campaign ' + recent.id) + ' · Lv. ' + recent.data.level + ' ' + displayName(recent.data.archetype) + '</small></span>', 'primary', recent.id) : ''}
    ${recent && !['win', 'dead'].includes(recent.data.phase) && unread(recent.data) ? btn('resumeNotes', ico('leaf') + 'Recent discoveries', 'resumeNotes', recent.id) : ''}
    ${btn('new', ico('blade') + 'New game', recent ? '' : 'primary')}
    ${btn('guild',ico('defend')+'Heroes’ Guild')}${guild().length?btn('ascend',ico('gem')+'Ascension'):''}
    ${btn('slots', ico('bag') + 'Saved games<i>' + list.filter((s) => s.data&&!ended(s.data)).length + ' / 3</i>')}
    ${btn('roadmap', ico('map') + 'Roadmap<i class="buildTag">' + release + '</i>')}
    </div><p class="saveNote">${note} <button class="ptLink" data-menu="playtest">Playtest feedback</button></p></div>`
    } else if (page === 'slots') {
      body = `<section class="entryPane shelf">${title('Saved games')}${unused || error ? '' : '<p class="entryNote">Free a slot to start another campaign.</p>'}
    ${list
      .map(
        (
          s,
        ) => `<div class="saveRow"><span class="saveNo">0${s.id}</span>${s.data ? record(s) : `<span class="record"><b>${s.offline ? 'Archive unavailable. Allow site storage and reload.' : s.damaged ? 'Unreadable save' : s.unavailable ? 'Storage unavailable' : 'Empty slot'}</b></span>`}<div class="entryTools">
    ${s.data ? btn('resume', ended(s.data)?'Results':'Load', 'primary', s.id)+(ended(s.data)?btn('new','Reuse slot','',s.id):'') + (s.data.hardcore?'':btn('backup', 'Backup', '', s.id) + (unused ? btn('copy', 'Copy', '', s.id) : '')) : !s.damaged && !s.unavailable ? btn('new', 'New game', '', s.id) : ''}
    ${s.offline ? btn('restart','Reload') : s.data || s.damaged ? btn('delete', 'Delete', 'remove', s.id) : ''}</div></div>`,
      )
      .join('')}
    <div class="restoreTools"><small>${unavailable ? note : 'Use a backup to move a save to another device.'}</small>
    ${unused ? btn('pickBackup', 'Restore backup') + '<input id="restoreFile" type="file" accept=".json,application/json" hidden>' : ''}</div></section>`
    } else if (page === 'restore') {
      body = `<section class="entryPane shelf">${title('Restore campaign?')}
      <div class="saveRow">${record({ data: imported, id: selected, stamp: imported.savedAt })}</div>
      <p class="entryNote">Your other saves will stay in place.</p>
      <div class="entryTools">${btn('back', 'Cancel') + btn('restore', 'Restore to slot ' + selected, 'primary')}</div></section>`
    } else if (page === 'delete') {
      const s = list.find((s) => s.id === activeDelete)
      body = `<section class="entryPane shelf">${title('Delete slot ' + s.id + '?')}${s.data ? record(s) : ''}
    <p>This deletes the campaign and chest. Heroes already saved in the guild stay there.</p>
    <div class="entryTools">${btn('back', 'Keep save') + btn('erase', 'Delete permanently', 'remove')}</div></section>`
    } else {
      const p = drafts[preset],
        m = modes[preset],
        mixed = customized(preset, p)
      body = `<section class="entryPane setupPane">${edit ? title('Play style') : '<div class="stageHeading">' + btn('back', 'Edit hero', 'stageBack') + stageProgress(3) + '<h2 tabindex="-1">Choose your mode</h2></div>'}
    <div class="entryModes" role="group" aria-label="Play style">${Object.entries(modes)
      .map(
        ([k, v]) =>
          `<button data-menu="mode" data-value="${k}" aria-pressed="${k === preset}">${ico(v.symbol)}<span>${v.name}<small>${drafts[k] && customized(k, drafts[k]) ? 'Custom' : v.tag}</small></span></button>`,
      )
      .join('')}</div>
    <p class="entryNote" aria-live="polite">${describeMode(preset, p)}</p>
    ${edit?'':ascension?'<p>Ascension · Fixed Medium base. Each active guard increases enemy health and damage. Difficulty is locked.</p>':startingTier(difficulty,hardcoreUnlocked()&&!unavailable)}
    <div class="entryDetails"><button class="entryBtn expand" type="button" data-menu="customize" aria-expanded="${expanded}">Customize ${m.name}</button>${expanded || mixed ? btn('defaults', 'Reset ' + m.name, 'plain') : ''}</div>
    ${expanded ? `<div class="preferences">${options.map(row=>preference(row[0]==='retry' && (edit?current().hardcore:difficulty===HARDCORE)?['retry','After retreat',['Wait for me','Try again']]:row,p)).join('')}</div>` : ''}
    ${
      edit
        ? ''
        : `<div class="startFields"><label>Campaign name<input id="campaignName" autocomplete="off" maxlength="26" placeholder="Campaign ${selected}" value="${escape(label)}"></label>
     <label>World seed<input id="worldSeed" placeholder="Random" inputmode="numeric" autocomplete="off" maxlength="9" value="${seedText}" title="Use the same number to replay a landscape. Loot and encounters can differ."></label></div>
     <div class="startChoice"><label><input id="guidedStart" type="radio" name="origin" ${atHearth?'checked':''}> Guided start</label><label><input id="hearthStart" name="origin" type="radio" ${atHearth?'':'checked'}> Start in the wilds</label></div>`
    }
    <div class="entryBottom">${edit ? '' : `<div class="heroSummary">${portrait(kind, null, design.identity)}<div><strong>${escape(design.name)} · ${displayName(kind)}</strong><small>${lineages[kind]} · ${identities[design.identity]}</small></div></div>`}
    ${btn('begin', edit ? 'Apply changes' : unavailable ? 'Play without saving' : difficulty===HARDCORE?'Start Hardcore · One life':'Start game', 'primary')}</div></section>`
    }
    if(ascension && ['classes','look','new'].includes(page))
      body='<div class="ascentRibbon">Ascension · '+trialName(ascension)+'</div>'+body
    // The illustration and Continue always follow the same playable slot.
    const lead = recent?.data.archetype
    if (page === 'home' && callings.includes(lead)) el.dataset.lead = lead
    else delete el.dataset.lead
    el.dataset.page = page
    const scroll = root.scrollTop
    const lookScroll = root.querySelector('.lookPane')?.scrollTop
    root.innerHTML = `<div class="entryWrap${focus ? ' arriving' : ''}">${error ? `<p role="alert" class="entryAlert">${escape(error)}</p>` : ''}${body}</div>`
    root.scrollTop = focus ? 0 : scroll
    if (lookScroll && page === 'look' && !focus) root.querySelector('.lookPane').scrollTop = lookScroll
    stage.mount(root, design, actual)
    if (focus) root.querySelector('h1,h2')?.focus({ preventScroll: true })
  }
  function show(where = 'home') {
    actual = null
    error = ''
    list = catalog()
    for(const slot of list)if(slot.data&&(complete(slot.data)||slot.data.postgame))register(slot.data)
    page = where
    edit = where === 'edit'
    if (!el.open) {
      el.showModal()
      cancelPaint = paintTitle(el.querySelector('canvas'))
    }
    if (edit) {
      const g = current()
      preset = style(g)
      drafts = JSON.parse(JSON.stringify(g.styles || {}))
      drafts[preset] = choices(g)
      expanded = true
    } else if (where === 'new') return startDraft()
    render(true)
    if (page === 'home') roadmap(true)
  }
  function startDraft(id,mask=0) {
    difficulty=0
    ascension=mask
    const dest = id || free(list)?.id
    if (!dest && !list.some((s) => s.unavailable)) {
      page = 'slots'
      error = 'All slots are full. Load a game or delete a save to free up a slot.'
      return render(true)
    }
    if(dest&&ended(list[dest-1]?.data)&&!window.confirm('Reuse this ended Hardcore slot? Starting a new game here replaces its results.'))return
    selected = dest || 1
    backTo = mask ? 'ascend' : page === 'slots' ? 'slots' : 'home'
    drafts = { chill: { ...modes.chill.settings } }
    kind = 'vanguard'
    preset = 'chill'
    expanded = false
    edit = false
    page = 'classes'
    design = newDesign(null, kind)
    const used=new Set([...list.map(s=>s.data?.heroName),...guild().flatMap(r=>r.heroes.map(h=>h.heroName))])
    design.name=['Rowan','Ash','Iris','Finch','Wren','Fern','Reed','Kit','Aster','Gale','Hollis'].find(n=>!used.has(n)) || 'Vale '+(used.size+1)
    atHearth = true
    label = ''
    seedText = ''
    render(true)
  }
  function dress(id) {
    actual = current()
    if (!actual) return
    list = catalog()
    edit = false
    kind = actual.archetype
    design = newDesign(actual, kind)
    page = 'look'
    error = ''
    el.showModal()
    cancelPaint = paintTitle(el.querySelector('canvas'))
    render(true)
  }
  function hide() {
    stage.stop()
    cancelPaint?.()
    el.close()
    root.innerHTML = ''
  }
  function back() {
    if (page === 'home' || page === 'graphics') return
    if (edit) {
      hide()
      finish(false)
      return
    }
    if (actual) {
      hide()
      actual = null
      return
    }
    imported = null
    page =
      page === 'delete' || page === 'restore'
        ? 'slots'
        : page === 'classes'
          ? backTo
          : page === 'look'
            ? 'classes'
            : page === 'new'
              ? 'look'
              : 'home'
    error = ''
    render(true)
  }
  el.addEventListener('cancel', (e) => {
    e.preventDefault()
    back()
  })
  el.addEventListener('input', (e) => {
    if (e.target.id === 'heroAlias') {
      design.name = e.target.value = e.target.value.replace(/[^\p{L}\p{M}0-9 '’.-]/gu, '').slice(0, 15)
    }
    if (e.target.id === 'campaignName') label = e.target.value
    if (e.target.id === 'worldSeed') seedText = e.target.value = e.target.value.replace(/\D/g, '').slice(0, 9)
  })
  el.addEventListener('change', (e) => {
    if (e.target.name==='origin') {
      atHearth = e.target.id==='guidedStart'
      return
    }
    if (e.target.dataset.style) {
      const key = e.target.dataset.style
      alter(design, 'style', e.target.value, key)
      render()
      root.querySelector('[data-style="' + key + '"]').focus({ preventScroll: true })
      return
    }
    if (e.target.id === 'restoreFile' && e.target.files.length) {
      const input = e.target
      loadBackup(input.files[0]).then((data) => {
        if (!input.isConnected || page !== 'slots') return
        list = catalog()
        const slot = free(list)
        if (!data) error = 'Could not read this backup. Choose a Chillquest campaign JSON file.'
        else if (!slot) error = 'Restore needs an empty save slot.'
        else {
          imported = data
          selected = slot.id
          page = 'restore'
        }
        render(true)
      })
      return
    }
    const key = e.target.dataset.setting
    if (key) {
      drafts[preset][key] = Number(e.target.value)
      render()
      root.querySelector(`[data-setting="${key}"]`)?.focus({ preventScroll: true })
    }
  })
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-menu]')
    if (!b) return
    error = ''
    const a = b.dataset.menu,
      v = b.dataset.value,
      n = Number(v)
    if (a === 'restart') return location.reload()
    if (a === 'back') return back()
    if (a === 'guild') return visitHall()
    if (a === 'ascend') return show('ascend')
    if (a === 'ascendMode' && guildProgress(guild()).available(n)) return startDraft(null,n)
    if (a === 'playtest') return playtest(newest(list)?.data)
    if (a === 'roadmap') return roadmap()
    if (a === 'slots') return show('slots')
    if (a === 'new') return startDraft(n)
    if (a === 'resume' || a === 'resumeNotes') {
      const s = readSlot(n)
      if (s?.data) {
        hide()
        if(complete(s.data) && !s.data.awayReview && G.continueAdventure(s.data))writeSlot(n,s.data)
        launch(s.data, n, a === 'resumeNotes')
        return
      }
      error = 'The save could not be opened. Your other campaigns are unchanged.'
      list = catalog()
    }
    if (a === 'backup') {
      const s = readSlot(n)
      if (s?.data) return downloadBackup(s.data)
      error = 'This slot could not be read.'
    }
    if (a === 'pickBackup') return root.querySelector('#restoreFile')?.click()
    if (a === 'restore' && imported) {
      if (!writeSlot(selected, imported, true))
        error = 'Could not restore. Check the free slot and browser storage.'
      else if(complete(imported)||imported.postgame)register(imported)
      imported = null
      list = catalog()
      page = 'slots'
      return render(true)
    }
    if (a === 'copy') {
      const s = readSlot(n),
        dest = free(catalog())
      if (
        !s?.data ||
        s.data.hardcore || !dest ||
        !writeSlot(
          dest.id,
          { ...s.data, runId:complete(s.data)||s.data.postgame?s.data.runId:newId(), campaignName: (s.data.campaignName || 'Campaign ' + n).slice(0, 20) + ' copy' },
          true,
        )
      )
        error = 'Could not create a copy. Check available browser storage.'
      list = catalog()
    }
    if (a === 'delete') {
      activeDelete = n
      page = 'delete'
      return render(true)
    }
    if (a === 'erase') {
      if (!erase(activeDelete)) error = 'Could not delete the save.'
      page = 'slots'
      list = catalog()
      return render(true)
    }
    if (a === 'chooseClass' && page === 'classes' && !actual && callings.includes(v)) {
      design.kind = kind = v
      design.tab = 0
      design.turn = -0.32
      design.wear = true
      design.close = false
      page = 'look'
      return render(true)
    }
    if (a === 'confirmLook' && page === 'look') {
      const opts = indices(kind, figureOwner(design, kind, actual))
      design.looks[kind] = opts
      design.name = design.name.trim() || 'Rowan'
      if (actual) {
        actual.appearance = saveLook(actual, kind, design.identity, opts)
        hide()
        actual = null
        redrawHero()
        return
      }
      page = 'new'
      return render(true)
    }
    if (page === 'look' && alter(design, a, v, b.dataset.key)) {
      const key = b.dataset.key
      render()
      root
        .querySelector(
          '[data-menu="' + a + '"][data-value="' + v + '"]' + (key ? '[data-key="' + key + '"]' : ''),
        )
        ?.focus({ preventScroll: true })
      return
    }
    if(a==='hardcoreLocked'){root.querySelector('#tierHelp').textContent='Hardcore locked. Finish a campaign on Hard without changing difficulty.';return}
    if(a==='difficulty' && !ascension && !edit && (playable.includes(n) || n===HARDCORE && hardcoreUnlocked())){
      difficulty=n
      render()
      root.querySelector('[data-menu=difficulty][aria-pressed=true]')?.focus({preventScroll:true})
      return
    }
    if (a === 'mode') {
      preset = v
      drafts[preset] ??= { ...modes[v].settings }
    }
    if (a === 'defaults') drafts[preset] = { ...modes[preset].settings }
    if (a === 'customize') expanded = !expanded
    if (a === 'saveBack') return saveNotice.close()
    if (a === 'begin' && !edit && page === 'new') return explainSaves()
    if ((a === 'begin' && edit) || (a === 'saveOK' && saveNotice.open && page === 'new' && !edit)) {
      if (saveNotice.open) saveNotice.close()
      const g = edit ? current() : G.fresh(kind, seedText ? Number(seedText) : 'random')
      if (!G.participate(g, preset, drafts[preset])) {
        error = 'Check the settings and try again.'
        return render()
      }
      if (edit) {
        hide()
        finish(true)
        return
      }
      if(difficulty===HARDCORE){
        if(!hardcoreUnlocked() || list.some(s=>s.unavailable)){
          difficulty=0
          error='Hardcore requires a saved Hard victory in this browser.'
          return render()
        }
        g.hardcore=true
      }
      g.difficulty=g.hardcore?HARD:difficulty
      g.hardEligible=difficulty===HARD
      g.appearance = { identity: design.identity, looks: design.looks }
      g.heroName = design.name
      g.runId=newId()
      if(ascension){
        const progress=guildProgress(guild())
        if(!progress.available(ascension))return show('ascend')
        g.ascension=ascension
        g.trialDepths=progress.records
      }
      if (atHearth) beginAtHearthmere(g,true)
      beginVoyage(g,atHearth)
      if (!atHearth) G.log(g,'map','Nell’s letter · Find the missing ferry. Seek witnesses on the road to the Old Gate.')
      g.sound = true
      g.musicLevel = 1
      g.campaignName = label.trim() || 'Campaign ' + selected
      const temp = list.some((s) => s.unavailable)
      if (!temp && !writeSlot(selected, g, true)) {
        error = 'Could not save this campaign. Check for a free slot or browser storage space.'
        list = catalog()
        return render()
      }
      hide()
      launch(g, temp ? 0 : selected)
      return
    }
    render()
    root
      .querySelector(`[data-menu="${a}"]${v ? '[data-value="' + v + '"]' : ''}`)
      ?.focus({ preventScroll: true })
  })
  return { show, dress, visible: () => el.open }
}
