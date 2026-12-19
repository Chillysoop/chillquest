import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { seeded, field, pathfind, memory, site, gap } from './src/atlas.js'
import { decision } from './src/decisions.js'
import { hunts, trophies, keeperPool, bountyRule } from './src/treasures.js'
import { choices, modes } from './src/participation.js'
import { homeNotes, remember, markRead, unread, locateFind } from './src/homecoming.js'
import { pinEffect } from './src/wishlist.js'
import { entrance } from './entrance-fixture.mjs'
import { prime } from './src/terrain.js'
import { rand } from './src/equipment.js'

Math.random = seeded(435)
const reload = g => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
const tick = g => G.playStep(g, 0.025)
const first = G.fresh('vanguard', 423)
for (const kind of ['vanguard','arcanist','ranger','reaver']) for (const h of hunts) {
  const first = G.fresh(kind, 423)
  const items = keeperPool(first,h.keeper)
  if(!items.includes(h.key))continue
  const rule=bountyRule(first,h.key)
  assert.doesNotMatch(rule, /%|\d\s*\/\s*\d|\b(one|two|three|rolls?|odds|chance)\b/i)
  for (const k of items) assert(rule.includes(trophies[k][0]))
  for (let i = 0; i < 16; i++) {
    const seed = (memory(first).seed ^ Math.imul(first.seq + 1, 2654435761) ^ Math.imul(h.keeper + 1, 367)) >>> 0
    const expected = items.length === 1 || rand(seed,110) < 2/3 ? h.key : items.find(k => k !== h.key)
    assert.equal(G.keeperPrize(first,h.keeper,h.key).relic,expected)
  }
}
console.log('PASS all keeper descriptions with seeded repeat rolls unchanged')
{
  let g = G.fresh('ranger', 54)
  assert(!unread(g))
  remember(g,'place','town','Waypoint unlocked','towns')
  remember(g,'lead','second-rope','Rope','shore')
  remember(g,'lead','second-rope','Rope','shore')
  assert.equal(g.homecoming.seq,2)
  const it = G.item(g,3,1,4)
  it.infusion=3
  pinEffect(g,{kind:'infusion',key:3,label:'Briar'})
  G.stash(g,it)
  for (let n=0;n<120;n++) G.stash(g,G.item(g,2,3,5))
  g = reload(g)
  assert.equal(homeNotes(g).length,3)
  assert.equal(g.homecoming.find.id,it.id)
  assert.match(homeNotes(g)[1].text,/Pinned · Briar/)
  const held = g.bag.splice(g.bag.findIndex(x=>x.id===it.id),1)[0]
  g.overflow.push(held)
  assert.equal(locateFind(g,it.id).place,'Held')
  g.storage.push(g.overflow.pop())
  assert.match(homeNotes(g)[1].text,/Town chest/)
  g.storage.pop()
  assert.equal(homeNotes(g)[1].target,'treasures')
  assert(!JSON.stringify(g.homecoming).includes('"stats"'))
  markRead(g)
  g = reload(g)
  assert(!unread(g))
  remember(g,'place','town','Waypoint unlocked','towns')
  assert.deepEqual(homeNotes(g),[])
  assert.equal(homeNotes(g,true).length,3)
  assert(!unread(first))
}
console.log('PASS three facts per campaign, pin priority, held and sold gear, read marker across saves')
{
  let g=G.fresh('vanguard',17)
  const pref={...modes.chill.settings,trade:3}
  assert.equal(choices(g).trade,0)
  assert(G.participate(g,'chill',pref))
  assert.deepEqual(choices(g),pref)
  assert.equal(G.roadsideReason(g,'shop'),'First visit')
  g.roadServices={shop:true,forge:true}
  assert.equal(G.roadsideReason(g,'shop'),'')
  const it=G.item(g,0,4,10)
  g.shop=[it]
  g.hunt={slot:0,kind:'vanguard'}
  g.gold=0
  assert(!G.roadsideReason(g,'shop'))
  assert(!G.roadsideReason(g,'forge'))
  g.gold=500
  assert.match(G.roadsideReason(g,'shop'),/Loot hunt/)
  assert.match(G.roadsideReason(g,'forge'),/Upgrade/)
  g.gold=0
  it.infusion=2
  pinEffect(g,{kind:'infusion',key:2,label:'Tempest'})
  assert.match(G.roadsideReason(g,'shop'),/Pinned/)
  assert.equal(G.roadsideReason(g,'forge',true),'Your order')
  g.overflow.push(G.item(g,1))
  assert.match(G.roadsideReason(g,'forge'),/Pack/)
  g.phase='stop'
  g.site='shop'
  g=reload(g)
  const baseline=JSON.stringify(g)
  for(let j=0;j<400;j++)assert(!tick(g))
  assert.equal(JSON.stringify(g),baseline)
  assert.equal(decision(g),'stop')
  G.leave(g)
  g.phase='offer'
  assert.equal(decision(g),'offer')
  G.quickIdle(g)
  assert(g.idle)
  G.quickIdle(g)
  assert.equal(choices(g).trade,3)
}
console.log('PASS optional trade rule, pin, goal, affordable forge, overflow, explicit order, held save at 3× and Idle round trip')
function setup(seed, area=3, kind='dungeon') {
  const g=G.fresh('vanguard',seed)
  g.gear[0].stats.atk+=185
  g.gear[1].stats.def+=280
  g.level=16
  g.policy=2
  G.start(g,area)
  g.pauses={levels:false,rewards:false}
  g.wild=[]
  return entrance(g,kind)
}
{
  const g=setup(14)
  assert(!G.door(g,true,false,0))
  g.contractsOpen=true
  assert(!G.door(g,true,false,7))
  assert(!G.door(g,true,3,1))
  g.hero.x+=20
  assert(!G.door(g,true,false,1))
  g.hero.x-=20
  g.town={id:'kilnreach'}
  assert(!G.door(g,true,false,0))
  g.town=null
  assert(G.door(g,true))
  assert(!g.deep.rooms.some(r=>r.kind==='survey'))
  for(const wrong of [setup(14,2),setup(14,3,'cave')]){
    wrong.contractsOpen=true
    assert(!G.door(wrong,true,false,1))
  }
}
for(let seed=11;seed<=22;seed++)for(const route of [0,1]){
  let g=setup(seed)
  g.contractsOpen=true
  const gate=site(g,'dungeon')
  assert(G.door(g,true,false,route))
  g=reload(g)
  const d=g.deep, [entry,hall,,,sanctum,vault]=d.rooms
  const room=d.rooms.find(r=>r.kind==='survey')
  assert(!d.seen.sanctum && !d.seen.survey)
  assert.equal(g.wild.filter(e=>e.boss).length,1)
  assert(!G.canUsePortal(g))
  for(const q of [room,hall,sanctum,vault])assert(pathfind(field(g),entry,q).length)
  if(route===0){
    const water=d.surfaces.find(p=>p.kind==='water'&&gap(p,room)<1)
    assert(water && g.wild.filter(e=>e.pack==='under-survey'&&e.spark==='water').length===2)
    const probe=reload(g)
    prime(probe,'storm',room,1)
    assert(probe.deep.surfaces.some(p=>gap(p,room)<1&&p.t>0))
  }else{
    assert(!d.lines.some(l=>l[0].kind==='entry'&&l.at(-1).kind==='hall'))
    assert(d.lines.some(l=>l[0].kind==='survey'))
  }
  if(seed>13)continue
  for(let j=0;j<36000&&g.site!=='portal';j++){
    if(j===180)g=reload(g)
    if(decision(g))G.continueReview(g)
    tick(g)
  }
  assert(g.deep?.taken.survey,JSON.stringify([seed,route,g.site,g.phase,g.deep?.taken]))
  assert(g.deep?.slain && g.deep.portal && g.deep.taken.vault,JSON.stringify([seed,route,g.site,g.deep?.goal,g.phase,g.hero.x,g.hero.z]))
  assert(G.exitDungeon(g,'entrance'))
  assert(gap(gate,g.hero)<0.1)
  assert.deepEqual(reload(g).ruinPlans,{'3:dungeon':{last:route}})
}
console.log('PASS 24 surveyed floors, both terrain choices, fog and routes, six autonomous boss kills, reloads and portal returns')
