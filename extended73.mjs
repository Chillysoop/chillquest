import assert from 'node:assert/strict'
import * as G from './src/game.js'
import {readSlot,writeSlot,erase,storageKey} from './src/library.js'
import {seeded} from './src/atlas.js'
import {recordJunction,notebook,nextStep} from './src/roam.js'
import {modes} from './src/participation.js'
import {order} from './src/scout.js'

Math.random=seeded(73)
const data=new Map()
globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
for(const n of [1,2,3]){
 const original=G.fresh('ranger',71)
 assert(writeSlot(n,original,true))
 const a=readSlot(n).data,b=readSlot(n).data
 b.gold+=100;assert(writeSlot(n,b))
 const latest=data.get(storageKey(n))
 assert(!writeSlot(n,a))
 assert.equal(latest,data.get(storageKey(n)))
 assert(writeSlot(n,b))
 assert(erase(n))
 assert(!writeSlot(n,b))
 assert.equal(readSlot(n).data,undefined)
}
console.log('PASS changed or erased slots protected across all save keys')
const points=Array.from({length:32},(_,i)=>({key:String(i),x:i*3,z:0}))
const r=notebook({})
for(const [i,p] of points.entries())recordJunction(r,{...p,exits:[points[i-1],points[i+1]].filter(Boolean)})
const normal={policy:1},post={...normal,revisit:x=>Math.floor(x/32)}
assert(!nextStep(r,normal))
for(let i=0;i<180;i++){
 const from=r.nodes[r.at],step=nextStep(r,post)
 assert(step&&Math.abs(step.x-from.x)===3)
 recordJunction(r,r.nodes[String(step.x/3)])
}
assert(r.revisits>4)
console.log('PASS completed network travels over known edges, campaign fallback unchanged')
for(const type of ['vanguard','reaver','arcanist','ranger']){
 let g=G.fresh(type,441)
 G.participate(g,'active',modes.active.settings)
 g.activeTourSeen=true
 // Isolate command ownership and pause-free travel from combat decisions.
 g.wild=[]
 const {x,z}=g.hero
 for(let i=0;i<900;i++){
   assert(order(g,{x:x+(i%2?0:2),z}))
   for(let j=0;j<80;j++)assert(G.playStep(g,.025))
   if(i%30===0){
    assert(writeSlot(1,g));const pin=g.explore.order
    g=readSlot(1).data
    assert.deepEqual(g.explore.order,pin)
   }
   assert(g.manual && !g.idle && g.policy===3 && !g.cast)
   assert(Math.hypot(g.hero.x-g.explore.order.x,g.hero.z-g.explore.order.z)<.1)
 }
 assert(erase(1))
 console.log('PASS',type,'30 minutes of Active orders and save cycles')
}
