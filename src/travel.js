import {clear,gap} from './atlas.js'

// Only ordinary travel uses this ramp. Combat, knockback, retreat and
// teleports keep their own timing. A loaded hero can start from rest.
const walkers=new WeakMap()
export function walkDistance(g,dt,cruise,path,stop=true) {
  const h=g.hero, rate=g.speed||1, now=g.seconds+(g.townSeconds||0)
  let w=walkers.get(h)
  if(!w || now<w.time || now-w.time>dt+.06 || gap(w,h)>1.2){
    w={speed:0}
    walkers.set(h,w)
  }
  w.time=now
  w.x=h.x
  w.z=h.z
  let target=cruise
  if(stop && path.length){
    const brake=9.5/rate
    // Count distance along the remaining bend, never brake for a grid node.
    let left=0, from=h
    for(const p of path){
      left+=gap(from,p)
      if(left*brake>=cruise)break
      from=p
    }
    target=Math.min(cruise,Math.max(.05,brake*left))
  }
  if(h.slow>0)w.speed=Math.min(w.speed,cruise)
  const k=target>w.speed?15:22
  w.speed+=(target-w.speed)*(1-Math.exp(-dt*k/rate))
  return w.speed*dt
}

// The planner already removes distant redundant vertices. In the last metre
// before a bend, replace only the visible prefix with a point on the next
// segment. Keep a suffix leading to the exact goal, even on narrow switchbacks.
export function steerPath(m,h,path) {
  if(path.length<2)return
  let from=path[0],left=1-gap(h,from)
  if(left<=0)return
  for(let i=1;i<path.length;i++){
    const p=path[i],d=gap(from,p)
    if(d>=left || i===path.length-1){
      const t=d>left?left/d:1
      const aim=t===1?p:{x:from.x+(p.x-from.x)*t,z:from.z+(p.z-from.z)*t}
      if(!clear(m,h,aim))return
      path.splice(0,i)
      if(aim!==p)path.unshift(aim)
      return
    }
    left-=d
    from=p
  }
}
