import {drift} from './backcountry.js'
import * as T from 'three'
import createArcs from './ink-arcs.mjs'
const inkMap = new T.TextureLoader().load(art.printed,()=>{window.dirtyInk=true})

inkMap.colorSpace=T.SRGBColorSpace
const U={airInk:{value:0},strideInk:{value:new T.Vector3()},sheet:{value:inkMap}, timeInk:{value:0}, heroInk:{value:new T.Vector2()},sunInk:{value:1},smallInk:{value:0}}
const paper=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,transparent:true,forceSinglePass:true,depthWrite:true,
vertexShader:`
 attribute vec4 face;
 varying vec2 sampleAt;
 varying float opacity,shade;
 uniform float timeInk,smallInk,airInk;
 uniform vec3 strideInk;
 uniform vec2 heroInk;
 void main(){
   sampleAt=uv;
   vec4 world=modelMatrix*vec4(position,1.);
   vec4 p=viewMatrix*world;
   float front=world.z-heroInk.y;
   float nearBody=(1.-smoothstep(.54,1.52,abs(heroInk.x-world.x)))*smoothstep(0.,.6,front)*(1.-smoothstep(face.z,face.z+1.,front*.67));
   opacity=1.-nearBody*.85*step(1.0,face.z);
   float small=1.-step(.8,face.z);
   shade=face.w;
   // An upright illustration is anchored in the depth plane of its feet.
   // Ground shadows are separate geometry, projected toward lower right.
   if(face.z>0.){
     float wave=sin(world.x*1.76+timeInk*1.27+world.z*.42)*.7+.3*sin(timeInk*2.+world.z);
     p.xy+=face.xy;
     if(face.w>1.2 && face.w<2.4 && timeInk>0.){
       float swell=max(0.,sin(timeInk*.91-world.x*.37-world.z*.16));
       float gust=swell*swell*(.72+airInk);
       float tip=max(0.,face.y);
       p.x+=(wave+gust)*tip*(small*.096+.016);
       // A short wake parts low leaves either side of moving feet.
       if(face.z<1.38 && strideInk.z>.01){
         vec2 d=world.xz-heroInk;
         float wake=1.-smoothstep(.24,1.12,length(d+.38*strideInk.xy));
         float push=wake*strideInk.z*tip;
         p.x+=push*(clamp(d.x*2.,-.72,.72)+strideInk.x*.27);
         p.y-=push*.32;
       }
     }
     p.z+=face.y*(face.w>2.4?.86:.16);
     if(smallInk>.5 && small>.5 && fract(world.x*1.42)>.42) opacity=0.;
   }
   gl_Position=projectionMatrix*p;
 }`,
fragmentShader:`
 uniform sampler2D sheet;
 uniform float sunInk;
 varying float opacity,shade;
 varying vec2 sampleAt;
 void main(){
   if(shade<0.) {
     float d=dot(sampleAt,sampleAt);
     if(d>1.)discard;
     gl_FragColor=vec4(.011,.049,.064,.30*opacity*(1.-smoothstep(.75,1.,d)));
   }else{
     vec4 c=texture2D(sheet,sampleAt);
     if(c.a<.22||opacity<.02)discard;
     gl_FragColor=vec4(c.rgb*mod(shade,1.2)*mix(vec3(.57,.69,.91),vec3(1.),sunInk),c.a*opacity);
   }
   #include <colorspace_fragment>
 }`})
// All figures on a tile share one texture and draw. No per-frame object allocation.
export function collage(root){
 const positions=[],faces=[],uv=[],idx=[]
 function add(id,x,z,w,h=w,base=0,mirror=false,light=1){
   const wind=id<=2 || id>=9&&id<=11 || id>=17&&id<=20
   const q=()=>{const i=positions.length/3;idx.push(i,i+1,i+2,i,i+2,i+3)}
   if(w>.76&&id!==27&&id!==32){
     q()
     for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
       positions.push(x+w*(i*.43+.13+j*.12),base+.023,z+w*(j*.17+.03))
       uv.push(i,j);faces.push(0,0,0,-1)
     }
   }
   q()
   for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
     positions.push(x,base+.028,z)
     faces.push((i-.5)*w,(j-(id===13||id===14?.119:id===20?.087:id===29?.206:.057))*h,h,light+([25,27,32].includes(id)?2.4:wind?1.2:0))
     uv.push((id%6+(mirror?1-i:i))/6,1-(Math.floor(id/6)+1-j)/6)
   }
 }
 add.finish=()=>{
   if(!idx.length)return
   const geo=new T.BufferGeometry()
   for(const [key,values,sz] of [['position',positions,3],['face',faces,4],['uv',uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(values,sz))
   geo.setIndex(idx)
   // Vertices are expanded in camera space. Bound by the actual corners,
   // avoiding a full extra row of invisible meadow tiles.
   const box=new T.Box3(),v=new T.Vector3()
   for(let i=0;i<positions.length/3;i++){
     const a=3*i,b=4*i
     const x=positions[a]+faces[b], y=positions[a+1], z=positions[a+2]
     const dy=faces[b+1]
     box.expandByPoint(v.set(x,y+dy,z))
     box.expandByPoint(v.set(x,y+.5*dy,z-.78*dy))
   }
   geo.boundingSphere=box.getBoundingSphere(new T.Sphere())
   geo.boundingSphere.radius+=.27
   const mesh=new T.Mesh(geo,paper)
   mesh.renderOrder=1
   root.add(mesh)
 }
 return add
}
// Continuous scalar fields sampled at shared world coordinates. Adjacent terrain
// patches have identical boundary samples, including water and the trail.
const ground=new T.ShaderMaterial({uniforms:U,vertexShader:`
 attribute vec4 layers; varying vec4 v; varying vec2 pos;
 void main(){v=layers;pos=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`,fragmentShader:`
 varying vec4 v; varying vec2 pos; uniform float timeInk,sunInk,airInk;
 void main(){
   float x=pos.x,z=pos.y;
   float arc=sin(x*.47+z*.71+sin(z*.49))+sin(z*.31-x*.27)+.4*cos(x*1.4+z*1.16);
   float sun=smoothstep(-.4,.65,arc)*.28+.55*smoothstep(-.06,.03,arc)+.17*smoothstep(1.10,1.42,arc);
   // One continuous field drives both the meadow edge and its planting.
   float k=v.z;
   float high=.62*smoothstep(-.38,.86,k)+.38*smoothstep(.39,.49,k);
   float bank=smoothstep(38.,58.,z+4.*k),peak=smoothstep(157.,179.,z-4.*k);
   float late=v.w;
   vec3 valley=mix(mix(vec3(.047,.207,.16),vec3(.444,.52,.15),high),
                   mix(vec3(.026,.122,.149),vec3(.119,.421,.32),high),late);
   vec3 ridge=mix(mix(vec3(.275,.084,.071),vec3(.78,.34,.114),high),
                  mix(vec3(.37,.146,.071),vec3(.814,.58,.315),high),late);
   vec3 summit=mix(mix(vec3(.05,.085,.182),vec3(.177,.347,.426),high),
                   mix(vec3(.078,.057,.16),vec3(.38,.207,.391),high),late);
   vec3 grass=mix(mix(valley,ridge,bank),summit,peak);
   grass*=mix(vec3(.63,.72,.86),vec3(1.22,1.1,.98),sun);
   if(timeInk>0.){
     float sweep=max(0.,sin(timeInk*.91-x*.37-z*.16));
     grass*=1.+(.064+.064*airInk)*sweep*sweep;
   }
   grass+=vec3(.083,.064,.02)*smoothstep(.86,1.1,k);
   float d=v.x+.07*sin(z*2.37+x*1.72)+.09*arc;
   vec3 dirt=mix(vec3(.54,.296,.119),vec3(.94,.692,.318),.76*sun+.13);
   dirt=mix(dirt,vec3(.48,.447,.542),peak*.84);
   dirt=mix(dirt,mix(vec3(.46,.352,.201),vec3(.94,.624,.32),bank),late*.46);
   vec3 col=mix(grass,dirt,.27*(1.-smoothstep(.1,.31,d))+.73*(1.-smoothstep(-.07,.025,d)));
   float canal=v.y+.045*sin(z*2.+x);
   float rip=sin(z*10.+timeInk*1.38+sin(x*2.+timeInk*.5))*.37+sin(x*1.1+timeInk*.4+z*5.);
   vec3 lake=mix(vec3(.024,.165,.202),vec3(.04,.384,.401),.25+.43*sun+.32*step(.88,rip));
   if(timeInk>0. && canal>.42){
     float curl=sin(z*2.4+timeInk*1.85+arc*2.+sin(x*3.1-timeInk*.7));
     lake+=vec3(.085,.126,.132)*smoothstep(.91,.988,curl)*smoothstep(.23,.81,rip);
   }
   lake+=vec3(.25,.28,.215)*(smoothstep(1.28,1.315,rip)+1.-smoothstep(.54,.60,canal));
   col=mix(col,dirt*1.09,.76*smoothstep(.09,.16,canal));
   col=mix(col,lake,smoothstep(.454,.50,canal));
   gl_FragColor=vec4(col*mix(vec3(.40,.58,.88),vec3(1.),sunInk),1.);
   #include <colorspace_fragment>
 }`})
export function landscape(root,cx,cz,trail,road,water,bio,second,seed){
 const N=30,geo=new T.PlaneGeometry(12,12,N,N),a=geo.attributes.position,parts=[]
 geo.rotateX(-Math.PI/2);geo.translate(cx,-.006,cz)
 for(let i=0;i<a.count;i++){
   const x=a.getX(i),z=a.getZ(i), t=trail(x,z),w=water(x,z)
   parts.push(Math.min(3,t)-(Math.abs(road(x,z)-z)<1.9?1.52:1.14),w,drift(x,z,seed),second?1:0)
 }
 geo.setAttribute('layers',new T.Float32BufferAttribute(parts,4))
 root.add(new T.Mesh(geo,ground))
}
export const salt=(x,z)=>{const n=Math.sin(x*17.7+z*31.221)*613.377;return n-Math.floor(n)}
export function setLight(hero,sec,day,low,power=0,gait){
 U.airInk.value=power
 U.strideInk.value.set(gait?.dx||0,gait?.dz||0,gait?.walk||0)
 U.timeInk.value=sec;U.sunInk.value=Math.max(0,(day-.82)/.18)
 U.heroInk.value.set(hero.x,hero.z); U.smallInk.value=+low
}
export function flourishes(scene){
 const arcs=[],seen=new WeakSet(),cards=[];let place
 const sheets=['collect-burst','level-up'].map(name=>{
   const picture=new Image()
   picture.src=art[name]
   return {...JSON.parse(art[name+'Data']),picture}
 })
 function draw(g,dt,steady,low){
   const where=g.deep||g.town||g.hero
   if(where!==place||steady){
     place=where;cards.length=0
     for(const a of arcs)a.dispose()
     arcs.length=0
   }
   if(steady||g.town)return
   const hazard=g.enemies.some(e=>e.wind)
   if(hazard)cards.length=0
   for(const f of g.fx){
     if(seen.has(f))continue
     seen.add(f)
     if(!hazard&&f.type==='impact'&&(f.heavy||f.crit)&&f.direct){
       let a=arcs.find(a=>!a.busy)
       if(!a&&arcs.length<(low||g.enemies.length>5?1:2)){
         a=createArcs({size:1.1,inkRadius:.77,inkOpacity:.83,inkDryness:0,inkArcWidth:.108,inkArcCount:3,inkArcDuration:.31,inkFadeStart:.49})
         scene.add(a.group);arcs.push(a)
       }
       if(a){
         a.reset();a.busy=true
         a.group.position.set(f.x,f.height*.8,f.z)
         a.group.rotation.set(.42,Math.atan2(f.dx,f.dz),f.crit?-.41:.32)
       }
     }
     const lvl=f.type==='heal'&&f.color==='#ffdf56'
     if(!hazard&&(lvl||f.type==='drop'&&(f.rarity>=3||f.infused||f.jackpot))&&cards.length<(low?1:3))
       cards.push({t:0,k:+lvl,x:f.x,z:f.z})
   }
   for(const a of arcs)if(a.busy){a.update(dt);a.busy=!a.finished}
   for(let i=cards.length-1;i>=0;i--){
     const c=cards[i];c.t+=dt
     if(c.t*sheets[c.k].fps>=sheets[c.k].frames)cards.splice(i,1)
   }
 }
 draw.over=(ctx,xy,scale)=>{
   for(const c of cards){
     const {picture,fps,frameSize:[w,h],columns,pivot:[px,py]}=sheets[c.k]
     if(!picture.naturalWidth)continue
     const n=Math.floor(c.t*fps),[x,y]=xy(c.x,c.z,.08),s=scale*(c.k?4.2:2.05)/w
     ctx.drawImage(picture,n%columns*w,Math.floor(n/columns)*h,w,h,x-s*px,y-s*py,s*w,s*h)
   }
 }
 return draw
}

// Independent wingbeats. The flock only crosses quiet stretches of road.
export function riverBirds(ctx,g,time,width,height,scale){
 if(!time||g.deep||g.enemies.length||width<740)return
 const phase=(time+(g.area*17+11))%32
 if(phase>9)return
 ctx.save()
 for(let j=0;j<4;j++){
   const t=phase-j*.37
   const x=(t/7.25)*(width+200)-82
   const y=height*(.31+.24*Math.cos(t*.48))+(j%2?1:-1)*j*scale*.48
   const span=scale*(.36+.06*(j%2))
   const k=Math.sin(t*4+j*1.9)
   ctx.save()
   ctx.translate(x,y)
   ctx.scale(span,span)
   ctx.rotate(-.18)
   ctx.fillStyle='rgba(15,39,47,.52)'
   ctx.beginPath()
   ctx.moveTo(0,.13)
   ctx.quadraticCurveTo(-.31,-.42-k*.32,-1,-.17-k*.27)
   ctx.quadraticCurveTo(-.41,-.23-k*.24,0,.31)
   ctx.quadraticCurveTo(.47,-.26-k*.22,1,-.26-k*.3)
   ctx.quadraticCurveTo(.38,-.49-k*.31,0,.13)
   ctx.fill()
   ctx.restore()
 }
 ctx.restore()
}
