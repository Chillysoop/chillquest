// Hidden-tab work belongs only to a running Idle session. Never infer it
// from savedAt (a full reload, closed tab or duplicated slot).
import { ended } from './difficulty.js'
import {pinReason} from './wishlist.js'
const worn=g=>g.gear.filter(it=>!it.empty)
export function catchupProgress(g){
  const j=jobs.get(g)
  return j ? j.ticks/(j.ticks+j.left) : 1
}
export function noteContest(g,text){
  jobs.get(g)?.milestones.push(text)
}
export function noteRetreat(g){
  const job=jobs.get(g)
  if(job)job.retreats++
}
const jobs=new WeakMap()
const guardians=g=>Object.values(g.atlas).filter(d=>d.guardian).length
export function startAway(g,ms){
  if(ended(g) || !g.idle || g.phase==='win'|| g.awayReview || jobs.has(g))return false
  const left=Math.min(72000,Math.floor(ms*g.speed/25))
  if(!(left>0))return false
  jobs.set(g,{left,ticks:0,level:g.level,kills:g.kills,gold:g.gold,downs:g.downs,
    milestones:[],high:g.high,guardians:guardians(g),castle:!!g.castle,held:[],retreats:0,
    worn:new Map(worn(g).map(it=>[it.id,it.rank||0]))})
  return true
}
// Give the player first refusal on spare drops. Never interfere with
// immediate upgrades or locks chosen by the player.
export function holdSpare(g,it){
  const job=jobs.get(g)
  if(!job||it.locked)return
  it.locked=true
  job.held.push(it)
  // Prioritize pinned effects, then hunt rewards, then other usable gear.
  const rank=i=>pinReason(g,i)?3:i.hunted?2:(!i.requires||i.requires===g.archetype)?1:0
  job.held.sort((a,b)=>rank(b)-rank(a)||b.quality-a.quality || b.tier-a.tier)
  if(job.held.length>3)delete job.held.pop().locked
}
export function heldFinds(g){
  const pack=g.bag.concat(g.overflow,g.storage||[])
  return (g.awayReview?.picks||[]).map(id=>pack.find(i=>i.id===id)).filter(Boolean)
}
export function finishAway(g){
  const job=jobs.get(g)
  if(!job)return
  jobs.delete(g)
  for(const it of job.held)delete it.locked
  if(ended(g))return
  // Compare final gear by identity, so a lead change or temporary swap
  // cannot turn into a list of spurious upgrades.
  const equipped=worn(g).filter(it=>!job.worn.has(it.id)||job.worn.get(it.id)<(it.rank||0)).map(it=>it.id)
  if(!job.milestones.length && !job.retreats && !equipped.length && !job.stop && job.ticks<400 && !job.held.length && job.level===g.level && g.phase!=='win' && job.downs===g.downs)return
  g.awayReview={milestones:job.milestones,equipped,retreats:job.retreats,seconds:Math.round(job.ticks/40),kills:g.kills-job.kills,levels:g.level-job.level,
    gold:g.gold-job.gold,downs:g.downs-job.downs,stop:job.stop||null,picks:job.held.map(it=>it.id)}
}
export function advanceAway(g,step,budget=Infinity){
  const job=jobs.get(g)
  if(!job)return false
  while(job.left>0){
    if(budget--<=0)return true
    if(!step(g,.025))break
    job.left--
    job.ticks++
    if(ended(g))break
    while(job.high<g.high)job.milestones.push('Reached district '+(++job.high+1))
    if(!job.castle && g.castle){job.castle=true;job.milestones.push('Entered the final challenge')}
    if(job.ticks%40===0 || g.phase==='win'){
      const cleared=guardians(g)
      while(job.guardians<cleared)job.milestones.push('Guardian defeated · '+(++job.guardians))
    }
    if(g.phase==='win'){job.stop='complete';break}
  }
  finishAway(g)
  return false
}
