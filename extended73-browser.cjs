const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']})
try{
 const {start}=await import('./active68.mjs')
 const g=start(441,false,'active')
 Object.assign(g,{activeTourSeen:true,userPaused:true,musicLevel:0,voiceLevel:0,sound:false,speed:1});g.voyage.seen=4
 const ctx=await b.newContext(),key='chillquest.campaign.v3',uri='http://localhost:41773/',errors=[]
 await ctx.route(uri,r=>r.fulfill({path:process.argv[2]||'dist/Chillquest.html',contentType:'text/html; charset=utf-8'}))
 await ctx.addInitScript(()=>{window.writes=0;const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='chillquest.campaign.v3')writes++;return set.apply(this,arguments)}})
 async function open(first){
  const p=await ctx.newPage()
  p.setDefaultTimeout(10000)
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(uri)
  if(first){await p.evaluate(([k,g])=>localStorage.setItem(k,JSON.stringify(g)),[key,g]);await p.reload()}
  await p.locator('#opening [data-menu=resume]').first().click()
  await p.waitForFunction(()=>window.inkStats?.calls)
  return p
 }
 const a=await open(true),c=await open()
 const raw=()=>c.evaluate(k=>localStorage.getItem(k),key)
 const hide=()=>a.evaluate(()=>window.dispatchEvent(new Event('pagehide')))
 await c.locator('[data-act=speed][data-id="3"]').click()
 const current=await raw();assert.equal(JSON.parse(current).speed,3)
 await hide()
 console.log('After older tab closed, expected speed 3, got',JSON.parse(await raw()).speed)
 assert((await raw())===current,'Older tab overwrote active campaign')
 const dialog=a.locator('#staleSave[open]')
 await dialog.waitFor()
 const downloaded=a.waitForEvent('download')
 await dialog.locator('button').first().click()
 const {unpackCampaign}=await import('./src/backup.js')
 const old=unpackCampaign(fs.readFileSync(await (await downloaded).path(),'utf8'))
 assert.equal(old.speed,1)
 await dialog.locator('button').last().click()
 await a.locator('#opening [data-menu=resume]').first().click()
 await a.evaluate(k=>localStorage.removeItem(k+'.2'),key)
 assert(!await dialog.isVisible())
 const count=await a.evaluate(()=>{writes=0;Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('pagehide'));return writes})
 assert.equal(count,1)
 await c.evaluate(k=>localStorage.removeItem(k),key)
 await hide();assert.equal(await raw(),null)
 await dialog.waitFor()
 assert.deepEqual(errors,[])
 console.log('PASS shared campaign conflict, export, resume, hidden write count, deletion')
}finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,650));process.exitCode=1})
