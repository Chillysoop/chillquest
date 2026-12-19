import * as G from './src/game.js'
import {seeded} from './src/atlas.js'
import {beginAtHearthmere} from './src/town.js'
import {beginVoyage,completeScene,act} from './src/voyage.js'
import {modes} from './src/participation.js'
import {entranceRank} from './src/field-ui.js'
import {strength} from './src/pressure.js'
import {writeFileSync} from 'node:fs'
const [kind,seed,tier,tag]=process.argv.slice(2)
Math.random=seeded(+seed)
let g=G.fresh(kind,+seed);G.participate(g,'idle',modes.idle.settings);g.difficulty=+tier;beginAtHearthmere(g);beginVoyage(g,true)
const size=x=>Buffer.byteLength(JSON.stringify(x??null))
const sizes=x=>Object.fromEntries(Object.keys(x||{}).map(k=>[k,size(x[k])]).sort((a,b)=>b[1]-a[1]).slice(0,9))
let time=0,high=-1,peak=0,chapter=0
function report(){
 console.log([g.cycle,g.high,Math.round(g.seconds-time),g.level,g.quests.map(q=>q[0]).join(''),Object.keys(g.atlas).filter(i=>g.atlas[i].guardian).join('.'),size(g),size(g.explore),size(g.approaching)].join(' '))
}
function snapshot(label){
 if(tag==='before'&&kind==='ranger')writeFileSync('../tmp/state71-'+label+'.json',JSON.stringify(g))
}
for(let i=0;i<850000 && g.downs<10;i++){
 if(g.phase==='win'){
   report();snapshot('win'+g.cycle)
   if(g.cycle){writeFileSync('../tmp/winner72-'+kind+'.json',JSON.stringify(g));break}
   console.log('records',JSON.stringify(sizes(g)),JSON.stringify(sizes(g.explore)),JSON.stringify(sizes(g.explore.roam)))
   time=g.seconds;chapter=i;high=-1;G.advance(g)
 }
 if(high<g.high){
  high=g.high;report()
  if(high===4)snapshot('mid'+g.cycle)
  if(g.cycle&&high===2)snapshot('early')
 }
 if(!g.cycle&&g.voyage.seen<act(g))completeScene(g,g.voyage.seen+1,0)
 G.playStep(g,.025)
}
console.log('end',g.phase,g.cycle,g.area,g.quests.join(' '),g.downs)
