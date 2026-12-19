const assert=require('node:assert/strict')
module.exports=async(p,snap)=>{
  const G=await import('./src/game.js')
  const { beginVoyage }=await import('./src/voyage.js')
  p.setDefaultTimeout(17000)
  const key='chillquest.campaign.v3'
  const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
  const menu=n=>p.locator('#opening [data-menu="'+n+'"]').first().click()
  const film=p.locator('#crossing[open]')
  const finish=()=>film.locator('[data-finish]').click()
  const hold=()=>film.locator('[data-hold]').click()
  await menu('new')
  await menu('chooseClass')
  await menu('confirmLook')
  await menu('begin')
  await menu('saveOK')
  await hold()
  await p.waitForTimeout(1000)
  await snap('voyage-letter')
  assert.match(await film.innerText(),/six times/)
  await p.setViewportSize({width:390,height:844})
  await snap('voyage-small')
  assert(await film.evaluate(e=>e.scrollWidth<=e.clientWidth))
  await finish()
  await p.locator('.firstLight').waitFor()
  await p.locator('[data-act=hearthAnswer][data-id="2"]').click()
  await p.locator('body:not(.inTown) #tour:visible').waitFor()
  assert.equal((await state()).voyage.solo,true)
  await p.setViewportSize({width:1366,height:800})
  await p.addInitScript(k=>{
    if(sessionStorage.voyageTest){
      localStorage.setItem(k,sessionStorage.voyageTest)
      delete sessionStorage.voyageTest
    }
  },key)
  const fixture=async g=>{
    await p.evaluate(g=>sessionStorage.voyageTest=JSON.stringify(g),g)
    await p.reload()
    await menu('resume')
    await film.waitFor()
    await p.waitForTimeout(950)
  }
  let g=G.fresh('vanguard',912)
  beginVoyage(g,false)
  g.high=3
  g.atlas[2]={...structuredClone(g.atlas[0]),guardian:true,claimed:{},fog:[]}
  g.quests[0]='done'
  await fixture(g)
  await snap('voyage-gate')
  assert.match(await film.innerText(),/red flag/)
  await p.keyboard.press('Escape')
  assert(await film.isVisible())
  await film.locator('[data-signal="1"]').click()
  g=await state()
  assert.equal(g.voyage.signal,1)
  await p.keyboard.press('q')
  await p.locator('.voyageArchive summary').click()
  await snap('voyage-journal')
  await p.locator('[data-act=replayScene][data-id="1"]').click()
  assert.equal(await film.locator('[data-signal]').count(),0)
  assert.match(await film.innerText(),/Three bells/)
  await finish()
  assert(await p.locator('.voyageArchive').isVisible())
  g.high=6
  g.atlas[5]={...structuredClone(g.atlas[0]),guardian:true,claimed:{},fog:[]}
  g.quests[4]='done'
  await fixture(g)
  await hold()
  assert.match(await film.innerText(),/three strokes/)
  await snap('voyage-king')
  await finish()
  g=await state()
  g.phase='win'
  await fixture(g)
  assert.match(await film.innerText(),/Kit’s new bell/)
  await snap('voyage-home')
  await finish()
  assert.equal((await state()).voyage.seen,3)
  await p.locator('[data-act=journey]').click()
  await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).cycle===1,key)
  await p.keyboard.press('Escape') // Crossings open Heroes to offer a companion.
  await p.keyboard.press('q')
  assert.match(await p.locator('.voyageCard').innerText(),/Stolen Voices/)
  assert.equal(await p.locator('.voyageArchive [data-act=replayScene]').count(),4)
  console.log('PASS prologue, dialogue, travel, signal, journal replay, lens, homecoming, Chapter II')
}

