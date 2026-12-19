// Camera and terrain use world metres. No state here belongs to a campaign.
const {abs, exp, min, max, hypot} = Math
// A lone foe gets the original framing. In a pack, nearby threats matter
// more than stragglers. Reordering the enemy list doesn't move the view.
export function combatCenter(g) {
  const h=g.hero
  let x=0,z=0,total=0
  for (const e of g.enemies) {
    if (e.hp<=0) continue
    const dx=e.x-h.x,dz=e.z-h.z
    const weight=(g.manual && e.id===g.targetId ? 5 : e.boss ? 3 : 1) / (1+(dx*dx+dz*dz)/36)
    x+=dx*weight
    z+=dz*weight
    total+=weight
  }
  return total ? {x:x/total,z:z/total} : null
}

// Filter the look direction separately from the moving camera. Exact
// integration of a critically damped spring with a linearly moving target
// avoids a different trailing distance at 30 and 120 Hz.
export function followView(v,x,z,dx,dz,seconds,speed,snap=false){
  if(snap || v.x==null){
    Object.assign(v,{x:x+dx,z:z+dz,ax:dx,az:dz,vx:0,vz:0,tx:x+dx,tz:z+dz})
    return v
  }
  if(!(seconds>0))return v
  const dt=min(seconds,.22)
  const rate=13+3*(max(1,speed)-1)
  const k=1-exp(-dt*3.8)
  v.ax+=(dx-v.ax)*k
  v.az+=(dz-v.az)*k
  x+=v.ax
  z+=v.az
  const decay=exp(-rate*dt)
  const sx=(x-v.tx)/dt,sz=(z-v.tz)/dt
  const ex=v.x-v.tx+2*sx/rate,ez=v.z-v.tz+2*sz/rate
  const jx=v.vx-sx+rate*ex,jz=v.vz-sz+rate*ez
  v.x=x-2*sx/rate+(ex+jx*dt)*decay
  v.z=z-2*sz/rate+(ez+jz*dt)*decay
  v.vx=sx+(v.vx-sx-rate*jx*dt)*decay
  v.vz=sz+(v.vz-sz-rate*jz*dt)*decay
  v.tx=x
  v.tz=z
  // Catch up to fast moves without a long pan past the landing point.
  const lag=hypot(x-v.x,z-v.z)
  if(lag>1.85){
    v.x=x+(v.x-x)*1.85/lag
    v.z=z+(v.z-z)*1.85/lag
  }
  return v
}

// Load all ground necessary for this frame, including tall foreground props.
// Fill the outer margin one tile per frame. A larger eviction margin lets
// the camera cross back over a seam without tearing the strip down again.
export function streamGround(tiles,key,x,z,halfW,halfH,build,release){
  const rx=halfW+6+2.3,rz=halfH+6+5
  for(const [id,t] of tiles){
    if(key===null || key!==t.atlas || abs(t.x*12-x)>rx+7 || abs(t.z*12-z)>rz+7){
      release(t.env)
      tiles.delete(id)
    }
  }
  if(key===null)return 0
  let count=0,next=null,nearest=Infinity
  const add=(i,j,id)=>{
    tiles.set(id,{...build(i,j),atlas:key,x:i,z:j})
    count++
  }
  for(let i=Math.ceil((x-rx-4)/12);i<=(x+rx+4)/12;i++)
    for(let j=Math.ceil((z-rz-4)/12);j<=(z+rz+4)/12;j++){
      const id=i+','+j
      if(tiles.has(id))continue
      const d=max(abs(i*12-x)-rx,abs(j*12-z)-rz)
      if(d<=0)add(i,j,id)
      else if(d<nearest){nearest=d;next=[i,j,id]}
    }
  if(!count && next)add(...next)
  return count
}
