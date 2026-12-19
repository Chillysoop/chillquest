const assert=require('node:assert/strict')
module.exports=async(p,snap)=>{
 const {start,desk}=await import('./active68.mjs')
 const game=start(441,false)
 game.phase='offer';game.site='quest';game.quests[0]='offered';game.wait=8
 game.rumors={0:true};game.activeTourSeen=true
 await p.addInitScript(()=>{if(sessionStorage.paperTest){localStorage.setItem('chillquest.campaign.v3',sessionStorage.paperTest);delete sessionStorage.paperTest}})
 const set=async g=>{
   g.sound=false;g.musicLevel=0;g.voiceLevel=0
   await p.evaluate(g=>sessionStorage.paperTest=JSON.stringify(g),g)
   await p.reload()
 }
 const check=async (sel,screen)=>{
  const cards=p.locator(sel)
  await cards.first().waitFor({timeout:15000})
  for (const width of [320,375,820,1366]){
   await p.setViewportSize({width,height:width<600?812:870})
   await p.waitForTimeout(180)
   const findings=await cards.evaluateAll(async els=>Promise.all(els.map(async el=>{
    const s=getComputedStyle(el),seal=getComputedStyle(el,'::after')
    const img=new Image();img.src=seal.backgroundImage.slice(5,-2)
    await img.decode()
    return [s.backgroundImage.includes('image/webp'),seal.pointerEvents,img.naturalWidth>0,el.scrollWidth<=el.clientWidth+1]
   })))
   for(const result of findings)assert.deepEqual(result,[true,'none',true,true],screen+' '+width+' '+result)
   if(width===375||width===1366)await snap(screen+width)
  }
  console.log('PASS texture, seal, input and width',screen,await cards.count())
 }
 await set(game)
 await check('#status .questPaper','fieldPaper')
 await p.locator('#status [data-act=accept]').click()
 await p.keyboard.press('q')
 await check('#panel .voyageCard.questPaper,#panel .detail.on.questPaper','logPaper')
 assert(await p.locator('#panel .detail.on.questPaper').count()>0)
 await p.locator('#panel .questContext summary').first().click()
 assert(await p.locator('#panel .questContext[open]').count()>0)
 await p.keyboard.press('Escape')
 const d=desk()
 d.town.open='localJob'
 await set(d)
 await check('#panel .localStories .questPaper','townPaper')
 await p.locator('#panel [data-act=takeJob]').first().click()
 await p.locator('#panel [data-act=setOutJob]').first().waitFor()
 console.log('PASS quest acceptance and journal details')
}
