import {hardRun} from './difficulty.js'
import { schools } from './skills.js'
import { displayName } from './callings.js'
import { trialName } from './trials.js'

export function startBook(partial=false) {
  return {partial, vaults:0, treasures:0, bosses:0, elites:0, gold:0, finds:0, mythic:0, reactions:0, crits:0,
    healing:0, blocked:0, damage:0, biggest:0, first:null, hits:[{},{}], near:null}
}
export function book(g) {
  return ((g.root||g).chronicle ??= startBook(true))
}
export function struck(g,e,n,source,crit,reactions) {
  const b=book(g)
  b.damage+=Math.min(n,e.hp)
  if(crit)b.crits++
  b.reactions+=reactions
  if(n>b.biggest) {
    b.biggest=n
    b.striker=g.heroName
  }
  if(source!=null){
    const counts=b.hits[g.root?1:0]
    counts[source]=(counts[source]||0)+1
  }
}
export function recordChapter(g) {
  const b=book(g)
  b.first={hero:g.heroName,kills:g.kills,seconds:g.seconds,level:g.level,quests:g.quests.filter(q=>q==='done').length}
}
const clone=x=>JSON.parse(JSON.stringify(x))
const member = (g,owner,i) => {
  const hits=g.chronicle?.hits?.[i]||{}
  const move=Object.keys(hits).filter(k=>+k>0).sort((a,b)=>hits[b]-hits[a])[0]
  const {heroName,archetype,appearance,gear,slots,build,traits,specs,passives,discipline,weaponArt,supportArt,plans,tactic,loadouts}=owner
  return {heroName:heroName||'Rowan',archetype,appearance,gear,slots,build,traits,specs,passives,discipline,weaponArt,supportArt,plans,tactic,loadouts,
    signature:move && schools(owner)[move]?.name, count:hits[move],level:g.level}
}
export {campaignEnd as complete} from './campaign.js'
import {campaignEnd as complete, progressRows} from './campaign.js'
export function victory(g) {
  const heroes=[member(g,g,0)]
  const b=g.chronicle || startBook(true)
  const summary=progressRows(g)
  const r={id:g.runId||[g.worldSeed,g.archetype,g.heroName,g.kills,Math.floor(g.seconds)].join('.'),
    hardClear:complete(g)&&hardRun(g), hardcore:!!g.hardcore,
    title:g.campaignName || 'Act I', mode:g.mode,difficulty:g.difficulty||0, mask:g.ascension||0, heroes,
    stats:b, kills:g.kills,downs:g.downs,seconds:g.seconds,level:g.level,
    depth:g.bestDepth||0, contracts:g.contractWins||0,
    chapters:summary.map(({id,districts,quests,ports})=>({id,districts,quests,ports})),
    jobs:summary.reduce((total,c)=>total+c.quests,0)+(g.journey?0:b.first?.quests||0),
    towns:Object.values(g.settlements).filter(v=>v.unlocked).length,
    trialDepths:g.trialDepths||{}, worldSeed:g.worldSeed}
  const h=heroes[0],main=h
  const lines=[]
  if(b.first)lines.push((b.first.hero||h.heroName)+' reached the crossing at level '+b.first.level+'.')
  else lines.push(h.heroName+' finished Act I.')
  if(main.signature)lines.push(main.heroName+' relied on '+main.signature+', landing '+main.count.toLocaleString('en-US')+' hits.')
  if(b.bestFight)lines.push('The longest battle lasted '+Math.ceil(b.bestFight.duration)+' seconds in '+b.bestFight.place+'.')
  if(b.treasures>=3 && b.treasures>b.vaults)lines.push('Along the way, you uncovered '+b.treasures+' hidden caches.')
  else if(b.vaults>1)lines.push('You brought down '+b.vaults+' dungeon bosses.')
  if(b.near?.name)lines.push(b.near.name+' took a hit that left just '+b.near.hp+' HP in '+b.near.area+'.')
  else if (!g.downs)lines.push('You reached the end without a single defeat.')
  else lines.push('After '+g.downs+' defeat'+(g.downs===1?'':'s')+', '+h.heroName+' still made it to the summit.')
  if(b.firstMythic)lines.push('The first Mythic find was '+b.firstMythic+'.')
  if(g.ascension)lines.push('This run earned the guild an Ascension victory in '+trialName(g.ascension)+'.')
  r.lines=lines
  return clone(r)
}

import {encodeSlot,decodeSlot} from './slot-codec.js'
const key='chillquest.heroes.v1'
let guests=[]
export function guild() {
  let saved=[]
  try {
    const entries=decodeSlot(localStorage.getItem(key)||'[]')
    if(Array.isArray(entries))saved=entries.filter(r=>r?.heroes?.length && r.stats && Array.isArray(r.lines))
  } catch {}
  return [...guests.filter(a=>!saved.some(r=>r.id===a.id)),...saved]
}
export const hardcoreUnlocked=()=>guild().some(r=>r.hardClear===true || r.hardcore===true)
export function register(g) {
  const saved=g.postgame
  if(!complete(g)&&!saved?.heroes?.length)return false
  const all=guild()
  const prior=all.find(r=>r.id===(saved?.id||g.runId))
  // A legacy Guild entry can inherit the win from the matching campaign.
  // Never re-evaluate a recorded win using the current postgame tier.
  const earned=saved?saved.hardClear===true:hardRun(g)
  const upgrade=prior && prior.hardClear==null && earned
  if(prior && !guests.length && !upgrade)return true
  const record=upgrade?{...prior,hardClear:true}:prior||saved||victory(g)
  const next=prior?all.map(r=>r.id===record.id?record:r):[record,...all]
  try {
    localStorage.setItem(key,encodeSlot(next))
    guests=[]
    return true
  } catch {
    if(!guests.some(r=>r.id===record.id))guests.unshift(record)
    return false
  }
}
export const temporary = id => guests.some(r=>r.id===id)
export function guildProgress(runs) {
  const wins=new Set(runs.map(r=>r.mask))
  const records={}
  for(const r of runs)for(let i=1;i<=7;i++)
    if(r.trialDepths?.[i])records[i]=Math.max(records[i]||0,r.trialDepths[i])
  const available=mask=> runs.length>0 && [1,2,4,3,5,6,7].includes(mask) &&
    (mask===7 ? [3,5,6].every(m=>wins.has(m)) : [1,2,4].includes(mask) || [1,2,4].every(bit=>!(mask&bit)||wins.has(bit)))
  return {records,wins,available}
}

