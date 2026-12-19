const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const {start}=await import('./active68.mjs')
 const g=start(441,false,'idle')
 Object.assign(g,{activeTourSeen:true,speed:3,userPaused:false,musicLevel:0,voiceLevel:0,sound:false});g.voyage.seen=4
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:820,height:1024},hasTouch:true,isMobile:true})
 const key='chillquest.campaign.v3',errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(([key,g])=>{
 if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(g))
 window.frames73=0
 const tick=()=>{frames73++;requestAnimationFrame(tick)};requestAnimationFrame(tick)
 },[key,g])
 await p.goto(process.argv[2]||require('url').pathToFileURL('dist/Chillquest.html').href)
 await p.locator('#opening [data-menu=resume]').first().tap()
 await p.waitForFunction(()=>window.inkStats?.calls)
 const results=[]
 for(let i=0;i<12;i++){
  if(i%4===0){const [width,height]=[[820,1024],[375,812],[1366,820]][i/4];await p.setViewportSize({width,height})}
  await p.waitForTimeout(10000)
  const sample=await p.evaluate(k=>{
    const raw=localStorage.getItem(k),s=JSON.parse(raw)
    return [innerWidth,Math.round(s.seconds+s.townSeconds),s.kills,inkStats.profile,inkStats.geometries,inkStats.textures,inkStats.programs,inkStats.calls,frames73,raw.length]
  },key)
  console.log(sample.join(' '));results.push(sample)
  if(i%4===2){
   await p.locator('#pause').tap()
   const t=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).seconds,key)
   const a=await p.locator('#status > [data-act=pause]').boundingBox()
   for(const id of ['#combat','#auto','#roam','#minimap']){
    const b=await p.locator(id).boundingBox()
    assert(!b || a.x+a.width<=b.x || a.y+a.height<=b.y || a.x>=b.x+b.width || a.y>=b.y+b.height, id+' overlap')
   }
   await p.screenshot({path:'soak73-'+sample[0]+'.png'})
   await p.locator('#status > [data-act=pause]').tap()
   const after=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
   assert(!after.userPaused&&after.seconds===t)
  }
 }
 assert(results.at(-1)[1]>results[0][1]+20)
 assert(results.at(-1)[2]>0)
 await p.locator('#logo').tap()
 await p.reload()
 await p.locator('#opening [data-menu=resume]').first().tap()
 await p.waitForFunction(()=>window.inkStats?.calls)
 assert.deepEqual(errors,[])
 console.log('PASS 3x Idle, resize, touch pause and resume at 3 widths, reload, no page errors')
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,650));process.exitCode=1})
