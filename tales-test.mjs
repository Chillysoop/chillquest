import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { entrance } from './entrance-fixture.mjs'
import { field, seeded, clear, gap } from './src/atlas.js'
import { decision } from './src/decisions.js'
import { tales } from './src/tales.js'
import { packCampaign, unpackCampaign } from './src/backup.js'
const clone=g=>G.resumeCampaign(JSON.parse(JSON.stringify(g)))
const restore=g=>{
  const stored=unpackCampaign(packCampaign(g))
  assert(stored)
  assert.deepEqual(stored.taleEndings,g.taleEndings)
  return stored
}
function until(g,done) {
  for(let i=0;i<14000&&!done();i++) {
    if(decision(g)==='level'||decision(g)==='reward') G.continueReview(g)
    G.step(g,.025)
  }
  assert(done(),JSON.stringify([g.phase,g.site,g.deep?.goal,g.deep?.taken,g.hero.x,g.hero.z,g.log.slice(0,2)]))
}
for(const area of [1,2,10,11,13,14,16,17]){
 let shape
 for(const a of [0,1,2]){
   Math.random=seeded(948+a)
   let g=G.fresh('vanguard',441+a)
   if(area>9){g.phase='win'; G.advance(g);g.taleEndings={1:{answer:1,ending:tales[1].end[1]}}}
   g.level=16
   g.gear[0].stats.atk+=160
   g.gear[1].stats.def+=200
   G.start(g,area%9)
   G.recalc(g)
   g.pauses={rewards:false,levels:false}
   g.wild=[]
   entrance(g,'dungeon')
   if(a===2) G.setIdle(g,true)
   G.door(g,true)
   const d=g.deep, t=tales[area]
   assert.equal(d.tale,area)
   shape??=structuredClone(d.lines)
   assert.deepEqual(d.lines,shape)
   assert(!clear(field(g),d.rooms[2],d.rooms[3]))
   until(g,()=>g.phase==='offer')
   assert.equal(g.site,'guide')
   g=clone(g)
   if(a!==2){
     assert.equal(decision(g),'offer')
     g=restore(g)
     G.decide(g,!!a)
   }
   until(g,()=>g.deep?.taken.den)
   if(area===11&&g.deep.answer)assert.equal(g.deep.lines.at(-1).length,4)
   else assert(clear(field(g),g.deep.rooms[2],g.deep.rooms[3]))
   g=clone(g)
   if (![2,13].includes(area)) assert.equal(g.wild.filter(e=>e.pack==='under-guard').length,g.deep.answer?3:2)
   else assert.equal(g.deep.surfaces.filter(p=>p.oven&&p.kind==='oil').length,g.deep.answer?2:0)
   g=restore(g)
   until(g,()=>g.deep?.slain)
   assert(g.deep.portal&&!g.taleEndings?.[area])
   if(a===0){
     const left=restore(g)
     until(left,()=>G.canUsePortal(left))
     assert(G.exitDungeon(left,'entrance'))
     assert(!left.taleEndings?.[area])
     entrance(left)
     G.door(left,true)
     assert.equal(left.deep.tale,area)
   }
   until(g,()=>!!g.taleEndings?.[area])
   assert(g.deep.taken.vault)
   assert.equal(g.taleEndings[area].ending,t.end[g.deep.answer])
   g=restore(g)
   assert(G.exitDungeon(g,'entrance'))
   assert(g.taleEndings[area])
   entrance(g,'dungeon')
   G.door(g,true)
   assert(!g.deep.tale&&g.deep.inscription)
   console.log('PASS',t.title,a===2?'idle':t.choices[a])
 }
}
