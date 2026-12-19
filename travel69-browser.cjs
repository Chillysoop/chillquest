const assert=require('node:assert/strict')
module.exports=async(page,snap)=>{
  const {start}=await import('./active68.mjs')
  const {order}=await import('./src/scout.js')
  await page.addInitScript(()=>{
    if(!sessionStorage.motion69)return
    localStorage.setItem('chillquest.campaign.v3',sessionStorage.motion69)
    delete sessionStorage.motion69
    let callbacks=[],now
    window.requestAnimationFrame=f=>callbacks.push(f)
    window.advance69=()=>{
      now=now==null?performance.now():now+1000/60
      callbacks.splice(0).forEach(f=>f(now))
    }
  })
  const frame=()=>page.evaluate(()=>window.advance69())
  for(const speed of [1,3]){
    const g=start(71,false)
    Object.assign(g,{sound:false,musicLevel:0,voiceLevel:0,wild:[],activeTourSeen:true,speed,userPaused:true,detail:1})
    g.hero.facing=0
    assert(order(g,{x:g.hero.x+8,z:g.hero.z}))
    await page.setViewportSize({width:speed===1?840:375,height:812})
    await page.evaluate(v=>sessionStorage.motion69=JSON.stringify(v),g)
    await page.reload()
    await page.evaluate(()=>document.fonts.ready)
    await frame()
    await page.keyboard.press('Space')
    const trace=await page.evaluate(speed=>{
      const read=()=>{
        document.querySelector('[data-act=speed][data-id="'+speed+'"]').click()
        const g=JSON.parse(localStorage.getItem('chillquest.campaign.v3'))
        return {x:g.hero.x,t:g.seconds,paused:g.userPaused,...window.renderProbe}
      }
      return Array.from({length:20},()=>{window.advance69();return read()})
    },speed)
    assert(trace[0].t>0 && !trace[0].paused)
    const steps=trace.map((v,i)=>(v.x-(i?trace[i-1].x:g.hero.x))*60/speed)
    assert(steps[0]>0 && steps[0]<1.8)
    assert(steps.at(-1)>4.4 && steps.at(-1)<=4.501)
    assert(steps.every((s,i)=>i===0||s>=steps[i-1]-.0001))
    const stats=trace.map(v=>v.yaw)
    if(stats[0]!=null){
      const turns=stats.findIndex(x=>x>Math.PI*.475)+1
      assert(turns>=11 && turns<=13)
      assert(stats[0]<.5)
      assert(trace.every((v,i)=>i===0||v.camera>=trace[i-1].camera))
      console.log('PASS rendered 90 degree turn',turns,'frames, camera advances with hero, first heading',stats[0])
    }
    await snap('start69-'+speed)
    await page.keyboard.press('Space')
    await frame()
    const frozen=await page.evaluate(()=>JSON.parse(localStorage.getItem('chillquest.campaign.v3')))
    assert(frozen.userPaused && frozen.hero.x===trace.at(-1).x)
    console.log('PASS',speed,'simulation ramp, camera view, pause',steps.slice(0,4).map(x=>+x.toFixed(2)),steps.at(-1).toFixed(2))
  }
}
