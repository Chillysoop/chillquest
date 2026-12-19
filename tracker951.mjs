import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { activeQuests } from './src/quest-tracker.js'
const g=G.fresh('ranger',71)
const rows=()=>activeQuests(g)
assert.deepEqual(rows().map(q=>q.kind),['Campaign'])
const t=g.settlements.hearthmere
t.unlocked=true
t.jobs[0]='accepted'
assert.equal(rows().length,2)
g.outing={townId:'hearthmere',index:0,step:1}
t.jobs[0]='active'
assert.equal(rows()[0].progress,'2/3')
assert.equal(rows().length,2)
g.outing=null
t.jobs[0]='done'
g.atlas[0].outpost={id:0,active:true,stage:1}
assert.equal(rows()[0].progress,'2/3')
g.atlas[0].outpost.active=false
g.postgame={}
assert(!rows().length)
g.contract={name:'Test',stage:0,steps:[['cart','Test']]}
assert.equal(rows().length,1)
g.contract.paid=true
assert(!rows().length)
g.contract=null
g.deep={taken:{},rooms:[],kind:'cave',run:{floor:1,limit:2},valves:2}
assert.match(rows()[0].task,/1\/2/)
assert.equal(rows()[0].progress,'Floor 1/2')
g.deep.taken.vault=true
assert(!rows().length)
console.log('PASS tracker state changes and postgame')
