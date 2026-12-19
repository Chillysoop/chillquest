import * as G from './src/game.js'
import assert from 'node:assert/strict'
import {seeded} from './src/atlas.js'
import {setOrders} from './src/squad.js'
import {learn} from './src/skills.js'
import {callings} from './src/callings.js'
Math.random=seeded(851)
for(const [i,name] of callings.entries()){
 let g=G.fresh(callings[(i+1)%4],441)
 g.level=16;g.points=15;g.phase='win';G.advance(g)
 assert(G.recruit(g,name))
 assert(setOrders(g,0,{opener:7,reply:5}))
 for(const w of G.party(g)){
   for(const id of [5,6,7])assert(learn(w,id,0))
   G.recalc(w)
 }
 const e=g.wild[0];g.wild=[];g.phase='fight'
 g.enemies=[Object.assign(e,{kind:'bone',hp:20000,max:20000,originX:g.hero.x+1,originZ:g.hero.z,x:g.hero.x+1,z:g.hero.z,boss:true,cd:100,special:500,interval:10,speed:0})]
 g.partner.hero.x=g.hero.x+1;g.partner.hero.z=g.hero.z+1
 for(let t=0;t<100;t++){
   G.step(g,.025)
   if(t===35)g=G.resumeCampaign(JSON.parse(JSON.stringify(g)))
 }
 assert(g.enemies[0].hp<20000)
 for(const w of G.party(g)){
   assert(w.cds.slice(5).every(cd=>cd>0),name+': '+w.archetype+': '+w.cds)
 }
 console.log('PASS',name,'companion skills and combat reload')
}
