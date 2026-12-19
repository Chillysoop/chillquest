import { spriteEffect } from './vfx.js'

// Keep the danger boundary at the simulation radius even as the waterline moves.
export function poolArt(ctx,p,x,y,r,squash,time,sc,show,steady=false) {
  const water=p.kind==='water', fire=p.t>0&&!water, furnace=p.kind==='furnace'
  const lit=p.t>0
  const t=steady?.28:time
  const color=water?(lit?'#bff9ff':'#80ddf9'):fire?'#ffb064':'#ecb4f6'
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(1,squash)
  const trace=(size,offset=0)=>{
    ctx.beginPath()
    for(let i=0;i<=64;i++){
      const a=i*Math.PI/32, d=r*size*(.963+.021*Math.cos(6*a+offset)+.016*Math.sin(9*a+.31*t))
      ctx.lineTo(Math.cos(a)*d,Math.sin(a)*d)
    }
    ctx.closePath()
  }
  trace(1)
  const fill=ctx.createRadialGradient(-r*.07,r*.05,.02*r,0,0,r)
  fill.addColorStop(0,water?(lit?'#41dcffc4':'#06739f8c'):fire?'#fb6515ae':'#180c27ae')
  fill.addColorStop(.77,water?'#29abb786':fire?'#ef321698':'#312443bd')
  fill.addColorStop(1,water?'#8cfff78c':fire?'#ffe984be':'#925aa786')
  ctx.fillStyle=fill
  ctx.fill()
  ctx.save()
  ctx.clip()
  ctx.lineWidth=sc*1.9
  if(water){
    ctx.globalAlpha=.65
    spriteEffect(ctx,'bubbles',(t/2.4)%1,0,0,r*2.33)
    for(let i=0;i<6;i++){
      const k=i*7.29+t*.54
      ctx.strokeStyle=i%2?'#a0f9fa':'#51d9ff'
      ctx.beginPath()
      ctx.ellipse(.54*r*Math.cos(k),r*(i*.31-.76),r*(.14+.058*Math.sin(k)),r*.042,0,0,Math.PI)
      ctx.stroke()
    }
  }else if(!lit){
    // Iridescent oil slick.
    for(let i=0;i<6;i++){
      ctx.strokeStyle=['#c884bf99','#60b3b888','#fcb5678e'][i%3]
      ctx.beginPath()
      ctx.ellipse(-r*.17,r*.16,r*(.14+i*.152),r*(.135+i*.122),.24*Math.sin(t),i*3.43,i*3.43+2.47)
      ctx.stroke()
    }
  }
  ctx.restore()
  if(lit){
    ctx.beginPath()
    ctx.arc(0,0,r,0,2*Math.PI)
    ctx.strokeStyle=color
    ctx.lineWidth=2*sc
    ctx.stroke()
    if(water){
      ctx.globalAlpha=.72
      for(let i=0;i<2;i++){
        ctx.rotate(i?1.88:t*.29)
        spriteEffect(ctx,'lightning',(t/1.2+.32*i)%1,0,0,2.4*r)
      }
    }
  }
  ctx.restore()
  if(fire){
    for(let i=0;i<5;i++){
      const a=i*2.4
      const s=r*(.89+.21*Math.sin(a))
      spriteEffect(ctx,'fire',(t/1.6+i*.23)%1,x+Math.cos(a)*r*.59,y+Math.sin(a)*r*.58*squash-s*.2,s)
    }
  }
  if(!show)return
  const text=furnace?'Furnace · Keep clear':lit?(water?'Charged':'Burning')+' · Hurts both sides':water?'Water · Use lightning':'Oil · Use fire'
  ctx.save()
  ctx.font='800 '+Math.min(16,Math.max(12,14*sc))+'px Nunito'
  const w=ctx.measureText(text).width+19
  const cx=Math.max(w/2+4,Math.min(ctx.canvas.clientWidth-w/2-4,x))
  const cy=y+r*squash+13
  ctx.fillStyle='#11111ee8';ctx.strokeStyle=color
  ctx.beginPath();ctx.roundRect(cx-w/2,cy-12,w,24,6);ctx.fill();ctx.stroke()
  ctx.fillStyle=color;ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(text,cx,cy)
  ctx.restore()
}
