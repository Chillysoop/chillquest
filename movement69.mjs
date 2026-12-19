import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {playStep,resumeCampaign} from './src/game.js'
import {field,clear,gap,seeded} from './src/atlas.js'
import {order} from './src/scout.js'
import {stride,strideTime,followRoot,turnBody} from './src/stride.js'
import {steerPath} from './src/travel.js'
import {start} from './active68.mjs'
Math.random=seeded(69)
function step(g,fps){
  for(let left=g.speed/fps;left>1e-9;){
    const dt=Math.min(.025,left)
    playStep(g,dt)
    left-=dt
  }
}
const open={free:()=>true}
const a={x:0,z:0},b={x:.5,z:0},c={x:.5,z:4}
const path=[b,c]
steerPath(open,a,path)
assert.deepEqual(path,[{x:.5,z:.5},c])
assert.equal(path.at(-1),c)
const blocked=[b,c]
steerPath({free:(x,z)=>!(x===0&&z===1)},a,blocked)
assert.deepEqual(blocked,[b,c])
console.log('PASS metre look-ahead, blocked diagonal and retained endpoint')
for(const speed of [.5,1,2,3])for(const fps of [30,60,120]){
 const g=start(71,false),h=g.hero,m=field(g)
 g.wild=[];g.speed=speed;g.activeTourSeen=true
 assert(order(g,{x:h.x+8,z:h.z}))
 const end=g.explore.order,p=new Vector3()
 let s=stride(h,strideTime(g)); followRoot(p,h,s,0)
 const travel=[],sim=[]
 for(let i=0;i<fps*10;i++){
   const before=p.clone(),old={x:h.x,z:h.z}
   step(g,fps)
   s=stride(h,strideTime(g));followRoot(p,h,s,speed/fps,1/fps)
   assert(clear(m,old,h))
   sim.push(gap(old,h)*fps/speed)
   travel.push(p.distanceTo(before)*fps/speed)
   if(!g.explore.pin&&gap(h,p)<.00001)break
 }
 assert(gap(h,end)<.00001)
 const max=4.5
 const times=arr=>{
  const start=(1+arr.findIndex(n=>n>max*.95))/fps
  const braking=arr.findLastIndex(n=>n>max*.95)
  const stop=(arr.findIndex((v,i)=>i>braking&&v<max*.05)-braking)/fps
  return [start,stop].map(x=>+x.toFixed(3))
 }
 const rig={heading:0}
 let n=0,first
 do{
   turnBody(rig,Math.PI/2,1/fps,16)
   if(!n)first=rig.heading*180/Math.PI
   n++
 }while(rig.heading<.95*Math.PI/2 && n<fps)
 if(fps===60)console.log(speed+'x simulated start/stop',times(sim),'rendered',times(travel),'yaw',n/fps,'first degrees',first.toFixed(2),'final',travel.slice(-4).map(n=>+n.toFixed(2)))
 if(fps===60){
   const [up,down]=times(travel)
   assert(up>=.17 && up<=.25 && down>=.15 && down<=.25)
   assert(first>0 && first<25)
 }
 assert(travel[0]<max*.42)
 assert(travel.every((v,i)=>v<=max+.001 && Math.abs(v-(travel[i-1]||0))<max*.55))
 assert(n/fps>=.18 && n/fps<.23)
 assert.equal(h.facing,Math.PI/2)
 const prev=rig.heading
 turnBody(rig,0,0,16);assert.equal(prev,rig.heading)
}
const yaw={heading:Math.PI-.05}
turnBody(yaw,-Math.PI+.05,1/60,16)
assert(yaw.heading>Math.PI-.05&&yaw.heading<Math.PI)
for(const speed of [1,3]){
 const g=start(71,true),u=g.hero
 g.speed=speed
 let pulses=0,walk=0
 stride(u,strideTime(g))
 for(let i=0;i<50;i++){
  step(g,60)
  const s=stride(u,strideTime(g))
  if(u.moving){walk++;assert(!s.reset)}
  if(s.contact)pulses++
 }
 assert(walk>10&&pulses)
 console.log('PASS town clock at',speed,'steps',pulses,'frames',walk)
}
const g=start(71,false);g.wild=[]
order(g,{x:g.hero.x+8,z:g.hero.z})
for(let i=0;i<21;i++)step(g,60)
const sg=resumeCampaign(JSON.parse(JSON.stringify(g)))
for(let i=0;i<240;i++)step(sg,60)
assert(gap(sg.hero,g.explore.order)<.001)
console.log('PASS mid-route reload, exact destination')

