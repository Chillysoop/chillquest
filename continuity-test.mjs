import assert from 'node:assert/strict'
import validate from './src/release-rule.cjs'
import catalog from './src/read-roadmap.cjs'
import {fresh,advance} from './src/game.js'
import {packCampaign,unpackCampaign} from './src/backup.js'
import {pendingPages,storePage} from './src/bank-story.js'
import {mission,goal,voyageJournal} from './src/voyage.js'
import {routes} from './src/couriers.js'
import {villages} from './src/outposts.js'
const release=catalog()
assert(release.features.length&&release.previous.earlier.length)
for(const title of ['Six rescued NPCs','Chapter II finale','One fewer guard','Six travelers',...routes.map(r=>r.name),...villages.map(v=>v[0])]){
  assert.throws(()=>validate(title,'Campaign decisions can now influence existing relationships during future visits.'),title)
}
validate('Persistent NPC memory','Saved decisions can change the tone of later conversations across the campaign.')
console.log('PASS communication checks')
for(const signal of [0,1])for(const answer of [undefined,0,1])for(const idle of [true,false]){
 let g=fresh('ranger',441)
 g.idle=idle
 g.phase='win';advance(g)
 g.voyage.signal=signal
 if(answer!=null)g.taleEndings={17:{answer}}
 if(!idle)storePage(g,0)
 g.phase='win'
 g=unpackCampaign(packCampaign(g))
 advance(g)
 assert.equal(g.cycle,1)
 assert(g.bankScenes[3])
 const snapshot=JSON.stringify(g.bankScenes)
 assert.match(voyageJournal(g,()=>'',String),/Complete/)
 g=unpackCampaign(packCampaign(g))
 assert.equal(pendingPages(g).length,0)
 assert(!storePage(g,3))
 assert.equal(advance(g),false)
 assert.equal(g.phase,'win')
 assert.equal(JSON.stringify(g.bankScenes),snapshot)
}
console.log('PASS continuity across optional paths, automation, save restoration and retirement')
