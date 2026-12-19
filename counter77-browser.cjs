const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
module.exports=async(p,snap)=>{
 const file=path.resolve('counter-scene77.json')
 require('node:child_process').execFileSync(process.execPath,['counter77.mjs'],{env:{...process.env,COUNTER_SCENE:file}})
 const scenario=JSON.parse(fs.readFileSync(file))
 await p.addInitScript(()=>{
  if(sessionStorage.counterplay){
   localStorage.setItem('chillquest.campaign.v3',sessionStorage.counterplay)
   delete sessionStorage.counterplay
  }
 })
 const load=async(change)=>{
  const state=structuredClone(scenario)
  state.userPaused=true
  state.sound=false
  const boss=state.enemies.find(e=>e.boss)
  change?.(state,boss)
  await p.evaluate(g=>sessionStorage.counterplay=JSON.stringify(g),state)
  await p.reload()
  await p.waitForSelector('#boss[data-encounter]')
  await p.evaluate(()=>document.fonts.ready)
 }
 await load()
 const meter=p.locator('#boss')
 const read=()=>meter.innerText()
 assert.match(await read(),/Interrupt · D Pull/)
 assert.match(await read(),/Opening guard/)
 assert.equal(await p.locator('#mob1.counterReady').count(),1)
 const before=await read()
 await p.waitForTimeout(350)
 assert.equal(await read(),before)
 await snap('ready77')
 await p.keyboard.press('d')
 assert.match(await read(),/Exposed/)
 assert.equal(await p.locator('#mob1.counterReady').count(),0)
 await snap('exposed77')
 await load((g,e)=>{
  e.openingGuard=0
  g.fronts=[{owner:e.id,x:g.hero.x,z:g.hero.z,r:3,t:.17,max:1,type:'Overlapping blast',surface:true,mult:1.52,element:'fire'}]
  g.hero.forceCD=3.5
 })
 assert.match(await read(),/Overlapping blast · 0\.2s/)
 assert.match(await read(),/Pull 3.5s/)
 assert.doesNotMatch(await read(),/Interrupt · D/)
 for(const [width,height] of [[375,812],[320,700],[620,750],[820,390],[1024,768],[1366,820]]){
  await p.setViewportSize({width,height})
  await p.waitForTimeout(300)
  const view=await meter.evaluate(el=>{
   const r=el.getBoundingClientRect()
   const conflicts=[...document.querySelectorAll('#minimap,.playback,#spend:not([hidden]),#location,#journey')].filter(n=>{
    const b=n.getBoundingClientRect()
    return getComputedStyle(n).visibility!=='hidden'&&b.width&&Math.min(r.right,b.right)>Math.max(r.left,b.left)+1&&Math.min(r.bottom,b.bottom)>Math.max(r.top,b.top)+1
   }).map(n=>n.id||n.className)
   return {conflicts,overflow:el.scrollWidth-el.clientWidth,left:r.left,right:innerWidth-r.right}
  })
  if(width===375){
    assert((await p.locator('#minimap').boundingBox()).height<40)
    await p.locator('#minimap').click()
    await p.waitForSelector('#panel.map')
    await p.keyboard.press('Escape')
  }
  if(width===375||width===620)await snap('counter'+width)
  assert(view.left>=-1&&view.right>=-1&&view.overflow<=1&&!view.conflicts.length,width+' '+JSON.stringify(view))
 }
 await load((g,e)=>{e.kind='warden';g.manual=false})
 assert.match(await read(),/Unstoppable/)
 console.log('PASS interrupt prompt, paused cast, D interrupt, exposure, cooldown, guardian immunity, hazard and HUD spacing')
}
