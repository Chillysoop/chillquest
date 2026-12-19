import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import * as G from './src/game.js'
import {requestTown} from './src/town.js'
import {entrance} from './entrance-fixture.mjs'
import {start} from './active68.mjs'
import {seeded} from './src/atlas.js'
import {expeditionId,depthBudget} from './src/expeditions.js'
import {idlePosting} from './src/contracts.js'
import {expeditionFollowUp} from './src/frontier.js'
import {snapshot} from './src/save-size.js'
import {packCampaign,unpackCampaign} from './src/backup.js'
Math.random=seeded(441)
const save=g=>G.resumeCampaign(JSON.parse(JSON.stringify(snapshot(g,1))))
function atDoor(area=8,post=true,idle=false){
 const g=start(441,false,idle?'idle':'chill')
 g.cycle=1;G.start(g,area);g.high=8;g.contractsOpen=true
 g.bestDepth=10;g.expeditionWins=[1,1,1];g.level=30
 g.homeId='hearthmere';g.settlements.hearthmere.unlocked=true
 if(post){g.phase='win';assert(G.continueAdventure(g))}
 entrance(g)
 return g
}
function enter(g,depth,danger){
 g.expeditionPlan={danger,depth,family:0}
 assert(G.startContract(g,expeditionId))
 return g.wild.find(e=>e.id===g.deep.bossId)
}
const first=atDoor(0),last=atDoor(),campaign=atDoor(0,false)
const a=enter(first,10,3),b=enter(last,10,3),c=enter(campaign,10,3)
assert.equal(a.max,b.max)
assert.equal(a.dmg,b.dmg)
assert(c.max<a.max)
assert.equal(c.volley,undefined)
assert.equal(campaign.contract.expedition.bonus,undefined)
assert.equal(depthBudget(campaign,{depth:10}).life,1.27**9)
const original=save(first)
assert.deepEqual(original.contract.expedition,first.contract.expedition)
assert.equal(original.wild.find(e=>e.id===a.id).max,a.max)
for(let d=0;d<4;d++){
 let prior=0
 for(let depth=1;depth<=10;depth++){
   const g=atDoor(),e=enter(g,depth,d)
   assert(e.max>prior);prior=e.max
   assert.equal(g.contract.expedition.bonus,Math.floor(depth/3))
   assert.equal(!!g.contract.expedition.drought,d===2)
   const start=g.fronts.length
   e.breach=1;expeditionFollowUp(g,e,g.hero);assert.equal(g.fronts.length,start)
   e.breach=0;expeditionFollowUp(g,e,g.hero)
   assert.equal(g.fronts.length,start+(depth>=4?1:0))
   if(depth>=4){
     const cue=g.fronts.at(-1)
     assert(cue.t>=1 && cue.owner===e.id && cue.element===['storm','fire','frost','storm'][d])
   }
 }
}
console.log('PASS location parity, campaign isolation, all depths, reward modifiers, interrupted and timed warnings')
{
 const g=atDoor(0,true,true)
 g.contractRisk=1;g.contractMode='expedition'
 g.expeditionPlan={danger:0,depth:4}
 assert.equal(idlePosting(g),undefined)
 assert(!G.startContract(g,expeditionId))
 g.expeditionPlan.depth=1
 assert.equal(idlePosting(g),expeditionId)
 assert(G.startContract(g,expeditionId))
 G.finishContract(g)
 entrance(g)
 assert.equal(idlePosting(g),undefined)
 assert(requestTown(g,{what:'supply'}))
 entrance(g)
 assert.equal(idlePosting(g),expeditionId)
 const old=atDoor(0,false,true)
 old.lastContract=old.cycle
 assert(requestTown(old,{what:'supply'}))
 assert.equal(old.lastContract,old.cycle)
 console.log('PASS Idle risk ceiling and postgame-only town reset')
}
if(process.argv[2]){
 const old=await import(pathToFileURL(resolve(process.argv[2],'src/game.js')))
 function winner(){
   const g=G.resumeCampaign(JSON.parse(readFileSync('../tmp/winner72-ranger.json')))
   assert(G.continueAdventure(g))
   G.quickIdle(g)
   g.bestDepth=10;g.expeditionWins=[1,1,1];g.hero.hp=g.hero.max
   entrance(g)
   return g
 }
 const v=winner()
 v.expeditionPlan={danger:2,depth:7,family:0}
 assert(old.startContract(v,expeditionId))
 const og=v.wild.find(e=>e.id===v.deep.bossId)
 const again=save(v)
 assert(!again.contract.expedition.drought && !again.contract.expedition.bonus)
 assert.equal(again.wild.find(e=>e.id===og.id).max,og.max)
 const clear=g=>{
   for(let i=0;i<16000 && !g.contract.paid && g.phase!=='dead';i++)G.step(g,.025)
   assert(g.contract.paid)
   return [...g.bag,...g.overflow,...g.gear].find(it=>it.name===g.contract.item)
 }
 assert.equal(clear(again).tier,21)
 for(const danger of [0,2,3]){
   let g=winner()
   const e=enter(g,9,danger)
   for(let j=0;j<4400 && !g.enemies.some(u=>u.id===e.id);j++)G.step(g,.025)
   assert(g.enemies.some(u=>u.id===e.id))
   g=unpackCampaign(packCampaign(save(g)))
   assert(g.contract.expedition.depth===9)
   g.expeditionPlan.depth=1
   const it=clear(g)
   assert.equal(it.tier,[23,0,24,25][danger])
   assert.equal(g.contract.expedition.depth,9)
 }
 console.log('PASS previous active expedition to payout, new mid-battle reload, backup, payout tier and frozen plan')
}
