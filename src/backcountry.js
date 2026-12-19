import {along,base,offset,section} from './road.js'

// Connect existing trailheads through the woods. The search sees only the
// local strip of wilderness. It cannot carve a new door into a walled town.
export function weave(m,parts,paths,{grid,pathfind,nearest,clear,seeded,gap}){
 const tracks=[]
 const trace=new Float32Array(m.cost.length).fill(9)
 for(let a=0;a<parts.length;a++){
   const p=parts[a], r=seeded(p.seed^0x6a91f60)
   const site=k=>p.sites.find(q=>q.kind===k)
   const z=base(a)
   const link=(from,to,u,side,reach,across)=>{
     const left=Math.floor(Math.min(from.x,to.x,along(a,u)))-9
     const high=Math.ceil(Math.max(from.x,to.x,along(a,u)))+9
     const land=grid(left,z-54,high-left+1,100)
     for(let i=0;i<land.cost.length;i++){
       const {x,z:y}=land.at(i),k=m.index(x,y)
       if(!m.cost[k]||m.cities.some(c=>Math.abs(c.x-x)<19&&y<c.z+21&&y>c.z-17))continue
       const near=!m.free(x+1,y)||!m.free(x-1,y)||!m.free(x,y+1)||!m.free(x,y-1)
       land.cost[i]=near?3.8:m.trails[k]<1?1.6:1
     }
     const start=nearest(land,from),end=nearest(land,to)
     if(!start||!end||!land.free(from.x,from.z)||!land.free(to.x,to.z))return
     // A seed-selected headland pulls the route away from the main road.
     const bend=nearest(land,{x:along(a,u),z:z+side*reach})
     if(!bend||!land.free(bend.x,bend.z)||gap(start,bend)<8||gap(end,bend)<8)return
     const first=pathfind(land,start,bend),second=pathfind(land,bend,end)
     if(!first.length||!second.length)return
     const line=[from,...first,...second.slice(0,-1),to]
     let length=0,untrodden=0
     for(let i=1;i<line.length;i++){
       const q=line[i],b=line[i-1],d=gap(q,b)
       if(!clear(land,b,q)||!clear(m,b,q))return
       length+=d
       if(m.trails[m.index(q.x,q.z)]>4)untrodden+=d
       // Reject switchbacks which retrace the same hollow.
       if(i>1&&gap(line[i-2],q)<d*.72)return
     }
     if(untrodden<11||length>112)return
     line.mark='faint'
     tracks.push({line,area:a,across,length})
     paths.push(line)
     m.lines.push(line)
     for(let i=1;i<line.length;i++){
       const q=line[i],b=line[i-1],n=Math.ceil(2*gap(q,b))
       if(!n)continue
       for(let j=0;j<=n;j++){
         const x=b.x+(q.x-b.x)*j/n,y=b.z+(q.z-b.z)*j/n
         for(let k=Math.round(x)-2;k<=Math.round(x)+2;k++)for(let l=Math.round(y)-2;l<=Math.round(y)+2;l++){
           const at=m.index(k,l)
           if(m.cost[at])trace[at]=Math.min(trace[at],Math.hypot(x-k,y-l))
         }
       }
     }
     return true
   }
   const on=u=>p.paths[0][u]
   // Budget the extra walking per region. Keep quiet stretches between forks.
   const row=parts[a-a%3].seed>>>0
   const crossing=(row>>>4)%2
   const loop=(crossing+1+((row>>>8)%2))%3
   if(a%3!==crossing&&a%3!==loop)continue
   const start=r()<.5?'grove':'tracks'
   if(a%3===loop)for(const k of [start,start==='grove'?'tracks':'grove']){
     const q=site(k),side=Math.sign(q.z-z)
     const west=offset(a,q.x)>43
     if(link(q,on(west?25:65),west?29+8*r():53+7*r(),side,24+Math.floor(14*r()),false))break
   }
   if(a%3!==crossing)continue
   const option=r()<.5?'runes':'shrine'
   for(const k of [option,option==='runes'?'shrine':'runes']){
     const q=site(k)
     if(link(q,parts[a+1].paths[0][6],116+11*r(),Math.sign(q.z-z),19+Math.floor(16*r()),true))break
   }
 }
 m.backroads=tracks
 m.trace=trace
}

// Irregular, broad bands. World coordinates keep neighbors continuous at
// tile boundaries. Use the same field for the ground, canopy and understory.
export function drift(x,z,seed){
 const a=(seed%541)*.082
 return Math.sin(x*.149+Math.sin(z*.132+a)*1.54+a)+.57*Math.cos(z*.235+x*.076-a)
}
export function zoneAt(x,z,second){return Math.floor(section(x,z)/3)+(second?3:0)}


export function crownClimate(x,z,seed,stamp){
 const local=drift(x,z,seed)
 const sweep=drift(x*.52-13,z*.47+4,seed+47)
 const contrast=local*.58+sweep*.42
 return Math.abs(contrast)>.64 && stamp<.74 ? contrast : 0
}

// Color nearby sites with different silhouettes before a single tile loads.
// This keeps both sides of tile boundaries consistent after a return trip.
const stands=new WeakMap()
export function grovePlan(atlas,stampAt){
  if (stands.has(atlas)) return stands.get(atlas)
  const seed=atlas.parts[0].seed, result=new Map()
  for(const t of atlas.groves) {
    if(t.kind!=='trees') continue
    const stamp=stampAt(t.x+seed,t.z)
    const climate=crownClimate(t.x,t.z,seed,stamp)
    const bank=atlas.trails[atlas.index(t.x,t.z)]<7.4
    if (!climate && !(bank && stamp<.58)) continue
    const base=zoneAt(t.x,t.z,atlas.second)+Number(climate<0)
    const first=(base+(Math.floor(stamp*3)===1?1:0))%3
    let taken=0
    for(const [other,shape] of result){
      const gap=(t.x-other.x)**2+(t.z-other.z)**2
      if(gap<7**2){taken=7;break}
      if(gap<17**2)taken|=1<<shape
    }
    for(let i=0;i<3;i++){
      const shape=(first+i)%3
      if(!(taken & (1<<shape))) {result.set(t,shape);break}
    }
  }
  stands.set(atlas,result)
  return result
}
