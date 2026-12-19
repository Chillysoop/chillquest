// Run after winner72.mjs. Isolate the challenge from travel, player pauses and gear changes.
import {learn,refund} from './src/skills.js'
import {blank} from './src/equipment.js'
import * as G from './src/game.js'
import {seeded} from './src/atlas.js'
import {entrance} from './entrance-fixture.mjs'
import {expeditionId} from './src/expeditions.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [kind='ranger',batch='regular',repeat='1']=process.argv.slice(2)
const source=readFileSync('../tmp/winner72-'+kind+'.json')
function run(area,depth,danger,tier,variant,seed){
 Math.random=seeded(seed)
 const g=G.resumeCampaign(JSON.parse(source))
 assert(G.continueAdventure(g))
 G.quickIdle(g)
 if(area!==g.area)G.start(g,area)
 g.high=8
 g.difficulty=tier;g.bestDepth=10;g.expeditionWins=[1,1,1]
 g.expeditionPlan={depth,danger,family:0}
 if(variant==='ascend')g.ascension=2
 if(variant==='combined'||variant==='adapt')g.ascension=7
 if(variant==='adapt'){
   assert.equal(kind,'ranger')
   refund(g,3)
   for(const n of [0,1,3,8,7,7,7,7])assert(learn(g,4,n))
   g.plans[g.tactic].rules[4]='bare'
 }
 if(variant==='reckless')g.stance=0
 if(variant==='mobile')g.stance=2
 if(variant==='pair'){
   G.quickIdle(g)
   assert(G.recruit(g,kind==='ranger'?'vanguard':'ranger'))
   G.quickIdle(g)
 }
 if(variant==='light'){
   // A finished hero with the defensive armor and accessories unequipped.
   for(const i of [1,2,3,6,7])g.gear[i]=blank(i)
 }
 if(variant==='fortified'){
   g.stance=0
   g.traits[1]=1
   g.traits[2]=1
   g.traits[3]=-1
 }
 if(variant==='upgraded'||variant==='fortified'){
   for(const it of g.gear)if(!it.empty)while(it.rank<5)G.strengthen(it)
   G.recalc(g)
 }
 g.plans[g.tactic].stance=g.stance
 G.recalc(g)
 g.hero.hp=g.hero.max;g.kit=3
 entrance(g,variant==='cave'?'cave':'dungeon')
 assert(G.startContract(g,expeditionId))
 let f=0,b=0,min=1,lost=0,prev=1,pots=0,bhp=0,back=0
 for(let i=0;i<13000 && g.contract&&!g.contract.paid && g.phase!=='dead';i++){
   if(g.enemies.length)f++
   const boss=g.enemies.find(e=>e.boss)
   if(boss){b++;bhp=boss.max}
   const k=g.kit
   G.step(g,.025)
   if(g.kit<k)pots++
   const health=g.hero.hp/g.hero.max
   lost=Math.max(lost,prev-health)
   min=Math.min(min,health);prev=health
   if(g.town){back++;break}
 }
 const status=g.contract?.paid?'clear':g.phase==='dead'?'dead':back?'town':!g.contract?'out':'timeout'
 console.log([kind,area,depth,danger,tier,variant,seed,status,(f/40).toFixed(2),(b/40).toFixed(2),Math.round(100*min),Math.round(100*lost),pots,bhp,g.stats.atk,g.stats.def,g.hero.max,g.contract?.trial?.proved||0,g.contract?.trial?.synced?1:0].join(' '))
}
for(let j=0;j<+repeat;j++){
 const seed=441+j*197
 if(batch==='regular')for(const area of [0,8])for(const depth of [1,5,10])for(const danger of [0,3])for(const tier of [1,2])run(area,depth,danger,tier,'winner',seed)
 if(batch==='adapt')for(const danger of [0,1,2,3])run(8,10,danger,2,'adapt',seed)
 if(batch==='trials')for(const v of ['combined','ascend'])for(const danger of [0,1,2,3])run(8,10,danger,2,v,seed)
 if(batch==='gear')for(const v of ['light','upgraded','fortified'])for(const danger of [0,1,2,3])run(8,10,danger,2,v,seed)
 if(batch==='map')for(let a=0;a<9;a++)for(const v of ['dungeon','cave'])run(a,10,a%3,2,v,seed)
 if(batch==='tactics')for(const v of ['winner','reckless','mobile','pair'])for(const danger of [0,1,2,3])run(8,10,danger,2,v,seed)
 if(batch==='builds')for(const v of ['upgraded','ascend'])for(const depth of [1,5,10])for(const danger of [0,2,3])for(const tier of [0,2])run(8,depth,danger,tier,v,seed)
}
