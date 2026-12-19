const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const sharp=require('sharp')
;(async()=>{
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']})
try{
for(const [width,hasTouch,kind] of [[375,true,'reaver'],[1366,false,'vanguard']]){
 const p=await browser.newPage({viewport:{width,height:812},hasTouch})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.argv[2]||'http://127.0.0.1:43709/')
 const hit=(a,n)=>p.locator('#opening [data-menu="'+a+'"]'+(n?'[data-value="'+n+'"]':'')).first().click()
 await hit('new');await hit('chooseClass',kind);await hit('confirmLook');await hit('mode','active')
 await p.locator('#worldSeed').fill('57')
 await hit('begin')
 await p.locator('.approachCard').waitFor()
 await p.waitForTimeout(5000)
 const file=await p.screenshot({path:'target79-'+width+'.png'})
 const buf=await sharp(file).removeAlpha().raw().toBuffer()
 let longest=0,px,py
 // Direct hit on the rendered foe beneath the red health bar.
 for(let y=214;y<495;y++){
   let len=0
   for(let x=0;x<width;x++){
     const i=(y*width+x)*3
     if(buf[i]>200&&buf[i+1]>60&&buf[i+1]<145&&Math.abs(buf[i+1]-buf[i+2])<16)len++
     else len=0
     if(len>longest){longest=len;px=x-len/2;py=y+33}
   }
 }
 assert(longest>14,'enemy health bar missing')
 console.log('target at',width,px,py,longest)
 if(hasTouch)await p.touchscreen.tap(px,py)
 else await p.mouse.click(px,py)
 await p.locator('.approachCard strong').filter({hasText:'Target selected'}).waitFor({timeout:5500})
 const key='chillquest.campaign.v3'
 const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
 const g=await state()
 assert(g.targetId===g.enemies[0].id && g.hero.hp===g.hero.max)
 await p.locator('.roadLoot').waitFor({timeout:30000})
 const arrived=await state()
 assert.equal(arrived.kills,1)
 assert(arrived.manual && !arrived.town && arrived.firstLight.entry.compare)
 assert.deepEqual(errors,[])
 console.log('PASS',width,hasTouch?'touch':'mouse','direct model selection and automatic repeated attacks')
 await p.close()
}
}finally{await browser.close()}
})()
