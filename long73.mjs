import * as G from './src/game.js'
import {snapshot} from './src/save-size.js'
import {packCampaign,unpackCampaign} from './src/backup.js'
import {seeded} from './src/atlas.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
Math.random=seeded(73)
let g=G.resumeCampaign(JSON.parse(readFileSync(process.argv[2],'utf8')))
assert(G.continueAdventure(g))
assert(g.idle)
const initial=JSON.stringify(g.postgame)
const lastHour=new Set()
for(let block=1;block<=36;block++){
 for(let i=0;i<12000;i++)assert(G.playStep(g,.025))
 if(block>24)lastHour.add(g.area)
 const raw=JSON.stringify(snapshot(g,Date.now()))
 g=G.resumeCampaign(JSON.parse(raw))
 console.log(block,g.phase,g.area,g.level,g.downs,g.kills,g.bag.length,g.overflow.length,raw.length,Math.round(g.hero.x),Math.round(g.hero.z),g.explore.goal?.kind,g.town?.target)
 assert.equal(JSON.stringify(g.postgame),initial)
 if(block%6===0)assert(unpackCampaign(packCampaign(g)))
}
assert(lastHour.size>1,'postgame stayed in one district')
for(const mode of ['expedition','relic']){
 Math.random=seeded(73)
 const run=G.resumeCampaign(JSON.parse(JSON.stringify(snapshot(g,Date.now()))))
 run.contractRisk=mode==='relic'?1:3
 run.contractMode=mode
 if(mode==='relic')run.wantedRelic=5
 let previous=false,inTown=false,visits=0,hunts=0
 for(let i=0;i<72000;i++){
   if(i===12000&&mode==='relic'){assert.equal(hunts,0);run.contractRisk=2}
   assert(G.playStep(run,.025))
   if(run.contract&&!previous){assert.equal(run.contract.id,mode==='relic'?5:17);hunts++}
   if(run.town&&!inTown)visits++
   previous=!!run.contract
   inTown=!!run.town
 }
 console.log(mode,hunts,visits)
 assert(hunts>1&&visits>=hunts-1)
}
