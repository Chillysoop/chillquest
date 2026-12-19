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
 v.met=true;v.stage=3
 g.phase='offer';g.site='village';g.parley='vote';g.wait=5
 await load(g)
 assert.match(await p.locator('.roadTalk').innerText(),/Staff the watch/i)
 await p.screenshot({path:'council66.png'})
 for(const [width,height] of [[390,844],[320,568],[844,390],[1024,768]]){
    await p.setViewportSize({width,height})
    await p.waitForTimeout(200)
    const bounds=await p.locator('.roadTalk').evaluate(el=>[el.scrollWidth-el.clientWidth,el.getBoundingClientRect().top,el.getBoundingClientRect().bottom])
    console.log('Village panel',width,bounds)
    assert(bounds[0]<=2&&bounds[1]>-2&&bounds[2]<=height+2)
 }
 await p.locator('.roadTalk [data-act=accept][data-id="2"]').tap()
 await p.waitForFunction(()=>!document.querySelector('.roadTalk'))
 await p.waitForFunction(()=>JSON.parse(localStorage.getItem('chillquest.campaign.v3')).roads?.[0]?.path==='trade')
 await p.locator('.navbtn[data-act=quests]').tap()
 await p.getByText(/Look for Una at the pump in Copper Nest/i).first().waitFor({timeout:7000})
 assert(!await p.getByText('Talk to Una',{exact:true}).count())
 const T=await import('./src/town.js')
 const guest=[...outposts(surface(g)).values()][1]
 G.start(g,guest.area)
 g.wild=[];g.enemies=[]
 g.roads={0:{id:0,path:'guard',step:'sent'}}
 Object.assign(g.hero,guest.points[2])
 const dst=discover(g,surface(g),g.atlas[g.area])
 assert(dst)
 g.phase='offer';g.site='village';g.parley='guest';g.wait=5
 await load(g)
 assert.match(await p.locator('.roadTalk').innerText(),/ferry clerk/i)
 await p.screenshot({path:'witness66.png'})
 await p.locator('.roadTalk [data-act=accept]').tap()
 await p.waitForFunction(()=>!document.querySelector('.roadTalk'))
 await p.locator('.navbtn[data-act=quests]').tap()
 await p.getByRole('button',{name:/Defeat The Ferry Clerk/i}).first().waitFor({timeout:7000})
 g.phase='walk';delete g.parley;g.site=null;g.roads[0]={id:0,path:'trade',step:'settled'}
 g.settlements.hearthmere.unlocked=true
 assert(T.requestTown(g,null,'hearthmere'))
 assert(T.walkTown(g,'shop'))
 for(let i=0;i<4000&&g.town.open!=='shop';i++)G.step(g,.025)
 assert.equal(g.town.open,'shop')
 await load(g)
 const lift=p.locator('[data-act=roadGift][data-id="2"]:visible')
 await lift.waitFor({timeout:8500})
 assert.match(await p.locator('body').innerText(),/Postmaster’s clasp/i)
 await p.screenshot({path:'market66.png'})
 await lift.tap()
 await p.waitForFunction(()=>!document.querySelector('[data-act=roadGift]'))
 assert.match(await p.locator('body').innerText(),/lift is running/i)
 assert.equal(JSON.parse(await p.evaluate(()=>localStorage.getItem('chillquest.campaign.v3'))).roads[0].thanks,'tools')
 console.log('PASS vote, 4 sizes, witness offer, regional imports and saved freight lift')
 assert(!errs.length)
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,290),e.stack?.split('\n').slice(-2));process.exitCode=1})

