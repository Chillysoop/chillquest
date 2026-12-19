const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
 const G=await import('./src/game.js'),{modes}=await import('./src/participation.js')
 const g=G.resumeCampaign(JSON.parse(fs.readFileSync(process.argv[2])))
 G.participate(g,'active',modes.active.settings)
 Object.assign(g,{activeTourSeen:true,userPaused:true,musicLevel:0,voiceLevel:0,sound:false})
 const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1366,height:820}})
 const key='chillquest.campaign.v3',errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(([k,g])=>{
 localStorage.setItem(k,JSON.stringify(g))
 window.writes=0
 const orig=Storage.prototype.setItem
 Storage.prototype.setItem=function(key,v){if(key===k)writes++;return orig.apply(this,arguments)}
 },[key,g])
 await p.goto(require('url').pathToFileURL(process.argv[3]||'dist/Chillquest.html').href)
 await p.locator('#opening [data-menu=resume]').first().click()
 await p.waitForFunction(()=>window.inkStats?.calls)
 const metrics=await p.evaluate(k=>{
 const world=document.querySelector('#land')
 const send=x=>world.dispatchEvent(new MouseEvent('contextmenu',{clientX:x,clientY:455,button:2,bubbles:true,cancelable:true}))
 const series=[]
 const run=()=>{const start=performance.now();for(let i=0;i<24;i++)send(561+i*9);return Math.round(performance.now()-start)}
 for(let i=0;i<3;i++){writes=0;const ms=run();series.push({writes,ms})}
 const get=()=>JSON.parse(localStorage.getItem(k)).explore.order
 window.dispatchEvent(new Event('pagehide'))
 const latest=get()
 send(561);window.dispatchEvent(new Event('pagehide'))
 return {series,latest,first:get(),bytes:localStorage.getItem(k).length}
 },key)
 console.log(JSON.stringify(metrics))
 assert(metrics.latest&&metrics.first&&metrics.latest.x!==metrics.first.x)
 assert.deepEqual(errors,[])
 assert(metrics.series.every(s=>s.writes<6))
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,480));process.exitCode=1})
