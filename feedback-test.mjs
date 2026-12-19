import assert from 'node:assert/strict'
import * as G from './src/game.js'
import {seeded} from './src/atlas.js'
import {aimCue,targetCue,contact,urgent,blockCue,blockState,alertText,defense} from './src/combat-feedback.js'
import {plan} from './src/tactics.js'
import {inside} from './src/battle.js'
Math.random=seeded(59)
const g=G.fresh('vanguard',59)
g.phase='fight'
const h=g.hero
h.x=4;h.z=0
const [a,b]=g.enemies=[1,2].map(id=>({...g.wild[0],x:id,z:1,id,hp:id*10,wind:null}))
plan(g).priority='weak'
const snap=JSON.stringify(g)
assert.equal(targetCue(g).foe,a)
aimCue(g,b,true)
assert.equal(targetCue(g).text,'Group cast')
assert.equal(targetCue(g).foe,b)
blockCue(g)
assert.equal(blockState(h,g.seconds).broken,true)
assert.equal(blockState(h,g.seconds+.7),undefined)
assert.equal(JSON.stringify(g),snap)
g.seconds+=.4
assert.equal(targetCue(g).foe,a)
g.manual=true;g.targetId=b.id
assert.equal(targetCue(g).foe,b)
g.targetId=null
assert.equal(targetCue(g),undefined)
g.manual=false
g.ward=19
blockCue(g)
assert.equal(blockState(h,g.seconds).broken,false)
const p={from:{x:0,z:0},x:10,z:0,r:.48,t:2.1,max:2.1,missile:{speed:5,delay:.1}}
assert(Math.abs(contact(h,p)-.78)<1e-8)
assert.match(alertText(h,p),/0.8s/)
assert(contact({...h,z:.5},p)>.78)
for(let i=-59;i<=59;i++){
 const at={...h,z:i/100}
 const time=contact(at,p)
 const swept=t=>({...p,x:(t-.1)*5})
 assert.equal(inside(at,swept(time-.0001)),false)
 assert.equal(inside(at,swept(time+.0001)),true)
}
g.stance=0
a.wind={x:4,z:0,t:.9,r:2}
b.wind={...a.wind,t:.2,mend:a.id}
g.fronts=[p]
assert.equal(urgent(g),p)
a.wind.t=.5
assert.equal(urgent(g),a.wind)
a.wind.inner=1
assert.equal(urgent(g),p)
b.wind={...a.wind,inner:0,hatch:true}
g.fronts=[]
assert.equal(urgent(g),undefined)
b.wind={...b.wind,hatch:false,effect:'heal'}
assert.equal(urgent(g),b.wind)
assert.match(alertText(h,{surface:true,t:6}),/Active/)
assert.equal(defense(g,{breach:.35}).open,true)
assert.equal(defense(g,{protectedBy:b.id}).open,false)
assert.equal(defense(g,{mods:{shell:true},openUntil:g.seconds+1}).open,true)
console.log('PASS targeting, manual handoff, protection, contact geometry, urgency and support indicators')
