import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {stride,followRoot} from './src/stride.js'
import {footing,foley} from './src/foley.js'
import {gust,outdoors} from './src/air.js'
import {riverX} from './src/atlas.js'
import {ford,road} from './src/road.js'
import {music,activeMusic,landscape} from './src/sound.js'
import {forms} from './src/callings.js'

for(const archetype of Object.keys(forms)){
  let baseline
  for(const fps of [20,30,60,120]){
    const h={x:25,z:0,facing:0,archetype,moving:true}
    const g={hero:h,area:0,seconds:0,enemies:[]}
    const taps=[],points=[]
    const play=(k,x,v)=>{if(k==='brush')taps.push([x,v])}
    const pos=new Vector3()
    for(let i=0;i<=fps*4;i++){
      h.x=25+i*3/fps
      g.seconds=i/fps
      const snapshot=JSON.stringify(g)
      foley(g,play)
      const s=stride(h,g.seconds)
      if(s.contact)points.push(s.contact)
      followRoot(pos,h,s,1/fps)
      assert.equal(s,stride(h,g.seconds))
      assert(Math.abs(h.x-pos.x)<=.1450001)
      foley(g,play)
      assert.equal(snapshot,JSON.stringify(g))
      if(i===fps)assert(s.lateral>.99&&s.forward<.01)
    }
    assert.equal(taps.length,points.length)
    assert(points.length>=8)
    for(let i=1;i<points.length;i++)assert(taps[i][0]*taps[i-1][0]<0)
    const contacts=points.map(p=>[p.x,p.z,p.time].map(x=>x.toFixed(6)))
    baseline??=contacts
    assert.deepEqual(contacts,baseline)
    h.moving=false
    for(let i=1;i<=fps;i++){
      const s=stride(h,4+i/fps)
      followRoot(pos,h,s,1/fps)
      assert(!s.contact)
    }
    assert.equal(pos.x,h.x)
    assert(stride(h,5).walk<.001)
    h.x+=32
    const arrived=stride(h,5.02)
    assert(!arrived.contact && arrived.reset)
    h.motion={kind:'dash'}
    h.moving=true
    h.z+=1
    assert(!stride(h,5.06).contact)
    h.z+=1
    delete h.motion
    const landing=stride(h,5.12)
    assert(landing.land>.5 && !landing.contact)
  }
}
console.log('PASS common contact timing across frame rates, strafe, landing, stop, pose and save isolation')
const deck=ford(18,0)
assert.equal(footing({},deck+2.4,road(deck,0)),'plank')
assert.equal(footing({deep:{surfaces:[{kind:'water',x:3,z:2,r:2}]}},3,2),'splash')
assert.equal(footing({deep:{}},3,2),'stoneStep')
assert(gust(0,0,1.7)>.95)
assert(gust(0,0,4.7)===0)
const g={hero:{x:riverX(19,0),z:0},worldSeed:0,area:0,seconds:49,musicLevel:2,sound:true,enemies:[]}
assert(outdoors(g).shore>.88 && outdoors(g).rain===1)
for(const id of ['rain','river']){
 const a=landscape(id,24000)
 const rms=Math.sqrt(a.reduce((sum,v)=>sum+v*v,0)/a.length)
 assert(Number.isFinite(rms)&&rms>.003&&rms<.1)
 assert(Math.abs(a[0])<.0001&&Math.abs(a.at(-1))<.001)
 console.log(id,rms.toFixed(4))
}
globalThis.document={hidden:false}
const layers=['road','battle','guardian','vault','inn','brook']
globalThis.art=Object.fromEntries(layers.map(k=>['audio_'+k,'data:audio/mpeg;base64,'+Buffer.from(k).toString('base64')]))
const byId={},all=[],pans=[]
let attempts=0
const audio={
 currentTime:0,state:'running',sampleRate:22050,
 createGain(){
   const gain={value:0,cancelScheduledValues(){},setValueAtTime(){},linearRampToValueAtTime(v){this.value=v}}
   all.push(gain)
   return {gain,connect(){return this},disconnect(){}}
 },
 createStereoPanner(){
   const pan={setTargetAtTime(v){this.value=v}}
   pans.push(pan)
   return {pan,connect(){}}
 },
 createBuffer(){return {copyToChannel(){}}},
 createBufferSource(){return {connect(n){this.out=n},start(t,offset){if(this.buffer.id)byId[this.buffer.id]=this.out.gain},stop(){},disconnect(){}}},
 async decodeAudioData(b){
   const id=Buffer.from(b).toString()
   if(id==='vault' && !attempts++)throw Error('offline')
   return {duration:64,id}
 }
}
async function at(t){
 audio.currentTime=t
 music(audio,g)
 await new Promise(resolve=>setImmediate(resolve))
 music(audio,g)
}
await at(0)
assert.equal(pans.length,2)
g.hero.x-=2
await at(.2)
assert(pans[0].value>0)
g.hero.x+=4
await at(.4)
assert(pans[0].value<0)
g.enemies=[{boss:true}]
await at(.5)
await at(2)
assert(byId.guardian.value>0)
g.enemies=[]
await at(4.65)
assert(!byId.battle&&byId.road.value>0)
g.enemies=[{}]
await at(5)
assert(!byId.battle)
await at(6)
assert(byId.battle.value>0)
g.enemies=[]
g.deep={}
g.sound=false
await at(7)
assert(!byId.vault&&byId.battle.value>0)
await at(10)
assert.equal(attempts,1)
await at(20)
assert(byId.vault.value>0&&byId.battle.value===0)
document.hidden=true
await at(20.2)
assert(all.every(n=>n.value===0))
await at(80)
assert(!activeMusic().length)
console.log('PASS position-aware ambience, storm mix, no false combat tail, failed track retry, hidden tab and disposal')

