import assert from 'node:assert/strict'
import * as G from './src/game.js'
import {entrance} from './entrance-fixture.mjs'
import * as C from './src/couriers.js'
import {stock,restock,home} from './src/town.js'
import {decision} from './src/decisions.js'
import {modes} from './src/participation.js'
import {outposts,discover} from './src/outposts.js'
import {memory,surface,seeded,gap} from './src/atlas.js'
import {placePin} from './src/scout.js'
import {towns} from './src/settlements.js'
Math.random=seeded(71)
const reload=g=>G.resumeCampaign(JSON.parse(JSON.stringify(g)))
function start(id){
 const g=G.fresh('ranger',441)
 if(id>2){g.phase='win';G.advance(g)}
 G.participate(g,'chill',modes.chill.settings)
 g.gear[0].stats={atk:500,hp:6000,def:100}
 g.pauses.levels=false
 g.gold=10000
 return g
}
function enter(g,id){
 const site=[...outposts(surface(g)).values()].find(q=>q.id===id)
 G.start(g,site.area)
 g.enemies=[];g.wild=[]
 g.hero.x=site.x;g.hero.z=site.z
 g.phase='walk'
 g.explore.goal=null;g.explore.path=[]
 const v=discover(g,surface(g),memory(g))||memory(g).outpost
 assert(v&&v.id===id)
 return v
}
function until(g,event){
 for(let k=0;k<8000;k++){
   if(g.parley===event&&decision(g)==='offer')return
   const q=decision(g)
   if(q==='offer'&&g.site!=='village')G.decide(g,false)
   else if(q==='door')G.door(g,false)
   else if(q==='stop')G.leave(g)
   else if(!G.playStep(g,.025))break
 }
 const v=memory(g)?.outpost
 throw Error(JSON.stringify({event,decision:decision(g),got:g.parley,phase:g.phase,site:g.site,hero:[g.hero.x,g.hero.z],goal:g.explore.goal?.label,area:g.area,id:v?.id,route:v?.tour,roads:g.roads,log:g.log[0]?.msg}))
}
for(const path of ['guard','trade'])for(const [id,s] of C.routes.entries()){
 let g=start(id),v=enter(g,id)
 // v0.51 saves with the three original quests already completed.
 v.stage=3;v.water=true
 assert(placePin(g,v.points[0]))
 until(g,'vote')
 g=reload(g)
 assert(C.scene(g,memory(g).outpost)[2]===s.ask)
 G.decide(g,false)
 assert(!g.roads)
 delete memory(g).outpost.tour
 assert(placePin(g,memory(g).outpost.points[0]))
 until(g,'vote')
 G.decide(g,true,path)
 g=reload(g)
 assert.equal(g.roads[id].path,path)
 assert.equal(C.watchReady(g,memory(g).outpost),path==='guard')
 const target=enter(g,s.to)
 target.tour=2
 until(g,'guest')
 assert.equal(C.scene(g,target)[0],s.name)
 G.decide(g,false)
 g=reload(g)
 assert.equal(g.roads[id].step,'sent')
 assert(placePin(g,memory(g).outpost.points[2]))
 until(g,'guest')
 G.decide(g,true)
 g=reload(g)
 assert.equal(g.roads[id].step,path==='guard'?'hunt':'deliver')
 if(path==='guard')assert(g.wild.some(e=>e.courier===id&&e.title===s.foe))
 until(g,'report')
 assert.equal(g.roads[id].step,'settled')
 const gold=g.gold
 g=reload(g)
 G.decide(g,true)
 assert.equal(g.gold,gold)
 assert(gap(g.hero,memory(g).outpost.points[2])<1)
 g.town={id:towns[id%3].id,at:'shop'}
 const port=home(g)
 assert.equal(C.homePort(g,id),port.name)
 let items=stock(g)
 assert.equal(items.some(it=>it?.name===s.item),path==='trade')
 if(path==='trade'){
   const i=items.findIndex(it=>it?.name===s.item)
   assert(G.buy(g,i))
   g=reload(g)
   assert.equal(stock(g)[i],null)
   restock(g)
   assert.equal(stock(g).filter(it=>it?.name===s.item).length,1)
 }
 const old=g.ore||0
 assert(C.thank(g,id,path==='guard'?'tools':'ore'))
 g=reload(g)
 assert.equal(g.ore||0,old+(path==='guard'?0:3))
 const before=g.gold
 restock(g)
 assert.equal(before-g.gold,path==='guard'?5:15)
 assert(!C.thank(g,id,'gems'))
 assert.equal(C.bond(g.roads[id]),'Friend')
 console.log('PASS',path,s.name,'return, gift, market')
}
{
 let g=start(0),v=enter(g,0)
 v.stage=3;v.tour=0
 until(g,'vote')
 G.setIdle(g,true)
 for(let i=0;i<180&&!g.roads?.[0];i++)G.playStep(g,.025)
 assert(g.roads?.[0])
 const before=JSON.stringify(g.roads)
 g.phase='win';G.advance(g)
 assert.equal(JSON.stringify(g.roads),before)
 console.log('PASS Idle decision and campaign memory')
}
for(const completed of [false,true]){
 const g=start(3)
 G.start(g,8)
 g.roads={3:{id:3,path:'guard',step:completed?'settled':'sent'}}
 g.wild=[]
 entrance(g,'dungeon')
 G.door(g,true)
 assert.equal(g.deep.tale,17)
 assert.equal(g.wild.filter(e=>e.pack==='under-den').length,completed?1:2)
 assert(g.wild.some(e=>e.boss))
}
console.log('PASS changed Crown Below patrol, boss preserved')
{
 let g=start(1)
 const source=enter(g,1)
 g.roads={1:{id:1,path:'guard',step:'sent'}}
 source.stage=3;source.water=true
 g.kit=0
 assert(placePin(g,source.points[2]))
 for(let j=0;j<900&&!g.kit;j++)G.playStep(g,.025)
 assert.equal(g.kit,3)
 assert(!C.watchReady(g,source))
 g=reload(g)
 g.seconds+=91
 assert(C.watchReady(g,memory(g).outpost))
 console.log('PASS active watch pump, cooldown and reload')
}

