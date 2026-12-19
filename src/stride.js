// Shared presentation clock. A sound pass and a draw pass may both sample
// the same simulation tick. Nothing here advances time or writes a save.
const tracks=new WeakMap()
const {sin,cos,exp,min,max,hypot,PI}=Math
const frequency={vanguard:2.58,ranger:3.06,reaver:2.34,arcanist:2.66}
const approach=(from,to,rate,dt)=>from+(to-from)*(1-exp(-dt*rate))

// Town time advances separately while the expedition clock is suspended.
export const strideTime=g=>g.seconds+(g.townSeconds||0)

export function turnBody(o,angle,dt,rate,reset=false) {
  if(reset || o.heading==null)o.heading=angle
  const diff=angle-o.heading
  const arc=Math.atan2(sin(diff),cos(diff))
  o.heading+=arc*(1-exp(-dt*rate))
  o.bank=reset?0:approach(o.bank||0,max(-.46,min(.46,arc)),22,dt)
  return o.heading
}

export function stride(u,now) {
  const prev=tracks.get(u)
  const dx=u.x-(prev?.x??u.x),dz=u.z-(prev?.z??u.z)
  const d=hypot(dx,dz),dt=now-(prev?.time??now)
  if(prev && !dt && !d)return prev
  if(!prev || dt<=0 || dt>.85 || d>2.8 || (!u.motion&&!prev.air && d>dt*8+.12)){
    const s={time:now,x:u.x,z:u.z,phase:0,speed:0,walk:0,air:u.motion?.kind,
      vx:0,vz:0,lateral:0,forward:1,lean:0,land:0,dx:0,dz:0,contact:null,reset:true}
    tracks.set(u,s)
    return s
  }
  const s=prev
  s.reset=false
  s.contact=null
  const landed=s.air&&!u.motion
  const ground=!s.air && !u.motion && u.moving && d>.00001
  const speed=ground?min(7,d/dt):0
  const old=s.speed
  const rate=speed>old?14:22
  s.speed=approach(old,speed,rate,dt)
  // Resolve the actual travelled direction, including oblique movement.
  s.vx=approach(s.vx,ground?dx/dt:0,rate,dt)
  s.vz=approach(s.vz,ground?dz/dt:0,rate,dt)
  s.walk=approach(s.walk,ground?min(1,.16+speed*.22):0,ground?15:11,dt)
  s.lean=approach(s.lean,(speed-old)/5,12,dt)
  s.land=landed?(s.air==='blink'?.24:.89):s.land*exp(-dt*11)
  s.air=u.motion?.kind
  if(ground){
    const angle=u.facing||0
    const x=dx/d,z=dz/d
    s.dx=x
    s.dz=z
    s.lateral=approach(s.lateral,cos(angle)*x-sin(angle)*z,14,dt)
    s.forward=approach(s.forward,sin(angle)*x+cos(angle)*z,14,dt)
    const rate=frequency[u.archetype]||2.72
    const oldStep=Math.floor(s.phase/PI+.5)
    s.phase+=d*rate
    const nextStep=Math.floor(s.phase/PI+.5)
    // Interpolate the most recent contact, even when several simulation
    // ticks happen in one frame. Never play a backlog after a slow frame.
    if(oldStep!==nextStep){
      const side=nextStep%2?1:-1
      const lag=(s.phase-(nextStep-.5)*PI)/rate
      s.contact={x:u.x-lag*x+.16*side*z,z:u.z-lag*z-.16*side*x,
        side,rot:Math.atan2(z,x),time:now-lag/d*dt}
    }
  }
  s.time=now
  s.x=u.x
  s.z=u.z
  return s
}

// Damp the last few centimetres after a stop. Cap the lag when frame
// times spike and never drag an actor through a teleport or forced move.
export function followRoot(p,u,s,dt,screenDt=dt){
  const dx=u.x-p.x,dz=u.z-p.z,d=hypot(dx,dz)
  if(s.reset||s.air||s.land>.18||d>2.8||d<.00001){p.set(u.x,0,u.z);return}
  const lag=min(.145/d,exp(-Math.max(dt,screenDt)*44))
  p.set(u.x-dx*lag,0,u.z-dz*lag)
}

