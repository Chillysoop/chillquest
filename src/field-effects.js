import {guardWindow} from './gates.js'
import {swingAge} from './foley.js'
const {cos,sin,PI}=Math
const oval=(ctx,x,y,w,h,c,a=0)=>{
 ctx.beginPath()
 ctx.ellipse(x,y,w,h,a,0,2*PI)
 ctx.fillStyle=c
 ctx.fill()
}
function diamond(ctx,x,y,r,tint){
 ctx.fillStyle=tint
 ctx.beginPath()
 ctx.moveTo(x,y-r)
 ctx.lineTo(x+r*.46,y)
 ctx.lineTo(x,y+r)
 ctx.lineTo(x-r*.46,y)
 ctx.fill()
}
export function fungus(ctx,p,x,y,r,squash,sc,t,low){
 const n=low?6:12
 ctx.save()
 ctx.globalAlpha=Math.min(1,p.t*2.6)
 for(let j=0;j<n;j++){
    const dx=x+r*Math.cos(j*2.4)*Math.sqrt((j+.3)/n)*.85
    const dy=y+r*Math.sin(j*2.4)*Math.sqrt((j+.3)/n)*squash*.85
    const s=sc*(.93+.27*sin(j+1.2))*(t?Math.min(1,Math.max(.05,(3-p.t)*4-j*.077)):1)
    oval(ctx,dx,dy,9*s,3*s,'#234d4eaa')
    oval(ctx,dx,dy-5*s,2.2*s,6*s,'#fff4b6')
    oval(ctx,dx,dy-10*s,7*s,4.7*s,j%4?'#98dc55':'#dd82b5',.25*sin(j))
    oval(ctx,dx+1.4*s,dy-12*s,2.65*s,1.45*s,'#fff4b6')
    if(t&&!low){
      const age=(t*.74+j*.37)%1
      diamond(ctx,dx+sin(j+age*4)*8*s,dy-s*(12+age*22),s*(3-2*age),'#edffc0')
    }
 }
 ctx.restore()
}
// The wavefront and shield edges stay separate. Nothing here changes collision or cooldowns.
export function guardArt(ctx,g,xy,scale,t){
 for(const e of g.enemies){
   const state=guardWindow(g,e)
   if(!state)continue
   const [x,y]=xy(e.x,e.z,.28)
   const r=e.size*scale*1.53
   const ease=state.open?Math.min(1,Math.max(0,(3-state.remaining)*3)):0
   ctx.save()
   ctx.strokeStyle=state.open?'#aaffd2':state.color
   ctx.lineWidth=Math.max(2,scale*.047)
   for(let i=0;i<6;i++){
     const a=i*PI/3+(state.open?0:t*.19)
     const d=state.open?1.09+.26*ease:1
     ctx.beginPath()
     ctx.ellipse(x,y,d*r,d*r*.54,0,a-.28,a+.28)
     ctx.stroke()
     if(!state.open)diamond(ctx,x+cos(a)*r,y+sin(a)*r*.54,r*.083,state.color)
   }
   ctx.restore()
 }
}
export function marketArt(ctx,g,xy,city,time,scale,low){
 if(!city||!g.town||!time)return
 ctx.save()
 const forge=city.places.find(p=>p.kind==='forge')
 const [x,y]=xy(forge.objectX+1.43,forge.objectZ+1.3,1.44)
 const u=swingAge(g.seconds)/.43
 if(u<1)for(let j=0;j<(low?2:6);j++){
   const a=j*.42+.48
   diamond(ctx,x+u*cos(a)*scale*.84,y-scale*(sin(a)*u*.92-u*u*.65),scale*.097*(1-u),'#ffdb79')
 }
 if(!low){
   const [sx,sy]=xy(forge.objectX-1,forge.objectZ,4.2)
   for(let i=0;i<5;i++){
     const a=(time*.41+i*.2)%1
     oval(ctx,sx+scale*(a*a*.98+sin(time*1.71+a*3)*a*.12),sy-scale*a*1.65,
       scale*(.12+.33*a),scale*(.086+.19*a),'rgba(255,226,171,'+.32*(1-a)+')')
   }
   const [fx,fy]=xy(city.x+3.4,city.z+13.24,.18)
   ctx.translate(fx,fy)
   ctx.scale(scale,scale*.61)
   for(let i=0;i<3;i++){
     const k=time*(.69+i*.06)+i*2
     const a=Math.atan2(.68*cos(k),-1.08*sin(k))
     ctx.save()
     ctx.translate(1.01*cos(k)+.42*i,.68*sin(k))
     ctx.rotate(a)
     oval(ctx,0,0,.237,.086,i===0?'#ffb859':'#ffefe1')
     ctx.beginPath();ctx.moveTo(-.14,0);ctx.lineTo(-.33,-.12);ctx.lineTo(-.33,.12);ctx.fill()
     ctx.restore()
   }
 }
 ctx.restore()
}
export function reactionArt(ctx,p,x,y,r,sc,t){
 if(p.kind==='water'&&p.t>0){
   ctx.save()
   ctx.lineWidth=1.9*sc
   ctx.strokeStyle='#d8fffd'
   for(let j=0;j<3;j++){
     const a=2.094*j+Math.floor(t*4)*.32
     ctx.beginPath()
     for(let i=0;i<6;i++){
       const v=r*(.18+i*.135),b=a+sin(i*3.8)*.19
       ctx.lineTo(x+cos(b)*v,y+sin(b)*v*.59)
     }
     ctx.stroke()
   }
   ctx.restore()
 }
}
export function steam(ctx,x,y,r,t){
 for(let i=0;i<5;i++){
    const a=2.4*i
    oval(ctx,x+r*(.59*cos(a)+t*.21),y+r*(.31*sin(a)-.9*t),r*(.14+.19*t),r*(.09+.11*t),'rgba(215,243,235,'+.37*(1-t)+')')
 }
}
