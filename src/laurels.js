import { html } from './tactics.js'
import { guild, guildProgress, victory, temporary } from './chronicle.js'
import { portrait, displayName } from './callings.js'
import { selections, trialName } from './trials.js'
import { reunion } from './crown.js'
const num=n=>Math.floor(n||0).toLocaleString('en-US')
const time=n=>Math.floor(n/3600)+'h '+Math.floor(n/60%60)+'m '+Math.floor(n%60)+'s'
export const badge=(h)=>'<div class="laurelHero">'+portrait(h.archetype,h)+'<span><b>'+html(h.heroName)+'</b><small>Level '+num(h.level)+' · '+displayName(h.archetype)+'</small></span></div>'
export function breakdown(run) {
  const b=run.stats
  const cells=[
    [time(run.seconds),'Adventure time'],[run.kills,'Foes defeated'],[run.downs,'Defeats'],
    [run.contracts,'Contracts cleared'],[run.depth,'Best expedition depth'],[run.towns,'Towns unlocked'],
    [run.jobs,b.first?'Roadside quests':'Current chapter quests'],[b.bosses,'Boss kills'],[b.elites,'Elite kills'],
    [b.damage,'Damage dealt'],[b.biggest,'Biggest hit'],[b.crits,'Critical hits'],
    [b.reactions,'Reactions'],[b.blocked,'Damage absorbed'],[b.healing,'Health restored'],
    [b.vaults,'Dungeon bosses'],[b.treasures,'Caches opened'],[b.bestFight?Math.ceil(b.bestFight.duration)+'s':'—','Longest battle'],
    [b.gold,'Gold from combat'],[b.finds,'Items found'],[b.mythic,'Mythic finds']
  ]
  return '<div class="statTiles">'+cells.slice(0,b.partial?7:cells.length).map(([v,k])=>'<div><b>'+(typeof v==='number'?num(v):v)+'</b><small>'+k+'</small></div>').join('')+'</div>'+
    (b.partial?'<p>Some statistics were unavailable when this campaign began.</p>':'')+
    (b.first?'<p class="splitTime">Chapter I · '+time(b.first.seconds)+' &nbsp; / &nbsp; Chapter II · '+time(run.seconds-b.first.seconds)+'</p>':'')
}
export const memoryText=run=>'<p>'+run.lines.map(html).join(' ')+'</p>'
export function finale(g,btn) {
  const r=victory(g)
  const note=temporary(r.id)?'Guild storage is full or unavailable. Back up the campaign before leaving.':'Saved in the Heroes’ Guild on this device.'
  return `<article class="laurels">
    <div class="chapterEnding marches"></div>
    <div class="honour">Act I complete${r.mask?' · Ascension · '+trialName(r.mask):''}</div>
    ${r.hardClear?'<p><strong>Hardcore unlocked</strong> · Choose it in a new campaign for Hard combat with one life.</p>':r.hardcore?'<p><strong>Hardcore victory</strong> · You still have one life in free exploration.</p>':''}
    <h3>${html(r.heroes.map(h=>h.heroName).join(' & '))} returned home</h3>
    <p>${g.cycle>1?'Your original ending is preserved in Quests.':html(reunion(g))+' '+(g.voyage?.signal===1?'Ada rings the ferry bell three times.':'Ada flashes the lantern three times.')+' This time, Nell hears her sister call across the river before the boat comes into view.'}</p>
    <div class="champions">${r.heroes.map(badge).join('')}</div>
    <div class="actions">${btn('adventure','Keep adventuring',0,'goldbtn')}</div>
    <p>Keep this hero, gear and world for contracts and expeditions. The Guild keeps your original victory.</p>
    ${r.mask===7?'<p>Triple Ascension cleared · Next goal — complete a maximum-depth expedition with all guards active.</p>':''}
    <h4>The journey</h4>${memoryText(r)}
    ${breakdown(r)}
    <div class="nextAct"><b>Act II</b><span>Coming soon</span></div>
    <p>${note} Ascension starts a new campaign with a new hero.</p>
    <div class="actions">${btn('backup','Backup')}${btn('guild','Heroes’ Guild')}${btn('mainMenu','Main menu')}${btn('ascend','Start Ascension')}${btn('adventure','Keep adventuring',0,'goldbtn')}</div>
  </article>`
}
export function ascensionOptions() {
  const runs=guild(), {wins,available}=guildProgress(runs)
  return (wins.has(7)?'<p>Triple Ascension cleared · Next goal — master every guard together at expedition depth 10.</p>':'')+'<p>Start Act I with a new level 1 hero and starter gear. Enemies hit harder from the start. At level 4 each guard cuts your damage by 40% until you counter it for a 4s advantage.</p><div class="modeCards">'+
    [1,2,4,3,5,6,7].map(m=>'<button class="entryBtn" data-menu="ascendMode" data-value="'+m+'" '+(available(m)?'':'disabled')+'><span><b>'+trialName(m)+(wins.has(m)?' ✓':'')+'</b><small>'+
      (available(m)?selections(m).map(t=>t.rule).join(' '):!runs.length?'Complete both chapters of Act I first.':m===7?'Win with each pair.':'Win both modes separately.')+'</small></span></button>').join('')+'</div>'
}

