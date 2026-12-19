import fs from 'node:fs'
function sample(name){
 const o=snapshot(g,1)
 const raw=JSON.stringify(o)
 fs.writeFileSync('../tmp/sample96-'+kind+'-'+name+'.json',raw)
 console.log(name,raw.length,Object.entries(o).map(([k,v])=>[k,JSON.stringify(v)?.length||0]).sort((a,b)=>b[1]-a[1]).slice(0,6).join(' '))
}
import {snapshot} from './src/save-size.js'
import * as G from './src/game.js'
import {seeded} from './src/atlas.js'
import {beginAtHearthmere} from './src/town.js'
import {beginVoyage,completeScene,act} from './src/voyage.js'
import {modes} from './src/participation.js'
import assert from 'node:assert/strict'
const seed=+process.argv[2],kind=process.argv[3]
Math.random=seeded(seed)
let g=G.fresh(kind,seed);if(process.env.CHILL_TIER)g.difficulty=Number(process.env.CHILL_TIER);if(process.env.CHILL_HARDCORE==='1'){assert.equal(g.difficulty,1);g.hardcore=true}
assert(G.participate(g,'idle',modes.idle.settings));beginAtHearthmere(g,true);beginVoyage(g,true)
let times={}
for(let chapter=1;chapter<=2;chapter++){
 let i=0,peak=0,held=0
 for(;i<(process.env.CHILL_PACKED==='1'?560000:480000)&&g.phase!=='win';i++){
 if(!g.cycle&&g.voyage.seen<act(g))completeScene(g,g.voyage.seen+1,0)
 if(i%12000===0){console.log('progress',chapter,i/40,g.phase,g.area,g.level,g.kills,g.downs,g.overflow.length);g=G.resumeCampaign(JSON.parse(process.env.CHILL_PACKED==='1'?JSON.stringify(snapshot(g,g.savedAt)):JSON.stringify(g)))}
 if(chapter===2){const k=g.deep?'deep':g.town?'town':g.outing||g.trip?'quest':g.phase==='fight'?'fight':g.explore.goal?.back?'back':'road'; times[k]=(times[k]||0)+.025}
 assert(G.playStep(g,.025))
 if(g.site==='rival'&&g.wait===3){
   if(!g.cycle&&g.roadRivals.rounds.length===1)sample('offer')
   if(g.cycle)sample('return')
 }
 peak=Math.max(peak,g.bag.length);held=Math.max(held,g.overflow.length)
 if(g.downs>15)break
 }
 console.log(JSON.stringify({chapter,seed,kind,peak,held,end:g.phase,downs:g.downs,seconds:i/40,levels:g.level,kills:g.kills,area:g.area}))
 console.log(g.quests.join(','),JSON.stringify(Object.fromEntries(Object.entries(times).map(([k,v])=>[k,Math.round(v)]))))
 console.log(JSON.stringify(g.roadRivals))
 if(g.phase!=='win')process.exit(1)
 assert(g.roadRivals.rounds.length>=chapter*2)
 assert(!g.roadRivals.rounds.some(r=>r.state==='open'||r.state==='passed'))
 if(!g.cycle){G.advance(g);sample('start')}else sample('end')
}

const history=JSON.stringify(g.roadRivals)
assert(G.continueAdventure(g))
const start=g.contractWins||0
for(let i=0;i<90000 && (g.contractWins||0)-start<3;i++)assert(G.playStep(g,.025))
console.log('postgame',g.contractWins,g.phase,g.area,g.town?.id,g.contract?.stage,g.explore.goal?.kind,g.idle)
assert(g.contractWins>=start+3&&g.idle)

assert.equal(JSON.stringify(g.roadRivals),history)
sample('free')
