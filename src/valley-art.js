import {stride,strideTime} from './stride.js'
import {footing} from './foley.js'
import {gust} from './air.js'
import {front} from './outposts.js'
import {salt} from './river-ink.js'
import {riverX,surface,water} from './atlas.js'
import {base,section,road,ford,offset} from './road.js'
const {sin,cos,PI,hypot}=Math, tau=2*PI
const palettes=[
 ['#ffc95b','#fc8053','#fff3bb'],['#ff8643','#fbb449','#ffeed3'],['#e6edfc','#95d4f6','#bcd0f0'],
 ['#bbe6b7','#fff6d4','#f4aa7b'],['#ff9b83','#fdcd9b','#ffeed8'],['#92e6e0','#ddd0ff','#ffe785']
]
function leaf(ctx,x,y,w,h,rot,color){
 ctx.save()
 ctx.translate(x,y)
 ctx.rotate(rot)
 ctx.beginPath()
 ctx.moveTo(-w,0)
 ctx.quadraticCurveTo(-w*.23,-h,w,0)
 ctx.quadraticCurveTo(w*.23,h,-w,0)
 ctx.fillStyle=color
 ctx.fill()
 ctx.restore()
}
// Pockets of insects, current lines, petals and cinders are anchored to
// fixed world coordinates. No camera-space snow or particles on HUD panels.
export function weather(ctx,xy,g,h,s,clock,low){
 if(!clock||g.enemies.length||g.town)return
 const zone=Math.floor(g.area/3)+(g.cycle?3:0)
 const ink=palettes[zone]
 const crypt=!!g.deep,hot=zone%3===1,cold=zone%3===2
 const r=crypt?7:14
 const t=clock,breeze=front(g)
 ctx.save()
 if(!crypt){
   const cx=riverX(h.x,h.z)
   const parts=Math.abs(cx-h.x)<20?surface(g).parts:null
   if(Math.abs(cx-h.x)<20)for(let i=Math.floor(h.z-13);i<=h.z+13;i++){
     const z=i+.22*sin(i+t*.84)
     const x=riverX(h.x,z),a0=section(x,z),v=z-base(a0)
     if(v<-56||v>35)continue
     // Keep reflected light and raindrops under solid crossings and feet.
     const deck=ford(x,a0)
     if(Math.abs(z-road(deck,a0))<2.12 ||
        (offset(a0,x)>50 && parts[a0].crossings.some(d=>Math.abs(v-d)<2)))continue
     const bankX=x+1.24*sin(i*13.4)
     if(hypot(bankX-h.x,z-h.z)<1.1)continue
     const a=i*3.72+t*.56
     const [px,py]=xy(bankX,z)
     ctx.globalAlpha=.34+.19*sin(a)
     if(breeze>0 && !low && zone%3===0 && i%2===0){
       const age=(t*.94+salt(i,13))%1
       ctx.strokeStyle='#c3ffee'
       ctx.lineWidth=Math.max(1,s*.026)
       ctx.globalAlpha=.67*breeze*sin(PI*age)
       ctx.beginPath()
       ctx.ellipse(px,py,(.033+.39*age)*s,(.02+.22*age)*s,0,0,tau)
       ctx.stroke()
       ctx.globalAlpha=.34+.19*sin(a)
     }
     leaf(ctx,px,py,s*(.19+.14*sin(a*1.45)),s*.038,.08*sin(i),'#ccffef')
   }
 }
 if(breeze>0){
   const drift=hot?2.3:cold?.66:1.4
   const n=low?14:hot||cold?38:66
   ctx.lineCap='round'
   for(let i=0;i<n;i++){
     const px=(((salt(i,8)*36+clock*drift-h.x)%36+36)%36)-18+h.x
     const z=(((salt(11,i)*28+.38*clock-h.z)%28+28)%28)-14+h.z
     const q=(salt(i,31)+clock*(hot?.32:cold?.23:1.22))%1
     const [a,b]=xy(px,z,hot?q*5:5*(1-q))
     ctx.globalAlpha=breeze*.69*sin(q*PI)*Math.min(1,Math.max(0,(hypot(px-h.x,z-h.z)-1.5)/3))
     if(cold||hot)leaf(ctx,a,b,.064*s,.04*s,clock+i,hot?'#ffb368':'#d5efff')
     else{
       ctx.strokeStyle='#c2ebf9';ctx.lineWidth=s*.025
       ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(a+.093*s,b+.32*s);ctx.stroke()
     }
   }
 }
 if(low){ctx.restore();return}
 scatter(ctx,xy,h,s,t,zone,crypt,g)
 for(let i=Math.floor((h.x-r)/4);i<=(h.x+r)/4;i++)
 for(let j=Math.floor((h.z-r)/4);j<=(h.z+r)/4;j++){
   const k=salt(i+17,j+31)
   const x=i*4+k*3,z=j*4+salt(j,i+4)*3,d=hypot(x-h.x,z-h.z)
   if(d>r||d<1.4)continue
   const edge=Math.min(1,(r-d)*.41,(d-1.4)*.69)
   const age=(t*(.12+.083*k)+k*34)%1
   ctx.globalAlpha=edge*(crypt?.32:.66)*sin(age*PI)
   const color=ink[Math.floor(k*3)]
   const wind=crypt?0:gust(x,z,t)*(.55+.62*breeze)
   const [u,v]=xy(x+.8*age+.4*sin(k*18+t*1.4)+wind,z,crypt||hot?age*2.8:3.7*(1-age))
   if(crypt||cold||hot)leaf(ctx,u,v,s*.067,s*.087,k*21+t*1.9,color)
   else leaf(ctx,u,v,s*.101,s*(.082+.058*sin(t*4)),t*2.2+18*k,color)
   if(k>.91&&d>2.1&&!crypt){
     const b=t*1.7+k*25,flap=.53+.45*cos(t*14+i)
     const [a,c]=xy(x+cos(b)*.52,z+.55*sin(b),.78+.16*sin(b*2))
     ctx.globalAlpha=edge*.9
     for(const dir of [-1,1]){
       leaf(ctx,a+dir*s*.094*flap,c-s*.063,s*.14,s*.14*flap,dir*-.74,ink[0])
       leaf(ctx,a+dir*s*.06*flap,c+s*.021,s*.087,s*.114*flap,dir*.51,ink[1])
     }
     leaf(ctx,a,c,s*.084,s*.045,1.57,'#1b283b')
   }
 }
 ctx.restore()
}
// Tiny, seeded groups rise from the verge and drift back down. Keep the
// flight path in world space so turning or panning won't move it.
const flocks=new WeakMap()
function scatter(ctx,xy,h,s,t,zone,crypt,g){
 let v=flocks.get(h)
 if(!v||v.crypt!==crypt||v.zone!==zone||t<v.t||t-v.t>1||hypot(h.x-v.x,h.z-v.z)>4){
   v={x:h.x,z:h.z,t,zone,crypt,wait:t,flies:[]}
   flocks.set(h,v)
 }
 v.x=h.x;v.z=h.z;v.t=t
 if(t>v.wait&&h.moving&&!h.motion){
   const i=Math.round(h.x/5),j=Math.round(h.z/5)
   const k=salt(i+8,j+17)
   const x=i*5+salt(j,i)*3-1.5,z=j*5+salt(i,j)*3-1.5
   if(k>.53&&hypot(h.x-x,h.z-z)<1.81){
     if(!crypt){
       const m=surface(g)
       if(water(x,z)||m.trails[m.index(x,z)]<1.25){v.wait=t+.7;return}
     }
     v.wait=t+6+k*5
     v.flies=[0,1,2].map(n=>({x,z,start:t+.085*n,n,side:x<h.x?-1:1,k}))
   }
 }
 for(const f of v.flies){
   const a=(t-f.start)/2.35
   if(a<0||a>1)continue
   const b=a*(2-a),side=f.side,phase=f.n*1.92
   const [x,y]=xy(f.x+side*b*(1.63+f.n*.64)+.32*sin(phase+9*a),f.z-b*(2.34-f.n*.66),.18+sin(a*PI*.85)*(1.08+f.n*.31)+.09*sin(a*23+phase))
   const opening=.53+.44*sin(t*17+phase)
   const w=s*(.106+.031*f.k)
   ctx.globalAlpha=.91*Math.min(1,9*a,4*(1-a))
   for(const d of [-1,1]){
     leaf(ctx,x+w*.71*d,y-w*opening,w*(.7+opening*.42),w*opening,d*(.22-opening),crypt?'#97b8ee':palettes[zone][f.n])
     leaf(ctx,x+w*.5*d,y+w*.27,w*.57,w*opening*.7,d*.48,crypt?'#b9e8ff':palettes[zone][2])
   }
   leaf(ctx,x,y,w*.57,w*.29,1.25,'#202638')
 }
}
export function footfalls(){
 let last,steps=[],seen
 return function draw(ctx,xy,g,h,s,t,low){
   const gait=stride(h,strideTime(g))
   if(!t||g.town||g.enemies.some(e=>e.wind)){last=null;steps.length=0;seen=gait.contact;return}
   if(!last||last.hero!==h||last.deep!==g.deep||gait.reset){
     steps.length=0
     last={hero:h,deep:g.deep}
   }
   const p=gait.contact
   if(p&&p!==seen){
     seen=p
     const type=footing(g,p.x,p.z)
     if(type!=='plank')steps.push({x:p.x,z:p.z,t:t-(g.seconds-p.time),rot:p.rot,wet:type==='splash',stone:type==='stoneStep'})
     if(steps.length>5)steps.shift()
   }
   while(steps.length&&t-steps[0].t>.72)steps.shift()
   ctx.save()
   for(const p of steps){
     const k=(t-p.t)/.72
     if(k<0)continue
     const [x,y]=xy(p.x,p.z)
     ctx.globalAlpha=(1-k)*.58
     if(p.wet){
       ctx.strokeStyle='#c5fbfa'
       ctx.lineWidth=1.5
       ctx.beginPath();ctx.ellipse(x,y,(.09+k*.53)*s,(.06+k*.31)*s,0,0,tau);ctx.stroke()
     }else if(!low){
       if(!p.stone)leaf(ctx,x,y,s*.125,s*.159,p.rot,'#513c35')
       leaf(ctx,x-s*.2*k,y-s*.22*k,s*.067,s*.124,k*3.2,'#fff3cf')
     }
   }
   ctx.restore()
 }
}
export function pulse(ctx,fx,x,y,s,q,t,quiet){
 const heal=fx.type==='heal',slam=fx.type==='slam',clr=fx.color||'#ffe4a5'
 const r=(fx.r||2.4)*s*(quiet?.86:.28+.72*(1-(1-t)**2))
 ctx.save()
 ctx.translate(x,y)
 ctx.scale(1,q)
 ctx.globalAlpha*=quiet?.59:.91
 ctx.lineWidth=Math.max(1.4,s*(.09-.04*t))
 ctx.strokeStyle=clr
 ctx.beginPath()
 ctx.ellipse(0,0,r,r,0,0,tau)
 ctx.stroke()
 if(!quiet){
   const n=slam?9:heal?6:8
   for(let j=0;j<n;j++){
     ctx.rotate(tau/n)
     const l=r*(.87+.09*cos(j*7.6))
     ctx.beginPath()
     ctx.moveTo(l,0)
     ctx.quadraticCurveTo(l*.95,l*.26,l*.84,l*.39)
     ctx.lineTo(l*.76,l*.36)
     ctx.quadraticCurveTo(l*.88,l*.19,l,0)
     ctx.fillStyle=j%2?clr:'#fff4c6'
     ctx.fill()
     if(heal)leaf(ctx,.7*l,0,.13*s,.18*s,.4+2*t,clr)
     if(slam)leaf(ctx,l+.18*s,0,.26*s,.098*s,.09,clr)
   }
 }
 ctx.restore()
}

