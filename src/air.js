import {front} from './outposts.js'
import {riverX} from './atlas.js'
import {base,section} from './road.js'

// Broad waves travel across tiles. The same phase drives the ink shader,
// tree pivots, floating seeds and the nearby wind bed.
export const gust=(x,z,t)=>Math.max(0,Math.sin(t*.91-x*.37-z*.16))**2
export function air(g){
  return g.deep||g.town||!Number.isFinite(g.area)?0:front(g)||0
}
export function outdoors(g){
  const h=g.hero
  if (!h || g.town || g.deep || g.trip || g.outing || !Number.isFinite(h.x+h.z))return null
  const {x,z}=h
  const edge=z-base(section(x,z)),dx=riverX(x,z)-x
  const shore=Math.max(0,1-Math.hypot(dx,Math.max(0,-58-edge,edge-36))/9)
  const weather=air(g)
  return {shore,dx,weather,gust:gust(x,z,g.seconds||0),rain:Math.floor(g.area/3)===0?weather:0}
}

