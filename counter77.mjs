import assert from 'node:assert/strict'
import {alertText} from './src/combat-feedback.js'
import {warnings} from './src/combat-ink.js'
import * as G from './src/game.js'
import {seeded} from './src/atlas.js'
import {entrance} from './entrance-fixture.mjs'
import {counters,resolveCounter,markThreat,captainCast,captainStyle} from './src/duels.js'
import {embody,bossCast,bosses,bossHit} from './src/bosses.js'
import {expeditionFollowUp,patterns} from './src/frontier.js'
import {response,defenseLine} from './src/boss-guide.js'
import {roadCast} from './src/final-road.js'
import {sweep,thinkMovement,eliteWind,promote,exposed} from './src/mobility.js'
import {matches} from './src/sequences.js'
import {focus} from './src/tactics.js'
import {snapshot} from './src/save-size.js'
import {writeFileSync} from 'node:fs'
Math.random=seeded(441)
const g=G.fresh('vanguard',441)
g.level=12
g.difficulty=1
G.start(g,3)
g.wild=[]
entrance(g)
G.door(g,true)
const leader=g.wild.find(u=>u.id===g.deep.bossId)
g.wild=g.wild.filter(u=>u.pack===leader.pack)
Object.assign(g.hero,{x:leader.x-1.9,z:leader.z})
G.step(g,.025)
assert.equal(g.phase,'fight')
const clone=()=>G.resumeCampaign(JSON.parse(JSON.stringify(snapshot(g,1))))
const h=g.hero
const shapes=new Set(),hits=new Set(),zones=new Set()
assert.deepEqual(Object.keys(counters).sort(),Object.keys(bosses).sort())
for(const [key,b] of Object.entries(bosses)){
 const e={...leader,hp:200,max:200,dmg:10,breach:0,previous:'fire',bleeds:{hero:[{}]},venoms:{hero:[{}]},chill:2,seal:{time:2}}
 embody(e,key)
 const state={...g,enemies:[e],fronts:[],hero:{...h}}
 let won=false
 const seq=[]
 for(const [i,stage] of b.stages.entries()){
  e.stage=i+1;e.beat=0
  for(const move of stage.seq){
   e.breach=0
   const w=e.wind=bossCast(state,e,h,sweep)
   seq.push([w.move,w.inner,w.effect,w.r,w.rest])
   assert.equal(w.signature,move)
   const near={...h,x:e.x+1,z:e.z},far={...h,x:e.x+6,z:e.z}
   state.hero={...h}
   state.fronts=[]
   expeditionFollowUp(state,e,state.hero)
   assert.equal(state.fronts.length,1,key)
   const p=state.fronts[0]
   assert(p.owner===e.id&&p.t>0&&Number.isFinite(p.x+p.z+p.r))
   zones.add(p.type)
   if(w.inner)bossHit(state,e,e.previous==='fire'?'frost':'fire',false,false)
   w.warded=true
   w.threatened=true
   for(const hero of [near,far]){
     state.hero=hero
     const impact={wind:w,hit:[]}
     if(resolveCounter(state,e,impact)){
       assert.equal(e.breach,1.35)
       assert(!resolveCounter(state,e,impact))
       assert(matches(state,e,'breach'))
       assert.equal(defenseLine(state,e)[0],'open')
       hits.add(key)
       won=true
     }
   }
  }
 }
 assert(won,key+' lacks a working counter')
 shapes.add(JSON.stringify(seq))
}
assert.equal(shapes.size,22)
assert.equal(zones.size>=22,true)
const routes=new Set()
for(const cycle of [0,1])for(const area of [0,1,3,4,6,7]){
 const state={...g,area,cycle,deep:null}
 const e={x:h.x+2,z:h.z,side:true,boss:true,pack:120,hp:100,max:100,kind:'stone'}
 promote(state,e)
 const style=captainStyle(state,e)
 assert.equal(style[3],e.affix)
 const first=captainCast(state,e,h,sweep,eliteWind(state,e,h))
 assert(!first.final)
 const second=captainCast(state,e,h,sweep)
 assert(second.final && first.type!==second.type)
 assert.equal(captainCast(state,e,h,sweep).type,first.type)
 routes.add(style.slice(3).join('/'))
}
assert.equal(routes.size,12)
const formations=new Set()
for(const cycle of [0,1])for(const area of [2,5,8]){
 const e={kind:'warden',hp:50,max:100,march:cycle?1+Math.floor(area/3):0,x:h.x-3,z:h.z}
 const a={...g,area,cycle,fronts:[]}
 patterns(a,e,h,.025,()=>{})
 formations.add(JSON.stringify(a.fronts.map(p=>[p.r,p.inner,p.t])))
}
assert.equal(formations.size,6)
for(const marshal of [1,2,3]){
 const e={...leader,marshal,volley:0}
 const pair=Array.from({length:4},()=>roadCast(e,h,g).type)
 assert(pair[0]!==pair[1]&&pair[0]===pair[2]&&pair[1]===pair[3])
}
console.log('PASS distinct boss rotations, counters, follow-ups, captains, guardian formations and commander beats')
const state=clone()
state.manual=true
const b=state.enemies.find(u=>u.boss)
state.hero.forceCD=0
state.plans[state.tactic].force='pull'
b.wind=bossCast(state,b,state.hero,sweep)
b.wind.t=b.wind.max*.6
G.selectTarget(state,b.id)
assert(response(state,b,b).ready)
assert(!response(state,b,null).ready)
assert(!response(state,{...b,kind:'warden'},b).ready)
assert(!response({...state,hero:{...state.hero,forceCD:3}},b,b).ready)
b.braced=.2
assert(!response(state,b,b).ready)
b.braced=0
if(process.env.COUNTER_SCENE)writeFileSync(process.env.COUNTER_SCENE,JSON.stringify(snapshot(state,5)))
assert.equal(G.maneuver(state,'force'),'')
assert(!b.wind && b.breach>=2.4)
assert(bossHit(state,b,null)>=1.35)
const resumed=G.resumeCampaign(JSON.parse(JSON.stringify(snapshot(state,6))))
assert.equal(resumed.enemies.find(e=>e.id===b.id).breach,b.breach)
const auto=clone(),boss=auto.enemies.find(e=>e.boss)
auto.hero.forceCD=0
auto.manual=false
Object.assign(auto.plans[auto.tactic],{force:'pull',forceWhen:'counter',priority:'breach'})
boss.wind={type:'Test',t:.4,max:1,r:1,x:h.x+20,z:h.z}
assert(thinkMovement(auto,boss,null,null))
assert(!boss.wind && boss.breach>0)
const gate={...boss,kind:'warden',chillGate:2,bossKey:null,breach:0,openUntil:auto.seconds+2}
assert(exposed(gate,auto) && matches(auto,gate,'breach'))
assert.equal(focus(auto,[{...gate,openUntil:0,x:auto.hero.x},gate]),gate)
auto.seconds+=3
assert(!matches(auto,gate,'breach'))
const hit={bossKey:'jaw',hp:1,wind:{from:{x:h.x,z:h.z},x:h.x+3,z:h.z,r:1}}
markThreat(g,hit)
assert(hit.wind.threatened)
assert(!resolveCounter(g,hit,{wind:hit.wind,hit:['ally']}))
assert(resolveCounter(g,hit,{wind:hit.wind,hit:[]}))
console.log('PASS manual and automated interrupts, controller prompts, save continuity, exposure priority and missed-charge checks')

const delayed={owner:1,type:'Late strike',surface:true,mult:1.5,t:.65,max:1.3,x:h.x,z:h.z,r:2}
assert(!alertText(h,delayed).includes('Active'))
let strokes=0
const canvas=new Proxy({stroke(){strokes++}},{get(t,k){return t[k]||(()=>{})}})
assert.equal(warnings(canvas,{hero:h,enemies:[],fronts:[delayed]},()=>[0,0],10,.5,1,false),delayed)
assert(strokes>=2)
console.log('PASS delayed primary warning remains visible inside its footprint')
