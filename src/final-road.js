import {aisle,halls,inKeep} from './keep.js'
import {along,route} from './road.js'
export const keepDoor={x:along(8,74),z:route(along(8,74),8)}
export const companies = [
  ['The Spur', 74, ['imp','bone','imp'], 'The riders turn and charge back.'],
  ['The Tollkeeper', 90, ['stone','wisp','wisp'], 'The keeper protects its archers and drives attackers back.'],
  ['The Night Weaver', 105, ['wisp','stone','bone'], 'The weaver jumps between its allies and closes a ring around them.'],
  ['The throne', 120],
]
export const onRoad = g => g.cycle === 1 && g.area === 8 && !g.town && !g.deep && !g.outing &&
  !g.contract && !g.trip && !g.atlas?.[8]?.guardian && !['win','dead'].includes(g.phase)
export function stageRoad(g, spawn) {
  if (!onRoad(g)) return
  const a = g.atlas[8]
  const road = a.ascent ??= { step: 0 }
  if(g.enemies.some(e=>e.boss||e.company!=null))return
  const pack = g.wild.filter(e => e.pack === 120)
  if (pack.some(e => e.boss)) road.last = pack
  g.wild=g.wild.filter(e=>e.pack!==120 && e.company==null && ![84,102,110].includes(e.pack))
  if (!inKeep(g) || !road.last) return
  const i=road.step
  if(i===3) {
    if(g.castle.visits<2)return
    road.last.forEach((e,j)=>{
      const x=halls[4].x+[0,2,-1,2][j%4],z=aisle+[-1,1,2,-2][j%4]
      Object.assign(e,{x,z,originX:x,originZ:z})
      delete e.destination
    })
    g.wild.push(...road.last)
    delete road.last
    return
  }
  const [title,,types] = companies[i]
  const at = g.wild.length
  spawn(g,{x:halls[i].x+1,z:aisle},types,'company-'+i,title)
  g.wild.slice(at).forEach((e,j)=>{
    e.company=i
    e.size=j ? 1 : 1.6
    e.hp=e.max=Math.round((j ? [500,780,1050] : [3100,5300,8100])[i])
    e.dmg=(j ? [60,76,98] : [106,140,186])[i]
    e.speed=j ? 1.9 : [2.5,1.65,2][i]
    e.styleAI=j ? ['skitter','quill','skitter'][i] : 'marshal'
    if(!j) {
      e.special=.18
      e.range=i===2?5:1.8
      e.marshal=i+1
    }
  })
}
export function roadCast(e,h,team) {
  const turn=e.volley=Math.floor(e.volley||0)+1
  const wind=(type,p,r,t,power,extra)=>({type,x:p.x,z:p.z,r,t,max:t,power,...extra})
  if (e.marshal===1) {
    const angle=Math.atan2(h.z-e.z,h.x-e.x)
    return wind(turn%2?'Lance rush':'Return rush',{x:h.x+2*Math.cos(angle),z:h.z+2*Math.sin(angle)},1.04,turn%2?1.1:.78,1.8,
      {from:{x:e.x,z:e.z},rest:turn%2?.42:3.1})
  }
  if(e.marshal===2) {
    for(const u of team.enemies)if(u!==e&&u.pack===e.pack)u.bulwark=3
    return turn%2 ? wind('Break ranks',e,4.25,1.15,1.85,{move:'push',rest:1.1})
      : wind('Anchor chain',h,2.35,1.05,1.4,{move:'pull',rest:1.45})
  }
  const friend=team.enemies.filter(u=>u!==e&&u.pack===e.pack&&u.hp>0)
    .sort((a,b)=>Math.hypot(b.x-h.x,b.z-h.z)-Math.hypot(a.x-h.x,a.z-h.z))[0]
  return turn%2 ? wind('Shadow step',friend||h,2.2,.92,1.35,{move:'blink',rest:.38})
    : wind('Hollow ring',e,6.2,1.28,2.25,{inner:2.3,rest:1.75})
}
export function roadTarget(g) {
  if(!onRoad(g))return
  const road=g.atlas[8].ascent
  if(!road)return
  if(!inKeep(g))return road.last?keepDoor:null
  return g.wild.find(e=>road.step===3 ? e.boss : e.company===road.step)
}

