import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
const baseline=process.argv[2]
const read=file=>import(pathToFileURL(path.resolve(baseline||'.',file)))
globalThis.location={search:'?debug=1'}
const G=await read('src/game.js'), {fight,start}=await read('active68.mjs')
const {seeded}=await read('src/atlas.js')
const {modes,choices}=await read('src/participation.js')
const {decision}=await read('src/decisions.js')
const {timing}=baseline?{}:await read('src/skill-timing.js')
const {EASY,MEDIUM,HARD}=await read('src/difficulty.js')
const {explainStats}=await read('src/hero-stats.js')
const events=[],print=console.log
console.log=(...a)=>a[0]==='[Chillquest]'?events.push(a[1]):print(...a)
const step=g=>G.step(g,.025)
const resume=g=>G.resumeCampaign(JSON.parse(JSON.stringify(g)))
Math.random=seeded(841)
for(const source of ['none','Conduct','Quickening']){
 for(const focus of [0,4]){
  const g=fight()
  g.level=10
  Object.assign(g.build[1],{path:1,leaf:1})
  if(source==='Conduct')g.passives=[5,6,7,8]
  if(source==='Quickening')g.gear[2].gift={maker:0,part:1,key:'pulse',period:1}
  g.gear[1].stats.focus=focus
  G.recalc(g);step(g)
  g.stats.crit=100
  assert.equal(G.castSkill(g,1),'');step(g)
  assert.equal(G.castSkill(g,0),'');step(g)
  const measured=g.cds[1]+.025
  assert(Math.abs(measured-(6.4/(1+focus/100)-(source==='none'?0:1)))<1e-6)
  if(!baseline){
    const info=timing(g,1)
    if(source!=='none'){assert(info.includes('− 1s '+source),info);assert(info.endsWith((+measured.toFixed(2))+'s'),info)}
    if(focus)assert(info.includes('Focus 4%'))
    print(info)
  }else print(source,focus,measured)
 }
}
for(const mode of [0,1]){
 let changed=0
 for(let n=0;n<12;n++){
   Math.random=seeded(8420+n)
   let g=start(441+n,false,'chill')
   if(mode)G.participate(g,'chill',{...modes.chill.settings,gear:1})
   g.phase='stop';g.site='shop';g.shop=G.shopStock(g);g.gold=5000
   const initial=g.gear.map(it=>it.id)
   for(let i=0;i<8;i++)assert(G.buy(g,i))
   assert.deepEqual(g.gear.map(it=>it.id),initial)
   G.leave(g)
   if(n%2)g=resume(g)
   assert.equal(g.manual,false);assert(!g.idle);assert.equal(choices(g).gear,mode)
   let changes=0
   for(let j=0;j<1201;j++){
     const old=g.gear.slice(),id=g.logId
     step(g)
     for(const [i,it] of g.gear.entries())if(it.id!==old[i].id){
       changes++
       if(!baseline){
         const log=g.log.slice(0,g.logId-id).map(x=>x.msg)
         assert(log.some(m=>m.startsWith('Auto-equipped '+it.name+' (')))
         if(!old[i].empty)assert(log.some(m=>m.endsWith('(replaced '+old[i].name+')')))
       }
     }
   }
   if(!mode)assert.equal(changes,0)
   if(changes)changed++
 }
 print('12 runs, auto equip',mode,'runs with swaps',changed)
 if(mode)assert(changed)
}
if(baseline)process.exit(0)
for(const cls of ['vanguard','arcanist','reaver','ranger']){
 const g=G.fresh(cls,442)
 g.level=12;g.traits=[0,1,1,1];g.passives=[0,1,2,5,10,11,12]
 for(const difficulty of [EASY,MEDIUM,HARD]){
   g.difficulty=difficulty
   const {rows,stats}=explainStats(g)
   assert.deepEqual(stats,G.evaluate(g))
   for(const [k,v] of Object.entries(stats))assert(Math.abs((rows[k]||[]).reduce((acc,[,x])=>acc+x,0)-v)<.00001,k)
 }
}
const h=fight();h.level=8;h.build[4].known=true;h.slots=[0,1,3,4];G.recalc(h);step(h)
h.hero.hp-=20
for(const n of [2,3]){assert.equal(G.castSkill(h,n),'');step(h)}
for(const type of ['cast','hit','heal','shield','gear proc','cooldown']){
 const e=events.filter(e=>e.event===type)
 assert(e.length&&e.every(e=>e.source&&Number.isFinite(e.value)),type)
}
assert(events.some(e=>e.event==='heal' && e.value===20))
assert(events.some(e=>e.event==='shield' && e.value===h.ward && h.ward>0))
print('PASS debug sources, effective amounts, stat totals and gear history')
for(const skip of [false,true]){
 Math.random=seeded(441)
 let g=G.fresh('vanguard',441)
 g.gear[0].stats.atk+=45;g.gear[1].stats.def+=58;G.recalc(g)
 G.participate(g,'chill',{...modes.chill.settings,travel:0,trade:skip?4:0,levels:1,quests:1,rewards:1})
 g=resume(g);assert.equal(choices(g).trade,skip?4:0)
 const stops=[]
 for(let i=0;i<15000;i++){
  if(decision(g)==='stop'){stops.push(g.site);G.leave(g)}
  if(decision(g)==='trade'){stops.push('town '+g.town.trade);G.continueReview(g)}
  if(stops.includes('town forge')&&(skip||stops.includes('town shop')))break
  if(!G.playStep(g,.025))break
 }
 print(skip,stops)
 assert(stops.includes('town forge'))
 assert.equal(stops.some(k=>k.includes('shop')),!skip)
}

