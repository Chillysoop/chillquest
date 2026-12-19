import assert from 'node:assert/strict'
import * as G from './src/game.js'
import * as T from './src/town.js'
import {blank} from './src/equipment.js'
import {saveSet} from './src/loadouts.js'
import {modes} from './src/participation.js'
import {seeded} from './src/atlas.js'
Math.random=seeded(63)
let g=G.fresh('vanguard',71)
G.participate(g,'chill',modes.chill.settings)
assert.equal(g.bankRule,3)
g.bankRule=0
g.homeId='hearthmere'
Object.assign(g.settlements.hearthmere,{visits:1,unlocked:true})
g.cycle=1
assert(G.recruit(g,'ranger'))
const item=(who,level=1)=>Object.assign(G.item(g,1,0,level),{requires:who})
const [hero,other]=G.party(g)
for (const h of [hero,other]){
  h.gear[1]=item(h.archetype)
  assert(saveSet(h,0))
  g.bag.push(h.gear[1])
  h.gear[1]=item(h.archetype,12)
  h.gear[1].locked=true
}
g.bag.push(item('vanguard',70),item('ranger',70))
const spare=()=>item('arcanist')
g.bag.push({...spare(),locked:true},{...spare(),relic:'thorns'},spare(),spare())
g.lootPins=[{kind:'relic',key:'thorns',label:'Pinned'}]
g.keepsake={id:g.bag.at(-1).id}
g.review={item:g.bag.at(-2).id}
const protectedIds=g.bag.map(it=>it.id)
while(g.bag.length<80)g.bag.push(spare())
g.overflow=[spare(),spare()]
assert.equal(T.storageList(g).length,0)
g.bankRule=3
const ids=()=>[...g.bag,...g.storage,...g.overflow].map(it=>it.id).sort()
const before=ids()
assert.deepEqual(T.storageList(g).map(it=>it.id),[...g.bag.slice(protectedIds.length),...g.overflow].map(it=>it.id))
// Continuing play dismisses the reward review. A dismissed item is eligible again.
protectedIds.splice(protectedIds.indexOf(g.review.item),1)
g.wild=[]
G.step(g,.025)
assert(g.town?.bankRun)
for(let i=0;g.town&&i<5000;i++){
  if(i===15)g=G.resumeCampaign(JSON.parse(JSON.stringify(g)))
  assert(G.playStep(g,.025))
}
assert(!g.town)
assert.deepEqual(before,ids())
assert.deepEqual(g.bag.map(it=>it.id),protectedIds)
assert.equal(g.overflow.length,0)
g.gear[1]=blank(1)
g.bag=Array.from({length:80},()=>item('vanguard'))
const pending=spare()
g.overflow=[pending]
assert(G.equipFromPack(g,0))
assert.equal(g.bag.length,80)
assert.equal(g.overflow.length,0)
assert.equal(g.bag[0].id,pending.id)
console.log('PASS both heroes, pinned and locked items, saved kits, review, keepsake, upgrade protection, stash conservation across reload and immediate pack refill')
