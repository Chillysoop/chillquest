import assert from 'node:assert/strict'
import {start} from './active68.mjs'
import {suggestedTier,tiers} from './src/frontier.js'
import {entranceRank,training,pointLabel} from './src/field-ui.js'
import {drawSurface} from './src/cartography.js'
import {drawNumbers} from './src/numbers.js'
import {hasContracts,hasFactions,hasRunes,district} from './src/participation.js'
import {prepareTraffic} from './src/living.js'
import {mainStop,openingLead} from './src/voyage.js'
import * as G from './src/game.js'
import {readFileSync} from 'node:fs'
const g=start(441,false,'chill')
const read=file=>readFileSync(new URL('./src/'+file+'.js',import.meta.url),'utf8')
const names=['skills','paths','expeditions','hero-stats','runes','drops'].map(read).join('\n')
for(const s of ['Blood price','Deep roots','Tempest','Keen edge'])assert.equal(names.split("'"+s+"'").length,2,s)
assert.equal(tiers[0][0],'Medium')
assert.equal(pointLabel(1,'passive'),'1 passive point')
assert.deepEqual(training({...g,level:3,points:1},G.traits(g)),{skills:1,picks:1,passives:1,total:3})
assert(!openingLead(g))
g.voyage.solo=false
assert(openingLead(g))
assert.equal(mainStop(g).kind,'quest')
g.quests[0]='done';assert(!openingLead(g))
assert(!hasContracts(g)&&!hasFactions(g)&&!hasRunes(g))
assert(!prepareTraffic(g))
const late={...g,high:1}
assert(hasContracts(late)&&hasFactions(late)&&hasRunes(late))
assert(prepareTraffic(late))
assert.equal(district({...g,cycle:1}),10)
assert(hasContracts({...g,contract:{id:1}}))
assert(hasRunes({...g,build:[{rune:0}]}))
g.seconds=200;g.lastHealthLoss=21;g.kills=3
assert(!suggestedTier(g))
g.seconds++
assert.equal(suggestedTier(g),'Hard')
assert(!suggestedTier({...g,enemies:[{}]}))
assert(!suggestedTier({...g,difficulty:1}))
assert.equal(suggestedTier({...g,difficulty:3,cycle:1}),'Medium')
assert(!suggestedTier({...g,difficulty:1,cycle:1}))
assert(!suggestedTier({...g,lastHealthLoss:g.seconds}))
const ready={...g,hero:{...g.hero,hp:100,max:100},stats:{atk:90,hp:100,crit:0,block:0,interval:1,leech:0},kit:2}
assert.equal(entranceRank(ready,'cave'),'Easy')
assert.equal(entranceRank({...ready,difficulty:1},'cave'),'Medium')
assert.equal(entranceRank({...ready,difficulty:1},'dungeon'),'Challenging')
assert.equal(entranceRank(ready,'dungeon',3),'Challenging')
console.log('PASS terminology, main quest, district staging, retained choices, tier suggestion, depth and rating boundaries')
const labels=[]
function mock(){
 const canvas={width:866,height:362,getBoundingClientRect:()=>({left:0,top:0})}
 const ctx=new Proxy({canvas,createRadialGradient:()=>({addColorStop(){}}),measureText:t=>({width:t.length*9}),fillText:(t,x,y)=>labels.push([t,x,y])},{get:(a,k)=>a[k]??(()=>{})})
 canvas.getContext=()=>ctx
 return canvas
}
globalThis.document={createElement:mock,querySelectorAll:()=>[]}
const mark=g.stops.find(p=>p.kind==='settlement')
g.atlas[0].seen.settlement=true
g.explore.order={x:mark.x,z:mark.z}
drawSurface(g,mock(),true)
const town=labels.find(([t])=>t==='Hearthmere'),pin=labels.find(([t])=>t==='Order')
assert(town&&pin,JSON.stringify(labels))
assert(Math.abs(town[2]-pin[2])>=20)
console.log('PASS overlapping map labels separated by',Math.abs(town[2]-pin[2]))
for(const width of [375,1366]){
 const list=Array.from({length:48},(_,i)=>({type:'text',text:String(100+i),life:.8,max:1,kind:i===1?'crit':'hit',drift:0}))
 for(let frame=0;frame<15;frame++){
   let pos=[]
   const ctx=mock().getContext()
   ctx.translate=(x,y)=>pos.push([x,y])
   ctx.fillText=()=>{}
   drawNumbers(ctx,list,()=>[width/2,300],width,660,1,[],false)
   assert(pos.length>1&&pos.length<15)
   for(let i=0;i<pos.length;i++)for(let j=0;j<i;j++)assert(Math.abs(pos[i][0]-pos[j][0])>=30||Math.abs(pos[i][1]-pos[j][1])>=34)
   for(const e of list)e.life-=.025
 }
}
console.log('PASS damage label positions across consecutive frames at two sizes')


const finish=start(441,false,'chill')
G.start(finish,8)
finish.wild=[];finish.policy=0;finish.atlas[8].guardian=true
for(const stop of finish.stops)stop.visited=stop.kind!=='exit'
const end=finish.stops.find(s=>s.kind==='exit')
finish.hero.x=end.x;finish.hero.z=end.z;finish.fx.push({type:'text',life:5,max:5})
for(let i=0;i<30&&finish.phase!=='win';i++)G.step(finish,.025)
assert.equal(finish.phase,'win')
assert(!finish.fx.some(f=>f.type==='text'))
assert(!read('game').includes('Backtracking to a fork'))
console.log('PASS lingering combat text cleared at victory and backtrack message removed')
