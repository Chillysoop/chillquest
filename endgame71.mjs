import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {start} from './active68.mjs'
import * as G from './src/game.js'
import * as T from './src/town.js'
import {packCampaign,unpackCampaign} from './src/backup.js'
import {snapshot,unpack} from './src/save-size.js'
import {startAway,advanceAway,heldFinds,holdSpare} from './src/away.js'
import {canTier} from './src/frontier.js'
import {entrance} from './entrance-fixture.mjs'
import {expeditionId} from './src/expeditions.js'
import {seeded} from './src/atlas.js'
import {guild,register} from './src/chronicle.js'
import {writeSlot,readSlot} from './src/library.js'
const storage=new Map()
globalThis.localStorage={setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)}
Math.random=seeded(441)
for(const mode of ['active','chill'])assert(!startAway(start(441,false,mode),90000))
for(const speed of [.5,1,2,3]){
 const g=start(441,false,'idle');g.speed=speed
 for(const ms of [1250,60000,7200000]){
  let ticks=0
  assert(startAway(g,ms))
  assert(!startAway(g,ms))
  while(advanceAway(g,(_,dt)=>{ticks++;assert.equal(dt,.025);return true},155)){}
  assert.equal(ticks,Math.min(ms*speed/25,72000))
  if(ms>1250){assert.equal(g.awayReview.seconds,ticks/40);assert(!startAway(g,ms))}
  else assert(!g.awayReview)
  delete g.awayReview
 }
}
{
 const g=start(441,false,'idle')
 g.cycle=1
 assert(startAway(g,9999999))
 const items=[0,1,2,3,4].map(i=>({quality:i,id:i+99,locked:i===4}))
 for(const item of items){g.bag.push(item);holdSpare(g,item)}
 assert(!advanceAway(g,g=>{g.high=2;return true}))
 assert.deepEqual(g.awayReview.milestones,['Reached district 2','Reached district 3']);assert.equal(g.awayReview.seconds,1800)
 assert.deepEqual(heldFinds(g).map(x=>x.quality),[3,2,1])
 assert.deepEqual(items.map(i=>!!i.locked),[false,false,false,false,true])
}
console.log('PASS exclusion, clock rates, limit, duplicate events, yield, milestone and lock protection')
function compare(data,label){
 const raw=JSON.stringify({...data,fx:[]})
 const compact=JSON.stringify(snapshot(data,data.savedAt))
 assert.deepEqual(unpack(JSON.parse(compact)),JSON.parse(raw))
 const size=x=>Buffer.byteLength(x)
 console.log(label,size(raw),size(compact))
 assert(writeSlot(2,data))
 assert.equal(readSlot(2).data.seconds,data.seconds)
 return size(compact)<size(raw)
}
{
 const g=start(441,false,'idle')
 // More drops are immediate upgrades with Smart Loot. Check the first
 // batch, then allow enough time to find spares for the review.
 assert(startAway(g,280000))
 while(advanceAway(g,G.playStep,320)){}
 console.log("Short Idle review",g.awayReview)
 assert(g.awayReview.equipped.length || g.awayReview.picks.length)
 delete g.awayReview
 assert(startAway(g,600000))
 while(advanceAway(g,G.playStep,320)){}
 assert(g.awayReview.kills>0)
 assert(g.awayReview.picks.length>0)
 assert(compare(g,'Idle'))
 assert.deepEqual(readSlot(2).data.awayReview,g.awayReview)
 assert.deepEqual(unpackCampaign(packCampaign(g)).awayReview,g.awayReview)
}
function checkWin(g){
 const world=g.worldSeed, gear=JSON.stringify(g.gear), quests=JSON.stringify(g.quests)
 assert(!startAway(g,300000))
 assert(G.continueAdventure(g))
 assert(!G.continueAdventure(g))
 assert(g.town && !g.castle)
 assert.equal(JSON.stringify(g.gear),gear)
 assert.equal(JSON.stringify(g.quests),quests)
 assert.equal(g.worldSeed,world)
 const record=JSON.stringify(g.postgame)
 assert(canTier(g,1) && canTier(g,3) && !canTier(g,2))
 if(g.idle)G.quickIdle(g)
 assert(writeSlot(1,g))
 assert.equal(JSON.stringify(readSlot(1).data.postgame),record)
 assert.equal(JSON.stringify(unpackCampaign(packCampaign(g)).postgame),record)
 const copy=readSlot(1).data
 assert(T.walkTown(copy,'waypoint'))
 for(let j=0;j<400;j++)G.playStep(copy,.025)
 assert(G.startContract(copy,2))
 entrance(g)
 assert(G.dungeonJobs(g).includes(expeditionId))
 assert(G.startContract(g,expeditionId))
 for(let j=0;j<500;j++)G.playStep(g,.025)
 assert(g.deep)
 g.gear[0].rank=11
 g.chronicle.damage+=20
 assert.equal(JSON.stringify(g.postgame),record)
 assert(register(g))
 assert.equal(guild().filter(r=>r.id===g.postgame.id).length,1)
 assert.equal(JSON.stringify(guild().find(r=>r.id===g.postgame.id)),record)
 console.log('PASS continuation, backup, contract, expedition, postgame difficulty choices, independent Guild snapshot')
}
{
 const g=start(441,false,'chill')
 g.phase='win'
 assert(!G.continueAdventure(g))
 g.cycle=1;G.start(g,8)
 g.atlas[8].guardian=true;g.phase='win';g.level=30
 g.homeId='hearthmere';g.settlements.hearthmere.unlocked=true
 g.runId='fixture71'
 checkWin(g)
}
if(process.argv[2]){
 const load=k=>JSON.parse(readFileSync(process.argv[2]+k+'.json','utf8'))
 for(const k of ['mid0','win0','early','mid1','win1'])assert(compare(load(k),k))
 checkWin(G.resumeCampaign(load('win1')))
 const g=G.resumeCampaign(load('mid1'))
 assert(startAway(g,7200000))
 while(advanceAway(g,G.playStep,100)){}
 console.log('Boundary',g.awayReview.stop,g.awayReview.seconds)
 assert(g.awayReview.stop==='complete'||g.awayReview.seconds===1800)
}
