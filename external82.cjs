const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url')
;(async()=>{
 const origin=process.argv[2]||'http://127.0.0.1:43712/',live=origin.startsWith('https:')
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']})
 const {start}=await import('./active68.mjs')
 const errors=[]
 try{
 for(const [width,height,mode,difficulty,expected] of [[375,812,'chill',0,'Medium'],[1366,820,'active',1,'Hard'],[820,1024,'idle',3,'Easy'],[320,640,'',0,'Unsure']]){
   const p=await b.newPage({viewport:{width,height},hasTouch:width<900})
   p.on('pageerror',e=>errors.push(e.message))
   p.setDefaultTimeout(14000)
   if(mode){
     const g=start(441,false,mode)
     Object.assign(g,{heroName:'NeverSent',difficulty,detail:1,speed:3,activeTourSeen:true,userPaused:true,sound:false,musicLevel:0,voiceLevel:0})
     await p.addInitScript(g=>localStorage.setItem('chillquest.campaign.v3',JSON.stringify(g)),g)
   }
   const sent=[]
   p.on('request',r=>{if(r.url().endsWith('/api/playtest'))sent.push(r.postDataJSON())})
   await p.goto(origin)
   const open=p.locator('[data-menu=playtest]')
   const d=p.locator('#playtest')
   const field=k=>d.locator('[name='+k+']')
   const send=d.locator('[data-send]')
   const snaps=async name=>{if(!live)await p.screenshot({path:'../tmp/pt82'+width+name+'.png'})}
   await snaps('title')
   const before=await p.evaluate(()=>localStorage.getItem('chillquest.campaign.v3'))
   await open.click()
   await d.waitFor()
   assert.equal(await field('difficulty').inputValue(),expected)
   assert.equal((await field('mode').inputValue()).toLowerCase(),mode||'unsure')
   await send.click()
   assert.match(await d.locator('[role=status]').innerText(),/rating/)
   assert.equal(sent.length,0)
   await d.locator('[value="Too slow"]').check()
   await d.locator('[value="Smooth"]').check()
   await field('stage').selectOption({label:'Middle'})
   await field('note').fill("Testing space and 1, M. <i>text</i>")
   await snaps('note')
   assert(await d.evaluate(el=>[el,...el.querySelectorAll('header,footer,fieldset,.ptBody')].every(n=>n.scrollWidth<=n.clientWidth+1)&&el.getBoundingClientRect().bottom<=innerHeight))
   assert.equal(sent.length,0)
   if(!live&&mode){
     if(width===375){
       await p.route('**/api/playtest',async r=>{await r.fetch();await r.abort()},{times:1})
       await send.click()
       await d.getByText(/Delivery unconfirmed/).waitFor()
       assert.equal(await field('note').inputValue(),"Testing space and 1, M. <i>text</i>")
     }
     await send.click()
     await d.getByText(/Feedback received/).waitFor()
     assert.equal(sent.length,width===375?2:1)
     assert.deepEqual(sent[0],sent.at(-1))
     assert(!JSON.stringify(sent).includes('NeverSent'))
     assert.equal(sent[0].stage,'Middle')
     assert.equal(sent[0].speed,'3×')
   }
   await p.keyboard.press('Escape')
   await d.waitFor({state:'detached'})
   assert.equal(await p.evaluate(()=>localStorage.getItem('chillquest.campaign.v3')),before)
   if(mode==='active'){
     await p.locator('[data-menu=resume]').first().click()
     await p.locator('button[data-act=settings]').first().click()
     await p.locator('[data-act=playtest]').click()
     await field('note').pressSequentially('1 2 tests')
     assert.equal(await field('note').inputValue(),'1 2 tests')
     await p.keyboard.press('Escape')
     await d.waitFor({state:'detached'})
     assert(await p.locator('[data-act=playtest]').isVisible())
     console.log('PASS in-game feedback, keyboard isolation, Escape')
   }
   if(live)assert.equal(sent.length,0)
   console.log('PASS',width,mode||'first visit',expected)
   await p.close()
 }
 if(!live){
  const p=await b.newPage()
  await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
  await p.goto(pathToFileURL('dist/Chillquest.html').href)
  await p.locator('[data-menu=playtest]').click()
  assert.equal(await p.locator('[data-send]').count(),0)
  await p.locator('[name=note]').fill('Offline check')
  await p.locator('[data-copy]').click()
  assert.match(await p.locator('#playtest [readonly]').inputValue(),/Offline check/)
  console.log('PASS offline select and copy fallback')
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,750));process.exitCode=1})
