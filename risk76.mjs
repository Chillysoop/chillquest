import * as G from './src/game.js'
import {seeded} from './src/atlas.js'
import {beginAtHearthmere} from './src/town.js'
import {beginVoyage,completeScene,act} from './src/voyage.js'
import {modes} from './src/participation.js'
import {entranceRank} from './src/field-ui.js'
import {strength} from './src/pressure.js'
import {mkdirSync,writeFileSync} from 'node:fs'
const [kind,seed,tier,tag]=process.argv.slice(2)
Math.random=seeded(+seed)
let g=G.fresh(kind,+seed);G.participate(g,'idle',modes.idle.settings);g.difficulty=+tier;beginAtHearthmere(g);beginVoyage(g,true)
const rows=[]
const bosses=new Set();let last=null,run,pots=0,best=0,fight=0
for(let i=0;i<800000 && g.downs<12 && !(g.cycle && g.phase==='win');i++){
 if(g.phase==='win')G.advance(g)
 if(!g.cycle&&g.voyage.seen<act(g))completeScene(g,g.voyage.seen+1,0)
 const kit=g.kit,prev=g.hero.hp
 if(g.deep && !g.town && (g.deep!==last||run?.f!==(g.deep.run?.floor||1))){
   const d=last=g.deep
   run={cycle:g.cycle,a:g.area,k:d.kind,f:d.run?.floor||1,level:g.level,s:Math.round(strength(g)),rank:entranceRank(g,d.kind,d.run?.floor||1),kit:g.kit,health:g.hero.hp/g.hero.max,min:1,damage:0,pots:0,time:0}
   Object.assign(run,{party:!!g.partner,def:g.stats.def,hp:g.hero.max,atk:g.stats.atk,leech:g.stats.leech,block:g.stats.block,contract:!!g.contract,withdrawals:g.explore.escapes||0})
   rows.push(run)
 }
 if(run&&g.deep&&!g.town&&g.phase==='fight'){
   run.time+=.025
   const e=g.enemies.find(u=>u.id===g.deep.bossId)
   if(e){
     if(!run.boss)Object.assign(run,{boss:e.bossKey,bhp:e.max,hit:e.dmg,cast:false,btime:0})
     run.btime+=.025
     if(e.wind)run.cast=true
   }
 }
 if(g.phase==='fight')best=Math.max(best,fight+=.025);else fight=0
 G.playStep(g,.025)
 if(g.kit<kit)pots++
 if(run&&!g.town){
   if(g.phase==='dead')run.dead=true
   if(!g.deep && g.explore.escapes>run.withdrawals)run.retreat=true
   run.min=Math.min(run.min,g.hero.hp/g.hero.max)
   if(kit>g.kit)run.pots++
   if(prev>g.hero.hp)run.damage+=prev-g.hero.hp
   if(!g.deep||g.phase==='dead'){run.clear=!!last.taken.vault || !!last.slain;run=null;last=null}
 }
}
console.log(kind,seed,tier,g.phase,g.cycle,g.area,g.downs,pots,best.toFixed(2),rows.length)
const folder=process.env.CHILL_REPORTS || 'reports'
mkdirSync(folder,{recursive:true})
writeFileSync(folder+'/risk'+tag+kind+seed+tier+'.json',JSON.stringify(rows))
console.log(JSON.stringify({win:g.phase==='win'&&g.cycle===1,downs:g.downs,pots,best,visits:rows.filter(r=>r.time>0).length}))
