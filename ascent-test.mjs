import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { entrance } from './entrance-fixture.mjs'
import { seeded } from './src/atlas.js'
import { learn } from './src/skills.js'
import { expeditionId, planTrip, itineraryFor } from './src/expeditions.js'
import { idlePosting } from './src/contracts.js'
import { towns } from './src/settlements.js'
import { trialPower, tickTrial, beginTrial, settleTrial, eligibleTrial, canFocus } from './src/trials.js'

Math.random = seeded(621)
const reload = g => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
function gate(kind='vanguard', build=true) {
  const g = G.fresh(kind)
  g.level = 19
  g.gear[0].stats.atk += 150
  g.gear[1].stats.def += 220
  g.points = 16
  if(build) {
    for (const i of [1,2,4]) assert(learn(g,i,0))
    g.gear[0].aspect = 2
  }
  g.cycle = 2
  g.contractsOpen = true
  G.start(g,0)
  return entrance(g)
}
function wait(g, done) {
  for(let i=0;i<24000 && !done();i++) G.step(g,.025)
  assert(done(),JSON.stringify([g.phase,g.contract?.stage,g.contract?.trial,g.log.slice(0,2)]))
}
{
  const g = gate()
  g.cycle = 1
  assert(!planTrip(g,'trial',1))
  g.expeditionPlan = { trial:1, focus:3 }
  assert.equal(itineraryFor(g).trial,undefined)
  assert(G.startContract(g,expeditionId))
  assert(!reload(g).contract.trial)
  G.finishContract(g)
  g.cycle = 2
  entrance(g)
  assert(!G.startContract({...g,town:{}},expeditionId))
  for(const mask of [-1,1.1,3,5,6,7,8])assert(!planTrip(g,'trial',mask))
  assert(planTrip(g,'trial',1))
  assert(!planTrip(g,'trialFocus',3))
  Object.assign(g,{idle:true, contractMode:'expedition', contractRisk:1})
  assert.equal(idlePosting(g,towns[0]),undefined)
  assert(!G.startContract(g,expeditionId))
  g.contractRisk=2
  assert.equal(idlePosting(g,towns[0]),expeditionId)
  assert(G.startContract(g,expeditionId))
  assert(!planTrip(g,'trial',0))
  g.expeditionPlan.trial=4
  assert.equal(reload(g).contract.trial.mask,1)
  G.finishContract(g)
  assert(!g.trialDepths)
  entrance(g)
  assert(!G.startContract(g,expeditionId))
  assert(planTrip(g,'trial',0))
  assert.equal(itineraryFor(g).risk,1)
}
{
  const c={expedition:{trial:7,depth:4,focus:3}},g={}
  beginTrial(c)
  const t=c.trial,hit=(id,combo=false,ward=0)=>trialPower(t,id,combo,ward,()=>{})
  assert.equal(hit(null,true,100),.6*.6*.6)
  hit(0)
  tickTrial(t,3.1)
  hit(1)
  hit(2)
  assert.equal(t.proved,0)
  assert.equal(hit(0,true,1),1.1*1.1*1.1)
  assert.equal(hit(null),1.1*1.1*1.1)
  tickTrial(t,4.1)
  assert.equal(hit(null),.6*.6*.6)
  assert.equal(t.proved,7)
  const prize={}
  settleTrial(g,c,prize)
  settleTrial(g,c,prize)
  assert.equal(prize.aspect,3)
  assert.equal(g.ore,12)
  assert.equal(g.trialDepths[7],4)
}
{
  for(const timely of [false,true]){
    const g={cycle:2, contractsOpen:true, trialDepths:{1:4,2:1,4:1,5:2,6:1}}
    const c={expedition:{trial:3,depth:6,focus:0}}, item={aspect:4}
    assert(!canFocus(g,2,0))
    beginTrial(c)
    const hit=(id,r)=>trialPower(c.trial,id,r,0,()=>{})
    hit(0,false)
    hit(1,false)
    tickTrial(c.trial,timely ? 3.5 : 4.2)
    hit(2,true)
    assert.equal(c.trial.proved,3)
    assert.equal(c.trial.synced,timely)
    settleTrial(g,c,item)
    assert.equal(item.aspect,timely?0:4)
    assert.equal(canFocus(g,2,0),timely)
    assert.equal(eligibleTrial(g,7),timely)
    assert(!canFocus(g,1,1))
  }
}
for(const kind of ['vanguard','ranger','arcanist','reaver']){
  let g = gate(kind)
  assert(planTrip(g,'trial',1))
  assert(G.startContract(g,expeditionId))
  wait(g,()=>g.contract?.stage===1)
  g=reload(g)
  wait(g,()=>g.contract?.paid)
  assert.equal(g.trialDepths?.[1],1,g.contract.trial.result)
  assert(g.deep.portal)
  assert(canFocus(g,1,3) && !canFocus(g,1,0))
  G.finishContract(g)
  g=reload(g)
  g.trialDepths[2]=4
  g.trialDepths[4]=1
  assert(eligibleTrial(g,3) && !eligibleTrial(g,7))
  assert(canFocus(g,3,1))
  entrance(g,'cave')
  assert(planTrip(g,'depth',2) && planTrip(g,'trial',3))
  assert(!planTrip(g,'trialFocus',5))
  assert(planTrip(g,'trialFocus',3))
  assert(G.startContract(g,expeditionId))
  g=reload(g)
  wait(g,()=>g.contract?.paid)
  const prize=[...g.overflow,...g.bag].find(it=>it.id===g.review?.item)
  console.log(kind,g.contract.trial.result)
  assert.equal(g.trialDepths[3],2)
  assert.equal(prize?.aspect,3)
  assert(g.ore>=7)
  assert.equal(g.trialDepths[2],4)
  G.finishContract(g)
  g.phase='win'
  assert.equal(G.advance(g),false)
  assert.equal(reload(g).trialDepths[3],2)
}
{
  const g=gate('vanguard',false)
  assert(planTrip(g,'trial',1))
  assert(G.startContract(g,expeditionId))
  wait(g,()=>g.contract?.paid)
  assert(!g.trialDepths && g.contract.item)
  assert.match(g.contract.trial.result,/Standard reward/)
}
{
  let g=gate('arcanist')
  g.bestDepth=9
  g.trialDepths={1:4,2:4,4:4,3:6,5:6,6:6}
  g.gear[1].stats.def+=400
  g.gear[0].stats.atk+=520
  g.gear[1].aspect=1
  G.recalc(g)
  assert(planTrip(g,'depth',10) && planTrip(g,'trial',7) && planTrip(g,'trialFocus',1))
  assert(G.startContract(g,expeditionId))
  wait(g,()=>g.contract?.stage===1)
  g=reload(g)
  wait(g,()=>g.contract?.paid)
  assert.equal(g.trialDepths[7],10,JSON.stringify(g.contract.trial))
  const before=g.ore
  g=reload(g)
  assert.equal(g.ore,before)
  assert.equal(g.trialDepths[7],10)
  console.log('PASS full depth with all guards, reload and payout')
}
console.log('PASS trial gates, idle risk, counters, replay records, targeted rewards and standard fallback')


