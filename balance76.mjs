import assert from 'node:assert/strict'
import * as G from './src/game.js'
import {entrance} from './entrance-fixture.mjs'
import {site,memory,seeded} from './src/atlas.js'
import {snapshot} from './src/save-size.js'
import {placePin} from './src/scout.js'
import {fallback} from './src/pressure.js'
import {prepareDelve,delvePressure} from './src/delve-balance.js'
import {expeditionFollowUp} from './src/frontier.js'
import {entranceRank} from './src/field-ui.js'
const save=g=>G.resumeCampaign(JSON.parse(JSON.stringify(snapshot(g,1))))
function start(tier,hc=false){
  Math.random=seeded(441)
  const g=G.fresh('vanguard',441)
  g.difficulty=tier
  g.hardcore=hc
  G.start(g,3)
  g.wild=[]
  entrance(g)
  G.door(g,true)
  const e=g.wild.find(u=>u.id===g.deep.bossId)
  g.wild=g.wild.filter(u=>u.pack===e.pack)
  Object.assign(g.hero,{x:e.x-1,z:e.z})
  G.step(g,.025)
  assert.equal(g.phase,'fight')
  return g
}
const boss=g=>g.enemies.find(u=>u.id===g.deep.bossId)
const values=g=>g.enemies.map(e=>[e.max,e.hp,e.dmg,e.interval,e.openingGuard,e.speed,e.volley])
for(const t of [0,3])assert(!boss(start(t)).delve)
const g=start(1), initial=values(g)
const hc=start(1,true)
assert.deepEqual(values(hc),initial)
assert.equal(entranceRank(hc,'dungeon'),entranceRank(g,'dungeon'))
assert(!delvePressure({...g,postgame:true},'dungeon'))
assert(!delvePressure({...g,contract:{expedition:{depth:5}}},'dungeon'))
assert(boss(g).openingGuard>0)
assert(g.enemies.some(e=>e.delve?.escort))
for(const e of g.enemies)prepareDelve(g,e)
assert.deepEqual(values(g),initial)
assert.deepEqual(values(save(g)),initial)
const savedGuard=structuredClone(boss(g))
savedGuard.hp=Math.floor(savedGuard.max/2)
const ratio=savedGuard.hp/savedGuard.max
prepareDelve({...g,difficulty:0},savedGuard)
assert(!savedGuard.delve && !savedGuard.openingGuard && savedGuard.volley==null)
assert(Math.abs(savedGuard.hp/savedGuard.max-ratio)<.001)
prepareDelve(g,savedGuard)
assert(!savedGuard.openingGuard)
assert(Math.abs(savedGuard.hp/savedGuard.max-ratio)<.001)
const poor={...g,stats:{...g.stats,block:0,atk:5,hp:80},hero:{...g.hero,hp:15,max:80},kit:0}
const ready={...g,stats:{...g.stats,block:.48,atk:300,hp:720},hero:{...g.hero,hp:720,max:720}}
assert.equal(entranceRank(poor,'dungeon'),'Challenging')
assert.equal(entranceRank(ready,'dungeon'),'Easy')
const b=boss(g)
for(const school of ['storm','fire','frost']){
  const test={...g,fronts:[],zones:[]}
  expeditionFollowUp(test,{...b,breach:1,wind:{school}},g.hero)
  assert.equal(test.fronts.length,0)
  expeditionFollowUp(test,{...b,breach:0,wind:{school}},g.hero)
  assert.equal(test.fronts.length,1)
}
b.hp=Math.round(b.max*.66)
const hp=b.hp
g.hero.hp=1
g.ward=g.kit=0
g.cds[3]=5
g.hero.motion=null
g.policy=1
for(const e of g.enemies)e.motion=null
assert(fallback(g))
assert(!fallback({...g,manual:true}))
assert(!fallback({...g,policy:3}))
assert(!fallback({...g,deep:{...g.deep,withdrew:true}}))
const id=b.id
G.step(g,.025)
assert(!g.deep && !g.enemies.length)
assert(g.explore.skipped.includes('dungeon'))
const state=save(g)
const saved=memory(state).shelters.dungeon
assert.equal(saved.regroupLevel,state.level)
assert.equal(saved.wild.find(u=>u.id===id).hp,hp)
assert(placePin(state,site(state,'dungeon')))
for(let i=0;i<800&&!state.deep;i++)G.step(state,.025)
assert(state.deep?.withdrew && state.phase==="walk")
assert.equal(state.deep.bossId,id)
const kept=state.wild.find(e=>e.id===id)
assert.equal(kept.hp,hp)
assert.equal(kept.max,b.max)
console.log('PASS campaign tiers, Hardcore parity, repeated preparation, combat save, counters, withdrawal, manual control, saved floor re-entry')
