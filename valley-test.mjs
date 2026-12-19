import assert from 'node:assert/strict'
import * as G from './src/game.js'
import {frameBudget} from './src/frame-budget.js'
import {forOtherClasses,storeItems} from './src/town.js'
import {surface} from './src/atlas.js'
import {stonesFor} from './src/carving-sites.js'
import {modes,choices} from './src/participation.js'
const f=frameBudget()
let now=0
const frames=(n,dt,mode=0,playing=true)=>{for(let i=0;i<n;i++)f.sample(now+=dt,playing,mode,1024)}
frames(37,41);assert(!f.compact)
frames(37,41);assert(f.compact)
frames(200,16);assert(f.compact)
frames(1200,16);assert(!f.compact)
frames(240,52,2);assert(!f.compact)
frames(180,90,0,false);assert(!f.compact)
console.log('PASS auto detail response, recovery delay, forced High and pause')
const g=G.fresh('vanguard',71)
G.participate(g,'chill',modes.chill.settings)
assert.equal(choices(g).levels,3)
assert.equal(g.pauses.milestones,true)
g.partner={archetype:'ranger'}
g.bag=Array.from({length:80},(_,i)=>({id:i+1,requires:i===3?'reaver':'ranger'}))
g.overflow=[{id:147,requires:'arcanist'},{id:149,requires:'vanguard'},{id:155,requires:'reaver'}]
g.loadouts={vanguard:[{ids:[155]}]}
g.storage=[]
assert.deepEqual(forOtherClasses(g).map(i=>i.id),[4,147])
assert(!storeItems(g,'depositOther'))
g.town={at:'stash'}
assert(storeItems(g,'depositOther'))
assert.deepEqual(g.storage.map(i=>i.id),[4,147])
assert.equal(g.bag.length,80)
assert.equal(g.overflow[0].id,155)
assert.equal(g.bag[0].id,149)
assert(!storeItems(g,'depositOther'))
console.log('PASS party-aware off-class storage, saved gear, held items and refill')
for(const seed of [441,71,1771,891]){
 const a=G.fresh('reaver',seed)
 for(const cycle of [0,1]){
  a.cycle=cycle
  const at=surface(a),before=at.cost.slice(),map=stonesFor(at,at.parts[0].seed)
  assert(map.size>=9)
  assert.equal(new Set(map.values()).size,3)
  for(const [grove,id] of map){
    assert(at.groves.includes(grove))
    assert(id>=cycle*3&&id<cycle*3+3)
    assert(grove.radius>1.6)
  }
  assert.deepEqual(at.cost,before)
 }
}
console.log('PASS six carving styles placed on existing obstacles across eight chapter maps')

