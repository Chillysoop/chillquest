import assert from 'node:assert/strict'
import * as T from 'three'
import {painted} from './src/figure-mesh.js'
import {combatCenter,followView,streamGround} from './src/framing.js'
import {crowd} from './src/crowd.js'

const close=(a,b,t=1e-7)=>assert(Math.abs(a-b)<t,a+' vs '+b)
const a={id:1,x:4,z:0,hp:10},b={id:2,x:-4,z:0,hp:10}
const g={hero:{x:0,z:0},enemies:[a,b,{x:77,z:40,hp:0}]}
assert.deepEqual(combatCenter(g),{x:0,z:0})
b.boss=true
const center=combatCenter(g)
assert(center.x<0)
g.enemies.reverse()
assert.deepEqual(combatCenter(g),center)
g.manual=true;g.targetId=1
assert(combatCenter(g).x>0)
g.enemies=[a]
assert.equal(combatCenter(g).x,4)
g.enemies=[]
assert.equal(combatCenter(g),null)
for(const speed of [.5,1,2,3]){
  let reference
  for(const hz of [30,60,120]){
    const v=followView({},0,0,0,0,0,speed),trace=[]
    for(let i=1;i<=3*hz;i++){
      const x=Math.min(1,i/hz)*speed*3.47,z=Math.max(0,Math.min(1,i/hz-1))*speed*3.47
      const last={...v}
      followView(v,x,z,0,0,1/hz,speed)
      assert(Math.hypot(v.x-x,v.z-z)<=1.85001)
      assert(v.x>=last.x-1e-7 && v.z>=last.z-1e-7)
      if(i===hz+1)assert(v.vx>v.vz && v.vz>0)
      if(i%hz===0)trace.push(v.x,v.z,v.vx,v.vz)
    }
    close(v.z,speed*3.47,.001)
    if(reference)trace.forEach((n,i)=>close(n,reference[i]))
    reference=trace
    const still={...v}
    followView(v,0,0,1,1,0,speed)
    assert.deepEqual(v,still)
    followView(v,50,-50,1,0,.1,speed,true)
    assert(v.x===51&&v.z===-50&&v.vx===0&&v.vz===0)
  }
}
const tiles=new Map(),envs=new Set()
let peak=0,busiest=0,built=0
function stream(x,z,w=17,h=12,key='one'){
 const n=streamGround(tiles,key,x,z,w,h,(i,j)=>{
   const env={i,j}
   built++
   envs.add(env)
   return {env}
 },env=>assert(envs.delete(env)))
 assert.equal(tiles.size,envs.size)
 peak=Math.max(tiles.size,peak)
 if(key!==null){
   for(let i=Math.ceil((x-w-8.3)/12);i<=(x+w+8.3)/12;i++)
     for(let j=Math.ceil((z-h-11)/12);j<=(z+h+11)/12;j++)
       assert.equal(tiles.get(i+','+j)?.atlas,key)
 }
 return n
}
for(let n=0;n<30;n++)stream(0,0)
for(let n=1;n<=1800;n++){
 const t=(900-Math.abs(900-n))/60
 busiest=Math.max(busiest,stream(t*14.25,t*3))
}
assert.equal(busiest,1)
const first=built
for(let n=0;n<100;n++)stream(n%2*.04,0)
assert(built-first<=2)
stream(4,11,7,27);stream(-820,-400,25,9,'two')
assert(peak<=42)
stream(0,0,0,0,null)
assert.equal(envs.size,0)
console.log({peak,busiest,built})
const scene=new T.Scene(),batch=crowd(scene),actors=new Map()
scene.position.set(124,0,32)
const geometry=new T.BoxGeometry(1,1,1),material=new T.MeshBasicMaterial()
for(let i=0;i<4;i++){
 const base=new T.Group(),body=new T.Group(),part=new T.Mesh(geometry,painted)
 const unitShadow=new T.Mesh(new T.PlaneGeometry(i+2,1),material)
 part.userData.sharedPart=true
 base.position.x=i
 part.position.x=.25
 scene.add(base);base.add(body,unitShadow);body.add(part)
 actors.set(i,{base,body,unitShadow,pieces:[part]})
}
actors.get(3).body.visible=false
for(let n=0;n<5;n++){
 batch.begin(actors)
 const instances=scene.children.filter(i=>i.isInstancedMesh)
 assert.equal(instances.length,2)
 for(const inst of instances){
   const shadow=inst.material===material
   assert.equal(inst.count,shadow?4:3)
   const m=new T.Matrix4()
   inst.getMatrixAt(2,m)
   close(m.elements[12],shadow?2:2.25)
   close(m.elements[0],shadow?4:1)
 }
 assert(!actors.get(0).pieces[0].layers.isEnabled(0))
 batch.end()
 for(const actor of actors.values())assert([actor.unitShadow,...actor.pieces].every(m=>m.layers.isEnabled(0)))
}
actors.clear()
batch.begin(actors);batch.end()
assert(!scene.children.some(i=>i.isInstancedMesh))
console.log('PASS camera focus, wall-time turns, pause, terrain coverage, backtracking, shared transforms and cleanup')
