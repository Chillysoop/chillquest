import {rollItem,positions} from './src/equipment.js'
import {rollDrop,fits} from './src/loot.js'
import {callings} from './src/callings.js'
import {seeded} from './src/atlas.js'
import assert from 'node:assert/strict'
// Standard item generator only. Equal class, slot and quality weights.
// No scripted rewards, shops, targeted hunts, world treasures or family overrides.
const all={total:0,off:0,own:0,unrestricted:0},seed=seeded(860)
for(const kind of callings){
 const g={archetype:kind,seq:0,difficulty:1,cycle:0}
 const local={total:0,off:0}
 for(const slot of positions.keys())for(let grade=0;grade<=4;grade++)for(let n=0;n<250;n++){
   const it=rollDrop(g,rollItem(g,slot,grade,8,false,seed()))
   local.total++;all.total++
   if(!fits(g,it)){local.off++;all.off++}
   else if(!it.requires)all.unrestricted++
   else all.own++
 }
 console.log(kind,local)
}
assert.equal(all.total,all.own+all.off+all.unrestricted)
console.log(all,all.off/all.total)
