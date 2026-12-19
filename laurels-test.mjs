import {order,travelStyle} from './src/scout.js'
import {field} from './src/atlas.js'
import {hallLine} from './src/keep.js'
import {voyageJournal} from './src/voyage.js'
import assert from 'node:assert/strict'
import * as G from './src/game.js'
import {seeded} from './src/atlas.js'
import {along,route} from './src/road.js'
import {learn} from './src/skills.js'
import {guild,guildProgress,register,victory} from './src/chronicle.js'
import {packCampaign,unpackCampaign} from './src/backup.js'
import {roadCast} from './src/final-road.js'
import {entrance} from './entrance-fixture.mjs'
import {expeditionId,itineraryFor,planTrip} from './src/expeditions.js'
import {beginVoyage} from './src/voyage.js'
const store = new Map()
Object.defineProperty(globalThis,'localStorage',{value:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},configurable:true})
function hero(seed,mask=0) {
  Math.random=seeded(seed)
  const g=G.fresh('ranger',seed)
  g.heroName='Rowan'
  g.runId='round'+seed
  beginVoyage(g,false)
  if(mask)g.ascension=mask
  g.level=25
  g.points=24
  for(const i of [1,2,4])assert(learn(g,i,0))
  g.gear[0].stats.atk+=430
  g.gear[1].stats.def+=490
  g.gear[0].aspect=2
  g.phase='win'
  assert(!register(g))
  G.advance(g)
  return g
}
const load=g=>unpackCampaign(packCampaign(g))
for(const seed of [30,61,83]){
  let g=hero(seed,seed===30?0:1)
  G.start(g,8)
  const x=along(8,65)
  Object.assign(g.hero,{x,z:route(x,8)})
  g.trail=x
  g.policy=1
  const stages=new Set()
  let paused=false, reset=false, regrouped=false
  const stops=new Set()
  for(let i=0;i<45000&&g.phase!=='win';i++){
    const road=g.atlas[8].ascent
    assert(road)
    const foes=[...g.wild,...g.enemies]
    if(g.castle&&g.phase==='stop'){
      if(!stops.has(g.site))g=load(g)
      stops.add(g.site)
      assert.equal(road.step,3)
      assert(!g.wild.some(e=>e.boss))
      if(g.site==='shop'){
        g.gold=99999
        if(!g.castle.boughtTest&&!regrouped){
          assert(G.buy(g,0))
          assert.equal(g.shop[0],null)
          g.castle.boughtTest=true
        }
        if(regrouped)assert.equal(g.shop[0],null)
      }else if(!regrouped){
        g.gems=99
        assert(G.forge(g,g.gear[0]))
      }
      G.leave(g)
      continue
    }
    if(g.castle)assert(g.hero.x<407 && g.hero.x>=321)
    if(road.step<3)assert(!foes.some(e=>e.boss && !e.below))
    for(const e of g.enemies){
      if(e.marshal)stages.add(e.marshal)
      if(e.march===3)stages.add(4)
    }
    if(road.step===1 && !reset){
      reset=true
      g.phase='dead'
      g.hero.hp=0
      G.retry(g)
      assert.equal(g.atlas[8].ascent.step,1)
      assert(g.castle)
    }
    if(road.step===2 && !paused && g.enemies.some(e=>e.marshal)){
      g=load(g)
      assert(g)
      paused=true
    }
    if(g.phase==='dead' && !regrouped) {
      // A weaker build can fail the last fight. Regroup with stronger gear.
      assert.equal(road.step,3)
      regrouped=true
      g.gear[0].stats.atk+=900
      g.gear[1].stats.def+=1000
      G.retry(g)
      assert(g.atlas[8].ascent.step===3 && g.castle && g.castle.visits===0)
    }
    G.step(g,.025)
  }
  assert.equal(g.phase,'win',JSON.stringify([seed,g.phase,g.area,g.hero.x,g.hero.z,g.atlas[8]?.ascent?.step,g.explore.goal,[...stages],g.log.slice(0,2)]))
  assert.deepEqual([...stages],[1,2,3,4])
  assert(paused&&reset)
  assert.deepEqual([...stops],['shop','forge'])
  assert(g.chronicle.damage && g.chronicle.biggest && g.chronicle.first)
  const journal=voyageJournal(g,()=>'',x=>x)
  assert(journal.includes(hallLine(g,0))&&journal.includes(hallLine(g,4)))
  const rec= victory(g)
  assert(register(g))
  assert(register(load(g)))
  assert.equal(guild()[0].id,rec.id)
  assert.equal(G.advance(g),false)
  assert.equal(g.cycle,1)
  assert.equal(g.phase,'win')
  console.log('PASS linear gauntlet, saved checkpoints, victory and archive',seed)
}
{
  const g=hero(59)
  G.start(g,8)
  const x=along(8,73)
  Object.assign(g.hero,{x,z:route(x,8)})
  g.trail=x
  for(let i=0;!g.castle&&i<200;i++)G.step(g,.025)
  assert(g.castle)
  assert(!field(g).free(398,240))
  assert(order(g,{x:398,z:240}))
  assert(g.explore.order.x<=337)
  assert(G.withdrawKeep(g))
  assert(!g.castle)
  assert(g.atlas[8].ascent.last.length)
  travelStyle(g,1)
  for(let i=0;i<300&&!g.castle;i++)G.step(g,.025)
  assert(g.castle)
  assert(order(g,{x:398,z:240}))
  for(let i=0;i<1200&&g.atlas[8].ascent.step===0;i++)G.step(g,.025)
  assert.equal(g.atlas[8].ascent.step,1)
  assert(field(g).free(349,240)&&!field(g).free(367,240))
  console.log('PASS manual gates, withdrawal, automatic return and map limits')
}
assert.equal(guild().length,3)
assert(!guildProgress(guild()).available(3))
const g=hero(145,2)
assert(G.recruit(g,'vanguard'))
entrance(g)
assert.equal(itineraryFor(g).trial,2)
assert(!planTrip(g,'trial',0))
assert(G.startContract(g,expeditionId))
assert.equal(g.contract.trial.mask,2)
G.finishContract(g)
g.phase='win'
register(g)
assert.equal(guild()[0].heroes.length,2)
assert(guildProgress(guild()).available(3))
assert(!guildProgress(guild()).available(7))
for(const m of [1,2,3]){
 const e={x:0,z:0,marshal:m,pack:'s'}
 const h={x:1,z:1}
 const team={enemies:[e]}
 const first=roadCast(e,h,team),second=roadCast(e,h,team)
 assert(first.t>0 && second.t>0 && first.type!==second.type)
 if(m===1)assert(first.from && second.from)
 if(m===2)assert(first.move==='push'&&second.move==='pull')
 if(m===3)assert(first.move==='blink'&&second.inner)
}
console.log('PASS campaign-level modifiers, shared archive, unlocks, attack sequences')

