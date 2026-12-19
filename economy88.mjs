import assert from 'node:assert/strict'
import * as G from './src/game.js'
import * as T from './src/town.js'
import {seeded} from './src/atlas.js'
import {callings} from './src/callings.js'
import {modes} from './src/participation.js'
import {autoTarget,progressHunt,focusHunt,setHunt,huntGoal,huntTarget,selectiveHunt} from './src/crafting.js'
import {fits,stamp} from './src/loot.js'
import {rollItem,blank} from './src/equipment.js'
import {compareBuild} from './src/build-fit.js'
import {prepare} from './src/pressure.js'
import {HARD,MEDIUM,EASY} from './src/difficulty.js'
Math.random=seeded(880)
const copy=g=>G.resumeCampaign(JSON.parse(JSON.stringify(g)))
function dressed(kind){
 const g=G.fresh(kind,441)
 g.level=12
 g.gear=g.gear.map((_,i)=>G.item(g,i,2,6))
 G.recalc(g)
 G.setIdle(g,true)
 return g
}
for (const kind of callings) {
 const g=dressed(kind)
 assert(selectiveHunt(g))
 g.huntPoints=2
 assert.equal(progressHunt(g,{},8),null)
 assert.equal(g.huntPoints,2)
 progressHunt(g,{elite:true},8)
 assert.equal(g.huntPoints,6)
 const pending=huntTarget(g)
 g.gear[pending.slot].locked=true
 assert.notEqual(huntTarget(g).slot,pending.slot)
 progressHunt(g,{pursuit:true},8)
 assert.equal(g.huntPoints,12)
 const last=[]
 for(let i=0;i<40;i++){
  g.huntPoints=huntGoal-1
  const next=copy(g)
  const it=progressHunt(g,{boss:true},8)
  assert.deepEqual(it,progressHunt(next,{boss:true},8))
  assert(fits(g,it)&&!g.gear[it.slot].locked&&!last.slice(-3).includes(it.slot))
  last.push(it.slot)
  assert.equal(g.huntPoints,5)
 }
 assert.equal(g.recentHunts.length,3)
 const slot=last.at(-1)
 g.gear[slot]=blank(slot)
 assert.equal(autoTarget(g).slot,slot)
 progressHunt(g,{},8)
 assert.equal(g.huntPoints,6)
 for (const it of g.gear) it.locked=true
 assert(!huntTarget(g))
 assert(setHunt(g,3))
 g.huntPoints=19
 assert.equal(progressHunt(g,{},8).slot,3)
 assert.equal(g.huntPoints,0)
 assert(focusHunt(g,({vanguard:'glass',ranger:'sparkpin',reaver:'marrow',arcanist:'lens'})[kind]))
 g.huntPoints=19
 assert.equal(progressHunt(g,{},8).slot,2)
 g.high=8
 assert(G.shopStock(g).every(it=>fits(g,it)&&it.quality<=3))
 assert.equal(G.victoryTier(g,0),G.gearTier(g,0))
 assert.equal(G.victoryTier(g,8),G.gearTier(g,8)+2)
 assert.equal(G.victoryTier({...g,cycle:1},8),18)
 assert.equal(G.victoryTier({...g,contract:{expedition:{}}},8),9)
 assert.equal(G.guardianDrop(g,8).tier,12)
}
console.log('PASS automated and explicit hunt rules, focus, locks, reloads, slot rotation, boss tiers and stock')
{
 const g=dressed('vanguard')
 g.gear[2]=stamp(g.gear[2],'shepherd')
 const other=structuredClone(g.gear[10])
 const same=stamp(structuredClone(other),'shepherd')
 assert.equal(compareBuild(g,same,10).effects,compareBuild(g,other,10).effects)
 g.gear[2]=stamp(g.gear[2],'glass')
 g.plans[g.tactic].tag='recovery'
 assert.equal(compareBuild(g,same,10).effects,16)
 const old={seq:0,archetype:g.archetype}
 for(const tier of [1,4,7,10,14]){
  const it=rollItem(old,0,2,tier,false,.5)
  const base=Math.round(4+.8*(tier-1+2*2.18))
  assert.equal(it.rolls.atk.min===Math.floor(base*.75),tier<=4)
 }
}
console.log('PASS overlapping powers, preference weight and early vs later stat progression')
{
 const g=dressed('ranger')
 g.homeId='hearthmere'
 Object.assign(g.settlements.hearthmere,{visits:1,unlocked:true})
 g.bag=[]
 for(let i=0;i<61;i++)g.bag.push({...G.item(g,1),stats:{def:0},quality:3})
 g.bag[0].locked=true
 const keep=g.bag[0].id
 const ids=g.bag.map(it=>it.id)
 g.townAI.next=g.seconds+100
 assert(!T.idleReason(g))
 assert(T.requestTown(g,{what:'gear',text:'Preparing'}))
 assert(g.town.queue.includes('stash'))
 for(let i=0;i<4000&&!g.storage.length;i++)G.step(g,.025)
 assert(g.storage.length>0)
 assert(g.bag.some(it=>it.locked&&it.id===keep))
 const all=[...g.storage,...g.bag,...g.gear]
 for(const id of ids)assert.equal(all.filter(it=>it.id===id).length,1)
 assert.deepEqual(copy(g).lastDeposit,g.lastDeposit)
}
console.log('PASS existing trip deposits, no extra trip, protected gear, unique IDs and save')
for(const tier of [EASY,MEDIUM,HARD]){
 const g=G.fresh('ranger',441)
 G.participate(g,'idle',modes.idle.settings)
 g.difficulty=tier
 G.start(g,7)
 const e=g.wild.find(v=>v.pack===120&&v.boss)
 prepare(g,e)
 if(tier===EASY)assert(!e.roadBudget)
 else assert(e.roadBudget.hp>1)
 const max=e.max
 e.hp=Math.round(max*.51)
 for(let i=0;i<8;i++)prepare(g,e)
 assert.equal(e.max,max)
 assert.equal(e.hp,Math.round(max*.51))
}
console.log('PASS stable encounter scaling and Easy exemption')

