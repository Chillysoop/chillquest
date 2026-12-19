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
assert(G.participate(g,'idle',modes.idle.settings));beginAtHearthmere(g);beginVoyage(g,true)
for(let chapter=1;chapter<=2;chapter++){
 let i=0,peak=0,held=0
 for(;i<(process.env.CHILL_PACKED==='1'?560000:320000)&&g.phase!=='win';i++){
 if(!g.cycle&&g.voyage.seen<act(g))completeScene(g,g.voyage.seen+1,0)
 if(i%12000===0){console.log('progress',chapter,i/40,g.phase,g.area,g.level,g.kills,g.downs,g.overflow.length);g=G.resumeCampaign(JSON.parse(process.env.CHILL_PACKED==='1'?JSON.stringify(snapshot(g,g.savedAt)):JSON.stringify(g)))}
 assert(G.playStep(g,.025));peak=Math.max(peak,g.bag.length);held=Math.max(held,g.overflow.length)
 if(g.downs>15)break
 }
 console.log(JSON.stringify({chapter,seed,kind,peak,held,end:g.phase,downs:g.downs,seconds:i/40,levels:g.level,kills:g.kills,area:g.area}))
 assert.equal(g.phase,'win','Idle did not finish within the test window')
 if(!g.cycle)G.advance(g)
}
