const assert=require('node:assert/strict')
module.exports=async(p,snap)=>{
 p.setDefaultTimeout(12000)
 const G=await import('./src/game.js'),{start,fight}=await import('./active68.mjs')
 const g=start(441,false,'chill')
 g.level=9;g.high=2;g.passives=[5,6,7,8]
 g.traits=[0,-1,-1,-1]
 g.gear[1].stats.focus=4
 g.gear[0].stats.speed=2
 g.slots=[0,1]
 g.build[1]={known:true,path:1,leaf:1,rank:0}
 g.points=5
 const item=G.item(g,0,3,5)
 item.requires=null
 item.stats={atk:31,speed:16,crit:10,fire:35,storm:24}
 g.bag.unshift(item)
 G.recalc(g)
 const logs=[]
 p.on('console',msg=>{if(msg.text().startsWith('[Chillquest]'))logs.push(msg.text())})
 await p.addInitScript(()=>{if(sessionStorage.a84){localStorage.setItem('chillquest.campaign.v3',sessionStorage.a84);delete sessionStorage.a84}})
 async function set(g,debug=false){
   g.userPaused=!debug;g.sound=false;g.musicLevel=0;g.voiceLevel=0;g.activeTourSeen=true
   await p.evaluate(g=>sessionStorage.a84=JSON.stringify(g),g)
   if(debug)await p.goto(p.url().split('?')[0]+'?debug=1')
   else await p.reload()
   await p.waitForTimeout(700)
 }
 await set(g)
 const l=s=>p.locator(s),key=k=>p.keyboard.press(k)
 const click=(a,i)=>l('button:not([inert] *)[data-act="'+a+'"]'+(i!=null?'[data-id="'+i+'"]':'')+':visible').first().click()
 const tip=l('#tip')
 await l('#skillRow .skill1').hover()
 await tip.waitFor()
 assert.match(await tip.innerText(),/Cooldown 6.15s.*Focus 4%.*Conduct/s)
 await snap('../tmp/bar84')
 await key('t');await click('inspect',1)
 assert.match(await l('#panel .skillFocus').innerText(),/Cooldown 6.15s.*Focus 4%.*Conduct/s)
 assert.match(await l('#panel .training').innerText(),/3 of 8/)
 await snap('../tmp/tree84')
 await key('Escape');await key('i');await click('select',0)
 const card=l('#panel .detail').filter({has:l('.itemStats')}).first()
 assert.equal((await card.locator('.itemStats').innerText()).split(' · ').length,3)
 assert(await card.locator('.fitAdvice').isVisible())
 assert(!await card.locator('.gearInfo').isVisible())
 await snap('../tmp/item84')
 await card.locator('.itemFold summary').click()
 assert(await card.locator('.gearInfo').isVisible())
 await click('sheet')
 const speed=l('.statExplain').filter({hasText:'Haste'}).first()
 await speed.locator('summary').hover()
 assert.match(await tip.innerText(),/Gear \+6%.*Traits −6%.*= 0%/s)
 await snap('../tmp/stat84')
 assert.equal(await l('.statExplain').count(),22)
 await p.setViewportSize({width:375,height:812})
 await speed.locator('summary').click()
 assert(await speed.locator('small').isVisible())
 await snap('../tmp/statPhone84')
 await key('Escape');await key('Escape')
 await click('settings');await click('playStyle')
 await l('[data-setting=trade]').selectOption('4')
 await l('[data-menu=begin]').click()
 assert(await p.evaluate(()=>JSON.parse(localStorage.getItem('chillquest.campaign.v3')).pauses.skipMerchants))
 assert.equal(logs.length,0)
 console.log('PASS skill timer, stat breakdown, cap, compact late-game comparison, merchant setting')
 const f=fight()
 G.setManual(f,false)
 f.level=9;f.passives=[5,6,7,8];f.gear[2].stats.crit=100
 f.gear[1].stats.focus=4;G.recalc(f)
 await p.setViewportSize({width:1440,height:900})
 await set(f,true)
 await p.waitForFunction(()=>document.querySelector('#skillRow .skill1 b')?.textContent)
 await p.waitForTimeout(1400)
 await l('#skillRow .skill1').hover()
 await p.waitForFunction(()=>document.querySelector('#tip.show')?.textContent.includes('s Conduct = '))
 assert(logs.length>0)
 console.log('PASS live timer refund and debug opt-in')
}
