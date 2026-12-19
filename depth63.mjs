import * as G from './src/game.js'
import {callings,forms} from './src/callings.js'
import {rollItem,statGroups,category,weapons,gifts,makers,parts,suits,positions} from './src/equipment.js'
import {rollDrop,relics,allStats,fits,gain} from './src/loot.js'
import {bossDrop,bosses} from './src/bosses.js'
import {seeded} from './src/atlas.js'
import {avatarHead} from './src/avatar-head.js'
import {baseBody,mantle} from './src/avatar-body.js'
import {sculpt} from './src/figure-mesh.js'
import {createHash} from 'node:crypto'
import {lookOf,indices,options,saveLook,avatarKey} from './src/appearance.js'
import {packCampaign,unpackCampaign} from './src/backup.js'
import {learn,spent,refund,removeRune} from './src/skills.js'
import {pickSchool,capstone} from './src/legacies.js'
import {pick} from './src/paths.js'
import {saveSet,restoreSet} from './src/loadouts.js'
import assert from 'node:assert/strict'
const add=(obj,k)=>obj[k]=(obj[k]||0)+1
Math.random=seeded(188)
const groupKeys={},tech={},classes={},gear={},special={},piece={},stats={},outcomes=new Set(),marks=new Set(),drops=new Set(),signatures=new Set()
let n=0,graphs=0,looks=0,missing=[],bossRolls=0
for(const kind of callings){
 const g=G.fresh(kind,148)
 const profile=classes[kind]={fit:0,total:0,byWeapon:{}}
 for(const cycle of [0,1])for(const area of [0,4,8])for(let i=0;i<2000;i++){
   g.area=area;g.cycle=cycle
   const slot=i%positions.length,quality=Math.floor(i/positions.length)%5
   const it=rollDrop(g,rollItem(g,slot,quality,1+area*2+cycle*10,false,Math.random()))
   for(const v of Object.values(allStats(it)))assert(Number.isFinite(v))
   assert.equal(Object.keys(it.rolls).length,[2,2,3,4,5][quality])
   const keys=Object.keys(it.rolls).sort()
   for(const key of keys){assert(category(key));add(stats,key);add(groupKeys,category(key))}
   marks.add(keys.join('|'))
   outcomes.add([it.slot,it.weapon,it.requires,it.suit,it.relic,it.aspect,it.gift.maker,it.gift.part,it.gift.key,...keys].join(':'))
   add(tech,[it.gift.maker,it.gift.part,it.gift.key].join('.'))
   if(it.relic)add(special,it.relic)
   if(it.suit)add(piece,it.suit+'.'+(it.slot===10?2:it.slot))
   if(slot===0&&!it.relic&&!it.classBonus&&!it.suit)assert(fits(g,it))
   if(slot===0){assert(forms[it.requires].includes(it.weapon));add(gear,it.weapon);add(profile.byWeapon,it.requires)}
   if(fits(g,it)){assert(Number.isFinite(gain(g,it)));profile.fit++}
   n++;profile.total++
 }
 for(const key of Object.keys(bosses)){
   g.deep={run:{floor:4}}
   for(let j=0;j<260;j++){
    g.deep.seed=Math.floor(Math.random()*2147483647)
    const it=bossDrop(g,key,15)
    if(it.bossTrait)signatures.add(key+'/'+it.name)
    assert.equal(it.bossKey,key)
    assert(Object.values(allStats(it)).every(Number.isFinite))
    bossRolls++
   }
 }
 console.log(kind,profile)
}
console.log('depth',JSON.stringify({n,stats:Object.keys(stats).length,categories:Object.keys(groupKeys).length,statPatterns:marks.size,profiles:outcomes.size,weapons:Object.keys(gear).length,gifts:Object.keys(tech).length,sets:Object.keys(piece).length,relics:Object.keys(special).length,bossRolls,bossPools:Object.keys(bosses).length,signatures:signatures.size}))
assert.equal(Object.keys(gear).length,Object.keys(weapons).length)
assert.equal(Object.keys(tech).length,Object.keys(gifts).length*makers.length*parts.length)
assert.equal(Object.keys(special).length,Object.keys(relics).length)
assert.equal(Object.keys(stats).length,Object.values(statGroups).flat().length)
assert.equal(Object.keys(piece).length,Object.values(suits).flatMap(x=>x.slots).length)
assert.equal(signatures.size,Object.values(bosses).flatMap(x=>x.pool).length)
function render(owner,key){
 const b=sculpt(),look=lookOf(owner)
 if(!['body','legs','cloth','accent'].includes(key))avatarHead(b,look)
 else {
 for(const [k,s]of [['torso',0],['leg',-1],['arm',-1]])baseBody(b,k,s,look)
 mantle(b,1,look)
 }
 const {xyz,rgb}=b.data
 assert(xyz.every(Number.isFinite)&&rgb.every(Number.isFinite))
 return createHash('sha256').update(Buffer.from(Float32Array.from([...xyz,...rgb]).buffer)).digest('hex')
}
for(const kind of callings){
 const g=G.fresh(kind,63)
 for(let identity=0;identity<3;identity++){
  g.appearance={identity}
  const origin=indices(kind,g)
  for(const [key,list]of Object.entries(options)){
    const images=new Set()
    for(let i=0;i<list.length;i++){
     g.appearance=saveLook(g,kind,identity,{...origin,[key]:i})
     const restored=unpackCampaign(packCampaign(g))
     assert.deepEqual(lookOf(restored),lookOf(g))
     assert.equal(avatarKey(restored),avatarKey(g))
     images.add(render(restored,key));looks++
    }
    if(images.size!==list.length)missing.push([kind,identity,key,images.size,list.length])
  }
 }
 g.level=23;g.points=22
 for(let i=0;i<5;i++)for(const path of [0,1])for(const leaf of [0,1])for(const rune of [0,1]){
   if(i)assert(learn(g,i,0));assert(learn(g,i,1+path));assert(!learn(g,i,2-path))
   assert(learn(g,i,3+path*2+leaf));assert(learn(g,i,8+rune));assert(!learn(g,i,9-rune))
   assert(pickSchool(g,path));assert(pickSchool(g,2+leaf));assert(capstone(g))
   assert(pick(g,20));for(const j of [0,1,2,3+leaf])assert(pick(g,j));assert(!pick(g,4-leaf))
   G.recalc(g);assert(saveSet(g,0))
   const restored=unpackCampaign(packCampaign(g))
   assert(removeRune(restored,i));refund(restored,i);pickSchool(restored,4);pick(restored,20)
   assert.equal(restored.points,22);assert(restoreSet(restored,0));G.recalc(restored)
   assert.deepEqual(restored.build,g.build);assert.deepEqual(restored.passives,g.passives)
   assert.equal(capstone(restored),capstone(g));assert.equal(restored.points+spent(restored,i),22)
   refund(g,i);graphs++
 }
}
console.log({looks,graphs,missing})
assert.deepEqual(missing,[])
