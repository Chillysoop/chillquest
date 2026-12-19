const assert=require('node:assert/strict')
module.exports=async(p,snap)=>{
  p.setDefaultTimeout(18000)
  const {fresh}=await import('./src/game.js')
  const g=fresh('vanguard',441)
  const unit=g.wild[0]
  g.hero.facing=-.55
  g.enemies=['imp','slime','bone','stone','wisp'].map((kind,i)=>({
    ...unit,id:301+i,kind,x:g.hero.x+[-3.52,-2.02,-.04,2.14,3.44][i],
    z:g.hero.z+[-.49,-1.9,-1.95,-2.05,.62][i],size:1.1,hp:500,max:500,
    facing:.16-i*.08,cd:2,moving:false,styleAI:['skitter','brood','hunt',null,'quill'][i]
  }))
  Object.assign(g,{phase:'fight',wild:[],userPaused:true,closeView:true,sound:false,
    bossHistory:{brass:{faced:true,kills:0}},voyage:{seen:1,signal:0,scenes:[]}})
  await p.addInitScript(g=>{localStorage.clear();localStorage.setItem('chillquest.campaign.v3',JSON.stringify(g))},g)
  await p.reload()
  await p.locator('#pause[aria-label=Resume]').waitFor()
  await snap('river-field')
  await p.keyboard.press('q')
  const panel=p.locator('#panel')
  const open=()=>panel.locator('[data-act=riverBook]').first().click()
  await open()
  const book=panel.locator('section.riverLedger')
  await book.waitFor()
  const words=await book.innerText()
  assert(words.includes('The first crossing')&&words.includes('Lion · Vanguard · You'))
  assert(!words.includes('Queen of Silence'))
  assert.equal(await book.locator('article .classFace').count(),4)
  await snap('river-book')
  const group=book.locator('[data-fold=river-creatures]')
  await group.locator('summary').click()
  await group.scrollIntoViewIfNeeded()
  assert.equal(await group.locator('.riverFace').count(),5)
  assert(!((await group.innerText()).includes('Gate warden')))
  assert.equal(await group.locator('.riverFace').first().evaluate(el=>getComputedStyle(el,':before').backgroundImage.startsWith('url("data:image/webp')),true)
  await snap('river-foes')
  await book.locator('[data-act=heroes]').click()
  await open()
  await book.locator('[data-fold=river-bank] summary').click()
  assert((await book.innerText()).includes('Three flashes.'))
  for(const width of [390,320]){
    await p.setViewportSize({width,height:710})
    await p.waitForTimeout(150)
    assert(await book.evaluate(n=>n.scrollWidth<=n.clientWidth+1))
  }
  await p.setViewportSize({width:1440,height:900})
  await book.locator('[data-act=quests]').click()
  await panel.locator('[data-act=bossGuide]').first().click()
  await panel.locator('.riverLegend summary').click()
  assert.match(await panel.innerText(),/furnace pipes/)
  await snap('river-boss')
  console.log('PASS illustrated lore, five sightings, chapter gates, class link, mobile overflow and boss history')
}
