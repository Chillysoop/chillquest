const assert = require('node:assert/strict')
const fs=require('node:fs')
module.exports=async(p,snap)=>{
  await p.addInitScript(()=>{
    if(!sessionStorage.f59) return
    localStorage.setItem('chillquest.campaign.v3',sessionStorage.f59)
    delete sessionStorage.f59
    let q=[]
    window.requestAnimationFrame=fn=>q.push(fn)
    window.draw=()=>q.splice(0).forEach(fn=>fn(performance.now()))
    window.drawn=[]
    const paint=CanvasRenderingContext2D.prototype.fillText
    CanvasRenderingContext2D.prototype.fillText=function(text,...args){
      if(this.canvas.isConnected) drawn.push([text,this.fillStyle])
      return paint.call(this,text,...args)
    }
  })
  const load=async(g,w,h,name)=>{
    await p.setViewportSize({width:w,height:h})
    await p.evaluate(g=>sessionStorage.f59=JSON.stringify(g),g)
    await p.reload()
    await p.evaluate(()=>document.fonts.ready)
    const info=await p.evaluate(()=>{
      window.draw()
      window.draw()
      return {labels:drawn.map(([t])=>t),boss:document.querySelector('#boss').innerText}
    })
    const fits=await p.evaluate(()=>{
      const timer=document.querySelector('#boss').getBoundingClientRect()
      return ['#minimap','#roam','#spend','#combat','.playback','#auto'].every(s=>{
        const el=document.querySelector(s),r=el?.getBoundingClientRect()
        return !r?.width || r.left>=timer.right || r.right<=timer.left || r.top>=timer.bottom || r.bottom<=timer.top
      })
    })
    await snap(name)
    assert(fits,'time display obstructed at '+w+'px')
    return info
  }
  const g=JSON.parse(fs.readFileSync('crowd64.json'))
  Object.assign(g,{userPaused:true,manual:false,ward:43,wardTime:5,sound:false,musicLevel:0})
  g.enemies[8].hp=4
  g.enemies[0].breach=.6
  const dense=await load(g,1366,870,'crowd59')
  assert(dense.labels.includes('43'))
  assert(dense.labels.includes('Lowest HP'))
  const phoneBoss=await load(g,390,844,'bossphone59')
  assert(phoneBoss.labels.includes('43'))
  const {x,z}=g.hero
  g.enemies=g.enemies.slice(1,5)
  g.wild=[]
  g.enemies.forEach((e,i)=>{e.wind=null;e.x=x+[-4,3,3.7,-3][i];e.z=z+[-1,-2,2.5,3][i]})
  g.enemies[1].hp=10
  g.enemies[1].breach=.7
  g.enemies[0].wind={x:x-4,z,r:1,t:1,max:2,type:'Support',mend:g.enemies[1].id}
  g.fronts=[{x:x+4,z,r:.48,t:1.7,max:1.7,missile:{delay:.1,speed:5},from:{x:x-4,z},type:'Shot'},
    {x:x+1,z,r:3.2,inner:1.5,t:1.5,max:2,type:'Ring'}]
  g.fx=[]
  const overlap=await load(g,1024,768,'overlap59')
  assert.match(overlap.boss,/Shot.*0\.8s/)
  assert(overlap.labels.includes('Support 1.0s'))
  g.manual=true
  g.targetId=g.enemies[3].id
  g.steady=true
  const narrow=await load(g,390,844,'narrow59')
  assert(!narrow.labels.includes('Lowest HP'))
  assert(narrow.labels.includes('43'))
  assert.match(narrow.boss,/Shot.*0\.8s/)
  console.log('PASS prior campaign, target priority, ward, enemy windups, projectile countdown, manual and reduced motion')
}
