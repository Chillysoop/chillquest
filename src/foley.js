import {stride,strideTime} from './stride.js'
import {fightingWeight} from './weight.js'
import {base,ford,road,section,offset} from './road.js'
import {surface,riverX} from './atlas.js'
// Time and distance come from the campaign. Only the presentation reads these counters.
export const swingAge=t=>(t+2.9)%3.8
const footsteps=new WeakMap()
const townMap=g=>surface(g.town.survey?.area!=null ? {...g,area:g.town.survey.area} : g)
export function footing(g,x,z){
 if(g.town){
   const city=townMap(g).city
   return city && Math.abs(z-city.z-13.33)<2 && Math.abs(x-city.x)<2?'plank':'stoneStep'
 }
 if(g.deep)return g.deep.surfaces?.some(p=>p.kind==='water'&&Math.hypot(x-p.x,z-p.z)<p.r)?'splash':'stoneStep'
 const a=section(x,z), deck=ford(x,a)
 if(Math.abs(x-deck)<3.35 && Math.abs(z-road(deck,a))<1.85)return 'plank'
 if(offset(a,x)>50 && Math.abs(x-riverX(x,z))<3.35 && g.atlas &&
    surface(g).parts[a].crossings.some(p=>Math.abs(z-base(a)-p)<1.6))return 'plank'
 return 'brush'
}
export function foley(g,play){
 const h=g.hero
 if(!h)return
 const step=stride(h,strideTime(g)).contact
 const area=g.town||g.deep||g.area
 const old=footsteps.get(g)
 if(!old||old.area!==area||old.hero!==h){
    footsteps.set(g,{area,hero:h,step,age:swingAge(g.seconds),ambient:g.seconds+2})
    return
 }
 const contact=step&&old.step!==step
 old.step=step
 const age=swingAge(g.seconds),strike=age<old.age
 old.age=age
 if(!play||g.enemies.length||g.phase==='fight')return
 if(g.seconds>=old.ambient&&Number.isFinite(h.z)){
   const rx=riverX(h.x,h.z), lateral=h.z-base(section(h.x,h.z))
   const bank=lateral>=-58&&lateral<=36&&Math.abs(h.x-rx)<5
   const wet=g.deep?.surfaces?.find(p=>p.kind==='water'&&Math.hypot(h.x-p.x,h.z-p.z)<p.r+4)
   const drift=Math.sin(g.seconds*.945+h.x*.51)
   if(!g.town&&g.deep) play('drip',wet?wet.x-h.x:drift*6,wet?.38:.21)
   else if(!g.town&&bank)play('surf',rx-h.x,.5)
   else if(!g.town&&h.moving)play('reeds',drift*4,.22)
   old.ambient=g.seconds+(bank?4:8)+drift*1.6
 }
 if(strike&&g.town){
   const forge=townMap(g).city?.places.find(p=>p.kind==='forge')
   if(forge){
     const dx=forge.objectX+1.52-h.x
     const distance=Math.hypot(dx,forge.objectZ+1.3-h.z)
     if(distance<10)play('anvil',dx,.72*(1-distance/10))
   }
 }
 if(!contact)return
 const type=footing(g,step.x,step.z)
 const load=g.gear?fightingWeight(g.gear).load:6
 const volume=type==='splash'?.29:type==='plank'?.235:.136
 play(type,step.side*.57,volume*(1+(load-6)*.049)*(step.side===1?1:.78))
}
