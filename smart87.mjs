import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { recordFind, keeperPool,keepers,firstHunt,treasureKeys } from './src/treasures.js'
import { seeded } from './src/atlas.js'
import { callings,forms } from './src/callings.js'
import { towns } from './src/settlements.js'
import { stock } from './src/town.js'
import { rollItem, positions,setsAt } from './src/equipment.js'
import { fits,relics,rollDrop,classPrize,stamp,vaultPower } from './src/loot.js'
import { huntGoal,progressHunt,focusHunt,setHunt } from './src/crafting.js'
import { available,contracts } from './src/contracts.js'
Math.random=seeded(870)
const copy=g=>G.resumeCampaign(JSON.parse(JSON.stringify(g)))
let count=0
function check(g,it) {
 assert(fits(g,it),g.archetype+' '+it.name)
 if(it.slot===0)assert(forms[g.archetype].includes(it.weapon))
 if(it.relic)assert(!relics[it.relic][4]||relics[it.relic][4]===g.archetype)
 count++
}
for (const kind of callings) {
 const g=G.fresh(kind,441)
 g.level=12
 const ids=new Set(),sets=new Set(), stats=new Set()
 for(const slot of positions.keys())for(let q=0;q<5;q++)for(let n=0;n<250;n++){
  const raw=rollItem(g,slot,q,8,false,Math.random())
  const alt=rollDrop({...g,slots:[0,4,5,6],build:[],gear:[]},structuredClone(raw))
  const it=rollDrop(g,raw)
  assert.deepEqual(it,alt)
  check(g,it)
  if(it.suit)sets.add(it.suit+'-'+slot)
  if(it.relic)ids.add(it.relic)
  if(slot===0&&q===4)stats.add(JSON.stringify(it.stats))
 }
 assert(stats.size>200)
 assert.deepEqual(ids,new Set(Object.keys(relics).filter(k=>!relics[k][4]||relics[k][4]===kind)))
 assert.deepEqual(sets,new Set(positions.flatMap((p,i)=>setsAt(i).map(k=>k+'-'+i))))
 for(const t of towns) {
  g.town={id:t.id}
  g.settlements[t.id].unlocked=true
  for(const it of stock(g))if(it)check(g,it)
 }
 g.town=null
 for(const k of ['embers','glass','bell','dawn','mist','comet','ferry','thaw','silk','lens']){
  const key=classPrize(g,k)
  assert.equal(relics[key][1],relics[k][1])
  check(g,stamp(G.item(g,relics[k][1],3),key))
 }
 for(const id of [0,1])assert.equal(relics[vaultPower(g,id)][4],kind)
 for(const q of keepers) {
  const pool=keeperPool(g,q.index)
  assert(pool.length>0)
  for(const target of q.items)for(let n=0;n<20;n++){
   const it=G.keeperPrize(g,q.index,target)
   assert(pool.includes(it.relic))
   check(g,it)
  }
 }
 const foreign=kind==='ranger'?'arcanist':'ranger'
 const legacy=stamp(G.item(g,0,3),foreign==='ranger'?'swiftwing':'comet')
 legacy.locked=true
 recordFind(g,legacy)
 g.storage.push(legacy)
 g.hunt={kind:foreign,slot:0,focus:legacy.relic}
 g.focusProgress={[legacy.relic]:2}
 g.huntPoints=huntGoal-1
 g.settlements.hearthmere.contracts={2:{target:{kind:foreign,slot:0}}}
 const off=kind==='vanguard'?'hoarfrost':'anvil'
 const old=firstHunt+treasureKeys.indexOf(off)
 g.wantedRelic=old
 g.contract={id:old,key:off,keeper:contracts[old].keeper,stage:2,name:contracts[old].name}
 const r=copy(g)
 assert.deepEqual(r.storage.at(-1),JSON.parse(JSON.stringify(legacy)))
 assert.equal(r.hunt.kind,kind)
 assert.equal(r.huntPoints,huntGoal-1)
 assert.equal(r.settlements.hearthmere.contracts[2].target.kind,kind)
 assert.equal(r.contract.stage,2)
 assert.equal(r.contract.keeper,g.contract.keeper)
 assert.equal(r.contract.id,r.wantedRelic)
 assert.notEqual(old,r.wantedRelic)
 assert.equal(r.contract.key,contracts[r.wantedRelic].key)
 assert(!available(r,towns[0],old))
 const focused=r.hunt.focus
 assert.equal(relics[focused][4],kind)
 assert.equal(r.focusProgress[focused],2)
 assert(!focusHunt(r,legacy.relic))
 assert(!setHunt(r,7,foreign))
 const prize=progressHunt(copy(r),{},6)
 assert.equal(prize.relic,focused)
 check(r,prize)
 assert.deepEqual(prize,progressHunt(r,{},6))
 console.log('PASS',kind,ids.size,'powers,',sets.size,'set/slot pairs,',stats.size,'distinct Mythic weapon rolls')
}
console.log('PASS',count,'items, skill independence, stock, reward slots, locked legacy gear, active bounty, banked progress and reload')
