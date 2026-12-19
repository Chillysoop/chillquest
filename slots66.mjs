import assert from 'node:assert/strict'
import * as G from './src/game.js'
import {saveSet,restoreSet} from './src/loadouts.js'
import {blank,positions,packCapacity,dress,suits,pieceCount,bonuses} from './src/equipment.js'
import {modes} from './src/participation.js'
import {seeded} from './src/atlas.js'
Math.random=seeded(665)
let g=G.fresh('vanguard',441)
G.participate(g,'chill',modes.chill.settings)
g.cycle=1
g.bankRule=0
assert(G.recruit(g,'ranger'))
g.gear.length=g.partner.gear.length=12
assert(saveSet(g,0))
g.bag=Array.from({length:40},()=>G.item(g,1,1))
g.overflow=Array.from({length:45},()=>G.item(g,1,1))
const ids=()=>[...g.bag,...g.overflow].map(it=>it.id)
const before=ids()
const reload=()=>{ g=G.resumeCampaign(JSON.parse(JSON.stringify(g)));assert(g) }
reload()
assert.equal(g.bankRule,0)
assert.equal(g.bag.length,packCapacity)
assert.equal(g.overflow.length,5)
assert.deepEqual(before,ids())
for(const h of [g,g.partner]){
  assert.equal(h.gear.length,15)
  assert(h.gear.slice(12).every(it=>it.empty))
}
let index=79
const equip=(slot,other=false)=>{
 const it=G.item(g,slot,2)
 it.requires=other?'ranger':'vanguard'
 g.bag[index]=it
 assert(G.equipFromPack(g,index--,other))
 assert.equal((other?g.partner:g).gear[slot].id,it.id)
}
for(const i of [12,13,14]){equip(i);equip(i,true)}
const worn=()=>[g,g.partner].map(h=>h.gear.map(it=>it.id))
const first=worn()
assert(restoreSet(g,0))
assert.deepEqual(worn(),first)
assert(saveSet(g,1))
g.bag.push(G.item(g,1,1))
for(const i of [12,13,14])equip(i)
reload()
assert(restoreSet(g,1))
assert.deepEqual(worn(),first)
for(const [key,s] of Object.entries(suits)){
  let firstBonus
  for(const omit of s.slots){
    const pieces=positions.map((_,i)=>blank(i))
    for(const slot of s.slots)if(slot!==omit) pieces[slot]=dress(G.item(g,slot,2),key)
    assert.equal(pieceCount(pieces,key),4)
    firstBonus??=bonuses(pieces)
    assert.deepEqual(bonuses(pieces),firstBonus)
    if(!pieces[2].empty){
      pieces[10]=dress(G.item(g,10,2),key)
      assert.equal(pieceCount(pieces,key),4)
    }
  }
}
console.log('PASS legacy overflow, partner gear, legacy and current loadouts, set substitutions and dual rings')
