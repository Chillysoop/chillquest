import {readCampaign} from './src/archive.js'
import {encodeSlot,decodeSlot} from './src/slot-codec.js'
import {snapshot,unpack} from './src/save-size.js'
import * as G from './src/game.js'
import {readSlot,writeSlot,storageKey} from './src/library.js'
import {seeded} from './src/atlas.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
Math.random=seeded(92)
const store=new Map()
globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}
for(const [i,key] of ['start','end','free'].entries()){
 const source='../tmp/sample92-'+key+'.json'
 const raw=fs.existsSync(source)?fs.readFileSync(source,'utf8'):JSON.stringify(G.fresh('reaver',441))
 const id=i+1
 store.set(storageKey(id),raw)
 const g=readSlot(id).data
 assert(g)
 const t=performance.now()
 assert(writeSlot(id,g))
 const ms=performance.now()-t
 const compact=store.get(storageKey(id))
 console.log(key,Buffer.byteLength(raw),compact.length*2,Buffer.byteLength(compact),ms.toFixed(1)+'ms')
 assert(compact.length*2<150000)
 const copy=readSlot(id).data
 assert.deepEqual(JSON.parse(JSON.stringify(copy)),JSON.parse(JSON.stringify({...g,fx:[]})))
 if(g.contract){
   assert(g.contract.saved.explore.roam.nodes)
   const wins=g.contractWins||0
   for(let n=0;n<30000&&(copy.contractWins||0)<wins+1;n++)assert(G.playStep(copy,.025))
   assert(copy.contractWins>wins)
   assert(copy.idle)
   const seed=store.get(storageKey(id))
   for(let i=0;i<40000 && (copy.contractWins||0)<wins+5;i++)assert(G.playStep(copy,.025))
   assert(copy.contractWins>=wins+5)
   assert(writeSlot(id,copy))
   console.log('after five more payouts',store.get(storageKey(id)).length*2)
   const off=G.resumeCampaign(readCampaign(seed))
   off.contractRisk=0;off.riskChosen=true
   for(let i=0;i<9000;i++)assert(G.playStep(off,.025))
   assert.equal(off.contractWins,wins)
   assert(!off.contract)
   console.log('PASS live contract reload through next contract reward')
 }
}
const input={name:'🦝',test:'æé猫'.repeat(30000)}
const packed=encodeSlot(input)
assert.deepEqual(decodeSlot(packed),input)
assert.throws(()=>decodeSlot(packed.slice(0,-7)+'abcde"}'))
console.log('PASS 3 slots, Unicode, corruption rejection and lossless state')

