import { supportOnly, urgent, defense, blockState, delayedZone } from './combat-feedback.js'
import { drawMissile } from './skirmish.js'

const tau = 2 * Math.PI
const dark = '#221728'
const gold = '#ffdb81'
const aqua = '#89e7ff'
const clamp = n => Math.min(1, Math.max(n,0))
const progress = w => clamp(1 - w.t / (w.max || w.t || 1))

// Project the world-space circle, annulus or swept disc as a single shape.
// Draw the nearest impact last. Animation encodes time, never wall-clock phase.
export function warnings(ctx,g,xy,scale,squash,sc,quiet) {
  const primary = urgent(g)
  function paint(w, first) {
    if (supportOnly(w) || !(w.r > 0)) return
    const p = w.from || w
    const [x,y] = xy(p.x,p.z)
    const dx = w.x-p.x, dz = w.z-p.z
    const length = Math.hypot(dx,dz)*scale
    const r = (w.r + .12)*scale
    const inner = Math.max(0,(w.inner || 0)-.12)*scale
    const ink = first ? '#fff1b9' : '#ffa48e'
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(1,squash)
    ctx.rotate(Math.atan2(dz,dx))
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    function boundary(size, hole) {
      ctx.beginPath()
      if (length) {
        ctx.arc(0,0,size,Math.PI/2,3*Math.PI/2)
        ctx.arc(length,0,size,-Math.PI/2,Math.PI/2)
        ctx.closePath()
      } else {
        ctx.arc(0,0,size,0,tau)
        if (hole > 0) {
          ctx.moveTo(hole,0)
          ctx.arc(0,0,hole,0,tau,true)
        }
      }
    }
    boundary(r,inner)
    ctx.fillStyle = first ? '#ef482e39' : '#d1362a1b'
    ctx.fill('evenodd')
    ctx.strokeStyle = first ? '#481328dc' : '#321324a6'
    ctx.lineWidth = first ? 5*sc : 3.8*sc
    ctx.stroke()
    if (!first) ctx.setLineDash([7*sc,5*sc])
    ctx.strokeStyle = ink
    ctx.lineWidth = first ? 2.7*sc : 1.8*sc
    ctx.stroke()
    ctx.setLineDash([])
    if (length > 0) {
      const tip = Math.min(length*.35, 9*sc)
      for (let x=length*.5;x<length;x+=68*sc) {
        ctx.beginPath()
        ctx.moveTo(x-tip,-tip)
        ctx.lineTo(x,0)
        ctx.lineTo(x-tip,tip)
        ctx.stroke()
      }
    } else {
      // The expanding line is a countdown. Keep the excluded center clear.
      const fraction = progress(w)
      if (first && !quiet) {
        boundary(inner+(r-inner)*fraction,0)
        ctx.lineWidth=1.6*sc
        ctx.strokeStyle='#ffe6aece'
        ctx.stroke()
      }
      if (w.move && w.move !== 'rush') {
        const dir=w.move==='push'?1:-1
        const d=inner+(r-inner)*(quiet ? .7 : dir===1 ? .32+.46*fraction : .85-.46*fraction)
        for(let i=0;i<8;i++){
          ctx.rotate(tau/8)
          ctx.beginPath()
          ctx.moveTo(d,-6*sc)
          ctx.lineTo(d+dir*7*sc,0)
          ctx.lineTo(d,6*sc)
          ctx.stroke()
        }
      }
    }
    ctx.restore()
    if (w.missile) drawMissile(ctx,w,xy,scale,sc)
  }
  for(const e of g.enemies) if(e.wind && e.wind!==primary) paint(e.wind,false)
  for(const w of g.fronts || []) if(w!==primary) paint(w,false)
  if(primary && (!primary.surface || delayedZone(primary)) && primary.type!=='Charged water') paint(primary,true)
  return primary
}

export function autoRing(ellipse,x,y,size,sc) {
  for (let i=0;i<4;i++) {
    const a = tau*i/4
    ellipse(x,y,size,dark,null,5*sc,a-.44,a+.44)
    ellipse(x,y,size,gold,null,2.7*sc,a-.44,a+.44)
  }
}

function badge(ctx,x,y,s,type,text,color,bars,edge) {
  ctx.save()
  ctx.font='17px Jersey, sans-serif'
  ctx.textAlign='left'
  ctx.textBaseline='middle'
  const w=text ? ctx.measureText(text).width+24 : 18
  // Face inward near the controls or the edge of a narrow viewport.
  if (edge && x + (w-9)*s > edge.limit && edge.left - w*s > 4) x = edge.left - (w-9)*s
  ctx.translate(x,y)
  ctx.scale(s,s)
  bars.push({x:x+(w/2-9)*s,y,w:(w/2+2)*s,h:11*s})
  ctx.beginPath()
  ctx.roundRect(-9,-10,w,20,5)
  ctx.fillStyle=dark
  ctx.fill()
  ctx.lineWidth=1
  ctx.strokeStyle=color
  ctx.stroke()
  ctx.fillStyle=color
  if (text) ctx.fillText(text,10,1)
  ctx.lineWidth=2.2
  ctx.lineJoin='round'
  if (type==='open') {
    ctx.beginPath()
    ctx.moveTo(-2,-5);ctx.lineTo(-6,0);ctx.lineTo(-2,5)
    ctx.moveTo(2,-5);ctx.lineTo(6,0);ctx.lineTo(2,5)
    ctx.stroke()
  } else {
    ctx.beginPath()
    ctx.moveTo(-6,-5);ctx.lineTo(0,-7);ctx.lineTo(6,-5)
    ctx.quadraticCurveTo(6,4,0,7)
    ctx.quadraticCurveTo(-6,4,-6,-5)
    ctx.fill()
    ctx.strokeStyle=dark
    ctx.lineWidth=1.9
    ctx.beginPath()
    if(type==='break'){
      ctx.moveTo(2,-8);ctx.lineTo(-2,0);ctx.lineTo(2,0);ctx.lineTo(-2,8)
    }else{
      ctx.moveTo(-3,-3);ctx.lineTo(-3,0);ctx.lineTo(0,3)
    }
    ctx.stroke()
  }
  ctx.restore()
}

export function barInk(ctx,g,u,cue,first,x,y,w,h,sc,ward,bars,quiet,width,compact=false) {
  const s=Math.max(.81,sc)
  const me=u.kind==='hero'
  const chosen=u===cue?.foe
  const b=y+h/2
  const right=x+w/2+13*s
  ctx.save()
  if(me){
    const hit=blockState(u,g.seconds)
    if(ward>0 || hit?.broken) {
      const broken=!(ward>0)
      const color=broken?'#ffb18f':hit?'#f5ffff':aqua
      const anchor = width <= 610 && right+42*s > width-192 ? x-w/2-(broken?14:43)*s : right
      badge(ctx,anchor,b,s,broken?'break':'shield',broken?'':String(Math.ceil(ward)),color,bars)
      if(hit && !quiet){
        ctx.globalAlpha=1-hit.age/.55
        ctx.beginPath()
        ctx.arc(anchor,b,(10+hit.age*14)*s,0,tau)
        ctx.strokeStyle=color
        ctx.lineWidth=1.6*s
        ctx.stroke()
      }
    }
  }else{
    if (chosen && !cue.manual) {
      ctx.fillStyle=gold
      ctx.strokeStyle=dark
      ctx.lineWidth=2*s
      for(const dir of [-1,1]){
        const edge=x+dir*w/2
        ctx.beginPath()
        ctx.moveTo(edge-dir*3*s,b)
        ctx.lineTo(edge+dir*5*s,b-6*s)
        ctx.lineTo(edge+dir*5*s,b+6*s)
        ctx.closePath()
        ctx.stroke()
        ctx.fill()
      }
    }
    const d=defense(g,u)
    if(d && compact) {
      ctx.fillStyle=d.open?'#80ffcb':'#b1d3ff'
      ctx.fillRect(x-w*.5,y-3*s,w,2*s)
    } else if(d && (chosen || u.boss || !d.open || u.elite)) {
      const label=d.seconds>0 && (chosen || u.boss) ? d.seconds.toFixed(1)+'s' : ''
      badge(ctx,right+(chosen?5*s:0),b,s,d.open?'open':'shield',label,d.open?'#80ffcb':'#b1d3ff',bars,{
        left:x-w/2-22*s, limit:width-(width>760 && b<445 ? Math.max(214,width*.19) : width<=610 && b<340 ? 192 : 6)
      })
    }
    if(u.wind){
      const support=supportOnly(u.wind)
      const tint=support?'#abedb2':first===u.wind?'#fff1b9':'#ff9b7e'
      ctx.fillStyle=dark
      ctx.fillRect(x-w/2,y-5*s,w,5*s)
      ctx.fillStyle=tint
      ctx.fillRect(x-w/2+1,y-4*s,(w-2)*progress(u.wind),3*s)
    }
  }
  ctx.restore()
}

// Lay out the most important bars first. Stay close to each actor and leave
// ordinary crowd bars unlabelled when there is no space for another line.
export function barPosition(x,y,w,h,bars,s) {
  for (const step of [0,-1,1,-2,2]) {
    const top = y+step*14*s
    if(!bars.some(r=>Math.abs(r.x-x)<r.w+w/2+3 && Math.abs(r.y-top-h/2)<r.h+h/2+2)) return top
  }
  return y
}

