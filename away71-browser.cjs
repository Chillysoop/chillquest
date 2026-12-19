const assert=require('node:assert/strict')
module.exports=async(p,snap)=>{
 p.setDefaultTimeout(65000)
 const {start}=await import('./active68.mjs')
 const G=await import('./src/game.js')
 const key='chillquest.campaign.v3'
 const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
 await p.addInitScript(k=>{if(sessionStorage.case71){localStorage.setItem(k,sessionStorage.case71);delete sessionStorage.case71}},key)
 const set=async(g,pause=false)=>{
   Object.assign(g,{sound:false,musicLevel:0,voiceLevel:0,userPaused:pause,activeTourSeen:true})
   g.voyage.seen=4
   await p.evaluate(g=>sessionStorage.case71=JSON.stringify(g),g)
   await p.reload();await p.waitForTimeout(550)
 }
 const loc=s=>p.locator(s)
 const click=a=>loc('#panel button[data-act="'+a+'"]:visible').first().click()
 const hide=ms=>p.evaluate(ms=>{
   const now=Date.now
   Object.defineProperty(document,'hidden',{configurable:true,value:true})
   Date.now=()=>now()-ms
   document.dispatchEvent(new Event('visibilitychange'))
   Date.now=now
   delete document.hidden
   document.dispatchEvent(new Event('visibilitychange'))
 },ms)
 const summary=loc('#panel.away .awayTotals')
 for(const mode of ['active','chill','idle']){
   await set(start(441,false,mode),mode==='idle')
   await hide(45000)
   await p.waitForTimeout(300)
   assert(!await loc('#panel.away').isVisible())
 }
 console.log('PASS no hidden progress in Active, Chill or paused Idle')
 await set(start(441,false,'idle'))
 assert.match(await loc('#auto').innerText(),/30 min/)
 await snap('switch71')
 await hide(300000)
 await summary.waitFor()
 let data=await state()
 console.log('Review',data.awayReview)
 assert.equal(data.awayReview.seconds,300)
 assert(data.awayReview.equipped.length)
 await loc('.awayGear summary').click()
 assert.equal(await loc('.awayGear li').count(),data.awayReview.equipped.length)
 await snap('away80')
 await p.setViewportSize({width:320,height:680})
 assert(await loc('#panel.away .inner').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 await snap('narrow80')
 await loc('.awayGear summary').click()
 await p.setViewportSize({width:375,height:812})
 await snap('phone71')
 assert(await loc('#panel.away .inner').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 await p.reload()
 await summary.waitFor()
 assert.deepEqual((await state()).awayReview,data.awayReview)
 if(!data.awayReview.picks.length){
   const it=data.gear.find(x=>!x.empty)
   data.bag.unshift({...it,id:++data.seq,locked:false})
   data.awayReview.picks=[data.seq]
   await set(data);await summary.waitFor()
 }
 const id=data.awayReview.picks[0],locked=g=>g.bag.concat(g.overflow,g.storage).find(x=>x.id===id)?.locked
 // Repeat with a spare that Idle deposited at the chest.
 for(const pack of [data.bag,data.overflow]){
   const i=pack.findIndex(it=>it.id===id)
   if(i>=0)data.storage.push(pack.splice(i,1)[0])
 }
 await set(data);await summary.waitFor()
 assert.match(await loc('.awayBody article').first().innerText(),/Town chest/)
 await click('awayLock')
 assert(locked(await state()))
 await click('awayOff')
 const done=await state()
 assert(!done.idle&&!done.awayReview&&locked(done))
 console.log('PASS persisted return summary, narrow layout, lock and take over')
 await p.setViewportSize({width:1366,height:820})
 let win=start(441,false,'chill')
 win.cycle=1;G.start(win,8);win.atlas[8].guardian=true
 win.phase='win';win.homeId='hearthmere';win.settlements.hearthmere.unlocked=true;win.runId='qa-71'
 await set(win,true)
 let after=await state()
 assert(after.postgame && after.phase!=='win')
 const guild=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('chillquest.heroes.v1')))
 const winners=(await guild()).filter(x=>x.id===win.runId)
 assert.equal(winners.length,1)
 await p.reload();await p.waitForTimeout(400)
 assert(!await loc('#panel.result').isVisible())
 assert.equal((await state()).postgame.id,win.runId)
 await snap('continued71')
 win.awayReview={seconds:152,levels:1,kills:11,gold:27,picks:[],stop:'complete'}
 await set(win)
 await summary.waitFor()
 await click('awayDone')
 await loc('#panel.result').waitFor()
 await click('adventure')
 assert((await state()).postgame)
 assert.deepEqual((await guild()).filter(x=>x.id===win.runId),winners)
 console.log('PASS legacy Continue, reload, completed review, Keep adventuring and stable Guild')
}
