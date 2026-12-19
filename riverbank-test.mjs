import assert from 'node:assert/strict'
import * as G from './src/game.js'
import * as T from './src/town.js'
import {towns} from './src/settlements.js'
import {seeded,site,field,clear} from './src/atlas.js'
import {district} from './src/streets.js'
import {onBank,welcomeBack} from './src/far-bank.js'
import {cargoAt,findCargo,recoverCargo,formation,guarded} from './src/wayside.js'
import {modes} from './src/participation.js'
import {reviewReward, decision} from './src/decisions.js'
Math.random=seeded(337)
const reload=g=>G.resumeCampaign(JSON.parse(JSON.stringify(g)))
{
  const g=G.fresh('ranger',71)
  G.participate(g,'chill',modes.chill.settings)
  const it=g.bag[0]
  reviewReward(g,it,{title:'A fixed gift'})
  assert(!decision(g))
  reviewReward(g,it,{title:'A vote'},{council:'hearthmere'})
  assert.equal(decision(reload(g)),'reward')
  assert.equal(g.assistance.gear,false)
  assert.equal(g.assistance.skills,false)
  for (let seed=0;seed<3;seed++){
    const book={seed}, e={pack:cargoAt(seed).pack,hp:2}
    g.wild=[];g.enemies=[e]
    findCargo(g,book,g.enemies,G.log)
    recoverCargo(g,book,G.log)
    assert(!book.cargo.done)
    g.enemies=[]
    recoverCargo(g,book,G.log)
    assert(book.cargo.done)
    const before=JSON.stringify(g)
    recoverCargo(g,book,G.log)
    assert.equal(JSON.stringify(g),before)
  }
  g.area=2
  const guard={champion:true,pack:58,hp:5}, escort={pack:58,hp:5}
  g.enemies=[guard,escort]
  formation(g,guard,g.enemies)
  assert(guarded(g,guard,null,false)<1)
  assert.equal(guarded(g,guard,'fire',false),1)
  escort.hp=0
  assert.equal(guarded(g,guard,null,false),1)
  const mirror={pack:102,champion:true}
  formation(g,mirror,[mirror])
  assert.equal(guarded(g,mirror,'fire',false),1)
  assert(guarded(g,mirror,'fire',false)<1)
  assert.equal(guarded(g,mirror,'fire',true),1)
  assert(guarded(g,mirror,'frost',false)>1)
  g.seconds+=3
  assert.equal(guarded(g,mirror,'frost',false),1)
}
console.log('PASS council choices, fixed rewards, once-only cargo, shield and mirror counters')
let g=G.fresh('arcanist',441)
g.settlements.hearthmere.unlocked=true
g.settlements.hearthmere.visits=5
g.taleEndings={1:{answer:1}}
g.storage.push(g.bag.pop())
const id=g.storage[0].id
g.phase='win'
G.advance(g)
assert.equal(g.homeId,null)
assert.equal(g.firstJourney.harbors.hearthmere.visits,5)
assert(towns.every(t=>!g.settlements[t.id].unlocked))
for (const t of towns){
  G.start(g,t.area)
  const gate=site(g,'settlement')
  const city=district(t.area,g.worldSeed,true)
  assert.equal(city.town.name,onBank(g,t).name)
  assert.notEqual(city.town.name,t.name)
  assert.equal(city.nodes.shop.x,district(t.area,g.worldSeed).nodes.forge.x)
  assert(clear(field(g),gate,city.nodes.gate))
  Object.assign(g.hero,{x:gate.x,z:gate.z})
  assert(T.unlock(g))
  assert.equal(G.portalTown(g).name,city.town.name)
  assert(T.requestTown(g))
  g=reload(g)
  assert.equal(T.home(g).name,city.town.name)
  assert.equal(g.storage[0].id,id)
  if(!t.region)assert.match(welcomeBack(g,t),/Ivo/)
  const stock=T.stock(g)
  assert(stock[t.slot].signature)
  assert(T.offers(g)[3].gold>0)
  g.taleEndings[10+3*t.region]={answer:1}
  assert.equal(T.offers(g)[3].gold,0)
}
console.log('PASS three far-bank ports, new street layouts, local benefits, shared chest and crossing memory')

