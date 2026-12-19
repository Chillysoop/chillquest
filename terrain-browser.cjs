const {chromium,webkit}=require('playwright-core')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const G=await import('./src/game.js')
 const {stonesFor}=await import('./src/carving-sites.js')
 const {surface}=await import('./src/atlas.js')
 const {section}=await import('./src/road.js')
 const url=process.env.VALLEY_URL||pathToFileURL(process.cwd()+'/dist/Chillquest.html').href
 const wk=process.argv.includes('--webkit')
 const b=wk?await webkit.launch({headless:true}):await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']})
 const errs=[]
 try{
 const p=await b.newPage({viewport:{width:1024,height:768},hasTouch:true,isMobile:true,deviceScaleFactor:1.5})
 p.setDefaultTimeout(45000)
 p.on('pageerror',e=>{console.log('Error',e.message.slice(0,145));errs.push(e)})
 await p.addInitScript(()=>{
    if(sessionStorage.qa){
      localStorage.clear()
      localStorage.setItem('chillquest.campaign.v3',sessionStorage.qa)
    }
 })
 await p.goto(url)
 const load=async data=>{
   data.userPaused=true
   data.sound=false
   data.musicLevel=0
   await p.evaluate(d=>sessionStorage.qa=JSON.stringify(d),data)
   await p.reload()
   if(await p.locator('#roadmap[open]').count())await p.locator('#roadmap[open] [data-close]').first().tap()
   await p.locator('#opening [data-menu=resume]').first().tap()
   await p.waitForFunction(()=>window.inkStats?.calls>0)
   await p.waitForTimeout(350)
 }
 p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(-600));errs.push(m.text())}})
 if(!wk&&!process.argv.includes('--touch')){
   const {overlooks,survey}=await import('./src/lookouts.js')
   for(let j=0;j<(process.argv.includes('--map')?1:6);j++){
     const g=G.fresh(['ranger','reaver','arcanist','vanguard'][j%4],441)
     if(j>=3){g.phase='win';G.advance(g)}
     const m=surface(g)
     const a=overlooks(m).sites[j%3*3]
     G.start(g,a.area)
     g.wild=[];g.enemies=[]
     g.hero.x=a.x;g.hero.z=a.z
     g.seconds=68
     survey(g,m,g.atlas[g.area])
     if(j===0){g.hero.x+=2;g.policy=1;g.phase='walk'}
     await load(g)
     await p.screenshot({path:'nature68-'+j+'.png',scale:'css'})
     if(j===0){
       await p.locator('#minimap').tap()
       await p.locator('.vistaNotes summary').tap({timeout:6000})
       await p.locator('.vistaNotes article').first().scrollIntoViewIfNeeded()
       await p.screenshot({path:'notes68.png',scale:'css'})
       assert.equal(await p.locator('.vistaNotes article').count(),1)
       await p.locator('[data-act=lookoutPin]').first().tap({timeout:5000})
       await p.waitForFunction(()=>JSON.parse(localStorage.getItem('chillquest.campaign.v3')).explore.pin,null,{timeout:6000})
       const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('chillquest.campaign.v3')))
       assert.equal(saved.explore.pin.x,a.x)
       assert.equal(saved.explore.pin.z,a.z)
       console.log('PASS map visit on restored discovery')
     }
     console.log('Scene',j,a.variant,a.x-a.lot.x,a.z-a.lot.z,await p.evaluate(()=>window.inkStats.calls))
   }
 }
 if(process.argv.includes('--map')){assert.equal(errs.length,0);return}
 const f=G.fresh('vanguard',71)
 f.wild=[];f.enemies=[]
 f.phase='walk'
 f.gather=null
 const points=[]
 for(const detail of [0,1,2]){
   f.detail=detail
   await load(f)
   const box=await p.locator('#land').boundingBox()
   await p.touchscreen.tap(Math.round(box.x+box.width/2+58),Math.round(box.y+box.height/2+18))
   const g=await p.evaluate(()=>JSON.parse(localStorage.getItem('chillquest.campaign.v3')))
   assert(g.explore.order,'No order after tap')
   points.push(g.explore.order)
   await p.locator('button[data-act=settings]').first().tap()
   const perf=p.getByText('Device performance',{exact:true})
   await perf.tap()
   const reading=await perf.locator('..').locator('p').first().innerText()
   assert.match(reading,/Touch release to command/)
   console.log('Settings',detail,reading)
   await p.screenshot({path:'reading64-'+detail+'.png'})
 }
 for(const q of points)assert(Math.hypot(q.x-points[0].x,q.z-points[0].z)<.001)
 console.log('PASS touch order across three qualities',points[0])
 if(!wk&&!process.argv.includes('--touch')){
   const d=JSON.parse(fs.readFileSync('crowd64.json','utf8'))
   for(const detail of [0,1,2]){
     d.detail=detail
     await load(d)
     console.log('Crowd',detail,JSON.stringify(await p.evaluate(()=>window.inkStats)))
     await p.screenshot({path:'stress64-'+detail+'.png'})
   }
 }
 assert(!errs.length)
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,290),e.stack?.split('\n').slice(-2));process.exitCode=1})

