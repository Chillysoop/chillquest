import * as G from './src/game.js'
import {seeded} from './src/atlas.js'
import {beginAtHearthmere} from './src/town.js'
import {beginVoyage,completeScene,act} from './src/voyage.js'
import {modes} from './src/participation.js'
import {startAway,advanceAway,heldFinds} from './src/away.js'
import assert from 'node:assert/strict'
const kind=process.argv[2]
for(const [seed,difficulty] of [[441,0],[71,1]]){
 Math.random=seeded(seed)
 let g=G.fresh(kind,seed);g.difficulty=difficulty
 G.participate(g,'idle',modes.idle.settings); beginAtHearthmere(g,true); beginVoyage(g,true)
 g.speed=1
 let trips=0,risk=0,esc=0,swaps=0,last='',lastT=false,lastB=0,peak=0
 const go=(g,dt)=>{
   if(!g.cycle && !g.firstLight?.entry && g.voyage.seen<act(g))completeScene(g,g.voyage.seen+1,0)
   if(!G.playStep(g,dt))return false
   if(!lastT&&g.town){trips++;if(g.town.reason.what==='risk')risk++}
   lastT=!!g.town
   const b=g.explore.bailouts||0
   if(b>lastB)esc++;lastB=b
   if(g.logId!==last){swaps+=g.log.slice(0,g.logId-last).filter(x=>x.msg.includes('Auto-equipped ')).length;last=g.logId}
   peak=Math.max(peak,g.overflow.length)
   return true
 }
 assert(startAway(g,1800000));while(advanceAway(g,go,300)){}
 const r=g.awayReview
 console.log(JSON.stringify({kind,difficulty,time:r?.seconds,level:g.level,kills:g.kills,swaps,trips,risk,esc,peak,downs:g.downs,high:g.high,gear:g.gear.filter(i=>!i.empty).length,picks:heldFinds(g).length}))
}
