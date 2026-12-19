import {portrait,displayName} from './callings.js'
import * as T from 'three'
import { paintedPart } from './figure-mesh.js'
import { makeFigure } from './world.js'
import { guild } from './chronicle.js'
import { badge, memoryText, breakdown } from './laurels.js'
import { trialName } from './trials.js'
import { html } from './tactics.js'

// The hall has a separate camera and scene. Visiting can't move a campaign
// actor, tick combat timers or write changes to a retired character.
function hall(b) {
  const gold=0xeab366,ink=0x312437,oak=0x764337,stone=0x474258
  b(0,-.38,0,18,.62,11,ink)
  for(let i=-6;i<=6;i++)b(0,-.11,i*.77,17,.2,.76,[0x965942,0x784636,0x88523f][(i+6)%3])
  b(0,0,.85,12,.05,5.35,0x2c3949)
  b(0,.034,.85,11.65,.04,5.04,0xd69c57)
  b(0,.06,.85,11.42,.04,4.82,0x215357)
  for(const side of [-1,1]){
    for(let i=0;i<15;i++)b(side*5.92,.05,-1.5+i*.33,.55,.045,.115,gold)
    b(side*8,2,-.72,.48,4.3,8,stone)
    for(let j=0;j<3;j++)b(side*7.45,2.06,j*3-4.4,.56,4.65,.58,oak)
  }
  for(let i=0;i<9;i++)for(let j=-6;j<6;j++)
    b(j*1.58+(i%2)*.79,i*.67,-5.18,1.57,.65,.78,i%2?0x50485c:0x494257)
  // Raised hearth with a swept chimney and copper lintel.
  b(0,.26,-3.87,4.55,.53,1.92,stone)
  b(0,1.45,-4.57,3.9,2.65,.83,ink)
  b(0,2.93,-4.28,4.48,.38,1.56,oak)
  b(0,2.73,-3.61,4.23,.13,.21,gold)
  for(const s of [-1,1]){
    for(let i=0;i<4;i++)b(s*1.72,i*.59+.63,-4,.72,.58,1.3,0x827076)
    b(s*3.07,3.8,-4.36,1.28,4.65,.15,0x9a3538)
    b(s*3.07,3.06,-4.26,.84,.84,.11,gold,0,0,Math.PI/4)
    b(s*3.07,3.06,-4.16,.48,.48,.11,0x822938,0,0,Math.PI/4)
    for(const k of [2.3,3.86,7.35]){
      b(s*k,3.18,-4.46,.29,6.5,.62,oak)
      b(s*k,.53,-4.4,.49,1.1,.76,0x564053)
    }
    // Glazed windows, shelves, books and work lamps.
    b(s*5.58,3.74,-4.67,2.88,3.75,.15,0x66b9c2)
    for(const k of [5.1,6.06])b(s*k,3.82,-4.42,.14,3.7,.25,ink)
    for(let i=0;i<2;i++){
      b(s*5.61,3.48+i*1.37,-4.35,3.22,.14,.18,ink)
      b(s*5.59,1.16*i+.42,-3.66,3.24,.28,1.98,oak)
      b(s*(4.31+i*2.59),.85,-3.61,.29,1.48,1.36,0x512f30)
    }
    for(let i=0;i<11;i++)b(s*(4.6+i*.19),.92,-3.29,.18,.64+(i%3)*.1,.57,[0x304956,0x76639a,0xa85338,0xc69660][i%4])
    b(s*6.36,1.91,-3.52,.27,.56,.27,0xffdc84)
    b.oval(s*6.36,2.28,-3.52,.16,.29,.16,0xffca46)
    if(s<0) for(let i=0;i<4;i++)b(s*(4.96+.066*Math.sin(i)),1.75+i*.11,-3.5,.87,.11,.75,i%2?0x773850:0x38594d,.3*i)
    else {
      b.loft(0x37837c,[[1.7,.21,.21,5,-3.63],[2,.31,.31,5,-3.63],[2.3,.12,.12,5,-3.63],[2.42,.16,.16,5,-3.63]])
      for(let j=-2;j<=2;j++)b.flow(j%2?0x91b66a:0x72a157,[[5,2.32,-3.63,.04],[5+j*.15,2.76,-3.63,.116],[5+j*.36,3.12-.09*j*j,-3.5,.008]])
    }
    for(let i=0;i<6;i++){
      const x=s*(4.4+i*.48)
      b.loft(i%2?0x306771:0x255063,[[2.32,.47,.044,x,-4.55],[3.1+Math.cos(i)*.35,.013,.012,x,-4.55]])
    }
    b(s*.47,.66,-3.62,1.95,.33,.5,0x6f322d,0,0,s*.32)
  }
  b(0,4.14,-4.51,1.57,1.57,.21,gold,0,0,.785)
  b(0,4.14,-4.35,1.25,1.25,.21,0x2a5356,0,0,.785)
  for(const s of [-1,1]) b(0,4.16,-4.14,.2,1.27,.18,gold,0,0,.71*s)
}
let showing
export function visitHall(visitor) {
  if(showing)return
  const roster=guild().flatMap(run=>run.heroes.map(hero=>({run,hero})))
  const d=document.createElement('dialog')
  showing=d
  d.id='guildHall'
  d.setAttribute('aria-label','Heroes’ Guild')
  d.innerHTML=`<header><h2>Heroes’ Guild</h2><button class="btn mini" data-leave>Leave guild</button></header>
  <div class="hallScene"></div>
  <p class="hallHint">${visitor?'Tap the rug to walk. ':' '}${roster.length?'Select a hero to read their story.':'Complete both chapters of Act I to welcome your first hero.'}</p>
  <div class="hallRoll"></div><div class="hallProfile"></div>`
  document.body.append(d)
  d.showModal()
  const host=d.querySelector('.hallScene'), roll=d.querySelector('.hallRoll'), profile=d.querySelector('.hallProfile')
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false})
  renderer.setPixelRatio(Math.min(2,devicePixelRatio||1))
  host.append(renderer.domElement)
  const scene=new T.Scene(), cam=new T.OrthographicCamera(-8,8,5,-5,.1,60)
  scene.background=new T.Color(0x19162a)
  cam.position.set(0,11,20)
  cam.lookAt(0,1.52,0)
  const room=paintedPart(scene,hall)
  const flames=Array.from({length:7},(_,i)=>{
    const f=paintedPart(scene,b=>{
      b.loft(0xff6530,[[0,.21,.17],[.28,.32,.23],[.63,.18,.12,.07],[1.05,.008,.01,.22*Math.cos(i)]])
      b.loft(0xffd455,[[0,.16,.11,0,.17],[.26,.2,.12,0,.17],[.68,.005,.01,-.08,.19]])
    })
    f.position.set((i-3)*.32,.7,-3.51)
    return f
  })
  const activeRing=new T.Mesh(new T.RingGeometry(.6,.67,44),new T.MeshBasicMaterial({color:0xffcd74,side:T.DoubleSide}))
  activeRing.rotation.x=-Math.PI/2
  scene.add(activeRing)
  let people=[],first=0,selected=0,raf,last=0,walk
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  function add(hero,x,z,id) {
    const group=new T.Group()
    scene.add(group)
    const fig=makeFigure(group,hero,id+1,true)
    group.scale.setScalar(1.1)
    group.position.set(x,.12,z)
    const shade=paintedPart(scene,b=>b.oval(0,0,0,1.55,.04,.81,0x202938))
    people.push({group,fig,x,z,shade})
  }
  function clear(){
    for(const a of people){a.fig.release();a.group.removeFromParent();a.shade.geometry.dispose();a.shade.removeFromParent()}
    people=[]
  }
  function choose(index) {
    const entry=roster[index]
    if(!entry)return
    selected=index
    for(const button of roll.querySelectorAll('[data-member]'))button.setAttribute('aria-pressed',String(+button.dataset.member===selected))
    const {run,hero}=entry
    profile.innerHTML='<div class="hallBio">'+badge(hero)+'<div>'+html(run.title)+' · '+(run.mask?trialName(run.mask):'Act I')+(run.hardcore?' · Hardcore':run.hardClear?' · Hard':'')+'</div></div>'+
      memoryText(run)+'<details><summary>Run summary & equipment</summary>'+breakdown(run)+'<p>'+hero.gear.filter(i=>!i.empty).map(i=>html(i.name)).join(' · ')+'</p></details>'
  }
  function assemble(offset) {
    clear()
    first=offset
    walk=null
    const group=roster.slice(first,first+5)
    roll.innerHTML=(first?'<button class="btn mini" data-prev>Previous</button>':'')+
      group.map(({hero,run},i)=>'<button class="btn mini memberTab" data-member="'+(first+i)+'">'+portrait(hero.archetype,hero)+'<span>'+html(hero.heroName)+' · Lv. '+hero.level+'<small>'+displayName(hero.archetype)+' · '+(run.mask?trialName(run.mask):run.hardcore?'Hardcore':html(run.mode||'Campaign'))+'</small></span></button>').join('')+
      (first+5<roster.length?'<button class="btn mini" data-next>Next</button>':'')
    group.forEach(({hero},i)=>add(hero, (i-(group.length-1)/2)*2.41, i%2?.26:-.72,first+i))
    if(visitor)add(visitor,0,2.51,100)
    choose(first)
  }
  assemble(0)
  d.onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    if(b.hasAttribute('data-leave'))d.close()
    if(b.hasAttribute('data-member'))choose(+b.dataset.member)
    if(b.hasAttribute('data-next'))assemble(first+5)
    if(b.hasAttribute('data-prev'))assemble(first-5)
  }
  const ray=new T.Raycaster()
  host.onclick=e=>{
    const box=host.getBoundingClientRect(), point=new T.Vector3()
    ray.setFromCamera({x:(e.clientX-box.left)*2/box.width-1,y:1-(e.clientY-box.top)*2/box.height},cam)
    for(const [i,a] of people.entries()){
      if(i+first>=roster.length || i===5)break
      const pos=a.group.position.clone()
      pos.y=1.49
      if(ray.ray.distanceToPoint(pos)<1.15){choose(i+first);return}
    }
    if(visitor&&ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-.12),point))
      walk={x:T.MathUtils.clamp(point.x,-5.4,5.4),z:T.MathUtils.clamp(point.z,1.47,3.1)}
  }
  const frame=ms=>{
    raf=requestAnimationFrame(frame)
    if(document.hidden||ms-last<32)return
    const dt=Math.min((ms-last)*.001,.08), t=reduced?0:ms*.001
    last=ms
    const w=host.clientWidth,h=host.clientHeight
    if(!w||!h)return
    if(renderer.domElement.clientWidth!==w||cam.aspect!==w/h){
      renderer.setSize(w,h,false)
      cam.aspect=w/h
      const half=Math.max(7,4.25*w/h)
      Object.assign(cam,{left:-half,right:half,top:half*h/w,bottom:-half*h/w})
      cam.updateProjectionMatrix()
    }
    flames.forEach((f,i)=>f.scale.y=(1.4-.19*Math.abs(i-3))*(1+.19*Math.sin(6*t+i*2)))
    activeRing.visible=!!roster.length
    people.forEach((a,i)=>{
      const p=a.group.position, visiting=visitor&&i===people.length-1
      const phase=(t+i*2.73)%11
      const patrol=!reduced && phase<3
      const goal=visiting?(walk||p):{x:a.x+(patrol?.43*Math.sin(phase*2.094):0),z:a.z}
      const dx=goal.x-p.x,dz=goal.z-p.z,len=Math.hypot(dx,dz)
      const moving=len>.008
      if(moving){
        const stride=Math.min(len,(visiting?4:.92)*dt)
        p.x+=dx/len*stride
        p.z+=dz/len*stride
      }
      const yaw=visiting?(moving?Math.atan2(dx,dz):Math.PI):moving?Math.sign(dx)*1.19:-a.x*.126+.38*Math.sin(.75*t+i)
      const angle=yaw-a.group.rotation.y
      a.group.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*8)
      a.fig.advance(t+i*1.6,moving)
      a.shade.position.set(p.x,.105,p.z)
      if(!visiting&&i+first===selected)activeRing.position.set(p.x,.134,p.z)
    })
    renderer.render(scene,cam)
  }
  raf=requestAnimationFrame(frame)
  d.onclose=()=>{
    cancelAnimationFrame(raf)
    clear()
    for(const m of [room,...flames,activeRing])m.geometry.dispose()
    activeRing.material.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    d.remove()
    showing=null
  }
}
export const inHall=()=>!!showing

