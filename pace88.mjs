// Standalone development sampler. Never imported by the game.
import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
const [seedArg,kind,mode='idle',tier='0',mins='30']=process.argv.slice(2)
const seed=+seedArg, totals={kind,mode,tier:+tier,seed,finds:0,grades:[0,0,0,0,0],sources:{},better:0,small:0,swaps:0,repeated:0,replaced:0,peak:0,held:0,withdrawals:0,fights:0,fight:0}
const equipped=new Set()
let current
globalThis.sampleGear=(g,it,delta)=>{
  totals.finds++
  if(g.high>=4) {
    totals.late=(totals.late||0)+1
    if(delta>0)totals.lateUp=(totals.lateUp||0)+1
  }
  if(it.hunted&&!g.hunt) {
    totals.chain=totals.prev===it.slot ? totals.chain+1 : 1
    totals.streak=Math.max(totals.streak||0,totals.chain)
    totals.prev=it.slot
  }
  assert(!it.requires||it.requires===g.archetype)
  const src=it.hunted?'hunt':it.bossKey?'boss':it.sourceKeeper!=null?'keeper':it.guardian!=null?'guardian':it.origin?.includes('Field gear')?'field':it.worldItem!=null?'world':it.trophy?'rival':it.origin||'other'
  const a=totals.sources[src]??=[0,0,0]
  a[0]++
  totals.grades[it.quality]++
  if(delta>0){totals.better++;a[1]++}
  if(delta>0 && delta<1.5){totals.small++;a[2]++}
  if(process.env.TRACE88) console.log(Math.floor(g.seconds),g.kills,src,it.name,it.slot,it.quality,delta.toFixed(1),new Error().stack.split('\n')[3].trim().split(' (')[0])
}
globalThis.sampleSwap=(it,old)=>{
 totals.swaps++
 if(!old.empty)totals.replaced++
 if(equipped.has(it.id))totals.repeated++
 equipped.add(it.id)
}
globalThis.sampleEnd=g=>current=g
registerHooks({load(url,c,next){
 const r=next(url,c)
 if(!url.endsWith('/src/game.js'))return r
 let source=String(r.source).replace('ledger.finds++','ledger.finds++;globalThis.sampleGear(root,it,gain(root,it))').replace('function reportEquip(owner,it,old,vault=false){','$&globalThis.sampleSwap(it,old);')
 .replace(/export function playStep\([^)]+\)\s*\{/,'$&globalThis.sampleEnd(g);')
 assert(source.includes('globalThis.sampleEnd'))
 return {...r,source}
}})
if(mode==='idle'){
 const G=await import('./src/game.js')
 const {seeded}=await import('./src/atlas.js')
 const {beginAtHearthmere}=await import('./src/town.js')
 const {beginVoyage,completeScene,act}=await import('./src/voyage.js')
 const {modes}=await import('./src/participation.js')
 Math.random=seeded(seed)
 const g=G.fresh(kind,seed)
 g.difficulty=+tier
 G.participate(g,'idle',modes.idle.settings);beginAtHearthmere(g);beginVoyage(g,true)
 let fighting=false,retreat=false
 for(let step=0;step<2400*+mins&&g.phase!=='win'&&g.downs<6;step++){
   if(g.voyage.seen<act(g))completeScene(g,g.voyage.seen+1,0)
   G.playStep(g,.025)
   if(g.high>=4 && g.phase==='fight'){
     totals.lateTime=(totals.lateTime||0)+1
     if(!fighting)totals.lateFights=(totals.lateFights||0)+1
   }
   if(g.phase==='fight'){if(!fighting)totals.fights++;totals.fight++}
   fighting=g.phase==='fight'
   if(!retreat&&g.explore?.retreat)totals.withdrawals++
   retreat=!!g.explore?.retreat
   totals.peak=Math.max(totals.peak,g.bag.length);totals.held=Math.max(totals.held,g.overflow.length)
 }
 totals.fight=Math.round(totals.fight/40)
}else{
 process.env.CHILL_MINUTES=mins
 process.env.CHILL_TIER=tier
 const log=console.log
 console.log=(s,...args)=>{
   if(typeof s==='string'&&s.startsWith('{"chapter"')){
    const {peak,withdrawals,swaps,bought,forged,stops,escapes}=JSON.parse(s)
    Object.assign(totals,{peak,withdrawals,swaps,bought,forged,stops,escapes})
   } else if(process.env.TRACE88)log(s,...args)
 }
 await import('./journey63.mjs')
 console.log=log
}
const g=current
if(process.env.TRACE88)console.log(g.stats,g.gear.map(i=>[i.slot,i.tier,i.quality,i.rank,i.name]))
Object.assign(totals,{bag:g.bag.length,bank:g.storage.length,sec:Math.round(g.seconds),level:g.level,area:g.high,downs:g.downs,kills:g.kills,phase:g.phase,gold:g.gold,crystals:g.gems})
console.log('SAMPLE',JSON.stringify(totals))

