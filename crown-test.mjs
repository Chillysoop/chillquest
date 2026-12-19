import assert from 'node:assert/strict'
import * as G from './src/game.js'
import {entrance} from './entrance-fixture.mjs'
import {packCampaign,unpackCampaign} from './src/backup.js'
import {crew,arrivals,counterSong,reunion} from './src/crown.js'
import {tales} from './src/tales.js'
import {seeded} from './src/atlas.js'
for(let mask=0;mask<8;mask++){
 Math.random=seeded(7441+mask)
 let g=G.fresh('ranger',610+mask)
 g.phase='win'
 G.advance(g)
 g.level=20
 g.gear[0].stats.atk+=200
 g.gear[1].stats.def+=200
 G.start(g,8)
 g.taleEndings={}
 for(const [i,id] of [10,13,16].entries()){
   const answer=Number(!!(mask&(1<<i)))
   g.taleEndings[id]={answer,ending:tales[id].end[answer]}
 }
 G.recalc(g)
 g.wild=[]
 g.pauses={rewards:false,levels:false}
 entrance(g,'dungeon')
 G.door(g,true)
 assert.equal(g.deep.tale,17)
 assert.deepEqual(g.deep.crew,crew(g))
 assert.equal(g.wild.filter(e=>e.pack==='under-hall').length,mask&1?1:2)
 assert.equal(g.deep.surfaces.filter(e=>e.kind==='oil').length,mask&2?0:2)
 assert.equal(g.wild.filter(e=>e.pack==='under-passage').length,mask&4?1:2)
 assert.equal(arrivals(g.deep).includes('empty boats'),!mask)
 const wait=fn=>{
   for(let n=0;n<16000&&!fn();n++)G.step(g,.025)
   assert(fn(),JSON.stringify([mask,g.phase,g.site,g.deep?.goal]))
 }
 wait(()=>g.phase==='offer')
 g=unpackCampaign(packCampaign(g))
 G.decide(g,true)
 wait(()=>g.deep?.taken.vault)
 assert.deepEqual(g.taleEndings[17].crew,crew(g))
 g=unpackCampaign(packCampaign(g))
 assert(G.exitDungeon(g,'entrance'))
 assert.equal(reunion(g).includes('Six children'),!!(mask&1))
 const queen={march:3}
 assert(counterSong(g,queen))
 assert(!counterSong(g,queen))
 assert(!counterSong(g,{march:1}))
 g.taleEndings[17].answer=0
 assert(!counterSong(g,{march:3}))
 console.log('PASS saved crews',mask)
}

