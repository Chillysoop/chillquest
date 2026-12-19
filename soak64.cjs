const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const G=await import('./src/game.js')
 const g=G.fresh('ranger',71)
 G.setIdle(g,true)
 g.musicLevel=1;g.sound=true;g.speed=3
 const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true,isMobile:true,deviceScaleFactor:1.5})
  const errors=[],clips=[]
  p.on('pageerror',e=>errors.push(e.message.slice(0,110)))
  p.on('response',r=>{if(r.url().includes('/clips/'))clips.push(r.status())})
  await p.addInitScript(g=>{
    localStorage.setItem('chillquest.campaign.v3',JSON.stringify(g))
    window.lengths=[]
    const start=AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start=function(...args){lengths.push(this.buffer.duration);return start.apply(this,args)}
  },g)
  await p.goto(process.argv[2])
  await p.locator('#roadmap[open] [data-close]').first().tap()
  await p.locator('#opening [data-menu=resume]').first().tap()
  await p.waitForFunction(()=>window.inkStats?.calls)
  for(let i=0;i<7;i++){
    await p.waitForTimeout(10000)
    console.log(i,await p.evaluate(()=>{const g=JSON.parse(localStorage.getItem('chillquest.campaign.v3'));return [g.phase,Math.round(g.seconds+g.townSeconds),g.kills,inkStats.profile,inkStats.geometries,inkStats.textures,lengths.filter(s=>s>60).length].join(' ')}))
  }
  assert(clips.length&&clips.every(x=>x===200))
  assert(await p.evaluate(()=>lengths.some(t=>t>60)))
  assert(!errors.length,errors.join())
  await p.locator('#bank [data-act=settings]').first().tap()
  await p.getByText('Device performance',{exact:true}).tap()
  console.log((await p.locator('.guideTopic[open]').first().innerText()).slice(0,195))
  console.log('PASS',clips.length,'hosted music requests, no page errors')
 }finally{await browser.close()}
})().catch(e=>{console.log(e.message.slice(0,155));process.exitCode=1})
