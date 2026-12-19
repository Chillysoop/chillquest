const assert=require('node:assert/strict')
module.exports=async(p,snap)=>{
 const G=await import('./src/game.js')
 const T=await import('./src/town.js')
 const {site}=await import('./src/atlas.js')
 const {storePage}=await import('./src/bank-story.js')
 const {entrance}=await import('./entrance-fixture.mjs')
 p.setDefaultTimeout(16000)
 await p.addInitScript(()=>{
   if(!sessionStorage.v46)return
   localStorage.clear()
   localStorage.setItem('chillquest.campaign.v3',sessionStorage.v46)
 })
 const load=async(g,paused=true)=>{
   g.userPaused=paused
   g.sound=false
   await p.evaluate(data=>sessionStorage.v46=JSON.stringify(data),g)
   await p.reload({timeout:40000})
   await p.waitForFunction(()=>window.inkStats?.calls)
 }
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('chillquest.campaign.v3')))
 let g=G.fresh('ranger',441)
 g.quests[0]='done'
 const gate=site(g,'settlement')
 Object.assign(g.hero,{x:gate.x,z:gate.z})
 assert(T.unlock(g)&&T.requestTown(g,{what:'discovery'}))
 T.walkToCounter(g,'localJob')
 for(let i=0;i<1800&&g.town?.at!=='localJob';i++)G.step(g,.025)
 g.town.open='localJob'
 await load(g)
 const card=p.locator('.guestCard')
 await card.waitFor()
 await snap('guest63')
 await card.locator('button').first().click()
 assert.match(await card.innerText(),/feather/)
 assert.equal((await saved()).marketStories.Pip,0)
 await p.keyboard.press('Escape')
 await snap('visit63')
 console.log('PASS optional market conversation and save')
 g=G.fresh('ranger',442)
 g.phase='win';G.advance(g)
 await load(g,false)
 await p.locator('#crossing[open] .film4').waitFor()
 await snap('firstbank63')
 await p.locator('#crossing [data-finish]').click()
 assert((await saved()).bankScenes[0])
 console.log('PASS Chapter II entry')
 for(let i=0;i<4;i++){
   if(i===1)g.quests[0]='done'
   if(i===2)g.quests[5]='done'
   if(i===3)g.phase='win'
   assert(storePage(g,i))
 }
 g.phase='walk'
 await load(g)
 await p.keyboard.press('q')
 await p.locator('#panel details.voyageArchive').first().locator('summary').click()
 for(let i=4;i<8;i++){
    await p.locator('[data-act=replayScene][data-id="'+i+'"]').click()
    await p.locator('#crossing[open] .film'+i).waitFor()
    await snap('film63-'+i)
    await p.locator('#crossing [data-finish]').click()
 }
 await p.keyboard.press('Escape')
 console.log('PASS replay all four scenes')
 await p.locator('[data-act=settings]').first().click()
 await p.locator('#panel [data-act=detail]').click()
 assert.equal(await p.locator('#panel [data-act=detail]').innerText(),'Low')
 await p.keyboard.press('Escape')
 await p.waitForFunction(()=>document.querySelector('#land').width*document.querySelector('#land').height<=782000)
 assert.equal((await saved()).detail,1)
 console.log('PASS low detail setting and persisted selection')
 for(const i of [2,5]){
   G.start(g,i)
   g.wild=[]
   entrance(g,'dungeon')
   G.door(g,true)
   for(let j=0;j<900&&g.phase!=='offer';j++)G.step(g,.025)
   await load(g)
   assert.match(await p.locator('.taleCard').innerText(),i===2?/Orris/:/Jun/)
   await snap('story63-'+i)
   g=G.fresh('vanguard',551)
   g.phase='win'
   G.advance(g)
 }
 console.log('PASS both guide encounters')
}
