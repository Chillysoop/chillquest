const assert=require('node:assert/strict')
module.exports=async(p,snap)=>{
 const {leave,start}=await import('./guidance67.mjs')
 const T=await import('./src/town.js')
 const S=await import('./src/scout.js')
 const k='chillquest.campaign.v3'
 const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k)
 await p.addInitScript(k=>{if(sessionStorage.fixture){localStorage.setItem(k,sessionStorage.fixture);delete sessionStorage.fixture}},k)
 const set=async g=>{await p.evaluate(g=>sessionStorage.fixture=JSON.stringify(g),g);await p.reload();await p.waitForTimeout(450)}
 const g=leave();g.level=6;g.points=5;g.wild=[];g.speed=.5;S.placePin(g,null);S.travelStyle(g,1)
 await set(g)
 await p.locator('#spend summary').click()
 await p.waitForTimeout(220)
 const unchanged=async()=>{const s=await state();assert.equal(s.policy,1);assert(!s.explore.pin&&!s.explore.order)}
 await unchanged()
 assert(await p.locator('#spend details').evaluate(d=>d.open))
 const checked=await p.evaluate(()=>{
  const targets=[...document.querySelectorAll('#overlay *')].filter(el=>el.getClientRects().length)
  // Context clicks share the ground order handler, without triggering the controls themselves.
  for(const el of targets)el.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:580,clientY:380}))
  return targets.length
 })
 await unchanged()
 await p.locator('#spend summary').click()
 await p.locator('#minimap canvas').click()
 await p.keyboard.press('Escape')
 await unchanged()
 console.log('PASS HUD chip, minimap and',checked,'visible overlay targets')
 await p.locator('#logo').click()
 await p.locator('#opening [data-menu=resume]').first().click()
 assert.equal(await p.evaluate(()=>document.activeElement.id),'world')
 await p.keyboard.down('Space');await p.keyboard.down('Space');await p.keyboard.up('Space')
 assert(!await p.locator('#opening').isVisible());assert((await state()).userPaused)
 await p.locator('#logo').focus();await p.keyboard.press('Space')
 assert(!await p.locator('#opening').isVisible());assert(!(await state()).userPaused)
 console.log('PASS Continue focus, Space toggles once and never activates focused main menu button')
 await p.setViewportSize({width:375,height:812})
 await set(g)
 const boxes=()=>p.evaluate(()=>Object.fromEntries(['.profile','.zone','#stage','#location','#journey','#minimap','#roam','#spend','.playback'].map(s=>{const {x,y,width,height}=document.querySelector(s).getBoundingClientRect();return [s,[x,y,width,height].map(Math.round)]})))
 for(const [width,height] of [[320,680],[390,844],[375,812]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(320)
  const b=await boxes(),z=b['.zone']
  assert(z[3]>0 && (await p.locator('#bearing').innerText()).match(/\d+ m [NSEW]+/))
  for(const id of ['.profile','.playback','#minimap','#roam','#spend']){
    const a=b[id]
    assert(a[1]+a[3]<=z[1] || a[1]>=z[1]+z[3],JSON.stringify([width,id,b]))
  }
  for(const id of ['#stage','#location','#journey']){
    const a=b[id];assert(a[1]>=z[1]&&a[1]+a[3]<=z[1]+z[3]+1)
  }
  console.log('PASS header',width,'clearance',b['#minimap'][1]-z[1]-z[3])
 }
 await snap('hud67phone')
 const cdp=await p.context().newCDPSession(p)
 await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1})
 const tap=async(x,y)=>{
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
   await p.waitForTimeout(380)
 }
 const chip=await p.locator('#spend summary').boundingBox()
 await tap(chip.x+14,chip.y+13)
 await unchanged()
 assert(await p.locator('#spend details').evaluate(d=>d.open))
 await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:false})
 await p.setViewportSize({width:1366,height:820})
 const t=start();t.firstLight.departed=true;delete t.town.prologue;t.town.open=null;t.town.invite=null;t.userPaused=true
 await set(t);await snap('hud67town')
 const sign=p.locator('#townSigns [data-place=localJob]')
 const target=await sign.locator('i').boundingBox()
 const x=target.x+target.width+13,y=target.y+target.height*.45
 assert(await p.evaluate(({x,y})=>['land','float','world'].includes(document.elementFromPoint(x,y).id),{x,y}))
 const effect=async()=>{const s=await state();return [s.policy,s.town.target,s.town.at,s.town.open,s.town.order,s.userPaused]}
 await p.mouse.click(x,y);await p.waitForTimeout(280)
 const model=await effect()
 await set(t);await sign.click();await p.waitForTimeout(280)
 assert.deepEqual(model,await effect())
 assert(!model[5]&&model[0]===1)
 console.log('PASS world-space model click outside original hit area matches sign',model)
 await set(t)
 await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1})
 await tap(x,y)
 assert.deepEqual(await effect(),model)
 await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:false})
 console.log('PASS touch tap on upgrade chip and NPC model')
 await set(g)
 await p.mouse.click(660,455,{button:'right'})
 assert.equal((await state()).policy,3)
 console.log('PASS deliberate ground order')
}