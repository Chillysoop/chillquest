import { halls, aisle, gateX, gateIndex, openTile } from './keep.js'
import {paintedPart} from './figure-mesh.js'

const gold=0xefba60, bronze=0xac6843, ink=0x161329, ridge=0x434464, ice=0x76e4ef, bone=0xffe0a3
// Warm metals tie the royal rooms together. The runner, windows and
// silhouettes change with each use of the space.
const palette=[
  [0x505675,0x565e81,0x993943,0xff9963],
  [0x386065,0x3e686b,0x253f50,0x99f9d3],
  [0x514972,0x5e5381,0x382962,0x9bcaff],
  [0x72494a,0x7b5550,0x372a40,0xffae54],
  [0x383852,0x454362,0x9b2140,0xffda93]
]
function lancet(b,x,z,s,light) {
  for(const [size,c,d] of [[1,gold,0],[.87,ink,.04],[.71,light,.08]])
    b.loft(c,[[.9,.76*s*size,.12,x,z+d],[3.3*s,.76*s*size,.12,x,z+d],[4.8*s*size+.13,.03,.08,x,z+d]],6)
  b(x,2.5*s,z+.26,.09,3*s,.09,ink)
  b(x,2.62*s,z+.26,1.18*s,.08,.09,ink)
  b(x,2.6*s,z+.35,.39,.39,.09,gold,0,0,.785)
}
function column(b,x,z,h) {
  b.loft(ridge,[[0,.69,.69,x,z],[.44,.66,.66,x,z],[.55,.46,.46,x,z,bronze],[h-.52,.34,.34,x,z,ridge],[h-.37,.54,.54,x,z,gold],[h,.59,.59,x,z,ridge]],8)
}
function standard(b,x,z,c) {
  b(x,3,z,1.5,3.7,.13,c)
  b(x,1.34,z,.99,.99,.12,c,0,0,.785)
  b(x,4.86,z,2.12,.14,.17,gold)
  for(const s of [-1,1])b(x+s*.65,3,z+.075,.067,3.65,.08,bronze)
  b(x,3,z+.12,.75,.75,.09,gold,0,0,.785)
  b(x,3,z+.18,.49,.49,.09,c,0,0,.785)
  b(x,2.48,z+.19,.085,1.45,.07,bone)
}
function bell(b,x,z,y,r) {
  b.loft(gold,[[y,.74*r,.74*r,x,z,bronze],[y+.18*r,.76*r,.76*r,x,z,gold],[y+.35*r,.56*r,.56*r,x,z],[y+1.2*r,.43*r,.43*r,x,z,bronze],[y+1.5*r,.14*r,.14*r,x,z,gold]])
  b.oval(x,y-.1,z,.36*r,.36*r,.36*r,gold)
  b(x,y+2*r,z,.11,1.2*r,.11,bronze)
}
function royalSeat(b,x,z) {
  for(let i=0;i<3;i++)b(x,.11+.21*i,z+.82,6.4-i,.23,3.6-i*.69,i===2?bronze:ridge)
  for(let i=-5;i<=5;i++){
    const t=i*.245
    b.flow(i%2===0?gold:bronze,[[x,1.8,z,.18],[x+2.4*Math.sin(t),2.1+2.9*Math.cos(t),z,.2],[x+3.2*Math.sin(t),2.1+3.95*Math.cos(t),z,.012]],5)
  }
  b(x,2.18,z+.5,2.66,3.42,.66,gold)
  b(x,2.22,z+.8,2.29,3.15,.46,0x86142d)
  b(x,1.12,z+1.34,2.43,.78,1.62,0x74132f)
  b(x,1.49,z+1.34,2.15,.19,1.6,0xd14140)
  for(const s of [-1,1]){
    b(x+s*1.23,1.3,z+1.33,.36,1.37,1.67,bronze)
    b.oval(x+s*1.23,2,z+2,.53,.61,.53,gold)
  }
  b(x,3.23,z+1,.71,.71,.17,bone,0,0,.78)
}
export function castle(scene,g,{group,piece,residentFigure}) {
  const root=group(scene), moves=[], glows=[]
  root.userData.scenery=moves
  root.userData.glows=glows
  const last=gateIndex(g)
  // One slab mesh and one sculpted mesh per chamber, culled independently.
  for(let i=0;i<=last;i++) {
    const {x,w,d}=halls[i],z=aisle,Z=z-d-.78,L=i?gateX(i-1)+1:322,R=x+w
    const [floor,light,cloth,glass]=palette[i]
    piece(root,b=>{
      b((L+R)/2,-1.55,z,R-L+1,2.8,3,ink)
      b(x,-1.22,z,2*w+1,2.35,2*d+1,ink)
      for(let j=L;j<=R;j++){
        const hall=j<x-w
        const depth=hall?1:d
        for(let k=-depth;k<=depth;k++) {
          if(i===2&&!openTile(i,j,z+k)){b(j,.26,z+k,.99,.55,.99,ridge);b(j,.55,z+k,.78,.045,.78,bronze);continue}
          b(j,-.086,z+k,.983,.17,.983,(j+k)&1?light:floor)
        }
        b(j,hall?1.21:2.89,hall?z-1.86:Z,1, hall?2.64:6,.76,hall?0x282638:0x28263e)
        b(j,.18,z+depth+.75,1,.72,.56,ridge)
        if(j%2===0)b(j,.61,z+depth+.75,.82,.34,.58,0x50506c)
      }
      b((L+R)/2,.009,z,R-L+1,.02,1.94,cloth)
      for(const s of [-1,1]){
        b((L+R)/2,.022,z+s*.89,R-L+1,.012,.044,gold)
        b(x+s*(w+.78),2.05,z-(d+2)/2,.54,4.14,d-1,0x302c49)
        b(x+s*(w+.78),.15,z+(d+2)/2,.54,.47,d-1,ridge)
        b(x,.017,z+s*(d-.18),w*2,.022,.07,bronze)
      }
      b(x,4.98,Z+.38,2*w+1,.29,.26,ridge)
      b(x,5.19,Z+.39,2*w+1,.066,.3,bronze)
      for(const a of [.785,-.785])b(x,.034,z,2.48,.03,2.48,cloth,a)
      for(const a of [0,.785])for(const s of [-1,1]){
        const t=1.49*s
        b(x+Math.sin(a)*t,.053,z+Math.cos(a)*t,3,.03,.066,gold,a)
        b(x+Math.cos(a)*t,.053,z-Math.sin(a)*t,.066,.03,3,gold,a)
      }
      if(i===4)b(x,.029,z-3,2.63,.03,6,cloth)
      if(i===last&&i<4){
        for(let j=-4;j<=4;j++)b(R+.51,1.23,z+j*.36,.13,2.49,.11,bronze)
        b(R+.51,1.19,z,.14,.23,3.11,gold)
      }
    })
    paintedPart(root,b=>{
      for(const s of [-1,1]){
        column(b,x+s*(w+.14),Z+.47,5.81)
        column(b,x+s*(w+.74),z-1.88,3.66)
        column(b,x+s*(w+.74),z+1.94,1.39)
        if(i!==3)standard(b,x+s*(w-1.42),Z+.62,cloth)
        if(i!==2)lancet(b,x+s*(i===4?4.2:2.17),Z+.5,1,glass)
        const fx=x+s*(w+.74),fz=z-1.65
        b.loft(bronze,[[2.21,.19,.19,fx,fz],[2.64,.41,.41,fx,fz]])
        b.loft(0xffae43,[[2.63,.29,.29,fx,fz],[3,.21,.19,fx,fz,bone],[3.55,.01,.01,fx+.14,fz]],7)
        glows.push({x:fx,z:fz,y:2.96})
      }
      if(i===0){
        for(let j=-3;j<=3;j++) {
          const a=x+j*.39
          b(a,1.93,Z+.95,.091,3.82,.091,bronze)
          b.loft(ice,[[3.74,.155,.09,a,Z+.95],[4.57,.006,.006,a,Z+.95]],5)
        }
        for(let j=-1;j<=1;j++){
          b.oval(x+j,1.44,Z+1.23,.99,1.48,.29,j?cloth:gold)
          b.oval(x+j,1.44,Z+1.38,.36,.39,.18,bone)
        }
      } else if(i===1){
        for(let k=-1;k<=1;k++) {
          const a=x+k*3.24
          b(a,1.66,Z+.69,3.15,3.24,.62,ink)
          for(let j=0;j<4;j++){
            b(a,.42+j*.72,Z+.93,3.2,.12,.67,bronze)
            for(let n=-5;n<=5;n++)b(a+.252*n,.77+j*.72,Z+1.05,.22,.55+.09*Math.sin(n*j),.42,[gold,0x438484,0xa74a44,0x61518a][(n+5+j+k+1)%4])
          }
        }
        bell(b,x,Z+.87,3.54,.83)
      } else if(i===2){
        for(let j=-2;j<=2;j++){
          const a=x+1.67*j
          lancet(b,a,Z+.5,1.19-.11*Math.abs(j),j%2?0x9a77ed:ice)
          bell(b,a,Z+1.36,1.33+.38*Math.abs(j),j===0?1.47:.83)
          b.flow(ice,[[a,3.15,Z+1.47,.035],[a+1,4.9,Z+1,.022],[x+w,4.63,Z+1,.014]],5)
        }
      } else if(i===3){
        b(380,.54,z-1.92,2.85,1.06,.83,bronze)
        b(380,1.11,z-1.92,2.94,.11,.92,gold)
        for(let j=-1;j<=1;j++)b.oval(380+j*.85,1.34,z-1.95,.42,.5,.35,[ice,0xeb6551,0x90d699][j+1])
        b(384,.74,z-2.04,1.17,1.41,.64,ink)
        b(384,1.34,z-2.04,1.76,.31,.74,ridge)
        b(385.05,1.5,Z+1,1.51,3.06,1.18,ridge)
        b(385.05,1.52,Z+1.63,1.2,1.18,.24,ink)
        b.oval(385.05,1.34,Z+1.78,1.02,.69,.18,0xff9a24)
        glows.push({x:385.05,y:1.4,z:Z+1.79})
      } else royalSeat(b,x,Z+1)
    },true)
  }
  if(last>=3){
    residentFigure(root,moves,380,aisle-2.99,'Sela',0,'shop')
    residentFigure(root,moves,384,aisle-3.13,'Torr',0,'forge')
  }
  return root
}
export function castleGate(parent,p,group) {
  const root=group(parent,p.x,0,p.z)
  paintedPart(root,b=>{
    for(const s of [-1,1]){
      const a=s*2.13
      column(b,a,-1.13,5.12)
      b.loft(0x5a2645,[[4.84,1,1,a,-1.13],[6.91,.01,.01,a,-1.13,gold]],8)
      standard(b,a,-.52,0x932342)
    }
    b.flow(ridge,[[-2,0,-1,.36],[-2,3,-1,.38],[-1.56,4.11,-1,.41],[0,5.13,-1,.39],[1.56,4.11,-1,.41],[2,3,-1,.38],[2,0,-1,.36]])
    b(0,5.1,-.73,.84,.84,.21,gold,0,0,.785)
  })
}
