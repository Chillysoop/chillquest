import {fork} from './quests.js'
import {section,route as roadRoute,waypoints,waystone} from './road.js'
const {floor,abs}=Math
const salt=(x,z)=>{const n=Math.sin(x*17.7+z*31.221)*613.377;return n-Math.floor(n)}
// Pick one existing obstacle near each road and a second farther into the wild.
const monuments=new WeakMap()
export function stonesFor(atlas,seed){
  if(monuments.has(atlas))return monuments.get(atlas)
  const picked=new Map()
  for(let area=0;area<9;area++){
    const features=[...waypoints(area),waystone(area,0),waystone(area,1),fork(area),...atlas.parts[area].sites]
    const candidates=atlas.groves.filter(t=>section(t.x,t.z)===area&&t.radius>=1.68&&
       !atlas.cities.some(c=>abs(c.x-t.x)<17&&abs(c.z-t.z)<18)&&
       !features.some(p=>Math.hypot(p.x-t.x,p.z-t.z)<t.radius+3.1))
    const distance=t=>abs(t.z-roadRoute(t.x,area))
    const score=t=>distance(t)+salt(seed+t.x,t.z)*4
    candidates.sort((a,b)=>score(a)-score(b))
    if(!candidates.length)continue
    const first=candidates[0]
    picked.set(first, floor(area/3)+(atlas.second?3:0))
    const far=candidates.filter(t=>distance(t)>16&&Math.hypot(t.x-first.x,t.z-first.z)>32)
    if(far.length)picked.set(far[floor(salt(seed,area)*far.length)],(area+1)%3+(atlas.second?3:0))
  }
  monuments.set(atlas,picked)
  return picked
}
