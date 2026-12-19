import {stride as travelStride,strideTime} from './stride.js'
import {fightingWeight} from './weight.js'
// Pose-offset pass, after the weapon and body set their local rotations.
// All memory belongs to the Three.js rig. Paused frames never integrate velocity.
const {exp,atan2,cos,sin,max,min}=Math
const bound=(n,a,b)=>max(a,min(b,n))
export function gesture(o,u,g,dt,clock,steady,chosen){
  const {arms,legs,body,head,cloth}=o
  if(!arms.length||o.person||u.motion||!Number.isFinite(u.x))return
  const hero=u.kind==='hero', h=g.hero, owner=g
  const target=hero?(chosen || (u===h && g.manual && g.enemies.find(e=>e.id===g.targetId)) || g.enemies.reduce((near,e)=>{
    const d=(e.x-u.x)**2+(e.z-u.z)**2
    return !near||d<(near.x-u.x)**2+(near.z-u.z)**2?e:near
  },null)):g.enemies.includes(u)?h:null
  const active=!!target, yaw=o.heading||0, t=clock+u.id*1.641
  const smooth=1-exp(-dt*10), beat=sin(t*1.8)
  const blend=(key,value)=>o[key]=(o[key]??value)+(value-(o[key]??value))*smooth
  const aim=target?atan2(target.x-u.x,target.z-u.z)-yaw:0
  const focus=blend('gaze',bound(atan2(sin(aim),cos(aim)),-.62,.62))
  if(head&&hero)head.rotation.y+=focus*.74
  const guard=blend('guarded',active?1:0)
  if(!hero){
    const charge=blend('gather',u.wind?bound(1-u.wind.t/(u.wind.max||1),0,1):0)
    const release=blend('recoil',u.anim>0?u.anim/.37:0)
    const heavy=u.kind==='stone'||u.boss||u.kind==='warden'
    const caster=u.kind==='wisp'||u.styleAI==='summoner'
    body.rotation.x+=(heavy?.21:.135)*guard-charge*.34+release*.23
    body.position.y-=charge*(heavy?.29:.12)
    body.rotation.z+=caster?.13*guard*beat:0
    for(let i=0;i<arms.length;i++){
      const side=i?1:-1
      arms[i].rotation.z+=side*(charge*(caster?1.26:.48)+guard*(caster?.49:.12))
      arms[i].rotation.x+=charge*(heavy?-.36:.39)+release*.34
    }
    return
  }
  const weight=fightingWeight(owner.gear),heavy=weight.load>=7,light=weight.load<=5
  const exhausted=blend('tired',u.hp<u.max*.26?1:0)
  const wind=blend('wind',u.windup||0)
  const walk=o.walk||0, stride=o.stride||0
  const gait=Number.isFinite(g.seconds)?travelStride(u,strideTime(g)):null
  const hit=bound((u.flash||0)/.14,0,1), pulse=sin(beat+stride)
  const braced=blend('brace',owner.ward>0&&active?1:0)
  const trail=blend('drag',focus*.3+hit*.27)
  body.position.y-=guard*(heavy?.115:light?.038:.072)+wind*.062
  body.rotation.x+=walk*(heavy?.112:.048)+exhausted*(.11+.047*beat)
  body.rotation.z+=guard*.045+walk*sin(stride)*(heavy?.052:.029)
  if(head)head.rotation.x+=exhausted*(.147+.064*beat)-wind*.055
  // Load the stance leg, then ease the torso into a stop. Reset after
  // teleporting. Use gait blend rather than the simulation's moving flag.
  const brake=steady ? 0 : (o.stop= (u.moving?0:max(0,(o.prevWalk??walk)-walk)*.86)+(o.stop||0)*exp(-dt*13))
  o.prevWalk=walk
  if(!steady){
    const plant=sin(stride*2)*walk
    body.rotation.y+=sin(stride)*walk*(heavy?.044:.081)
    body.rotation.z+=brake*.13
    body.position.y-=brake*(heavy?.17:.094)
    body.rotation.x+=brake*.22
    if(head)head.rotation.x-=plant*.025+brake*.16
    for(const c of cloth)c.rotation.x+=brake*.51+plant*.034
  }
  const offset=guard*(u.archetype==='ranger'?.32:.19)
  for(let i=0;i<legs.length;i++){
    const side=i?1:-1
    legs[i].rotation.x+=side*offset+walk*max(0,side*cos(stride))*(light?.22:.097)
    legs[i].rotation.z=side*(guard*(heavy?.177:.096)+walk*(.057+.48*(gait?.lateral||0))*sin(stride))
    if(gait && !steady) legs[i].rotation.x+=side*gait.land*.18
  }
  // Leave guard during the wind-up and return through the recovery.
  // An interrupted swing must not snap the arms back into a defensive pose.
  const ready=blend('atRest',u.anim>0?0:1)
  arms[1].rotation.x-=ready*(braced*.68+guard*.19)
  arms[1].rotation.y-=ready*braced*.51
  arms[0].rotation.x-=ready*guard*.13
  if(u.archetype==='reaver')body.rotation.y-=ready*guard*.24
  if(u.archetype==='arcanist')arms[1].rotation.z+=ready*guard*(.56+beat*.071)
  if(u.archetype==='ranger')arms[1].rotation.z+=ready*wind*.36
  if(!steady){
    for(let i=0;i<cloth.length;i++)cloth[i].rotation.z+=trail*(1+i*.17)+pulse*.038*walk
    if(o.plume)o.plume.rotation.y+=trail*.4
    if(!active && !u.moving && head){
      const look=max(0,sin(t*.77)-.73)
      head.rotation.y+=look*1.1*sin(.41*t)
    }
  }
}
export function plates(ctx,x,y,r,open,time,steady){
 ctx.save()
 ctx.lineJoin='round'
 for(const side of [-1,1]){
   const a=side*(open?1.04:.72),l=open?.19:.52
   const v=open?0:(steady?0:sin(time*2.7)*.03)
   ctx.beginPath()
   ctx.moveTo(x+(a-side*.14)*r,y-(l+v)*r)
   ctx.lineTo(x+(a+side*.12)*r,y-l*.65*r)
   ctx.lineTo(x+(a+side*.09)*r,y+l*.56*r)
   ctx.lineTo(x+(a-side*.22)*r,y+(l+v)*r)
   ctx.lineTo(x+(a-side*.07)*r,y)
   ctx.closePath()
   ctx.fillStyle=open?'#6efadf':'#393161'
   ctx.strokeStyle=open?'#14384c':'#ffe29c'
   ctx.lineWidth=max(1.4,r*.05)
   ctx.fill()
   ctx.stroke()
 }
 ctx.restore()
}
