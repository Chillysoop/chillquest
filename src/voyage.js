import {currentChapter, visiting, storyChapter} from './campaign.js'
import {trailGoal} from './quests.js'
import {roadTarget,keepDoor} from './final-road.js'
import {waypoints} from './road.js'
import {inKeep,keepHint,halls,hallLine,gateIndex,counters,aisle} from './keep.js'
import {bankArchive} from './bank-story.js'
// The main quest follows the physical districts. Optional trails supply
// witnesses and change the scenes, but missing a traveler cannot strand a save.
export const campaignName = 'The Last Ferry'
export const chapters = [
  ['The Last Ferry', 'Briarwood', 'The Ember Vale', 'Starfall'],
  ['The Stolen Voices', 'Hollow Marches', 'The Salt Sea', 'Twilight Crown'],
]
const signals = ['Three flashes', 'Three bells']
const areas = [
  ['Reach Foxglove Hollow','Reach the Old Gate','Break Bramblecrown’s hold','Trace the golden light','Follow the light downstream','Defeat the Gilded King','Climb the moonlit pass','Find the Last Beacon','Defeat the Astral Colossus'],
  ['Follow the blue lights','Follow the orchard bells','Defeat the Mire Lord','Cross the salt flats','Reach the far kiln','Defeat the Keeper of Echoes','Follow the silver thread','Climb to the Crown','Defeat the Queen of Silence'],
]
export function act(g) {
  if (g.postgame || g.phase === 'win' || (!g.cycle && g.voyage?.seen===3)) return 3
  // District numbers snake across the map. Crossing a river can take a
  // wanderer from 0 directly into 5, without seeing either story landmark.
  const reached = i => g.atlas[i]?.guardian || g.quests[i]==='done'
  if (g.atlas[5]?.guardian || [6,7,8].some(reached)) return 2
  if (g.atlas[2]?.guardian || [3,4,5].some(reached)) return 1
  return 0
}
export function openingLead(g) {
  return !g.cycle && g.high===0 && !g.atlas[0]?.guardian && !['done','declined'].includes(g.quests[0]) &&
    !g.voyage?.solo && g.baseQuests!==false
}

// Only named campaign destinations get bearings. Do not expose unexplored side content.
export function mainStop(g) {
  if(g.firstLight?.entry)return g.enemies[0] || g.firstLight.entry.next || g.firstLight.entry
  if (g.phase==='win' || g.contract || g.deep || g.outing || g.town) return
  if ((g.postgame || visiting(g)) && !g.trip)return
  if (g.trip) return trailGoal(g)
  if (inKeep(g)) {
    const i=gateIndex(g)
    return (i===3 ? counters[g.castle.visits] : roadTarget(g)) || {x:halls[i].x,z:aisle}
  }
  if (openingLead(g) && g.area===0) return g.stops.find(p=>p.kind==='quest')
  const final=g.atlas[8]?.guardian
  let area=final ? 8 : Math.min(8,Math.max(g.high||0,Math.min(2,act(g))*3))
  while(area<8 && g.atlas[area]?.guardian)area++
  if(g.cycle===1 && area===8 && !final)return {...keepDoor,kind:'keep'}
  const key=final?'exit':'guardian'
  return area===g.area ? g.stops.find(p=>p.kind===key) :
    {...waypoints(area).find(p=>p.kind===key),kind:'wander'}
}

const directions=['N','NE','E','SE','S','SW','W','NW']
export function bearing(h,p) {
  if(!p)return ''
  const dx=p.x-h.x,dz=p.z-h.z
  const meters=Math.hypot(dx,dz)
  return meters<.55?'Here':Math.round(meters)+' m '+directions[(8+Math.round(Math.atan2(dx,-dz)*4/Math.PI))%8]
}
export function goal(g) {
  if(g.firstLight?.entry)return g.enemies.length?'Clear the road':g.firstLight.entry.next?'Follow the road':'Enter Hearthmere'
  if(visiting(g))return 'Revisiting Chapter '+currentChapter(g).number
  if(g.postgame)return 'Free exploration'
  if(g.cycle>1)return g.phase==='win'?'Replay complete':'Replay · '+(g.atlas[8]?.guardian?'Reach the summit':areas[1][g.area])
  if(inKeep(g)&&g.phase!=='win')return keepHint(g)
  const v=g.voyage
  if (g.phase==='win') return g.cycle?'The voices return':'The ferry is home'
  if (!g.cycle && v?.seen===3) return 'Cross at the Last Beacon'
  if (g.town?.prologue==='gate' || g.town?.prologue==='talk') return 'Meet Nell at the ferry'
  if (openingLead(g)) return g.quests[0]==='active'?'Bring Pip home':'Find Mira at the ford'
  if(g.atlas[8]?.guardian) return g.cycle?'Reach the Crown’s summit':'Light the Last Beacon'
  const start=act(g)*3
  const a=Math.min(start+2,Math.max(g.high||0,start))
  return areas[+!!g.cycle][a]
}
export const clueLines = [
  'Pip brought back Ada’s second letter. She’s following a golden light even though our beacon is dark.',
  'Two wagon drivers saw Ada steer toward a golden beam beyond the Old Gate.',
  'The watch saw the gold beam sweep across the river from the Ember Vale.',
  'Ren found gold dust inside the last apple. It came from the King’s lighthouse.',
  'Kit heard Ada through a buried bell. The King steers the ferry with a glass lens. Breaking it will free the boat.',
  'Corin’s pilot knows the way to the Last Beacon. Take the pass above Starfall.',
  'Sia used to deliver oil to the beacon. She drew the way up the pass.',
  'Tavi aligned the mirrors. The light can reach the whole river again.',
  'Sen traced the last path up to the beacon. The old road continues beyond the river.',
]
export function beginVoyage(g,atDock) {
  g.voyage={seen:atDock? -1:0,solo:!atDock,scenes:[],signal:null}
  if (!atDock) g.voyage.scenes[0]=scene(g,0)
}
const helped=(g,a)=>g.cycle ? !!g.voyage?.saved?.includes(a) : g.quests[a]==='done'
export function scene(g,id) {
  const light=g.voyage?.signal!==1
  const pip=helped(g,0)
  const gate=!!g.atlas[2]?.guardian, king=!!g.atlas[5]?.guardian
  const signal=light ? (helped(g,1)?'Orin’s wagon lamps':'The shore lamps') :
    (helped(g,4)?'Kit’s new bell':'The old watch bell')
  if(id===0) return {
    heading:'A letter against the current', speaker:'Ada’s letter to Nell',
    line:'“We passed your dock six times tonight. I could see you on the steps. Why couldn’t you see us?”',
    text:'Three nights ago the Last Beacon went dark. Nell’s sister and everyone aboard the north ferry vanished.',
    task:'Bring the ferry home.',
  }
  if(id===1) return {
    heading:'The second light',speaker:gate?(pip?'Pip at the Old Gate':'At the Old Gate'):(pip?'A message from Pip':'A message from the watch'),
    line:pip?'“There! That’s Ada’s red flag. She’s waving at us. But that tower wasn’t there yesterday.”':'A red pennant breaks the fog. The ferry turns toward a golden tower that casts no reflection.',
    text:'The Gilded King is using a false beacon to lure the ferry away. '+(g.taleEndings?.[2]?.answer===1?'Thanks to Tovin’s bread, the guards can stay at their posts. ':'The guards are ready on the riverbank. ')+'Which signal should the guards send to guide Ada home?',
    task:gate?'Follow the golden beam into the Ember Vale.':'Trace the golden beam back to the Sunken Keep.',
  }
  if(id===2) return {
    heading:'The face in the glass',speaker:helped(g,4)?'Kit · Copper Cut':'The Queen of Silence',
    line:helped(g,4)?'“I heard her through the bell. The Queen keeps the voices of everyone who follows her light.”':'“I took the voices of the Marches. I’ll take this ferry next.”',
    text:(king?'The Gilded King’s lens cracks. A crowned face vanishes from every shard.':'A sliver of the false beacon washes ashore. A crowned face looks out through the glass.')+' Across the water, Ada answers with '+(light?'three flashes of her lantern.':'three strokes of the ship’s bell.'),
    task:'Reach Starfall. Defeat the Colossus and relight the Last Beacon.',
  }
  return {
    heading:'The first boat home',speaker:'Nell · Hearthmere',
    line:'“I counted every soul as they came off. Then I counted them again.”',
    text:signal+(light?' flash':' sounds')+' three times beneath the beacon. Ada turns the wheel. '+(pip?'Pip catches the first rope.':'Nell catches the first rope.')+' Beyond the ferry, nine blue lights flicker on the far bank.',
    task:'Ada unfolds a chart. “Nine districts across the river. We heard no voices in any of them.”',
  }
}
export function completeScene(g,id,choice) {
  const v=g.voyage
  if (!v || g.cycle || id!==v.seen+1 || id>act(g)) return false
  if (id===1) v.signal = choice===1 ? 1 : 0
  v.scenes[id]=scene(g,id)
  if(id===1) v.scenes[id].task=signals[v.signal]+'. '+v.scenes[id].task
  v.seen=id
  return true
}
export function carryVoyage(g) {
  if (g.cycle) return
  if(!g.voyage) beginVoyage(g,false)
  const v=g.voyage
  while (v.seen<3 && completeScene(g,v.seen+1,v.signal)) {}
  v.saved=g.quests.flatMap((state,i)=>state==='done'?[i]:[])
}
export function mission(g) {
  if(visiting(g))return 'Explore unfinished trails here. Use a town waypoint to return to Chapter '+storyChapter(g).number+(g.postgame?'.':' and continue the campaign.')
  if(g.postgame)return 'Act I is complete. Take contracts at town waypoints or visit a cave or dungeon to start an expedition.'
  if(inKeep(g)&&g.phase!=='win')return g.atlas[8].ascent.rooms?.[gateIndex(g)]?hallLine(g,gateIndex(g)):'The Queen’s guards have locked the passage ahead. Clear each room to open the next gate.'
  if(g.cycle>1)return 'Your original story is complete. This run has its own objectives. Your recorded scenes stay in the journal.'
  const a=act(g)
  if(g.cycle&&a===2&&!g.atlas[8]?.guardian){
    if(g.taleEndings?.[17]?.answer)return 'The singers will stop the Queen’s first Eclipse. Meet them at the summit.'
    if(!g.taleEndings?.[17])return 'The Queen holds the stolen voices in her castle at the summit. Follow the road to the castle gates. To find allies first, look for Nim inside the dungeon called The Crown Below.'
  }
  if(g.cycle) return [
    'Ada marked nine districts where the Queen stole everyone’s voice. Follow the blue lights into the marsh. Collect seals to weaken the Queen’s guards.',
    'From a shell on the shore you hear a dozen voices calling for help. Follow the echoes across the Salt Sea.',
    'The Queen keeps the voices in her crown. Reach the summit and break her spell.',
    'From the reed beds to the salt flats, the people of the Marches can call to one another again.',
  ][a]
  if (a===0 && g.high===1) return 'A strip of red sailcloth hangs from the thorns in Foxglove Hollow. It matches the flag on Ada’s ferry. Follow the river to the Old Gate.'
  if (a===0 && g.high>=2) return 'Bramblecrown’s roots have sealed the lookout at the Old Gate. Cut a way through to see where the ferry went.'
  if (a===1 && g.high===4 && g.quests[4]!=='done') return 'Asha’s apprentice is trapped in Copper Cut. His hammer blows ring out over Cinder Hill. Follow the sound to find him.'
  if (a===1 && g.high>=5) return 'The Gilded King has turned his throne into a lighthouse. Break his lens to free the ferry from its pull.'
  if (a===2 && g.high===7) return 'From the ridge you can see the dark tower and the white mountain above it. The ferry has lost its way in the fog.'
  if (a===2 && g.high===8) return g.atlas[8]?.guardian ? 'The Colossus lies still. Climb to the beacon and give Ada a light to steer by.' : 'The Colossus stands over the cold beacon, one stone hand cupped over its wick. Break its grip before the ferry drifts out to sea.'
  return [
    'Nell’s sister Ada is trapped aboard a missing ferry. Look for witnesses on the road to the Old Gate.',
    'A false beacon is luring the ferry away. Track its light through the Ember Vale to the Gilded King.',
    'The Queen of Silence wants the passengers’ voices. Restore the real beacon above Starfall to guide Ada home.',
    'The ferry is home. Ada brought a chart of nine silent districts across the water.',
  ][a]
}
export function voyageJournal(g,btn,esc) {
  const v=g.voyage
  const chapter=+!!g.cycle, a=act(g)
  const rooms=g.cycle===1&&g.atlas[8]?.ascent?.rooms
  const keep=rooms&&Object.keys(rooms).length?'<details class="voyageArchive"><summary>Castle of Silence</summary>'+halls.map((h,i)=>rooms[i]?'<h4>'+h.name+'</h4><p>'+hallLine(g,i)+'</p>':'').join('')+'</details>':''
  const scenes=(v?.scenes||[]).map((s,i)=>s?btn('replayScene',esc(s.heading),i,'mini'):'').join('')
  const clues=clueLines.map((s,i)=>helped(g,i)?'<li>'+s+'</li>':'').join('')
  const echoes = g.taleEndings?.[1]?.answer===1 ? '<li>Ivo heard Ada calling through the organ pipes. The river runs under the chapel.</li>' : ''
  const trail = scenes || clues || echoes ? '<details class="voyageArchive"><summary>'+(chapter?'The Last Ferry · Chapter I':'Story so far')+'</summary><div>'+scenes+'</div>'+(clues||echoes?'<ul>'+clues+echoes+'</ul>':'')+'</details>' : ''
  return `<section class="voyageCard questPaper"><div class="eyebrow">${g.cycle>1?'Campaign complete · Replay '+(g.cycle-1):currentChapter(g).label+' · '+(a===3?'Complete':chapters[chapter][a+1])}</div>
  <h3>${chapters[chapter][0]}</h3><p>${mission(g)}</p><strong>${goal(g)}</strong>
  ${v?.signal!=null?'<small>Home signal · '+signals[v.signal]+'</small>':''}${keep}${bankArchive(g,btn,esc)}${trail}<div class="riverLink">${btn('riverBook','Nell’s river book',0,'mini')}</div></section>`
}
