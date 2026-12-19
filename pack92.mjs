import assert from 'node:assert/strict'
import * as G from './src/game.js'
import * as T from './src/town.js'
import {seeded} from './src/atlas.js'
Math.random = seeded(901)
const g=G.fresh('vanguard',441)
Object.assign(g.settlements.hearthmere,{visits:1,unlocked:true})
g.homeId='hearthmere'
g.level=15
g.gear=g.gear.map((_,i)=>G.item(g,i,3,9))
G.recalc(g)
G.setIdle(g,true)
g.bag=Array.from({length:74},(_,i)=>G.item(g,i%g.gear.length,0,1))
const protect=g.bag[0]
protect.locked=true
g.keepLoot=false
g.seconds=60
console.log(g.phase,g.bag.length,T.storageList(g,3).length)
const reason=T.idleReason(g)
assert.equal(reason?.what,'spares')
assert(T.requestTown(g,reason))
for(let n=0;n<8000&&g.town;n++) G.step(g,0.025)
console.log('after',g.bag.length,g.storage.length)
assert(g.bag.length<=60)
assert(g.bag.includes(protect))
console.log('PASS protected item and spare capacity')

