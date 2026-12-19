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
const rows=[]
let last=null,run,pots=0,best=0,fight=0
for(let i=0;i<800000 && g.downs<12 && !(g.cycle && g.phase==='win');i++){
 if(g.phase==='win')G.advance(g)
 if(!g.cycle&&g.voyage.seen<act(g))completeScene(g,g.voyage.seen+1,0)
 const kit=g.kit,prev=g.hero.hp
 if(g.deep && !g.town && (g.deep!==last||run?.f!==(g.deep.run?.floor||1))){
   const d=last=g.deep
   run={cycle:g.cycle,a:g.area,k:d.kind,f:d.run?.floor||1,level:g.level,s:Math.round(strength(g)),rank:entranceRank(g,d.kind,d.run?.floor||1),kit:g.kit,health:g.hero.hp/g.hero.max,min:1,damage:0,pots:0,time:0}
   rows.push(run)
 }
 if(run&&g.deep&&!g.town&&g.phase==='fight')run.time+=.025
 if(g.phase==='fight')best=Math.max(best,fight+=.025);else fight=0
 G.playStep(g,.025)
 if(g.kit<kit)pots++
 if(run&&!g.town){
   run.min=Math.min(run.min,g.hero.hp/g.hero.max)
   if(kit>g.kit)run.pots++
   if(prev>g.hero.hp)run.damage+=prev-g.hero.hp
   if(!g.deep||g.phase==='dead'){run.clear=!!last.taken.vault || !!last.slain;run=null;last=null}
 }
}
console.log(kind,seed,tier,g.phase,g.cycle,g.area,g.downs,pots,best.toFixed(2),rows.length)
writeFileSync('../tmp/risk'+tag+kind+seed+tier+'.json',JSON.stringify(rows))
