import {packWorld, unpackWorld} from './save-size.js'

// Only released content participates in progression. Stable IDs distinguish
// a hero's story frontier from the map they are currently visiting.
// Old v3 cycle values beyond 1 are legacy replays, never new acts.
export const acts = [
  {id:'I', chapters:[
    {id:'valley', number:'I', cycle:0, tier:1, road:0, quest:0, regions:['Briarwood','The Ember Vale','Starfall'],
     areas:['Briarwood Trail','Foxglove Hollow','The Old Gate','Amber Crossing','Cinder Hill','The Sunken Keep','Moonlit Pass','Starfall Ridge','The Last Beacon']},
    {id:'marches', number:'II', cycle:1, tier:10, road:5, quest:2, regions:['Hollow Marches','The Salt Sea','Twilight Crown'],
     areas:['Reedlight Fen','The Bell Orchard','Mosswork Citadel','Saltwind Flats','The Pale Viaduct','Kiln of Echoes','Lilac Steps','Nightglass Reach','Crown of Silence']}
  ]}
]
export function itinerary(content) {
  return content.flatMap(act=>act.chapters.map(c=>({...c,act:act.id,label:'Act '+act.id+' · Chapter '+c.number})))
}
export const chapters=itinerary(acts)
const legacyReplay=g=>!g.journey && g.cycle>1
export const currentChapter=g=>legacyReplay(g)?chapters[1]:chapters.find(c=>c.cycle===(g.cycle??0)) || chapters[1]
export const storyChapter=g=>chapters.find(c=>c.id===g.journey?.frontier)||currentChapter(g)
export const visiting=g=>!!g.journey && storyChapter(g).cycle!==g.cycle
export const nextChapter=g=>{
  if(visiting(g)||g.postgame||legacyReplay(g))return
  return chapters[chapters.indexOf(currentChapter(g))+1]
}
export const campaignEnd=g=>g.phase==='win' && !visiting(g) && !nextChapter(g) && !g.postgame
export const tierBase=g=>legacyReplay(g)?1+9*g.cycle:currentChapter(g).tier
export const roadBase=g=>legacyReplay(g)?3+2*g.cycle:currentChapter(g).road
export const questBase=g=>legacyReplay(g)?2*g.cycle:currentChapter(g).quest

// Travel moves a single world between active and parked state. Hero,
// inventory, chest, choices, reputation, and the original ending stay global.
const fields=['area','atlas','sleeping','approaching','trail','stops','wild','shop','quests','high','cleared',
  'explore','roadServices','influence','missedIdle','marchPace','lastContract','reprisal','drops','fronts',
  'marketVillage','caravan','parley','ranger','spores','find','tradeReason','nextBoard']
const townFields=['visits','unlocked','seen','roads','stock','tier','shipment','writStock','contracts']
function pick(obj,keys){
  return Object.fromEntries(keys.filter(k=>obj[k]!==undefined).map(k=>[k,obj[k]]))
}
export function parkChapter(g,frontier){
  const c=currentChapter(g)
  const j= g.journey??={frontier:c.id,worlds:{}}
  if(frontier)j.frontier=frontier.id
  const ports={}
  for(const [id,v] of Object.entries(g.settlements)){
    // Additional personal jobs follow the NPC across the crossing.
    ports[id]={...pick(v,townFields),jobs:v.jobs.slice(0,2)}
  }
  const landing=g.town ? {anchor:g.town.anchor,point:g.town.returnPoint} : null
  const world=pick(g,fields)
  if(!landing){
    // A story exit is one-way. A visit starts at a discovered town.
    world.stops=g.stops.map(s=>s.kind==='exit'?{...s,visited:true}:s)
    world.explore={seed:g.explore.seed,visit:g.explore.visit,skipped:g.explore.skipped||[],path:[],goal:null,track:[],tick:0,pin:null}
  }
  j.worlds[c.id]=packWorld({...world,ports,landing,home:g.town?.id||g.homeId})
}
export function connections(g){
  return chapters.filter(c=>{
    const w=g.journey?.worlds?.[c.id]
    return c.cycle!==g.cycle && w?.atlas?.[w.area] && w.ports?.[w.home]?.unlocked
  })
}
export function idleDestination(g){
  if(!g.idle || !visiting(g) || g.postgame || g.manual || g.deep || g.trip || g.outing ||
    g.contract || g.enemies.length || g.hero.motion || g.explore.retreat || g.explore.pin || g.explore.order)return
  return connections(g).find(c=>c.id===g.journey.frontier)
}
export function changeWorld(g,dest){
  const w=g.journey.worlds[dest.id]
  unpackWorld(w)
  parkChapter(g)
  delete g.journey.worlds[dest.id]
  for(const key of fields){
    if(key in w)g[key]=w[key]
    else delete g[key]
  }
  for(const [id,v] of Object.entries(g.settlements)){
    const port=w.ports[id]
    for(const key of townFields){
      if(key in port)v[key]=port[key]
      else delete v[key]
    }
    v.jobs.splice(0,2,...port.jobs)
  }
  g.cycle=dest.cycle
  g.homeId=w.home
  return w.landing
}
export function progressRows(g){
  return chapters.flatMap(c=>{
    const active=c.cycle===g.cycle
    const w=active?g:g.journey?.worlds?.[c.id]
    if(!w)return []
    const done=c!==storyChapter(g)||!!g.postgame||g.phase==='win'
    const districts=Object.keys(w.atlas).length
    const quests=w.quests.filter(q=>q==='done').length
    const ports=Object.values(active?g.settlements:w.ports).filter(v=>v.unlocked).length
    return [{...c,active,done,districts,quests,ports,home:active?g.homeId:w.home}]
  })
}
