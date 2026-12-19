import {inView} from './sight.js'
import {clear,gap} from './atlas.js'
import {section,waypoints,waystone,base,route} from './road.js'
import {outposts} from './outposts.js'
import {stonesFor} from './carving-sites.js'

// Visual silhouettes are apportioned without replacement within each region.
// A clearing is the point the hero can walk to, distinct from the obstacle.
const titles=[
 ['Swallow House','The Firefly Oak','Dovecote Hill'],
 ['Saffron Furnace','Sunwheel Quarry','The Copper Flues'],
 ['The Glass Antlers','The North Lens','The First Star'],
 ['The Hollow Shell','Mooncap Reach','The Tide Organ'],
 ['Saltwind Sails','The Painted Loom','The Broken Fan'],
 ['The Quiet Hours','The Sky Compass','The Long Shadow']
]
export const notes=[
 'An old postal tower. Empty message tubes hang beside nests lined with torn letters.',
 'Every brick carries a thumbprint. The smallest ones run around the base.',
 'The stone bears the marks of a thousand hands, all pointing uphill.',
 'Water laps inside the hollow. Something answers each wave a note higher.',
 'Someone patched a sail with a wedding dress. The pearl buttons are still there.',
 'The dial is set to the last hour of daylight. A trail of footprints circles it.'
]
export const affinity=['venom','fire','frost','void','bleed','storm']
const saved=new WeakMap()
export function overlooks(m){
 if(saved.has(m.parts))return saved.get(m.parts)
 const index=new Map(),sites=[]
 const excluded=new Set(stonesFor(m,m.parts[0].seed).keys())
 for(const v of outposts(m).values())for(const h of v.homes)excluded.add(h.lot)
 for(let area=0;area<9;area++){
   const part=m.parts[area],seed=part.seed
   const zone=Math.floor(area/3)+(m.second?3:0)
   const variant=(area%3+(m.parts[3*Math.floor(area/3)].seed%3))%3
   const stops=[...part.sites,...waypoints(area),waystone(area,0),waystone(area,1)]
   const centers=[...outposts(m).values()]
   const choices=part.groves.filter(p=>p.radius>=1.7&&section(p.x,p.z)===area&&!excluded.has(p)
     &&!m.cities.some(c=>Math.abs(c.x-p.x)<22&&Math.abs(c.z-p.z)<23)
     &&!centers.some(q=>gap(q,p)<12)
     &&!stops.some(q=>gap(q,p)<p.radius+5.65))
   const jitter=p=>Math.abs(Math.sin(p.x*37.2+p.z*9.7+seed))*.8
   const close=p=>Math.abs(p.z-route(p.x,area))
   const alongTrack=p=>m.trace?.[m.index(p.x,p.z)]??9
   const angle=p=>p.z>base(area)?1.55:0
   const score=p=>close(p)*1.23+angle(p)*.41-p.radius*.35+jitter(p)
   choices.sort((a,b)=>score(a)-score(b))
   const near=choices[0]
   if(!near)continue
   const wild=p=>alongTrack(p)*1.18+Math.abs(close(p)-22)*.27+angle(p)-p.radius+jitter(p)
   const lot=choices.filter(p=>gap(p,near)>24&&close(p)>9).sort((a,b)=>wild(a)-wild(b))[0]
   // Favor the road on some maps, so a first discovery needn't require a detour.
   for(const p of (lot&&area%3!==0?[lot,near]:[near,lot]).filter(Boolean)){
     const points=[]
     for(let i=0;i<16;i++){
       const a=i*Math.PI/8,d=p.radius+1.82
       const q={x:Math.round(p.x+d*Math.cos(a)),z:Math.round(p.z+d*Math.sin(a))}
       if(section(q.x,q.z)!==area||!m.free(q.x,q.z)||!m.free(q.x+1,q.z)||!m.free(q.x-1,q.z)||
          !m.free(q.x,q.z+1)||!m.free(q.x,q.z-1))continue
       points.push({...q,score:Math.min(4,m.trails[m.index(q.x,q.z)],alongTrack(q))*.33+Math.abs(q.z-p.z)*1.37+(q.x<p.x?.36:0)})
     }
     if(!points.length)continue
     const {x,z}=points.sort((a,b)=>a.score-b.score)[0]
     const key=zone*3+variant
     const site={key,lot:p,x,z,area,zone,variant,approaches:points,name:titles[zone][variant],element:affinity[zone],note:notes[zone]}
     sites[area]=site
     index.set(p,site)
     break
   }
 }
 const plan={sites,index}
 saved.set(m.parts,plan)
 return plan
}
export function survey(g,m,book){
 const s=overlooks(m).sites[g.area]
 if(!s||book.lookout?.charted||gap(g.hero,s.lot)>10)return
 // Approach from any side. The artwork occupies blocked cells, so test
 // visibility to a walkable point on the near rim, never through a wall.
 if(gap(g.hero,s)>2&&!inView(g,s.lot,.65)&&!inView(g,s.lot,2.8))return
 if(!s.approaches.some(q=>gap(g.hero,q)<7&&clear(m,g.hero,q)))return
 const first=!book.lookout
 const record=book.lookout??={key:s.key,x:s.x,z:s.z}
 if((g.stats?.[s.element]||0)>0){
   record.charted=true
   // Charts add local terrain to the map only. They never claim loot,
   // reveal an interaction, or add a navigation node to the hero's memory.
   for(let i=0;i<12;i++){
     const x=s.x+10*Math.cos(i*Math.PI/6),z=s.z+10*Math.sin(i*Math.PI/6)
     if(section(x,z)===s.area)book.fog.push({x,z})
   }
 }
 if(first||record.charted)return s.name+(record.charted?' · Terrain charted':' · Landmark discovered')
}
export const lookoutName=k=>titles[Math.floor(k/3)]?.[k%3]

