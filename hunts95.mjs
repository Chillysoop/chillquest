import { entrance } from './entrance-fixture.mjs'
import assert from 'node:assert/strict'
import * as G from './src/game.js'
import * as T from './src/town.js'
import { towns } from './src/settlements.js'
import { here } from './src/road.js'
import { seeded, site } from './src/atlas.js'
import { objective, recordFor, idlePosting, terms } from './src/contracts.js'
import { order, CLICK, travelStyle } from './src/scout.js'
const save = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
function until(g, fn, limit = 25000) {
  for (let i = 0; i < limit && !fn() && g.phase !== 'dead'; i++) G.step(g, 0.025)
  assert(
    fn(),
    JSON.stringify([
      g.phase,
      g.area,
      g.contract?.stage,
      g.contract?.point,
      g.contract?.proof,
      g.town?.target,
      g.town?.at,
      g.hero.x,
      g.hero.z,
      g.explore.goal,
      g.wild.map((e) => e.pack),
      g.log.slice(0, 2),
    ]),
  )
}
function client(t) {
  let g = G.fresh()
  g.level = 14
  g.points = 13
  g.gear[0].stats.atk += 110
  g.gear[1].stats.def += 140
  G.recalc(g)
  G.start(g, t.area)
  g.homeId = t.id
  const v = g.settlements[t.id]
  v.unlocked = v.seen.waypoint = true
  assert(T.requestTown(g))
  assert(!G.startContract(g, 2))
  assert(T.walkTown(g, 'waypoint'))
  until(g, () => here(g, 'waypoint'))
  g.town.open = null
  g.policy = 1
  return g
}
function start(g, id) {
  assert(G.startContract(g, id))
  assert(!G.startContract(g, id))
  g = save(g)
  until(g, () => !!g.contract)
  return g
}
import fs from 'node:fs'
import {caseNumber,posting} from './src/contracts.js'
import {snapshot} from './src/save-size.js'
const titles=new Set()
Math.random=seeded(559)
for(const t of towns){
  let g=client(t)
  // Iterate real completed postings using the postgame refresh rule.
  g.postgame={id:'case-check'}
  let last
  for(let n=0;n<3;n++){
    const id=caseNumber(g,t), p=posting(3,t,id)
    assert(!titles.has(p.name))
    titles.add(p.name)
    assert(!p.rule.includes(p.foe))
    g=start(g,3)
    assert.equal(g.contract.caseId,id)
    if(last)assert.notDeepEqual(g.contract.points,last)
    last=g.contract.points
    for(let stage=0;stage<3;stage++){
      assert.equal(g.contract.stage,stage)
      const group=g.wild.filter(e=>e.pack==='job-'+p.steps[stage][0])
      assert.equal(group.length,2)
      if(stage===2)assert(group.some(e=>e.title===p.foe&&e.bounty))
      g=save(g)
      if(process.env.SAMPLES&&t===towns[0])fs.writeFileSync('../tmp/case'+stage+'95.json',JSON.stringify({...snapshot(g,1),userPaused:true}))
      until(g,()=>g.contract.stage>stage)
      if(!stage)assert.equal(g.contract.clue,p.track)
      if(stage===1)assert(g.contract.clue.includes(p.foe))
      if(stage===2)assert(g.contract.proof)
    }
    until(g,()=>g.contract?.paid)
    assert.equal(g.contractWins,n+1)
    until(g,()=>!g.contract&&here(g,'waypoint'))
    g.town.open=null
    console.log('PASS',t.region,id,'combat evidence, reload, proof, payout and rotation')
  }
}
assert.equal(titles.size,9)
let g=client(towns[0])
const c=terms(g,towns[0],3)
delete c.caseId
c.name=posting(3,towns[0]).name
g.settlements.hearthmere.contracts={3:c}
g=start(g,3)
assert.equal(g.contract.caseId,undefined)
assert.equal(g.contract.name,c.name)
assert(!g.wild.some(e=>e.pack==='job-cart'))
until(g,()=>g.contract?.paid)
console.log('PASS legacy bounty finishes on original terms')