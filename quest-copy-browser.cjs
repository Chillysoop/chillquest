const assert=require('node:assert/strict')
module.exports=async(p,snap)=>{
  const G=await import('./src/game.js')
  const {quests}=await import('./src/quests.js')
  const {keepers}=await import('./src/treasures.js')
  const {beginVoyage}=await import('./src/voyage.js')
  const g=G.fresh('vanguard',441)
  beginVoyage(g,false)
  g.phase='offer'
  g.site='quest'
  g.quests[0]='offered'
  g.wait=8
  g.rumors={0:true}
  g.musicLevel=1
  g.baseQuests=true
  g.pace=1
  await p.addInitScript(value=>localStorage.setItem('chillquest.campaign.v3',JSON.stringify(value)),g)
  await p.setViewportSize({width:390,height:844})
  await p.reload()
  const menu=step=>p.locator('#opening [data-menu='+step+']').first().click()
  await menu('resume')
  const offer=p.locator('#status .offer')
  await offer.waitFor({timeout:12000})
  assert((await offer.innerText()).includes(quests[0].line))
  assert(!(await offer.innerText()).includes(keepers[0].rumor))
  assert.equal(await offer.locator('[data-voice]').count(),1)
  await snap('miraOffer51')
  await offer.locator('[data-act=accept]').click()
  await p.keyboard.press('q')
  const card=p.locator('#panel .detail.on').filter({hasText:quests[0].title}).first()
  await card.waitFor()
  assert.match(await card.innerText(),/Defeat Brambleback · Fern Hollow/)
  const panes=card.locator('details.questContext')
  assert.equal(await panes.count(),2)
  assert(!(await panes.first().locator('p').isVisible()))
  for(const [i,text] of [quests[0].line,keepers[0].rumor].entries()){
    const detail=panes.nth(i)
    await detail.locator('summary').click()
    assert((await detail.innerText()).includes(text))
    await detail.locator('[data-voice]').click()
  }
  await card.scrollIntoViewIfNeeded()
  assert(await card.evaluate(el=>el.scrollWidth<=el.clientWidth+2))
  await snap('miraRecap51')
  console.log('PASS Mira offer, active quest objective, separate recap and local rumor, two replay buttons at 390px')
}
