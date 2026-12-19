import assert from 'node:assert/strict'
import * as G from './src/game.js'
import {modes} from './src/participation.js'
import {decision} from './src/decisions.js'
import {activeQuests} from './src/quest-tracker.js'
import {field} from './src/atlas.js'
import {snapshot} from './src/save-size.js'
import {prepareCampaign,readCampaign} from './src/archive.js'
import {news,offerCard,markMeeting,meetRival,countRival,rivalJournal,reunion,endRoad} from './src/road-rivals.js'
import {relay,neighborAt} from './src/hearth.js'
import {startAway,advanceAway} from './src/away.js'
const round=g=>g.roadRivals.rounds.at(-1)
const reload=g=>G.resumeCampaign(readCampaign(prepareCampaign(1,snapshot(g,1),null)))
function offer(g,key){
 g.cleared=key
 markMeeting(g)
 assert.equal(meetRival(g,field(g)),true)
 assert.equal(g.site,'rival')
 assert(!g.enemies.length)
 assert(g.roadRivals.spot)
 return g
}
function fresh(mode='chill'){
 const g=G.fresh('ranger',71)
 G.participate(g,mode,modes[mode].settings)
 assert(!rivalJournal(g,()=>''));assert(!news(g,'shop'))
 assert(!activeQuests(g).some(r=>r.kind==='Rival'))
 return g
}
function count(g,event,n=1){
 for(let i=0;i<n;i++)countRival(g,event,G.log,.025)
}
for(const mode of ['chill','active']){
 let g=offer(fresh(mode),1)
 assert.equal(decision(g),'offer')
 assert(!G.playStep(g,.025))
 g=reload(g)
 assert.equal(g.site,'rival')
 const before=g.gold
 G.decide(g,true,2)
 count(g,'hit',2)
 count(g,'kill',5)
 g=reload(g)
 assert.equal(activeQuests(g).find(x=>x.kind==='Rival').progress,'5/8')
 g.contract={};count(g,'kill',3);count(g,'hit',5);g.contract=null
 g.journey={frontier:'marches',worlds:{}}
 count(g,'kill',4);count(g,'hit',3)
 delete g.journey
 assert.equal(round(g).kills,5)
 count(g,'hit'); count(g,'kill',3)
 assert.equal(round(g).state,'won')
 assert.equal(g.gold,before+25)
 g=reload(g)
 count(g,'kill',12); markMeeting(g)
 assert.equal(g.gold,before+25)
 assert(!meetRival(g,field(g)))
 assert.equal(g.roadRivals.rounds.length,1)
 offer(g,4);G.decide(g,true,1)
 count(g,'clock',240)
 assert.equal(round(g).state,'playing')
 count(g,'clock')
 assert.equal(round(g).state,'lost')
 assert.equal(g.gold,before+25)
 offer(g,7)
 assert.equal(round(g).target,12)
 G.decide(g,false)
 assert.equal(round(g).state,'passed')
 assert.equal(g.phase,'walk')
 console.log('PASS',mode,'decision, reload, side activity suspension, score boundary, single payout, rematch and pass')
}
for(const i of [0,1,2,3]){
 const who=i>>1,key=who?'forge':'shop'
 let g=fresh()
 if(who){offer(g,1);G.decide(g,false)}
 offer(g,who?4:1)
 G.decide(g,true)
 count(g,'kill',8)
 g.settlements.hearthmere.unlocked=true
 g.settlements.hearthmere.friends={[key]:{replies:[1],trust:1}}
 assert.equal(relay(g,i),false)
 g.town={id:'hearthmere',at:key}
 assert.match(neighborAt(g,key),/data-act="relay"/)
 assert(relay(g,i));assert(!relay(g,i))
 g.town=null
 g=reload(g)
 assert.equal(g.settlements.hearthmere.friends[key].trust,2)
 const message=news(g,key).reply
 assert.equal(news(g,key).answer,i%2)
 offer(g,who?7:4);G.decide(g,false)
 if(who){g.phase='win';G.advance(g);g=reload(g)}
 offer(g,who?1:7)
 assert.equal(round(g).id,who)
 const card=offerCard(g,()=>'',true,'')
 assert.match(card,[/lunch/,/watch/,/grip sketch/,/footwork/][i])
 G.decide(g,true);count(g,'fall')
 assert.notEqual(news(g,key).reply,message)
 assert(reunion(g,!who).length)
 console.log('PASS town reply',i,'trust, location gate, cross-visit callback and loss')
}
for(const take of [true,false]){
 let g=offer(fresh('idle'),1)
 g.idleQuests=take
 assert(startAway(g,5000))
 advanceAway(g,(g,dt)=>{
  if(round(g).state==='playing')count(g,'kill',8)
  return G.playStep(g,dt)
 })
 assert.equal(round(g).state,take?'won':'passed')
 assert.equal(g.awayReview.milestones.filter(x=>/Challenge passed|Won/.test(x)).length,1)
}
console.log('PASS Idle quest settings and away summary')
let g=fresh()
g.postgame={}
g.cleared=1
markMeeting(g)
assert(!g.roadRivals)
delete g.postgame
offer(g,1);G.decide(g,true)
endRoad(g,G.log)
assert.equal(round(g).state,'playing')
g.phase='win';G.advance(g)
g=reload(g)
count(g,'kill',2)
assert.equal(round(g).kills,2)
endRoad(g,G.log)
assert.equal(round(g).state,'closed')
assert(!activeQuests(g).some(r=>r.kind==='Rival'))
console.log('PASS partial challenge across chapters, campaign closure, no postgame introductions')
