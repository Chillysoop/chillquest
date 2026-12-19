import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { beginVoyage, completeScene, goal, act, mission, voyageJournal } from './src/voyage.js'
import { updateScene } from './src/cinematics.js'
const resume=g=>G.resumeCampaign(JSON.parse(JSON.stringify(g)))
for(const bells of [false,true])for(const rescue of [false,true]){
  let g=G.fresh('vanguard',41)
  beginVoyage(g,true)
  assert(completeScene(g,0))
  assert.match(goal(g),/Mira/)
  if(rescue) g.quests[0]=g.quests[1]='done'
  else g.quests[0]='declined'
  assert.match(goal(g),/Foxglove/)
  assert(!completeScene(g,1))
  g.atlas[2]={...structuredClone(g.atlas[0]),guardian:true,claimed:{},fog:[]}
  assert.equal(act(g),1)
  assert(completeScene(g,1,+bells))
  assert.equal(g.voyage.scenes[1].speaker.includes('Pip'),rescue)
  assert(!completeScene(g,1,+!bells))
  g=resume(g)
  assert.equal(g.voyage.signal,+bells)
  assert.equal(act(g),1)
  assert.match(mission(g),/Gilded King/)
  const prior=g.voyage.scenes[1].line
  if(rescue) g.quests[4]='done'
  g.high=7
  assert.equal(act(g),1) // A border crossing alone never counts as a victory.
  if(rescue) g.atlas[5]={...structuredClone(g.atlas[0]),guardian:true,claimed:{},fog:[]}
  else g.quests[6]='done'
  assert(completeScene(g,2))
  assert.equal(g.voyage.scenes[2].text.includes('lens cracks'),rescue)
  assert.match(g.voyage.scenes[2].text,bells?/strokes/:/flashes/)
  g.phase='win'
  assert(completeScene(g,3))
  assert.equal(g.voyage.scenes[3].text.includes('Pip catches'),rescue)
  if(rescue)assert.match(g.voyage.scenes[3].text,bells?/Kit/:/Orin/)
  G.advance(g)
  g=resume(g)
  assert.equal(g.cycle,1)
  assert.equal(g.voyage.scenes[1].line,prior)
  assert.equal(g.voyage.saved.includes(0),rescue)
  assert.match(mission(g),/Ada/)
  assert.match(goal(g),/blue lights/)
  assert.match(voyageJournal(g,(_,title)=>title,s=>s),/The Stolen Voices/)
}
const g=G.fresh()
beginVoyage(g,false)
g.high=5
assert.equal(act(g),0)
g.quests[4]='done'
assert.equal(act(g),1)
g.phase='fight'
const nop=()=>{}
updateScene(g,.1,true,nop)
assert.equal(g.voyage.seen,0)
g.idle=true
g.phase='win'
updateScene(g,.1,false,nop)
assert.equal(g.voyage.signal,0)
assert.equal(g.voyage.seen,3)
console.log('PASS 4 story paths, save and resume, optional rescues, battle deferral, Idle and the crossing')

