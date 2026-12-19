import assert from 'node:assert/strict'
import * as G from './src/game.js'
import * as T from './src/town.js'
import {site} from './src/atlas.js'
import {towns} from './src/settlements.js'
import {visitor,talkAtMarket} from './src/visitors.js'
import {pendingPages,storePage} from './src/bank-story.js'
import {packCampaign,unpackCampaign} from './src/backup.js'
import {prime} from './src/terrain.js'
import rule from './src/release-rule.cjs'
import read from './src/read-roadmap.cjs'
assert.throws(()=>rule('A new look on the river','Walk along the riverbank. | A bird flies past the market.'))
assert.throws(()=>rule('Fix a missing attack warning','Large fights.'))
assert.throws(()=>rule('Combat','Lots of things have changed.'))
assert.throws(()=>rule('Smiths swing hammers','Visit the nearest merchant and watch the smith strike the anvil.'))
assert.throws(()=>rule('The Flooded Registry','Burn the index to remove a guard and receive three star ore.'))
assert(read().features.some(f=>+f.number===66&&f.title.includes('Rendering quality')))
for(const far of [false,true])for(const t of towns)for(const i of [0,1]){
 const g=G.fresh('arcanist',422+t.area)
 if(far){g.phase='win';G.advance(g)}
 G.start(g,t.area)
 const id=t.region+(far?3:0)
 const gate=site(g,'settlement')
 Object.assign(g.hero,{x:gate.x,z:gate.z})
 assert(T.unlock(g))
 assert(T.requestTown(g,{what:'discovery'}))
 assert.equal(visitor(g,t),null)
 g.quests[[0,4,6,2,4,8][id]]='done'
 assert(!talkAtMarket(g,t,i))
 const v=visitor(g,t)
 assert.equal(v.name,['Pip','Kit','Sia','Lark','Tern','Elm'][id])
 T.walkToCounter(g,'localJob')
 for(let n=0;n<1600&&g.town?.at!=='localJob';n++)G.step(g,.025)
 assert(talkAtMarket(g,t,i),JSON.stringify([id,g.town?.at,g.town?.node,g.town?.target,g.phase]))
 assert(!talkAtMarket(g,t,1-i))
 const s=unpackCampaign(packCampaign(g))
 assert.equal(visitor(s,t).mark,v.options[i][2])
}
console.log('PASS all 12 choices, in-person counter, persistence and one answer per guest')
for(const q of [0,1,2,11]){
 const g=G.fresh('ranger',73)
 g.phase='win';G.advance(g)
 assert.deepEqual(pendingPages(g),[0])
 assert(storePage(g,0))
 G.start(g,5)
 assert.deepEqual(pendingPages(g),[])
 if(q===11)g.taleEndings={11:{answer:1}}
 else g.quests[q]='done'
 assert(storePage(g,1))
 g.quests[5]='done'
 assert(storePage(g,2))
 g.phase='win'
 assert(storePage(g,3))
 assert.deepEqual(unpackCampaign(packCampaign(g)).bankScenes,g.bankScenes)
 assert.deepEqual(pendingPages(g),[])
}
console.log('PASS alternate evidence, no spoilers on early arrival and four story snapshots')

