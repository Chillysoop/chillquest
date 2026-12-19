import assert from 'node:assert/strict'
import * as G from './src/game.js'
import * as T from './src/town.js'
import {gain} from './src/loot.js'
import {seeded} from './src/atlas.js'
import {route,along} from './src/road.js'
import {prepare,fallback} from './src/pressure.js'
import {startAway,advanceAway,holdSpare,heldFinds,catchupProgress} from './src/away.js'
Math.random=seeded(80)
const reload=g=>G.resumeCampaign(JSON.parse(JSON.stringify(g)))
const fresh=()=>G.fresh('vanguard',441)
const make=(g,slot,stats)=>({...G.item(g,slot,0,1),slot,stats,requires:null})
for(const source of ['bag','overflow','storage']){
 const g=fresh()
 g.cycle=1
 g.bag=[]
 g.gear[1]=make(g,1,{atk:22})
 G.recalc(g)
 const it=make(g,1,{atk:40})
 const lead=g.gear[1]
 assert(gain(g,it)>0)
 g[source].push(it)
 assert(!G.dressIdle(g))
 G.setIdle(g,true)
 if(source==='storage'){
   assert.equal(g.gear[1],lead)
   assert(!G.dressIdle(g,true))
   g.town={at:'stash'}
   assert(G.dressIdle(g,true))
 }
 assert.equal(g.gear[1],it)
 assert.equal(G.party(g).length,1)
 assert(!G.dressIdle(g,source==='storage'))
}
console.log('PASS solo allocation, overflow, chest proximity and stable recheck')
{
 const g=fresh()
 g.bag=[]
 G.setIdle(g,true)
 const locked=g.gear[2]=make(g,2,{hp:5})
 locked.locked=true
 const a=make(g,2,{atk:22}),b=make(g,2,{atk:32}),c=make(g,2,{atk:60})
 c.locked=true
 g.bag=[a,b,c]
 assert.equal(G.dressIdle(g),1)
 assert.equal(g.gear[10],b)
 assert.equal(g.gear[2],locked)
 assert(g.bag.includes(c))
 const before=make(g,1,{hp:70})
 g.gear[1]=before;G.recalc(g)
 const swap=make(g,1,{atk:120})
 g.phase='fight';g.hero.hp=21;g.bag=[swap]
 assert(gain(g,swap)>0)
 assert(!G.dressIdle(g))
 assert(g.recheckGear&&g.gear[1]===before&&g.hero.hp===21)
 G.step(g,.025)
 assert.equal(g.gear[1],swap)
 assert(!g.recheckGear)
}
console.log('PASS locked items, both rings and deferred HP loss')
function fight(){
 const g=fresh()
 G.setIdle(g,true);G.start(g,5)
 const b=g.wild.find(e=>e.boss)
 prepare(g,b)
 g.enemies=[b];g.wild=[];g.phase='fight'
 Object.assign(g.hero,{x:b.x,z:b.z,hp:Math.round(g.hero.max*.4)})
 Object.assign(b,{cd:.08,dmg:400,hp:2000,max:2000,range:4})
 Object.assign(g,{stance:1,threshold:50,kit:0,ward:0})
 const x=along(5,96)
 g.explore.track=[{x,z:route(x,5)}]
 return g
}
{
 const g=fight()
 assert(fallback(g))
 assert(!fallback(g))
 for(const overrides of [{manual:true},{policy:3},{ward:500},{kit:1},{castle:{}},{immunity:1}]){
    assert(!fallback(Object.assign(fight(),overrides)),JSON.stringify(overrides))
 }
 const late=fight()
 late.kit=1;late.potCD=.45
 assert(fallback(late))
 const explicit=fight()
 explicit.plans[explicit.tactic].sequence={retreat:20}
 assert(!fallback(explicit))
 const heal=fight()
 heal.build[3].known=true;heal.cds[3]=0
 heal.plans[heal.tactic].rules[3]='normal'
 assert(!fallback(heal))
 heal.plans[heal.tactic].rules[3]='off'
 assert(fallback(heal))
 const reserve=fight()
 reserve.enemies[0].boss=false; reserve.enemies[0].unbound=false
 reserve.kit=1;reserve.plans[reserve.tactic].sequence={reserve:1}
 assert(fallback(reserve))
 const away=fight()
 assert(startAway(away,11000))
 while(advanceAway(away,G.playStep,50)){}
 assert.equal(away.awayReview.retreats,1)
}
console.log('PASS near hit, recovery timing, combat restrictions, player rules and retreat summary')
{
 const g=fresh()
 Object.assign(g.settlements.hearthmere,{visits:1,unlocked:true})
 g.homeId='hearthmere'
 G.setIdle(g,true)
 g.reserve=g.gold=1000;g.kit=0;g.wild[0].dmg=80
 assert(T.danger(g))
 assert(!T.idleReason(g))
 assert(!g.townAI.threats.length)
 g.townAI.next=g.reserve=0
 assert.equal(T.idleReason(g).what,'risk')
}
console.log('PASS reserve-aware supply trips')
{
 const g=fresh()
 G.setIdle(g,true)
 g.lootPins=[{kind:'stat',key:'speed',label:'Haste'}]
 assert(startAway(g,12000))
 const pinned=make(g,1,{speed:1})
 pinned.rolls={speed:{value:1}}
 g.storage=[pinned];holdSpare(g,pinned)
 for(let i=0;i<5;i++){
  const it=make(g,2,{hp:1})
  it.quality=4;it.rolls={}
  g.bag.unshift(it);holdSpare(g,it)
 }
 const worn=make(g,0,{atk:50})
 g.gear[0]=worn
 assert(advanceAway(g,()=>true,100))
 assert(catchupProgress(g)>0&&catchupProgress(g)<1)
 assert(!advanceAway(g,()=>true))
 assert.deepEqual(g.awayReview.equipped,[worn.id])
 assert.equal(heldFinds(g)[0],pinned)
 assert(!pinned.locked)
 const after=reload(g)
 assert.equal(heldFinds(after)[0].id,pinned.id)
 assert.equal(heldFinds(after).length,3)
}
console.log('PASS pinned spare, storage, catch-up meter, final gear and reload')
