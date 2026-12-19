import assert from 'node:assert/strict'
import * as G from './src/game.js'
import * as T from './src/town.js'
import * as S from './src/scout.js'
import {beginVoyage,goal} from './src/voyage.js'
import {answerOpening} from './src/hearth.js'
import {modes} from './src/participation.js'
import {seeded,site,gap} from './src/atlas.js'
import {decision} from './src/decisions.js'
export function start(seed=441){
 Math.random=seeded(seed)
 const g=G.fresh('vanguard',seed)
 G.participate(g,'chill',modes.chill.settings)
 T.beginAtHearthmere(g);beginVoyage(g,true);g.voyage.seen=0
 for(let i=0;i<2000&&g.town?.prologue!=='talk';i++)G.playStep(g,.025)
 assert.equal(g.town.prologue,'talk')
 return g
}
export function leave(seed=441,choice=0){
 const g=start(seed)
 assert(answerOpening(g,choice))
 for(let i=0;i<2000&&g.town;i++)G.playStep(g,.025)
 assert(!g.town)
 return g
}
if(process.argv[1]?.endsWith('guidance67.mjs')){
 const {bearing,mainStop}=await import('./src/voyage.js')
 for(const seed of [71,441,857,999,9918,53,111,84]){
  for (const pin of [false,true]){
   let g=leave(seed)
   if(!pin) S.placePin(g,null)
   S.travelStyle(g,0)
   if(!pin && seed===441){g.explore.goal={kind:'wander',x:44,z:0};g.explore.path=[{x:44,z:0}]}
   g.wild=[]
   const p=site(g,'quest')
   assert.deepEqual(mainStop(g),p)
   assert.match(bearing(g.hero,p),/^\d+ m [NSEW]{1,2}$/)
   for(let i=0;i<1900&&g.phase!=='offer';i++){
    if(i===35)g=G.resumeCampaign(JSON.parse(JSON.stringify(g)))
    G.playStep(g,.025)
   }
   assert.equal(g.phase,'offer',JSON.stringify([seed,pin,g.phase,decision(g),g.explore.goal,g.hero.x,g.hero.z]))
   assert.equal(g.site,'quest')
   assert(gap(g.hero,p)<.25)
   assert.equal(bearing(g.hero,p),'Here')
  }
 }
 const g=leave(441)
 S.placePin(g,null);S.travelStyle(g,0)
 g.explore.retreat={kind:'withdraw',x:1,z:1}
 assert.equal(S.pickGoal(g).kind,'withdraw')
 g.explore.retreat=null
 assert(S.placePin(g,{x:18,z:3}))
 assert.equal(S.pickGoal(g).kind,'pin')
 S.placePin(g,null)
 for(const status of ['done','declined']){
  g.quests[0]=status
  assert.notEqual(S.pickGoal(g).kind,'quest')
 }
 const skip=leave(441,2)
 S.travelStyle(skip,0)
 assert.notEqual(S.pickGoal(skip).kind,'quest')
 console.log('PASS 16 Direct routes including mid-route reload, opt out, deferral, pin and retreat priorities')
}