import {gust as canopyWind} from './air.js'
import * as T from 'three'
// The material has a soft transition at the turning plane and a much smaller
// sunlit region. All colors are linear. No specular term, outline or noise.
const sun={value:1},focus={value:new T.Vector3()}
export function center(hero){focus.value.set(hero.x,1.13,hero.z)}
const glaze=new T.ShaderMaterial({vertexColors:true,uniforms:{sun,focus},side:T.DoubleSide,transparent:true,forceSinglePass:true,
vertexShader:`
 varying vec3 dye,normalEye,delta;
 uniform vec3 focus;
 void main(){
   dye=color;
   normalEye=normalMatrix*normal;
   vec4 pos=modelViewMatrix*vec4(position,1.);
   delta=pos.xyz-(viewMatrix*vec4(focus,1.)).xyz;
   gl_Position=projectionMatrix*pos;
 }`,
fragmentShader:`
 varying vec3 dye,normalEye,delta;
 uniform float sun;
 void main(){
   vec3 n=normalize(normalEye);
   float x=dot(n,normalize(vec3(-.65,.74,.21)));
   float a=.45*smoothstep(-.24,-.12,x)+.33*smoothstep(.06,.78,x)+.22*smoothstep(.61,.72,x);
   vec3 lit=dye*mix(vec3(.26,.38,.48),vec3(1.26,1.12,.94),a)+vec3(.005,.012,.021)*(1.-a);
   float cover=1.-smoothstep(.72,1.52,length(delta.xy*vec2(1.,.71)));
   if(delta.z>.1 && cover>.98)discard;
   gl_FragColor=vec4(lit*mix(vec3(.56,.69,.94),vec3(1.),sun),1.-smoothstep(.0,.51,delta.z)*cover);
   #include <colorspace_fragment>
 }`})
const black=0x132331, green=0x164945,teal=0x26716a,copper=0xb8422a,light=0xffcb65,ivory=0xffe5b3
const V=(x,y,z)=>new T.Vector3(x,y,z)
const ball=new T.SphereGeometry(1,18,12),quad=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,16),rod=new T.CylinderGeometry(1,1,1,10)
const Y=V(0,1,0)
function drawing(parent,x,y,z){
 const p=[],c=[],n=[],f=[]
 function shape(geo,col,a,scale=[1,1,1],turn=[0,0,0]){
   const offset=p.length/3,t=new T.Color(col)
   const rot=turn.isQuaternion?turn:new T.Quaternion().setFromEuler(new T.Euler(...turn))
   const M=new T.Matrix4().compose(V(...a),rot,V(...scale)), N=new T.Matrix3().getNormalMatrix(M)
   const v=V(0,0,0)
   for(let i=0;i<geo.attributes.position.count;i++){
     v.fromBufferAttribute(geo.attributes.position,i).applyMatrix4(M)
     p.push(v.x,v.y,v.z);c.push(t.r,t.g,t.b)
     v.fromBufferAttribute(geo.attributes.normal,i).applyNormalMatrix(N)
     n.push(v.x,v.y,v.z)
   }
   for(const id of geo.index.array)f.push(id+offset)
 }
 function stick(col,a,b,r,tip=false){
   const u=V(...a),v=V(...b),L=u.distanceTo(v)
   shape(tip?cone:rod,col,u.clone().lerp(v,.5).toArray(),[r,L,r],new T.Quaternion().setFromUnitVectors(Y,v.sub(u).normalize()))
 }
 function curve(col,pts,r){
   shape(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),14,r,8,false),col,[0,0,0])
 }
 function lathe(col,pts,a=[0,0,0],k=[1,1,1],turn=[0,0,0],sides=32){
   shape(new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(x,y)),sides),col,a,k,turn)
 }
 function finish(){
   const g=new T.BufferGeometry()
   for(const [attr,arr] of [['position',p],['normal',n],['color',c]])g.setAttribute(attr,new T.Float32BufferAttribute(arr,3))
   g.setIndex(f)
   const m=new T.Mesh(g,glaze)
   m.position.set(x,y,z)
   parent.add(m)
   return m
 }
 return {shape,stick,lathe,curve,finish}
}
const shadeMat=new T.MeshBasicMaterial({color:0x132f3e,opacity:.31,transparent:true,depthWrite:false})
function cast(root,x,z,w,d,turn=-.42){
 if(root.userData.stand){w*=.77;d*=.83}
 const m=new T.Mesh(new T.CircleGeometry(1,32),shadeMat)
 m.rotation.set(-Math.PI/2,0,turn)
 m.scale.set(w,d,1);m.position.set(x+w*.43,.033,z+d*.14)
 root.add(m)
}
function heron(b,x,y,z,s){
 const pt=(a,h,d)=>[x+a*s,y+h*s,z+d*s]
 for(const dx of [-.083,.083])b.stick(black,pt(dx,0,.02),pt(dx,.62,-.02),.019*s)
 b.shape(ball,ivory,pt(.02,.67,0),[.39*s,.205*s,.225*s],[0,0,.32])
 b.shape(ball,0xc7c6ab,pt(-.08,.69,.123),[.31*s,.142*s,.103*s],[0,0,.32])
 b.stick(ivory,pt(-.17,.65,0),pt(-.67,.38,0),.152*s,true)
 b.curve(ivory,[pt(.21,.7,0),pt(.1,1,0),pt(.04,1.32,0),pt(.32,1.44,0)],.072*s)
 b.shape(ball,ivory,pt(.35,1.44,0),[.193*s,.123*s,.143*s])
 b.shape(ball,black,pt(.397,1.466,.136),[.035*s,.036*s,.014*s])
 b.stick(0xffab37,pt(.46,1.413,0),pt(1.02,1.32,0),.083*s,true)
}
export function bell(root,x,z){
 cast(root,x,z,2.74,1.55)
 const frame=new T.Group();frame.position.set(x,.42,z);root.add(frame)
 frame.rotation.order='YXZ';frame.rotation.set(-1.03,.18,-.19)
 const b=drawing(frame,0,0,0),r=1.93
 b.lathe(0xd88727,[[r,0],[1.9,.13],[1.67,.35],[1.41,.87],[1.25,1.85],[1.09,2.41],[.83,2.76],[.42,2.94],[0,2.95]])
 b.lathe(0x633327,[[0,1.75],[.81,1.58],[1.26,.45],[1.75,-.014],[r,0]])
 b.lathe(light,[[1.79,-.047],[1.94,-.052],[1.99,.032],[1.94,.16],[1.85,.18]])
 b.lathe(0x144545,[[1.64,.395],[1.46,.805]])
 for(const [r,h] of [[1.653,.415],[1.495,.811],[1.202,2.17],[1.03,2.56]]){
   b.shape(new T.TorusGeometry(r,.045,7,40),light,[0,h,0],[1,1,1],[Math.PI/2,0,0])
 }
 for(let j=0;j<16;j++){
   const a=j*Math.PI/8
   b.shape(quad,0xffc757,[1.575*Math.sin(a),.61,1.575*Math.cos(a)],[.19,.19,.047],[0,a,Math.PI*.25,'YXZ'])
 }
 // The fracture follows the flare of the bronze wall.
 const line=[[.32,.06,1.935],[.25,.5,1.62],[.42,.81,1.445],[.21,1.31,1.34],[.43,1.62,1.23],[.28,2.07,1.175]]
 for(let j=1;j<line.length;j++)b.stick(black,line[j-1],line[j],.078-j*.006)
 b.shape(new T.TorusGeometry(.337,.108,8,24),0xb66523,[0,3.19,0])
 b.finish()
 const tongue=drawing(frame,0,1.02,0)
 tongue.stick(0x492a21,[0,0,0],[0,-1.49,0],.087)
 tongue.shape(ball,0xd57a25,[0,-1.57,0],[.29,.34,.29])
 const clapper=tongue.finish()
 // Attach the feet to the top of the cast loop, in the bell's local frame.
 const perch=V(0,3.19+.27,.065).applyQuaternion(frame.quaternion).add(frame.position)
 const bird=drawing(root,perch.x,perch.y,perch.z)
 heron(bird,0,0,0,.91);bird.finish()
 root.userData.swing=t=>{clapper.rotation.z=Math.sin(t*1.47)*.24}
}
export function canopy(root,x,z,s=1,autumn=false){
 cast(root,x,z,2.27*s,1.08*s)
 const b=drawing(root,x,0,z)
 const dark=autumn?0x752128:0x103739,mid=autumn?0xc44021:0x18545a,top=autumn?0xee6427:0x388578
 b.curve(dark,[[0,0,0],[.32,1.1,0],[-.22,2,-.1],[.64,3,.1],[1.1,3.7,0]],.23)
 for(let j=0;j<5;j++){
   const a=j*1.25
   b.stick(dark,[.08,.54,0],[1.15*Math.cos(a),-.05,.89*Math.sin(a)],.27,true)
 }
 for(const [j,[dx,dy,dz,w,h]] of [[-1.07,2.61,.44,1.49,.6],[1.23,3.32,.32,1.46,.72],[-.81,3.7,-.6,1.91,.8],[.51,4.15,-.33,1.84,.86],[-.27,4.95,-.21,1.53,.79]].entries()){
   b.stick(dark,[.1,1.49,0],[dx,dy+.11,dz],.18,true)
   b.lathe(j===4?top:j===2?dark:mid,[[0,-.4],[.7,-.28],[1,0],[.9,.39],[.58,.85],[.28,.99],[0,1]],[dx,dy,dz],[w,h,w*.72],[.05,.17,dx*.12],20)
 }
 if(autumn){
   for(const [x,y] of [[-1.74,2.57],[-1.02,2.45],[1.78,3.16]]){
     b.stick(0x4c2232,[x,y,.86],[x,y-.47,.86],.029)
     b.shape(ball,0xd52520,[x,y-.59,.86],[.189,.181,.19])
     b.shape(ball,green,[x+.081,y-.42,.86],[.12,.051,.07],[0,0,.5])
   }
 }
 if(!autumn){
   for(const dx of [-1.52,-.85,1.61]){
     const y=dx<0?2.62:3.26
     b.stick(light,[dx,y,.81],[dx,y-.58,.81],.019)
     b.shape(ball,copper,[dx,y-.71,.81],[.178,.245,.181])
   }
   // A bird-shaped fork in the trunk, readable below the real bird.
   b.curve(ivory,[[0,0,.3],[.37,.94,.56],[-.24,1.69,.84],[-.42,2.43,1.05],[-.17,2.91,1.37],[.12,2.96,1.53]],.14)
   b.shape(ball,ivory,[.10,2.955,1.54],[.32,.204,.212])
   b.shape(ball,black,[.186,3.036,1.714],[.043,.047,.036])
   b.stick(0xf7ab38,[.34,2.91,1.54],[1.17,2.59,1.6],.114,true)
   heron(b,-.38,5.72,-.11,.74)
 }
 b.finish().scale.setScalar(s)
}
export function watch(root,x,z,side){
 cast(root,x,z,1.86,1.05)
 const b=drawing(root,x,0,z)
 for(const i of [-1,1])for(const j of [-1,1]){
   b.stick(0x852528,[i*.94,0,j*.83],[i*.69,3.51,j*.67],.14)
   b.stick(0xce5527,[i*.9,.72,j*.75],[-i*.72,2.25,j*.65],.079)
 }
 b.shape(quad,0x582128,[0,2.69,0],[2.32,.19,2.13])
 b.shape(quad,copper,[0,3.54,0],[1.64,1.67,1.5])
 for(const [d,r,col] of [[.77,.47,black],[.821,.379,0xffbc45]]){
    b.shape(ball,col,[0,3.58,d],[r,r,.064])
 }
 for(const i of [-1,1]){
   b.shape(quad,0xa13526,[i*.69,3.56,.78],[.14,1.59,.13])
   b.stick(0xfb9834,[i*1.01,2.71,.93],[i*1.01,3.06,.93],.05)
 }
 b.stick(0x6b2925,[0,3.18,.896],[0,3.97,.896],.035)
 b.stick(0x6b2925,[-.37,3.56,.897],[.37,3.56,.897],.035)
 b.stick(copper,[1.13,3,.93],[-1.13,3,.93],.068)
 b.lathe(0x17394a,[[0,0],[1.84,.03],[1.86,.13],[1.12,.45],[.62,.88],[.28,1.43],[0,2.23]],[0,4.19,0],[1,1,.94],[0,Math.PI/4,.09*side],4)
 b.shape(ball,light,[-.19*side,6.35,0],[.1,.14,.1])
 b.finish().rotation.y=-side*.16
}
export function daylight(value){sun.value=value}


import { buildShapes } from './river-shapes.js'
export const {rails,kiln,rampart,shrine}=buildShapes({drawing,cast,quad,rod,ball,ivory,black,green,copper,light,teal})

export function arch(root,x,z,lit,material){
 const b=drawing(root,x,2.34,z)
 for(const [r,c,d] of [[1.75,0x76322c,.28],[2.04,green,.18],[1.52,light,.064]]){
   const pts=Array.from({length:13},(_,i)=>[r*Math.cos(i*Math.PI/12),.76*r*Math.sin(i*Math.PI/12),0])
   b.curve(c,pts,d)
 }
 for(const i of [-1,1]){
   b.stick(copper,[i*.74,1.24,.08],[i*2.18,1.9,.08],.16,true)
   b.shape(ball,light,[i*1.72,.12,.03],[.325,.214,.35])
 }
 b.shape(ball,black,[0,1.48,.19],[.502,.502,.31])
 b.shape(ball,lit?0x81fadd:light,[0,1.48,.409],[.394,.394,.126])
 b.stick(black,[0,1.16,.56],[0,1.81,.56],.058)
 const m=b.finish()
 m.material=material
 return m
}

export function tradeProp(arm,work){
 const b=drawing(arm,0,-.46,.1)
 if(work==='forge'){
   b.stick(0x74342c,[0,.05,-.25],[0,.05,.48],.042)
   b.shape(quad,0x698696,[0,.05,.41],[.4,.21,.19])
   b.shape(quad,light,[0,.05,.41],[.13,.23,.22])
 }else if(work==='brew'){
   b.lathe(0x38bca9,[[0,-.2],[.122,-.18],[.152,-.05],[.06,.1],[.06,.22],[0,.22]])
   b.shape(rod,light,[0,.235,0],[.064,.04,.064])
 }else if(work==='shop'){
   b.shape(ball,0xe4963f,[0,.03,.13],[.24,.13,.14])
   for(const i of [-1,0,1]) b.shape(ball,ivory,[i*.094,.139,.142],[.019,.017,.07],[0,.24,0])
 }else {
   b.shape(quad,ivory,[0,0,.05],[.42,.05,.316])
   b.shape(ball,copper,[0,.034,.061],[.06,.028,.06])
 }
 b.finish()
}
export function guestMark(root,x,z,name,mark,moves){
 const b=drawing(root,x,.18,z)
 if(name==='Pip'){
   b.lathe(0xa64928,[[.6,0],[1,.55],[.93,.58],[.5,.14],[0,.14]],[0,0,0],[1.65,1,.61])
   if(mark==='heron')heron(b,-.5,.43,0,1.04)
   else {
     b.stick(black,[0,0,0],[0,2.31,0],.057)
     b.shape(quad,copper,[.54,2.03,0],[1.1,.54,.04],[.05,0,-.09])
   }
 }else for(const d of [-1,1]){
   b.stick(0x693325,[d*.64,0,0],[d*.64,1.81,0],.05)
   if(name==='Lark')b.shape(quad,ivory,[d*.64,1.39,.07],[.55,.84,.15])
   else {
     b.shape(quad,name==='Tern'?0x3cb3e1:name==='Elm'?0xb592ff:light,[d*.64,1.61,.05],[.51,.51,.23],[0,.1,.785])
     b.shape(ball,ivory,[d*.64,1.6,.17],[.134,.134,.04])
   }
 }
 const m=b.finish()
 if(name==='Pip')moves.push(time=>{m.rotation.z=.034*Math.sin(time*1.75);m.position.y=.19+.06*Math.sin(time*1.27)})
}
export function awning(root,x,z,zone){
 const b=drawing(root,x,2.48,z)
 b.lathe([0x704787,0x98392d,0x214c78][zone],[[0,0],[1.55,.02],[1.63,.13],[1.13,.39],[.66,.85],[.18,1.38],[0,1.82]],[0,0,0],[1.87,1,1.22],[0,Math.PI/4,0],4)
 b.shape(ball,light,[0,1.62,0],[.13,.17,.13])
 for(let i=-4;i<=4;i++)b.stick(i%2?light:ivory,[i*.46,.07,1.34],[i*.46,-.33,1.34],.204,true)
 b.finish()
}

// The six river guardians. Each silhouette is baked once and reused for its
// chapter. The tilt, colors and crest distinguish broken and standing carvings.
const carvings=[]
const facet=new T.SphereGeometry(1,10,7)
const ring=new T.TorusGeometry(1,.055,6,28)
export function carving(parent,x,z,s,id,seed){
 const fork=id===0,fox=id===1,owl=id===2,moth=id===3,ram=id===4,bird=id===5
 const [base,mantle,face,trim]=[
  [0x23444a,0x18766c,0xcde1ae,0xffb64e],
  [0x492b41,0xb74427,0xffd293,0xff893a],
  [0x2d3058,0x536b99,0xb6dfea,0xffcf69],
  [0x263448,0x32777a,0x87d9cc,0xffae86],
  [0x402940,0x9d5364,0xeea15e,0x94ead4],
  [0x272549,0x574580,0xe9edd4,0x7cd8e4]
 ][id]
 cast(parent,x,z,1.49*s,1.02*s)
 let m
 if(carvings[id]){m=carvings[id].clone();parent.add(m)}
 else{
   const b=drawing(parent,0,0,0)
   const sphere=(c,a,k,t=0)=>b.shape(facet,c,a,k,[0,0,t])
   const horn=(c,p,q,w)=>b.stick(c,p,q,w,true)
   b.lathe(base,[[1.48,0],[1.4,.44],[1.06,.54],[1.08,.7],[.73,.79],[.58,2.34],[0,2.56]],[0,0,0],[1,1,.79],[0,0,0],8)
   b.lathe(mantle,[[.99,.68],[.64,1.81],[.88,2.13],[0,2.28]],[0,0,0],[1,1,.84],[0,0,0],8)
   b.lathe(trim,[[1.11,.47],[1.11,.56]],[0,0,0],[1,1,.79],[0,0,0],8)
   b.shape(ring,trim,[0,2.72,-.47],[1.35,1.35,1.31],[0,0,.3])
   for(const side of [-1,1]){
     const p=(x,y,z=0)=>[side*x,y,z]
     horn(base,p(.67,0),p(1.43,1.62,-.26),.54)
     horn(mantle,p(.93,.04,.43),p(1.61,1.08,.36),.29)
     horn(trim,p(.49,1.67,.54),p(.03,.94,.78),.094)
     if(moth){
       sphere(mantle,p(.83,3,.08),[1.29,.61,.23],side*.79)
       sphere(face,p(.96,3.1,.23),[.88,.39,.17],side*.79)
       sphere(trim,p(.69,2.14),[.82,.41,.19],-side*.76)
       sphere(base,p(1.11,3.27,.38),[.23,.28,.06])
       sphere(trim,p(1.16,3.3,.439),[.105,.14,.041])
       b.curve(trim,[p(.05,2.61,.5),p(.13,3.46,.4),p(.53,3.87,.31)],.054)
     }
     if(fork){
       b.curve(trim,[p(.38,2.66),p(.77,3.33),p(1.46,3.65),p(1.62,4.31)],.116)
       horn(trim,p(.91,3.4),p(.83,4.43),.128)
       horn(trim,p(1.39,3.67),p(1.23,4.09),.13)
       horn(trim,p(1.49,3.73),p(1.93,4.11),.092)
     }
     if(ram){
       b.shape(ring,base,p(1,2.63,.34),[.72,.83,1])
       b.curve(trim,[p(.32,3.12,.06),p(1.05,3.49,.24),p(1.51,2.92,.47),p(1.3,2.34,.54),p(.92,2.43,.59),p(.96,2.82,.61)],.235)
     }
     if(!moth&&!bird){
       sphere(mantle,p(.29,2.65,.19),[owl?.8:.61,.83,.59],-side*.43)
       if(!ram)horn(mantle,p(.47,2.97,.16),p(fox?1.09:1.27,fox?4.24:3.51),.465)
       sphere(face,p(.34,2.6,.61),[owl?.51:.38,owl?.56:.48,.234],-side*.61)
       sphere(base,p(.368,2.68,.815),[owl?.266:.191,owl?.301:.112,.075],side*.27)
       sphere(trim,p(.372,2.68,.88),[.071,owl?.166:.069,.036])
     }
   }
   if(bird){
      sphere(face,[0,2,.12],[1.23,.62,.54],.32)
      sphere(mantle,[-.26,2,.45],[.93,.45,.29],.33)
      b.curve(face,[[.49,2,.1],[.64,2.59,.23],[-.22,3.18,.27],[-.04,3.88,.32]],.21)
      sphere(face,[.18,3.86,.32],[.66,.33,.31])
      horn(trim,[.65,3.8,.33],[1.81,3.64,.39],.176)
      horn(mantle,[.05,4.02,.24],[-1.29,3.68,.16],.198)
      sphere(base,[.39,3.91,.593],[.118,.097,.06])
   }else if(moth){
      sphere(base,[0,2.59,.36],[.236,.84,.21])
      sphere(trim,[0,3.09,.48],[.162,.16,.12])
   }else{
      horn(owl?trim:face,[0,2.67,.78],[0,owl?2.17:1.68,1.13],owl?.23:.379)
      if(!owl)sphere(base,[0,1.94,1.06],[.21,.154,.147])
      horn(trim,[0,3.33,.58],[0,2.82,.84],.118)
   }
   m=b.finish()
   m.userData.keep=true
   carvings[id]=new T.Mesh(m.geometry,glaze)
   carvings[id].userData.keep=true
 }
 m.scale.setScalar(s)
 m.position.set(x,-.11,z)
 m.rotation.set(.06,seed*.88-.44,(seed-.5)*.24)
}

const entrances=new Map()
function reuse(parent,x,z,key,make){
 let shape=entrances.get(key)
 if(!shape){
   const b=drawing(parent,x,0,z)
   make(b)
   const m=b.finish()
   m.userData.keep=true
   entrances.set(key,m.geometry)
   return
 }
 const m=new T.Mesh(shape,glaze)
 m.position.set(x,0,z);m.userData.keep=true;parent.add(m)
}
// Nested planes of color keep the opening readable without lighting the
// whole structure. Only the warm entrance uses the existing torch animation.
export function threshold(parent,x,z,cave,zone){
 const [stone,cap,edge]=[
   [0x30515a,0x40805b,0xffc167],[0x663841,0xb55232,0xfbc16b],[0x3b416b,0x6777a7,0x89e4ef],
   [0x1c4151,0x217e78,0xf7d788],[0x613c55,0xb16264,0x97ead5],[0x342e52,0x625786,0xf3ab64]
 ][zone]
 cast(parent,x,z,3.34,1.66)
 reuse(parent,x,z,'gate'+zone+cave,b=>{
   const oval=(col,pt,sz,roll=0)=>b.shape(facet,col,pt,sz,[0,0,roll])
   const accent=cave?0x93eddc:edge
   oval(black,[0,.87,-.6],[2.37,2.7,.85])
   for(const d of [-1,1]){
     if(cave){
       for(let j=0;j<3;j++){
         const y=3.37-j*.76
         const X=d*(1.44+j*.9),Z=-1.03+j*.44
         oval(j===0?stone:0x294353,[X,.39,Z],[1.36,y,1.68],d*.21)
         oval(cap,[X,y+.14,Z],[1.18,.48,1.26],d*.39)
         b.stick(accent,[X,.1,1.15],[X+d*.33,1.3-j*.21,1.32],.19,true)
       }
       const face=d===1?cap:stone
       b.curve(face,[[d*2.24,0,1],[d*1.64,1.81,1],[d*1.53,3.01,.66],[d*.43,3.82,.37]],.32)
       b.stick(ivory,[d*.92,3.09,.73],[d*.78,2.11,1],.23,true)
       oval(black,[d*1.11,3.48,.71],[.59,.32,.29],.5*d)
       oval(accent,[d*1.08,3.49,.92],[.16,.19,.13])
     }else{
       const xx=d*2.17
       b.lathe(stone,[[1.14,0],[1.02,.48],[.86,.53],[.62,3.14],[.93,3.44],[.93,3.83],[0,3.9]],[xx,0,0],[1,1,.97],[0,.21,0],8)
       for(const h of [.44,3.42])b.lathe(edge,[[1,h],[1,h+.12]],[xx,0,0],[1,1,.97],[0,.21,0],8)
       b.stick(cap,[xx,3.67,0],[xx+d*.19,5.04,0],.62,true)
       b.stick(edge,[xx,4.1,0],[xx+d*.19,5.24,0],.14,true)
       b.curve(stone,[[d*2,2.56,.13],[d*1.31,3.6,.2],[0,4.14,.21]],.59)
       b.curve(edge,[[d*1.61,2.43,.47],[d*1.24,3.12,.67],[0,3.91,.72]],.066)
       b.shape(quad,cap,[xx,2.24,.82],[.81,1.65,.122])
       oval(edge,[xx,2.52,.94],[.23,.31,.04])
       for(let i=0;i<3;i++)b.stick(edge,[xx+(i-1)*.24,1.43,.86],[xx+(i-1)*.25,1.12,.86],.06,true)
     }
   }
   if(cave){
     oval(stone,[0,3.62,-.39],[1.95,1.02,1.22])
     oval(cap,[0,4.4,-.31],[1.65,.42,1.23])
     b.stick(black,[0,3.81,1],[0,3.1,1.42],.41,true)
   }else{
     oval(cap,[0,4.16,0],[1.31,1.01,.61])
     b.shape(ring,edge,[0,4.49,.65],[.67,.67,.85])
     b.shape(facet,edge,[0,4.49,.63],[.19,.47,.2])
   }
   oval(0x0e1223,[0,.7,.23],[1.63,2.43,.55])
   oval(0x25233e,[0,.55,.43],[1.37,2.31,.41])
   oval(0x0a1021,[0,.45,.53],[1.17,2.08,.36])
 })
}
export function pillar(parent,x,z,side,grove){
 const height=grove?2.64:side===1?2.22:1.57
 const trim=grove?0x84e4ab:0xffb345
 reuse(parent,x,z,'pillar'+side+grove,b=>{
   const a=height
   b.lathe(grove?green:0x4b3b54,[[.61,0],[.57,.24],[.43,.31],[.39,a*.82],[.54,a*.91],[.4,a],[0,a]],[0,0,0],[1,1,.93],[0,.2,0],7)
   b.lathe(trim,[[.437,.33],[.43,.42]])
   b.shape(ring,trim,[0,.71*a,.39],[.25,.25,.38])
   b.shape(facet,trim,[0,.71*a,.41],[.081,.175,.07])
   for(const j of [-1,1])b.stick(grove?teal:copper,[0,a*.87,0],[j*.51,a+.47,0],.22,true)
   b.shape(facet,grove?ivory:light,[0,a+.17,0],[.18,.36,.18])
 })
}

export function trailEnd(parent,x,z,zone,rock){
 const palette=[0x478354,0xcb5f37,0x5785a7,0x368078,0xac4261,0x796aca]
 cast(parent,x,z,3.3,.91)
 reuse(parent,x,z,'end'+zone+rock,b=>{
   const cap=palette[zone]
   if(rock){
     for(let j=-3;j<=3;j++){
       const h=2.71-.51*Math.abs(j)
       b.lathe(j%2?0x3a4959:0x51606a,[[1.04,0],[.92,.27],[.76,h*.68],[.51,h],[0,h+.03]],[j*.87,0,0],[1,1,.81],[.04,.26*j,.08*j],6)
       b.shape(facet,cap,[j*.76,h-.06,-.02],[.72,.23,.64],[.08,.14,j*.081])
       b.shape(facet,0x657782,[j*.91,.19,.8],[.57,.42,.43],[0,.28,j*.19])
     }
     return
   }
   b.stick(0x633437,[-2.72,.51,.39],[2.75,.42,-.43],.42)
   for(const d of [-1,1]){
     const a=[d*1.28,.62,-d*.23]
     b.stick(0x5d3131,a,[d*.95,1.43,-d*.27],.124)
     b.stick(0xbc7753,[d*.95,1.43,-d*.27],[d*.934,1.49,-d*.27],.12)
     b.curve(0x28534b,[[1.32*d,.31,.21],[2.51*d,1.27,.12],[3.41*d,1.85,-.32]],.16)
     for(let k=0;k<5;k++){
       const t=k*1.71
       b.shape(facet,k%3?cap:0x24524b,[d*(2.84+Math.cos(t)*.73),1+Math.sin(t)*.63,-.05-.1*k],[1.04,.74,.88],[0,.24,.34*Math.sin(t)])
     }
     for(let k=0;k<4;k++){
       const pt=[d*(1.78+k*.36),.19+.13*Math.sin(k*3),.74]
       b.stick(0xf6cd8f,pt,[pt[0],pt[1]+.31,.74],.05)
       b.shape(facet,k%2?0xda4b35:light,[pt[0],pt[1]+.34,.74],[.2,.14,.19])
     }
   }
 })
}
export function cluster(parent,x,z,side){
 reuse(parent,x,z,'quartz'+side,b=>{
   for(let i=-1;i<=1;i++)b.lathe(i?0x4596a1:0x71e5dd,[[.23,0],[.31,.49],[.26,1.07],[0,1.65]],[i*.39,0,0],[1,i?.73:1.13,1],[.08,.28,-i*.32],5)
   b.shape(facet,0x344961,[0,.11,.03],[.91,.27,.44])
 })
}

// Six related silhouettes. Geometry keys are bounded independently of map size.
const districts=[
 [0x17464c,0x22857a,0x84c586,0xf8b339],
 [0x5e2b44,0xbe4624,0xff963c,0xffde80],
 [0x292c58,0x467495,0xcbe7e7,0xffc773],
 [0x213a50,0x28676d,0x9ae5cd,0xf99080],
 [0x482439,0x933550,0xe5673c,0xbce6ac],
 [0x242048,0x55458e,0xc7acf0,0x68eed5]
]
export function spinney(parent,x,z,r,id,seed){
 const [dark,mid,lit,fruit]=districts[id]
 const b=groupAt(parent,x,z,Math.min(1.16,r*.51),seed)
 cast(b,0,0,1.58,.84)
 const alt=seed>.54
 reuse(b,0,0,'grove-'+id+alt,d=>{
   const mass=(p,q,c,t=0)=>d.shape(facet,c,p,q,[0,0,t])
   const n=alt?3:2
   for(let i=0;i<n;i++){
     const side=i===0 ? -.13:i===1 ? -1:1
     const h=i===0?(alt?3.66:3.2):1.85+.29*i
     const x=side*.86,z=i===0?-.42:.21
     const tip=[x+side*.19,h,z]
     d.stick(dark,[x*.74,0,z],tip,.113,true)
     if(id===0||id===4){
       for(const s of [-1,1]){
         d.stick(dark,[x,h*.31,z],[x+s*.66,h*.68,z],.077,true)
         mass([x+s*.48,h*.73,z],[.61,.76,.6],s<0?mid:dark,-s*.36)
       }
       mass(tip,[.81,.65,.72],mid,.29)
       mass([tip[0]-.25,h+.22,z+.14],[.65,.39,.54],lit,.32)
       mass([x-.73,h*.52,z+.13],[.117,.23,.14],fruit)
     }else if(id===1||id===3){
       const head=id===3
       d.lathe(mid,head?[[0,0],[.96,.1],[.71,.43],[.27,.62],[0,.68]]:[[0,0],[.39,.27],[.64,.84],[.12,1.2],[0,1.44]],[x,h*.63,z],[1,1,1],[0,0,-side*.14],10)
       mass([x,h*.63,z],[head?.82:.24,.105,head?.8:.25],lit)
       for(let k=0;k<3;k++){
         const v=x+(k-1)*.36
         if(head)d.stick(lit,[v,h*.65,z+.53],[v-.1,h*.42,z+.51],.025)
         mass([v,h*(head?.41:.8),z+.54],[.075,.14,.073],fruit)
       }
     }else{
       for(let k=0;k<3;k++){
         const w=.91-k*.15
         d.stick(k===2?lit:k?mid:dark,[x,h*(.24+.23*k),z],[x+side*.13,h*(.76+.22*k),z],w,true)
         if(id===2)d.stick(lit,[x,h*(.37+.23*k),z],[x+side*.13,h*(.76+.22*k),z],w*.76,true)
       }
       if(id===5)mass([x,h*1.21,z],[.107,.31,.109],fruit)
     }
   }
 })
}
function groupAt(parent,x,z,s,t){
 const g=new T.Group()
 g.scale.setScalar(s)
 g.position.set(x,0,z)
 g.rotation.y=.64*(t-.5)
 parent.add(g)
 return g
}
// A pump and the physical clue for each village share a single draw call.
export function project(parent,v,path,settled,moves){
 const watch=path==='guard', [dark,mid,lit,gold]=districts[v.id]
 const home=v.homes[watch?2:1],p=home.lot
 // Project stays within the existing building lot, on the street side.
 const angle=home.yaw-.73
 const root=groupAt(parent,p.x+p.radius*Math.sin(angle),p.z+p.radius*Math.cos(angle),.86,.5)
 root.rotation.y=home.yaw
 reuse(root,0,0,'project-'+v.id+'-'+path+'-'+settled,d=>{
   if(watch){
     for(const x of [-.49,.49]){
       d.stick(dark,[x,0,0],[x,3.46,0],.105)
       d.stick(mid,[x,.33,0],[-x,1.97,0],.065)
     }
     d.shape(quad,dark,[0,3.36,0],[1.52,.21,.4])
     d.stick(gold,[0,2.93,0],[0,3.36,0],.065)
     d.lathe(gold,[[.55,0],[.4,.19],[.3,.64],[.17,.79],[0,.82]],[0,2.19,0],[1,1,1],[0,0,0],12)
     d.shape(facet,gold,[0,2.13,0],[.13,.18,.13])
   }else{
     for(const x of [-.62,.62]){
       d.stick(dark,[x,.41,-.15],[x,.41,.39],.44)
       d.stick(gold,[x,.41,.34],[x,.41,.47],.15)
     }
     d.shape(quad,mid,[0,.82,0],[1.96,.44,1.08])
     for(let i=-1;i<=1;i++)d.shape(quad,i?gold:lit,[i*.54,1.27,.04],[.49,i?.61:.9,.64],[0,.14*i,0])
   }
   if(settled)for(let j=-2;j<=2;j++){
     const y=(watch?3.98:2.41)+.085*j*j
     d.stick(dark,[j*.45,y,0],[j*.45,y-.25,0],.023)
     d.shape(facet,j%2?gold:lit,[j*.45,y-.31,0],[.15,.21,.16])
     if(Math.abs(j)===2)d.stick(dark,[j*.45,.12,0],[j*.45,y,0],.037)
     if(j<2)d.stick(dark,[j*.45,y,0],[(j+1)*.45,y+.085*(2*j+1),0],.029)
   }
 })
 if(settled)moves.push(time=>root.rotation.z=.013*Math.sin(time*1.6+v.id))
}
export function pump(parent,id,x,z,yaw){
 const root=groupAt(parent,x,z,1,.5)
 root.rotation.y=yaw
 const [dark,mid,lit,gold]=districts[id]
 reuse(root,0,0,'pump-'+id,d=>{
   const iron=0x263246,paper=0xffe4ae
   d.stick(iron,[.82,0,0],[.82,1.49,0],.153)
   d.stick(gold,[.82,1.22,0],[.82,1.37,0],.19)
   d.stick(iron,[.82,1.04,0],[.82,1.04,.46],.085)
   d.stick(iron,[.82,1.1,.46],[.82,.91,.46],.081)
   d.stick(gold,[.82,1.45,0],[1.31,1.04,0],.052)
   d.stick(mid,[.82,0,.52],[.82,.35,.52],.38)
   d.stick(0x85dede,[.82,.35,.52],[.82,.375,.52],.31)
   if(id===0||id===3){
     for(const a of [-1.53,-.2])d.stick(dark,[a,0,0],[a,1.56,0],.064)
     d.stick(gold,[-1.53,1.42,0],[-.2,1.42,0],.027)
     for(let j=0;j<3;j++)d.shape(quad,j===1?lit:paper,[-1.29+.41*j,1.14,0],[.34,j===1?.72:.52,.048],[.08,0,j*.1-.12])
   }else if(id===2){
     d.stick(dark,[-.88,0,0],[-.88,1.32,0],.1)
     d.shape(facet,gold,[-.88,1.24,0],[.54,.54,.17])
     d.shape(facet,0xb9ecf3,[-.88,1.24,.02],[.45,.45,.2])
   }else{
     for(const a of [-1.38,-.45]){
       d.shape(quad,dark,[a,.26,0],[.14,.52,.59])
       if(id===1)d.stick(iron,[a,.31,.29],[a,.31,.44],.31)
     }
     d.shape(quad,mid,[-.9,.56,0],[1.44,.14,.66])
     if(id===5)d.shape(quad,paper,[-.68,.65,.14],[.5,.05,.41],[0,.27,0])
     else for(let j=0;j<3;j++)d.shape(facet,id===4?paper:gold,[-1.33+j*.42,.78,0],[.24,id===4?.41:.23,.27])
   }
 })
}
export function dwelling(parent,v,home,i,done){
 const {lot:p,yaw}=home
 const [dark,mid,lit,gold]=districts[v.id]
 const root=groupAt(parent,p.x,p.z,Math.min(1.34,p.radius*.54),.5)
 root.rotation.y=yaw
 // Lower the roofline on the near bank so the door and resident remain visible.
 if(Math.cos(yaw)<-.34)root.scale.y*=.54
 cast(root,0,0,2.05,1.7)
 reuse(root,0,0,'street-'+v.id+'-'+i+'-'+done,d=>{
   const cap=v.id%3,H=i===1?2.86:i===2?2.37:3.19
   const roof=cap===0?[[0,0],[2,0],[1.27,.62],[.23,1.63],[0,2.23]]:
     cap===1?[[0,0],[2,.16],[1.37,.52],[.52,1.53],[.31,1.65],[.28,1.98],[0,1.98]]:
     [[0,0],[1.92,.09],[1.48,.72],[.51,1.45],[0,2.87]]
   d.lathe(v.id<3?0xffd69a:0xbdddd1,[[1.43,0],[1.45,.27],[1.31,.96],[1.44,1]],[0,0,0],[1,H,1],[0,0,0],12)
   for(const k of [0,.14,.94])d.stick(dark,[0,H*k,0],[0,H*k+.15,0],1.51)
   for(let j=0;j<8;j++){
     const a=Math.PI*j/4,x=Math.sin(a),z=Math.cos(a)
     if(j===0)continue
     d.shape(facet,dark,[x*1.35,H*.61,z*1.35],[.41,.65,.18],[0,a,0])
     d.shape(facet,gold,[x*1.45,H*.61,z*1.45],[.29,.48,.14],[0,a,0])
     d.stick(dark,[x*1.59,H*.13,z*1.59],[x*1.59,H*.84,z*1.59],.05)
   }
   d.shape(facet,dark,[0,.56,1.42],[.641,1.57,.223])
   d.shape(facet,0x753b35,[0,.51,1.51],[.477,1.43,.165])
   d.shape(facet,gold,[.23,.93,1.67],[.069,.069,.071])
   d.lathe(i===2?dark:mid,roof,[0,H,0],[1,i===2?.65:1,1],[0,0,0],16)
   if(v.id>=3)d.lathe(lit,roof,[0,H+.62,0],[.8,.94,.8],[0,0,0],12)
   const tip=H+(cap===2?2.81:2.09)+(v.id>=3?.43:0)
   d.stick(gold,[0,H+.93,0],[0,tip+.57,0],.066)
   d.shape(facet,gold,[0,tip+.6,0],[.16,.21,.16])
   if(done)d.shape(quad,gold,[.54,tip+.26,0],[1.13,.49,.054],[0,0,-.13])
   if(i===1){
     for(let j=-3;j<=3;j++)d.shape(quad,j%2?ivory:mid,[j*.36,2.49,1.55],[.36,.119,1.32],[.27,0,0])
     for(const a of [-1,1]){
       d.stick(dark,[a,0,1.5],[a,2.48,1.5],.079)
       d.shape(facet,gold,[a,1.84,1.59],[.148,.23,.16])
       for(let j=0;j<3;j++)d.shape(facet,j%2?lit:gold,[a*(.54+.21*j),.91,1.61],[.104,.2,.14])
       d.shape(quad,dark,[a*.78,.43,1.57],[.84,.82,.63])
     }
   }else{
     for(const a of [-1,1]){
       d.lathe(mid,[[.22,0],[.33,.45],[.35,.51],[0,.51]],[a,.03,1.36],[1,1,1],[0,0,0],8)
       for(let k=-1;k<=1;k++)d.shape(facet,k===0?gold:lit,[a+k*.16,.68,1.36],[.12,.33,.13],[0,0,-.35*k])
     }
   }
 })
}
export function lanes(parent,v){
 const d=drawing(parent,v.x,.04,v.z)
 const c=[0xca9c6b,0xc98156,0xa3999b,0x8f9180,0xce9673,0x998eac][v.id]
 d.shape(facet,c,[0,0,0],[2.28,.046,2.03])
 for(const {door} of v.homes){
   const x=door.x-v.x,z=door.z-v.z
   const n=Math.ceil(Math.hypot(x,z)/.53)
   for(let i=1;i<=n;i++){
     const k=i/n
     d.shape(quad,c,[x*k,0,z*k],[1.66,.042,.87],[0,Math.atan2(x,z),0])
     for(const side of [-1,1])d.shape(quad,side===1?0xe7bf8c:0xa16c56,[x*k+.86*side*Math.cos(Math.atan2(x,z)),.04,z*k-.86*side*Math.sin(Math.atan2(x,z))],[.19,.06,.46],[0,Math.atan2(x,z),0])
   }
 }
 d.finish()
}

export function vaultFrieze(parent,x,z,theme,variant){
 const [shadow,wall,stone,glint]=districts[[1,0,5,2][theme]??0]
 reuse(parent,x,z,'gallery-'+theme+variant,d=>{
   for(const side of [-1,1]){
     const a=side*1.73
     d.lathe(shadow,[[.59,0],[.59,.35],[.37,.49],[.25,2.48],[.47,2.71],[.47,2.96],[0,2.96]],[a,0,0],[1,1,1],[0,0,0],8)
     d.stick(stone,[a,2.31,0],[a,2.47,0],.36)
     if(variant===0){
       d.curve(wall,[[a,2.6,0],[a*.91,3.45,0],[a*.57,4.07,0],[0,4.48,0]],.24)
       d.curve(stone,[[a,2.6,.21],[a*.91,3.45,.21],[a*.57,4.07,.21],[0,4.48,.21]],.073)
     }else{
       d.stick(stone,[a,2.96,0],[a,4.27,0],.41,true)
       d.stick(wall,[a,2.68,0],[0,3.34,0],.19)
       for(const n of [.43,.76]){
         d.stick(glint,[a*n,3.28-n*.66,0],[a*n,1.9+n*.64,0],.033)
         d.shape(facet,glint,[a*n,1.9+n*.64,0],[.13,.29,.148])
       }
     }
   }
   d.shape(facet,glint,[0,variant===0?4.39:3.28,.21],[.23,.44,.24])
 })
}


// Small, irregular leaf blades with a folded midrib. All the planting in
// one tile shares a mesh. Keep the open trail and approaches unobstructed.
const leaf=new T.OctahedronGeometry(1,0)
leaf.setIndex([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23])
export function meadow(root){
 let b
 return {
   tuft(x,z,id,v,s){
     b??=drawing(root,0,0,0)
     const [dark,mid,lit,accent]=districts[id]
     for(let i=-1;i<=1;i++){
       const a=i*.62+v*.44-.24, h=s*(i===0?.48:.33+.1*v)
       b.shape(leaf,i===0?mid:i>0?dark:lit,[x+Math.sin(a)*h*.78,h*.43,z+i*.066],
       [.081*s,h*.68,.052*s],[.18*i,.42*v,-a])
     }
     if(v<.16){
       for(const side of [-1,1])for(let k=0;k<4;k++){
         const off=(.13+.105*k)*s
         b.shape(leaf,k%2?lit:mid,[x+side*off,.06+(3-k)*.046*s,z-.06*k],[.125*s,(.26-.036*k)*s,.093*s],[.65,.23,-side*(.86+.12*k)])
       }
     }else if(v>.61)b.shape(leaf,accent,[x+.058,.49*s,z+.08],[.086*s,.16*s,.073*s],[0,0,-.24])
   },
   edge(x,z,id,k,s){
     b??=drawing(root,0,0,0)
     const [low,mid,lit,fruit]=districts[id]
     // Irregular fans, low rosettes and curled heads. Batched with the
     // existing meadow surface and low enough to walk through.
     const type=(id+Math.floor(k*3))%3
     const petals=type===2?6:5
     for(let j=0;j<petals;j++){
       const a=type===2?j*1.047+k:(j-2)*.53
       const px=x+Math.sin(a)*s*.24,pz=z+Math.cos(a)*s*.22
       const c=j%2?mid:lit
       if(type===0) b.shape(leaf,c,[px,.19*s,pz],[.11*s,.39*s,.084*s],[.33,-.4,-a])
       if(type===1){
         const h=s*(.22+.37*Math.cos(a))
         b.shape(leaf,low,[px,h*.47,pz],[.044*s,h*.67,.053*s],[0,.2,-a*.41])
         b.shape(leaf,j%2?fruit:lit,[px+.088*a,h,pz],[.082*s,.135*s,.09*s],[.15,0,-a*.42])
       }
       if(type===2)b.shape(leaf,c,[px,.126*s,pz],[.17*s,.105*s,.295*s],[-.37,a,0])
     }
     if(type!==1)b.shape(leaf,fruit,[x,s*.32,z+.11],[.125*s,s*.245,.125*s],[0,.4,.13])
   },
   finish(){b?.finish()}
 }
}
const strata=[
 [0x284547,0x466362,0x96a669],[0x582a37,0x964638,0xe18b50],[0x222e55,0x526793,0xb6cede],
 [0x18384a,0x356064,0x77b4a5],[0x642f3c,0xb1553c,0xffbf79],[0x2d2550,0x594075,0xc790b5]
]
export function crag(root,x,z,r,id,t){
 const b=groupAt(root,x,z,r*.54,t)
 const [low,mid,high]=strata[id],k=Math.min(3,Math.floor(t*4))
 const tall=k===1||id===2
 cast(b,0,0,1.69,1.17)
 reuse(b,0,0,'scree'+id+'-'+k,d=>{
   const s=k%2?-1:1
   for(let i=0;i<4;i++){
     const h=i===0?(tall?2.84:1.36+k*.18):1.64-i*.29
     const a=i===0?-.24*s:i===1?.73*s:i===2?-1.06*s:.05
     const p=[a,-.06,i===0?-.44:i===1?.19:i===2?.39:.93]
     const tilt=[-.03*i,.45*i,-s*(.10+i*.035)],size=i===0?1.05:.83-i*.065
     const band=(color,path)=>d.lathe(color,path,p,[size,h,size*.94],tilt,5+k)
     band(low,[[.85,0],[1.08,.2],[.91,.51]],)
     band(mid,[[.91,.51],[.94,.54],[.85,.76],[.69,.98]])
     band(high,[[.69,.98],[.65,1],[0,1.04]])
     if(i===0)band(high,[[.95,.52],[.94,.558]])
   }
   for(let i=0;i<5;i++)d.shape(leaf,districts[id][i%3],[-.78*s+i*.17,.29,1.01],[.13,.51,.09],[.26,.56,.8-i*.33])
 })
}
export function bower(root,x,z,r,id,t){
 const b=groupAt(root,x,z,Math.min(1.32,r*.54),t)
 const [dark,mid,lit,fruit]=districts[id]
 const k=Math.min(2,Math.floor(t*3))
 cast(b,0,0,1.62,1.07)
 reuse(b,0,0,'bower'+id+k,d=>{
   const side=k===1?-1:1
   for(let i=0;i<(k===2?2:3);i++){
     const start=i===0?-.35:i===1?.63:-.85
     const h=i===0?3.6:k===0?2.49-i*.41:2.92-i*.57
     const x=side*start,z=i===0?-.57:.51
     d.curve(dark,[[x*.72,-.15,z],[x*.87,h*.4,z+.1],[x+.21,h*.78,z],[x,h,z]],.148-i*.024)
     if(k===0){
       for(let j=0;j<3;j++){
         const c=[dark,mid,lit][j],w=1.08-.24*j
         d.lathe(c,[[0,-.22],[.88,-.14],[1,0],[.7,.12],[.04,.49]], [x,h-1+j*.46,z],[w,1,w],[.12,0,-.1],10)
       }
     }else if(k===1){
       for(let j=-2;j<=2;j++){
         const a=j*.51
         d.shape(facet,j===-2?lit:j%2?mid:dark,[x+Math.sin(a)*.59,h+Math.cos(a)*.58-.57,z+j*.14],[.355,1.06,.38],[.1,.06,-a])
         d.shape(facet,fruit,[x+.31*j,h-.68-Math.abs(j)*.12,z+.32],[.105,.17,.104])
       }
     }else{
       for(let j=-1;j<2;j++){
         d.shape(facet,j===-1?lit:j===0?mid:dark,[x+j*.48,h-.61+j*.22,z+.1*j],[.61,1.44-j*.18,.68],[0,0,-.31])
       }
       d.curve(fruit,[[x-.17,h-.97,z+.55],[x+.13,h-.66,z+.71],[x+.36,h-.54,z+.49]],.037)
     }
   }
 })
}

// The moving element is a second, pivoted mesh with a bounded geometry key.
export function lookout(root,site,moves){
 const {lot,zone:id,variant:k,key}=site
 const b=groupAt(root,lot.x,lot.z,Math.min(.91,lot.radius*.43),.5)
 const [dark,mid,lit,accent]=districts[id]
 const gold=0xf3a846,cream=0xffe3ab,red=0xce412d
 const pivot=groupAt(b,0,0,1,.5)
 const top=[4.1,3.68,3.88,3.5,3.46,3.91][id]+k*.21
 pivot.position.set(0,top,.41)
 cast(b,0,0,2.31,1.36)
 reuse(b,0,0,'viewbase'+key,d=>{
   const base=(c,h,w,u)=>d.lathe(c,[[0,0],[1,0],[1,.23],[.87,.25],[.81,.87],[.76,1],[0,1]],[0,h,0],[w,u,w*.93],[0,.2,0],8)
   base(dark,0,1.63,.58);base(mid,.55,1.31,.51);base(gold,1.04,1.03,.14)
   if(id===0){
     for(let i=-1;i<=1;i++){
       const x=i*1.02,z=i===0?-.28:.19,h=i===0?top:2.33+Math.abs(i+k)*.38
       const w=i===0?.89:.53
       d.lathe(i===0?cream:lit,[[.74,.36],[.47,1.41],[.64,h-1.31],[.91,h-1.21],[.9,h-.44],[1.08,h-.35]],[x,0,z],[w,1,w],undefined,9)
       d.lathe(i===0?red:mid,[[0,-.08],[1.31,-.08],[1.24,.01],[.53,.34],[0,.97]],[x,h-.35,z],[w,1,w],undefined,10)
       for(let j=-1;j<=1;j++){
         const a=j*.95
         d.shape(facet,dark,[x+w*.866*Math.sin(a),h-.83,z+w*.89*Math.cos(a)],[w*.22,.234,.097],[0,a,0])
         d.stick(gold,[x,h-1.1,z],[x+w*1.26*Math.sin(a),h-1.1,z+w*1.26*Math.cos(a)],.046)
       }
     }
     d.stick(dark,[0,top-.2,0],[0,top+1.01,0],.047)
   }else if(id===1){
     base(dark,1.07,1.01,1.48)
     for(let i=-2;i<=2;i++){
       const h=top-.83+Math.abs(i)*(.32+k*.24)
       d.lathe(i%2?mid:dark,[[.56,0],[.39,1.21],[.27,h-.21],[.4,h],[.21,h],[.21,h-.25]],[i*.61,0,-.54],[1,1,1],[0,0,-i*.088],9)
       d.shape(rod,gold,[i*.61+i*.088*(h-.18),h-.19,-.54],[.39,.114,.39],[0,0,-i*.088])
     }
     d.shape(facet,black,[0,1.56,.72],[.63,.96,.21])
     d.shape(facet,red,[0,1.4,.86],[.46,.69,.16])
     d.shape(leaf,cream,[0,1.35,1],[.28,.53,.068])
   }else if(id===2){
     for(const a of [-1,1]){
       d.curve(lit,[[0,1,0],[a*1.24,2.52,0],[a*1.68,top,0],[a*1.31,top+1.1,0]],.17)
       for(let i=0;i<=k+1;i++){
         const x=1.26+i*.11
         d.stick(mid,[a*x,2.62+i*.47,0],[a*(x+.92),3.49+i*.54,.17],.28,true)
       }
       d.shape(facet,gold,[a*1.65,top,0],[.3,.32,.31])
     }
     base(mid,1.16,.65,1.14)
   }else if(id===3){
     for(let i=-3;i<=3;i++){
       const h=top-Math.abs(i)*.66+.38
       d.lathe(i%2?mid:lit,[[.48,0],[.22,h-.67],[.26,h-.44],[.61,h],[.33,h],[.16,h-.51]],[i*.34,.46,-.45],[1,1,1],[.18,0,-i*.19],11)
     }
     for(let i=-2;i<=2;i++)d.shape(facet,i%2?mid:lit,[i*.49,1.26,.76],[.38,1.25,.32],[.41,0,-i*.45])
   }else if(id===4){
     for(let i=-1;i<=1;i++){
       const h=top+1.46-Math.abs(i)*(.74+k*.21)
       d.stick(dark,[i*.88,0,0],[i*1.64,h,0],.088)
       d.stick(gold,[i*1.64,h,0],[i*1.64+.49,h+.15,0],.066)
       d.curve(dark,[[i*1.64,h,0],[i*.78,h-1.84,.14],[0,1.19,0]],.036)
     }
   }else{
     base(mid,1.12,.69,1.16)
     for(const s of [-1,1]){
       d.curve(dark,[[0,1,0],[s*1.36,2.4,0],[s*1.79,top,0],[s*1.44,top+.88,0]],.163)
       d.shape(leaf,lit,[s*1.44,top+1,0],[.29,.75,.3])
     }
   }
   for(let j=0;j<10;j++){
     const a=j*2.4
     d.shape(leaf,j%3?mid:lit,[Math.cos(a)*1.43,.29,Math.sin(a)*1.46],[.19,.57,.164],[.38,a,.54])
   }
 })
 reuse(pivot,0,0,'viewtop'+key,d=>{
   const hoop=(c,w,angle=0)=>d.shape(ring,c,[0,0,0],[w,w,w],[0,angle,0])
   if(id===0){
     d.stick(gold,[0,.38,0],[0,1.61,0],.036)
     d.shape(facet,dark,[0,1.39,0],[.61,.22,.21],[0,0,.14])
     d.shape(facet,cream,[.43,1.54,0],[.22,.21,.22])
     d.stick(gold,[.56,1.54,0],[.99,1.47,0],.107,true)
     for(const a of [-1,1]){
       for(let i=0;i<3;i++)d.shape(leaf,i===0?dark:mid,[-.29-.23*i,1.82,a*.31],[.25,.85-i*.11,.13],[a*.52,0,.55+.25*i])
       d.stick(red,[-.41,1.34,0],[-1.26-.19*k,1.11+a*.19,0],.174,true)
     }
   }else if(id===1){
     hoop(gold,1.23);hoop(red,.82)
     for(let i=0;i<10+k*3;i++){
       const a=i*Math.PI*2/(10+k*3)
       d.shape(leaf,i%2?gold:cream,[Math.sin(a)*.99,Math.cos(a)*.99,0],[.144,i%2?.52:.78,.12],[0,0,-a])
     }
     d.shape(facet,accent,[0,0,0],[.64,.64,.32])
   }else if(id===2||id===5){
     hoop(gold,1.32);hoop(lit,1.18,1.11)
     if(id===5)hoop(mid,1.47,-.86)
     for(let i=0;i<4+k*2;i++){
       const a=i*Math.PI/(2+k)
       d.shape(leaf,i%2?gold:cream,[1.21*Math.sin(a),1.21*Math.cos(a),0],[.13,i===0?.58:.32,.13],[0,0,-a])
     }
     d.shape(leaf,accent,[0,0,0],[.51,.94,.51])
     d.shape(leaf,cream,[0,0,.03],[.81,.31,.35])
   }else if(id===3){
     for(let i=0;i<7+k;i++){
       const a=i*Math.PI*2/(7+k)
       d.shape(facet,i%2?accent:cream,[.91*Math.sin(a),.53+.92*Math.cos(a),.21],[.39,.86,.34],[.27,.14,-a])
     }
     d.shape(facet,gold,[0,.55,.51],[.65,.65,.37])
   }else{
     for(let j=0;j<3+k;j++){
       const w=1.49-j*.22
       d.lathe(j===1?cream:j%2?mid:lit,[[0,-.51],[.85,-.34],[1,0],[.81,.42],[0,.61]],
       [.08-j*.12,1-j*.76,0],[w,.89,.35],[.13,.18,.31-j*.14],7)
     }
   }
 })
 moves.push(time=>{
   const a=Math.sin(time*.69+key)
   if(id===1||id===5)pivot.rotation.z=(time*.124+key)*(k===1?-1:1)
   else if(id===3)pivot.position.y=top+.14*a
   else pivot.rotation.y=a*(id===0?.56:.25)
 })
}


// New crowns replace existing trees inside their original obstacle footprint.
// The cache has a bounded key space. Neighbors share the same large-scale
// climate, while curvature and height are sampled independently per site.
export function crownGrove(root,x,z,r,id,seed,shape,moves){
  const size=Math.min(1.24, r*.58)
  const group=groupAt(root,x,z,size,seed)
  const [shadow,mid,light,fruit]=districts[id]
  const side=seed<.5?1:-1
  // Break up adjacent stands: seed changes the crown, climate biases it.
  const k=Math.floor(seed*3)
  const spread=(seed*59)%1
  group.scale.x*=.84+.28*spread
  group.scale.y*=.79+.29*(1-spread)
  group.rotation.y+=(spread-.5)*.84
  cast(group,0,0,1.56,1.05)
  reuse(group,0,0,'crown-'+id+'-'+shape+'-'+k,b=>{
    const wood=id%3===1?0x512738:id%3===2?0x303058:0x233938
    for(let i=0;i<(k===1?2:3);i++){
      const dir=i===1?-1:1
      const h=i===0?3.36+k*.29:i===1?2.28+.21*k:1.49
      const a=i===0?-.2:i===1?-.96:.84
      const x=a+(k===1?.23:-.05)
      const z=i===0?-.31:i===1?.02:.47
      const w=i===0?1.16:i===1?.77:.65
      const base=[a*.43,-.09,z]
      const neck=[x,h,z]
      const stalk=[base,[a*.37,.34*h,z-.25],[x-dir*.33,h*.65,z+.04],neck]
      b.curve(wood,stalk,w*.148)
      b.curve(mid,stalk.map(([x,y,z])=>[x-w*.073,y,z+.107*w]),w*.035)
      if(shape===0 || (i===2 && k===0)){
        // Overlapping cups with a warm underside and a cool upper plane.
        const tilt=[.15,0,-dir*.23]
        const band=(c,line)=>b.lathe(c,line,neck,[w,w,w],tilt,16)
        band(shadow,[[0,-.55],[.25,-.39],[.62,-.32],[1,-.06],[1.13,0]])
        band(fruit,[[1.13,0],[1.17,.055],[1.11,.1]])
        band(i===1?light:mid,[[1.11,.1],[.85,.27],[.53,.49],[.1,.6],[0,.61]])
        band(light,[[.62,.44],[.56,.5],[.12,.61],[0,.615]])
        for(let j=-1;j<=1;j++){
          const end=[x+j*.55*w,h-w*(j===1?.94:.75),z+w*.53]
          b.stick(shadow,[end[0],h,end[2]],end,.021)
          b.shape(facet,fruit,end,[.073*w,.186*w,.071*w])
        }
      }else if(shape===1){
        // Forked seed heads. A negative space separates the two horns.
        for(const d of [-1,1]){
          const path=[[x,h-.5*w,z],[x+.69*d*w,h+.02*w,z+.18*d],[x+.58*d*w,h+.73*w,z],[x+.22*d*w,h+1.06*w,z]]
          b.curve(d<0?light:mid,path,.145*w)
          b.shape(leaf,fruit,path[3],[.12*w,.33*w,.1*w],[0,.1,d*.36])
          b.shape(facet,shadow,[x+.52*d*w,h-.38*w,z+.1],[.23*w,.71*w,.25*w],[0,.1,-d*.93])
        }
        b.shape(facet,fruit,[x,h+.27*w,z],[.24*w,.49*w,.25*w])
        b.shape(leaf,ivory,[x-.04*w,h+.39*w,z+.22*w],[.073*w,.18*w,.06*w])
      }else{
        // A windswept crown of rising and falling leaves.
        for(let j=-2;j<=2;j++){
          const u=j*.39, width=(1-.15*Math.abs(j))*w
          b.shape(facet,j%2===0?mid:light,[x+u*w,h+.1*j,z+u*.26],[.37*w,width*.86,.48*w],[.23,.11,-.67])
          const end=[x+u*w-.24*w,h-(1.08+.19*(j%3))*w,z+.21]
          b.stick(mid,[x+u*w,h,z+.21],end,.027*w)
          b.shape(leaf,j%2?fruit:light,end,[.092*w,.25*w,.072*w],[0,0,-.26])
        }
      }
      for(let j=0;j<4;j++)b.shape(leaf,j%2?shadow:mid,[a*.47+.17*j-.32,.26,z+.39],[.17,.57,.16],[.4,.18,.98-.57*j])
    }
  })
  // Rotate the crown around its root, keeping the cast shadow fixed.
  const tree=group.children.at(-1)
  const phase=x*.51+z*.28
  moves.push((t,weather=0)=>{
    const air=canopyWind(x,z,t)
    tree.rotation.z=t?side*.014*(Math.sin(t*.94+phase)+.31*Math.sin(2.18*t+phase))-air*(.022+.026*weather):0
    tree.rotation.x=t?.009*Math.sin(1.27*t+phase)*air:0
  })
}


export function spring(root,x,z,id,sign,seed){
  const g=groupAt(root,x,z,1,.5)
  const [low,mid,bright]=strata[id], [dark,green,pale,gold]=districts[id]
  const k=Math.min(2,Math.floor(seed*3))
  g.rotation.y=sign>0?Math.PI:0
  reuse(g,0,0,'well-'+id+k,b=>{
    for(let i=-4;i<=4;i++){
      const a=i*.343
      const x=1.51*Math.sin(a),z=-Math.cos(a)*1.25+.13
      const s=.26+.24*Math.cos(i*13.3+k)
      const h=.17+.56*s
      const tilt=[.11,i*.45,.13*Math.sin(i)]
      b.shape(facet,low,[x,h*.32,z],[.54,h*.73,.49],tilt)
      b.shape(facet,mid,[x,h*.64,z],[.51,h*.52,.41],tilt)
      b.shape(facet,bright,[x-.067,h*1.03,z],[.34,h*.11,.27],tilt)
      if((i+k)%2)continue
      for(let j=-1;j<=1;j++){
        b.shape(leaf,j<0?pale:j===0?green:dark,[x+j*.13,h+.12,z-.04],[.092,.39+s,.1],[.1,0,-.34*j])
      }
      if(h>.27)b.shape(leaf,gold,[x,h+.52+s,z],[.073,.16,.064])
    }
    for(const side of [-1,1])for(let i=0;i<3;i++){
      const pos=[side*(1.29-.16*i),.048,.17+.3*i]
      b.shape(facet,i%2?green:dark,pos,[.26,.024,.19])
      if(i===1)b.shape(leaf,gold,[pos[0],.145,pos[2]],[.11,.15,.08])
    }
  })
}

// Scenic props use a single mesh and the same turning planes as vegetation.
// The site state decides whether the props carry the active accent.
export function wayside(root,x,z,zone,kind,spent,stamp){
  const [stone,clay,cap]=strata[zone]
  const [dark,mid,pale,fruit]=districts[zone]
  const brass=0xe8a650, ink=0x372333
  const g=groupAt(root,x,z,1,stamp)
  const b=drawing(g,0,0,0)
  const paint=(c,shape,p,size,turn)=>b.shape(shape,c,p,size,turn)
  if(kind==='wild2'){
    g.rotation.y=.42+stamp*.36
    cast(g,0,0,1.65,1.11)
    for(const sign of [-1,1]){
      const wheel=[-.16,.64,.85*sign],rot=[Math.PI/2,0,0]
      const rim=(c,r,w,d)=>b.lathe(c,[[r-w,-d],[r,-d],[r,d],[r-w,d],[r-w,-d]],wheel,[1,1,1],rot,20)
      rim(ink,.69,.13,.092)
      rim(brass,.684,.048,.098)
      for(let i=0;i<8;i++){
        const t=i*Math.PI/4
        b.stick(0xab5436,wheel,[wheel[0]+.6*Math.cos(t),wheel[1]+.6*Math.sin(t),wheel[2]],.039)
      }
      paint(brass,facet,wheel,[.18,.18,.14])
      paint(ink,facet,[wheel[0],wheel[1],sign*.99],[.079,.079,.065])
      b.stick(ink,[1.19,.69,.5*sign],[2.02,.12,.59*sign],.072)
      for(let i=0;i<2;i++)paint(i?0xc56b3b:0x8c4434,quad,[0,.84+i*.23,.69*sign],[2.61,.207,.092],[0,0,-.083])
    }
    paint(0x703739,quad,[0,.62,0],[2.56,.17,1.42],[0,0,-.083])
    for(const i of [-1,1]){
      paint(0x824139,quad,[i*1.23,.91,0],[.13,.51,1.39])
      for(const j of [-1,1])b.stick(brass,[1.1*i,.59,.72*j],[1.1*i,1.33-i*.1,.72*j],.052)
    }
    // A roll of canvas, banded jars and a weathered yoke.
    paint(dark,rod,[-.48,1.13,-.1],[.32,1.04,.32],[Math.PI/2,0,0])
    for(const j of [-1,1])paint(pale,rod,[-.48,1.13,j*.23-.1],[.332,.095,.332],[Math.PI/2,0,0])
    for(const j of [-1,1]){
      const p=[.49,1.02,j*.29],u=[.84,j<0?.66:.5,.84]
      b.lathe(j<0?mid:0xba5435,[[.12,0],[.31,.33],[.28,.63],[.14,.82],[.15,1]],p,u,[0,0,0],12)
      b.lathe(ivory,[[.15,.88],[.18,.96],[.15,1]],p,u,[0,0,0],12)
    }
    b.curve(ink,[[-1.14,1.3,-.6],[-1.14,1.85,0],[-1.14,1.3,.6]],.054)
  }else if(kind==='wild1'||kind==='wild5'){
    cast(g,0,0,1.4,1.27)
    b.lathe(stone,[[.8,0],[1.34,.19],[1.34,.26],[1.04,.29]], [0,0,0],[1,1,1],[0,0,0],12)
    paint(spent?mid:0x309eaa,rod,[0,.25,0],[1.1,.05,1.1])
    for(let i=0;i<9;i++){
      const t=i*Math.PI*2/9
      paint(i%2?clay:cap,facet,[Math.cos(t)*1.21,.31,Math.sin(t)*1.21],[.27,.14,.414],[0,-t,0])
    }
    for(const s of [-1,1]){
      const t=kind==='wild1'?s:-s
      const way=[[0,.3,0],[s*.52,.55,0],[s*.61,1.02,.01],[s*.27,1.31+.21*t,0]]
      b.curve(stone,way,.13)
      b.curve(brass,way.map(([x,y])=>[x,y,.113]),.035)
      paint(cap,leaf,way[3],[.145,.29,.165],[0,0,s*.24])
    }
    if(!spent){
      paint(0x5becdb,leaf,[0,1.12,0],[.24,.39,.23])
      paint(ivory,leaf,[-.06,1.17,.16],[.088,.18,.09])
    }
  }else if(kind==='wild4'){
    cast(g,0,0,1.35,.9)
    for(let i=0;i<7;i++){
      const t=i*2.4,p=[Math.cos(t)*.69,0,Math.sin(t)*.56]
      const scale=[.42,.78+.44*Math.cos(i),.46],rot=[Math.sin(t)*.41,t,.15]
      const color=spent?clay:fruit
      b.lathe(spent?stone:mid,[[.74,0],[.92,.28],[.71,1.43]],p,scale,rot,5)
      b.lathe(color,[[.71,1.43],[.12,2.1]],p,scale,rot,5)
      b.lathe(spent?cap:ivory,[[.845,.69],[.83,.77]],p,scale,rot,5)
    }
  }else{
    for(let i=0;i<10;i++){
      const t=2*Math.PI*i/10+.089*Math.sin(i*9)
      const p=[1.87*Math.cos(t),0,1.61*Math.sin(t)],s=.22+.15*(.5+.5*Math.cos(7*i))
      const scale=[s,s,s],rot=[0,0,.265*Math.cos(i)]
      b.lathe(ivory,[[.41,0],[.25,.69],[.32,1.22]],p,scale,rot,8)
      b.lathe(spent?clay:kind==='wild3'?0x8256ba:0xc7472b,[[0,.97],[1,1.07],[.91,1.38],[.4,1.81],[0,1.88]],p,scale,rot,11)
      b.lathe(fruit,[[1,1.07],[.965,1.2]],p,scale,rot,11)
      paint(mid,leaf,[p[0]+.23,.13,p[2]],[.09,.33,.08],[0,.31,-.78])
    }
  }
  b.finish()
}

