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
   await p.locator('#roadmap[open] [data-close]').first().tap()
   await p.locator('#opening [data-menu=resume]').first().tap()
   await p.waitForFunction(()=>window.inkStats?.calls>0)
   await p.waitForTimeout(350)
 }
 const {outposts,discover}=await import('./src/outposts.js')
 const g=G.fresh('ranger',441)
 const site=[...outposts(surface(g)).values()][0]
 G.start(g,site.area)
 g.wild=[];g.enemies=[];g.phase='walk'
 Object.assign(g.hero,site.points[0])
 const v=discover(g,surface(g),g.atlas[g.area])
 v.met=true; v.stage=1
 g.phase='offer';g.site='village'
 await load(g)
 assert.match(await p.locator('.roadcard.offer').innerText(),/Pike[\s\S]*The missing seal[\s\S]*green wax/i)
 await p.screenshot({path:'village-offer.png'})
 await p.locator('[data-act=accept]:visible').first().tap()
 await p.waitForFunction(()=>!document.querySelector('.roadcard.offer'))
 Object.assign(g.hero,site.points[1])
 g.phase='stop';g.site='shop';g.trail=g.hero.x;g.marketVillage=v.id;g.shop=v.goods=G.villageGoods(g,v)
 await load(g)
 await p.locator('[data-act=shop]:visible').first().tap()
 await p.getByText(/Pike|Reed Basket/).first().waitFor()
 assert.match(await p.locator('body').innerText(),/stocks venom equipment/i)
 await p.screenshot({path:'village-shop.png'})
 console.log('PASS village quest, follow-up evidence, touch accept and specialty merchant')
 assert(!errs.length)
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,290),e.stack?.split('\n').slice(-2));process.exitCode=1})

