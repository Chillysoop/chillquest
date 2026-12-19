import assert from 'node:assert/strict'
import * as G from './src/game.js'
import {fight} from './active68.mjs'
import {seeded} from './src/atlas.js'
import {estimate} from './src/build-fit.js'
import {learn,refund,schools,emptyBuild,autoPick,cooldown} from './src/skills.js'
import {rune,stacks} from './src/runes.js'
import {saveSet,setsFor,restoreSet} from './src/loadouts.js'
import {sequenceSkill,sequenceAction} from './src/sequences.js'
import {callings} from './src/callings.js'
import {activeWindow} from './src/extra-combat.js'
import {timing} from './src/skill-timing.js'
Math.random=seeded(850)
const tick=(g,n=1)=>{while(n-->0)G.step(g,.025)}
const prep=(kind,ids)=>{
 const g=fight(kind)
 g.build=emptyBuild();g.slots=[0];g.points=60;g.level=12;g.high=2
 for(const id of ids)assert(learn(g,id,0))
 // Reserve the first swing for explicit skill tests after automatic acquisition.
 g.cds[0]=.1
 G.recalc(g);tick(g)
 g.cds[0]=0
 assert(g.enemies.length===2)
 return g
}
const cast=(g,id)=>{
 assert.equal(G.castSkill(g,g.slots.indexOf(id)),'')
 tick(g)
 assert(g.cds[id]>0,g.archetype+id+' cooldown '+g.cds[id]+' '+g.phase)
}
let runs=0
for(const kind of callings){
 let g=prep(kind,[5,6,7])
 assert.equal(new Set(schools(g).map(x=>x.name)).size,8)
 assert(!learn(g,1,0))
 for(const id of [5,6,7])for(const path of [0,1])for(const leaf of [0,1]){
   g=prep(kind,[id])
   for(const n of [path+1,3+2*path+leaf,8+leaf,7,7,7,7,7])assert(learn(g,id,n))
   assert(rune(g,id));assert(!learn(g,id,7))
   assert(timing(g,id).includes('Cooldown'))
   G.recalc(g)
   cast(g,id)
   assert(g.enemies.some(e=>e.hp<5000),kind+id+' missed')
   assert(Number.isFinite(estimate(g,g.gear).output))
   if(id===7){
     const charges=activeWindow(g).charges
     cast(g,0)
     if(kind!=='vanguard')assert.equal(activeWindow(g).charges,charges-1,kind)
     else assert(g.ward>0)
   }
   refund(g,id)
   assert.equal(g.points,60)
   assert(!activeWindow(g))
 }
 console.log('PASS',kind,'branch, rune, rank, cast and refund')
 const seed=prep(kind,[5,6,7])
 for(let i=1;i<=5;i++)for(let j=i+1;j<=6;j++)for(let k=j+1;k<=7;k++){
   g=structuredClone(seed)
   g.build=emptyBuild();g.slots=[0];g.points=24
   for(const id of [i,j,k]){assert(learn(g,id,0));assert(learn(g,id,8))}
   G.setManual(g,false);G.recalc(g)
   const score=estimate(g,g.gear)
   for(const key of ['output','protection','sustain','extras'])assert(Number.isFinite(score[key]),kind+i+j+k+key)
   tick(g,140)
   for(const id of [i,j,k])if(id>=5)assert(g.cds[id]>0,kind+i+j+k+' auto '+id)
   assert(g.hero.hp>0&&g.enemies.every(e=>Number.isFinite(e.hp)))
   runs++
 }
 g=G.fresh(kind,21);g.idle=true;g.level=10;g.points=9
 while(g.points){const p=autoPick(g);assert(p&&learn(g,...p))}
 assert.equal(g.slots.length,4);assert(g.slots.includes(5)||g.slots.includes(6))
 assert(saveSet(g,0));const newer=G.resumeCampaign(JSON.parse(JSON.stringify(g)))
 assert.deepEqual(newer.build,g.build)
 g=G.fresh(kind,21);g.level=4;g.points=3;for(const i of [2,4,1])learn(g,i,0)
 assert(saveSet(g,0))
 const set=setsFor(g)[0]
 for(const list of [set.build,set.preset.rules,g.build,g.cds,...g.plans.map(p=>p.rules)])list.length=5
 const old=G.resumeCampaign(JSON.parse(JSON.stringify(g)))
 assert.deepEqual(old.build.slice(0,5),g.build)
 for(const list of [old.build,old.cds,setsFor(old)[0].build,setsFor(old)[0].preset.rules,...old.plans.map(p=>p.rules)])assert.equal(list.length,8)
 refund(old,1);assert(learn(old,7,0));restoreSet(old,0);assert.deepEqual(old.slots,g.slots)
 console.log('PASS',kind,'Idle, old and new saves and loadouts')
}
assert.deepEqual([5,6,7].map(sequenceSkill),[null,null,null])
for(let id=0;id<8;id++)assert.equal(sequenceSkill(sequenceAction(id)),id)
console.log('PASS',runs,'auto combinations')
let g=prep('reaver',[5,6])
const hp=g.hero.hp
cast(g,5);assert(g.hero.hp<hp);assert.equal(stacks(g.enemies[0],'bleed'),2)
cast(g,6);assert.equal(stacks(g.enemies[0],'bleed'),0);assert.equal(g.hero.hp,hp)
g.cds[5]=0;g.hero.hp=1;assert.match(G.castSkill(g,1),/health/)
g=prep('vanguard',[7,6]);cast(g,7);const ward=g.ward;cast(g,6);assert.equal(g.ward,Math.ceil(ward/2))
console.log('PASS bleed spending, healing, safety and ward spending')

g=prep('ranger',[6,7])
learn(g,6,1);learn(g,6,4)
let e=g.enemies[0];g.targetId=e.id
e.wind={type:'test',x:g.hero.x,z:g.hero.z,t:1,max:1,r:2}
cast(g,6)
assert(!e.wind&&e.breach>0&&g.cds[6]<=cooldown(g,6)-2.99)
learn(g,7,1);learn(g,7,4)
cast(g,7)
e.hp=1;g.cds[0]=0;cast(g,0)
assert(!activeWindow(g)&&g.cds[7]<=cooldown(g,7)-5)
console.log('PASS target interrupt and marked kill refunds')
g=prep('arcanist',[7,6,5])
learn(g,7,2);cast(g,6)
assert(g.enemies.every(e=>stacks(e,'void')))
cast(g,7);cast(g,5)
assert(g.enemies.every(e=>!stacks(e,'void')))
console.log('PASS fire echoes consume gathered seals')
g=prep('vanguard',[7])
cast(g,7)
e=g.enemies[0]
const before=e.hp
Object.assign(e,{cd:0,special:99,dmg:1,reach:3,x:g.hero.x+1,z:g.hero.z})
g.immunity=0;tick(g,40)
assert(activeWindow(g).charges<3&&e.hp<before,'shield counter')
console.log('PASS shield counter')
g=prep('reaver',[5,6,7]);G.setManual(g,false)
g.plans[g.tactic].sequence={rows:[[10,'always'],[8,'always'],[9,'cut']],mode:'once',hold:[5,6,7]}
tick(g,26)
assert(g.chain?.opened&&g.cds[7]>0&&g.cds[5]>0&&g.cds[6]>0,'sequence')
assert(g.enemies.every(e=>!stacks(e,'bleed')))
console.log('PASS ordered auto combo with a conditional finisher')
g=prep('arcanist',[7,6]);learn(g,7,2);cast(g,7);cast(g,6)
assert(g.enemies.every(e=>!stacks(e,'void')))
assert(!activeWindow(g))
g=prep('ranger',[7]);cast(g,7)
const tag=activeWindow(g).ids[0]
g.targetId=g.enemies.find(e=>e.id!==tag).id
cast(g,0)
assert.equal(activeWindow(g).charges,4)
tick(g,250)
assert(!activeWindow(g))
console.log('PASS same-hit spell reactions, charge limits, wrong-target protection and expiration')
