import {delveDemand,delvePressure} from './delve-balance.js'
import { tiers,suggestedTier } from './frontier.js'
import { balance } from './paths.js'
export function training(g,traits){
 const skills=g.points||0,passives=Math.max(0,balance(g))
 const picks=traits.filter(([lv],i)=>g.level>=lv && (g.traits?.[i]??-1)<0).length
 return {skills,picks,passives,total:skills+passives+picks}
}
export const pointLabel=(n,type)=>n+' '+type+' point'+(n===1?'':'s')
import { floorPower,undergroundPower } from './labyrinth.js'
import { gain } from './loot.js'
import { school, capstone } from './legacies.js'
import { policies } from './atlas.js'
import { instincts } from './instinct.js'
import { strength } from './pressure.js'
import { huntReady } from './crafting.js'

// A rough comparison of damage dealt before health runs out. Use current
// party equipment, healing reserves and the region, without rolling a room.
export function entranceRank(g,kind=g.site,floor=1) {
  const zone=undergroundPower(g), depth=floorPower(floor)
  const [,health,damage]=tiers[g.difficulty||0]
  const demand=delveDemand(g,kind,zone,depth,health*damage)
  let readiness=strength(g)*(.56+.44*g.hero.hp/g.hero.max)*(g.kit?1:.85)
  const pressure=delvePressure(g,kind)
  if(pressure && (g.cycle || g.area>=2)){
    // A glass cannon can have excellent total strength but still lose most
    // of its health to the first volley. Estimate the opening hit separately.
    const s=g.stats
    const resistance=((s.fireRes||0)+(s.stormRes||0)+(s.frostRes||0))/300
    const posture=[1.18,.88,1][g.stance]||1
    const impact=10.6*damage*zone.damage*depth.damage*pressure.impact
    const hit=impact*(1-s.block)*posture*(1-resistance)
    const sustain=(g.threshold&&g.kit?1:.85)
    const reserve=(.35*g.hero.max+.65*g.hero.hp)*sustain/Math.max(1,hit)
    const attack=Math.max(.67,Math.min(1.15,(readiness/demand)**.17))
    const margin=reserve*attack
    return margin>6.5?'Easy':margin>4?'Medium':'Challenging'
  }
  const ratio=readiness/demand
  return ratio>1.64?'Easy':ratio>.80?'Medium':'Challenging'
}

export function travelButtons(g,root,picking) {
  const mode = [g.policy,g.instinct,!!g.town,picking].join('/')
  if(root.dataset.mode===mode)return
  root.dataset.mode=mode
  const list=picking?instincts.map(([name])=>name):policies
  root.classList.toggle('picking',picking)
  root.innerHTML=list.map((s,i)=>'<button data-act="'+(picking?'fieldInstinct':'fieldTravel')+'" data-id="'+i+'" aria-pressed="'+(picking?i===(g.instinct||0):g.policy===i)+'" title="'+(picking?instincts[i][1]:s)+'">'+s+'</button>').join('')
}

let cached='', hasUpgrade=false, owner
export function reminders(g,root,traits,force){
 const stamp=[g.seq,g.idle,g.bag.length,g.level,g.archetype,g.gold,g.gems,g.kills,g.stats.atk,g.stats.hp].join('/')
 if (force||owner!==g||stamp!==cached) {
   owner=g;cached=stamp
   hasUpgrade=!g.idle && [g].some(member=>
     member && g.bag.some(it=>gain(member,it)>.001))
 }
 const list=[]
 if(!g.idle){
   const {skills,passives,picks}=training(g,traits)
   if(skills)list.push(['reviewSkills',pointLabel(skills,'skill')])
   if(passives)list.push(['passives',pointLabel(passives,'passive')])
   if(g.level>=5&&!school(g))list.push(['mastery','Choose mastery'])
   else if(g.level>=9&&!capstone(g))list.push(['mastery','Choose capstone'])
   if(picks)list.push(['traits','Choose trait'])
   if(huntReady(g)&&!g.learnedHunt&&!g.hunt)list.push(['hunt','New · Loot hunt'])
   const first=g.firstLight
   const teachingGear=first?.introduced && !first.quiet && !first.compared && g.level===1 &&
      g.bag.some(it=>it.origin==='First find') && (first.tips.signet==null || first.tips.signet+8>g.seconds)
   if(hasUpgrade&&!teachingGear)list.push(['gearPicks','Gear upgrade'])
 }
 const suggestion=suggestedTier(g)
 if(suggestion)list.push(['realm','Try '+suggestion])
 // Show all choices while paused. While travelling, keep the most
 // actionable one within a single click and tuck the others underneath.
 const compact = list.length > 2 && !g.userPaused
 const key=JSON.stringify([compact,list])
 if(root.dataset.key===key)return
 root.dataset.key=key
 root.hidden=!list.length
 const expanded=root.querySelector('details')?.open
 const button=([act,label,id=0])=>'<button class="plate" data-act="'+act+'" data-id="'+id+'"><b>+</b> '+label+'</button>'
 root.innerHTML=compact ? button(list[0])+
   '<details class="moreChoices"'+(expanded?' open':'')+'><summary>'+(list.length-1)+' more</summary><div>'+
   list.slice(1).map(button).join('')+'</div></details>' : list.map(button).join('')
}

