import assert from 'node:assert/strict'
import * as G from './src/game.js'
import {fork,branch,objective,trailPlan,signals} from './src/quests.js'
import {order,CLICK} from './src/scout.js'
import {seeded} from './src/atlas.js'
import {snapshot} from './src/save-size.js'
import {prepareCampaign,readCampaign} from './src/archive.js'
import {writeFileSync} from 'node:fs'
const resume=g=>G.resumeCampaign(readCampaign(prepareCampaign(1,snapshot(g,1),null)))
export function trailGame(cycle,area,kind='vanguard'){
 const g=G.fresh(kind,71)
 g.cycle=cycle; g.level=24;g.points=23
 G.start(g,area)
 g.gear[0].stats.atk+=210;g.gear[1].stats.def+=140
 G.recalc(g)
 g.hero.hp=g.hero.max
 g.wild=[]
 Object.assign(g.hero,fork(area))
 g.trail=g.hero.x
 g.phase='offer'
 g.site='quest'
 g.quests[area]='offered'
 return g
}
Math.random=seeded(352)
const results=new Set()
for(const cycle of [0,1])for(let a=0;a<9;a++)for(const mode of ['auto','orders']){
 let g=trailGame(cycle,a,mode==='auto'?'ranger':'vanguard')
 const plan=trailPlan(g)
 const save=(k)=>{if(process.env.SAMPLES)writeFileSync('../tmp/'+k+'95.json',JSON.stringify(snapshot(g,1)))}
 if(!cycle&&a===1)save('offer')
 G.decide(g,true)
 assert.equal(g.trip.plan,plan)
 if(mode==='orders')assert(order(g,branch(a,29)))
 let saw=new Set(),last='',count=0
 for(let i=0;i<6400&&g.trip;i++){
  if(g.trip.defending&&!saw.has('branchSignal'+g.trip.lit))save('defense')
  if(g.phase==='fight'){
    const e=g.enemies[0]
    if(e&&!saw.has('reload'+e.pack)){
      saw.add('reload'+e.pack)
      saw.add(e.pack)
      g=resume(g)
      assert(g?.trip)
      if(g.trip.defending)save('defense')
      if(g.trip.returning)save('escort')
    }
  }
  if(g.trip.rallied)results.add('rally')
  if(g.trip.caught)results.add('catch')
  if(plan==='chase'&&mode==='orders'&&saw.has('branchScout')&&!g.trip.rallied&&!g.trip.caught&&g.phase==='walk'){
    if(!count++)order(g,{x:g.hero.x,z:g.hero.z})
  }else if(g.policy===CLICK&&g.phase==='walk'&&!g.explore.pin)order(g,g.trip.returning?fork(a):branch(a,29))
  const label=objective(g)
  assert(!label.includes('undefined'))
  if(label!==last){last=label;g=resume(g)}
  const packs=g.wild.filter(e=>e.side)
  G.step(g,.025)
  for(const e of packs)if(!g.wild.includes(e))saw.add(e.pack)
 }
 assert.equal(g.quests[a],'done',JSON.stringify([cycle,a,mode,plan,g.trip,g.phase,g.hero.x,g.hero.z,g.explore.order,g.wild.map(e=>e.pack),g.enemies.map(e=>e.pack),[...saw]]))
 if(plan==='defend')assert(saw.has('branchSignal2')&&saw.has('branchSignal1'))
 if(plan==='escort')assert(saw.has('branchBack'))
 if(plan==='breach')assert(saw.has('branchWard'))
 assert(!g.wild.some(e=>e.side))
 assert.equal(g.site,'reward')
 console.log('PASS',cycle,a,mode,plan,[...saw].join(','))
}
assert(results.has('catch')&&results.has('rally'),[...results].join(','))
console.log('PASS all districts, both chase outcomes, movement orders and saves')
