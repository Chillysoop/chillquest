const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  const G = await import('./src/game.js')
  const { entrance } = await import('./entrance-fixture.mjs')
  const { remember, landingLead } = await import('./src/homecoming.js')
  const { seeded } = await import('./src/atlas.js')
  Math.random = seeded(100)
  const key = 'chillquest.campaign.v3'
  const state = () => p.evaluate(k => JSON.parse(localStorage.getItem(k)), key)
  p.setDefaultTimeout(12000)
  const click = (name,id) => p.locator('button:not([inert] *)[data-act="'+name+'"]'+(id==null?'':'[data-id="'+id+'"]')+':visible').first().click()
  const check = async () => {
    await p.evaluate(() => document.fonts.ready)
    const rect = await p.locator('#panel .inner').evaluate(el => [el.clientWidth,el.scrollWidth])
    assert(rect[0]>=rect[1]-2,'Horizontal overflow '+rect)
    assert.doesNotMatch(await p.locator('#panel').innerText(), /undefined|NaN/)
  }
  await p.addInitScript(k => {
    if(sessionStorage.notesFixture){
      localStorage.setItem(k,sessionStorage.notesFixture)
      delete sessionStorage.notesFixture
    }
  }, key)
  const load = async g => {
    g.userPaused=true
    await p.evaluate(g => sessionStorage.notesFixture=JSON.stringify(g), g)
    await p.reload()
  }
  const g = G.fresh('vanguard',789)
  g.shore={sawCycle:0}
  remember(g,'place','gate','Hearthmere · Waypoint unlocked','towns')
  g.settlements.hearthmere.unlocked=true
  const found=G.item(g,3,3,6)
  found.infusion=3
  G.stash(g,found)
  remember(g,'lead','second-rope',landingLead,'shore')
  await load(g)
  await click('mainMenu')
  await p.setViewportSize({width:390,height:844})
  await snap('resume35')
  await p.locator('[data-menu="resumeNotes"]').click()
  assert.equal(await p.locator('.homeNote').count(),3)
  assert.equal(await p.locator('#toast.show').count(),0)
  await check()
  await snap('returnPhone35')
  const book = (await state()).homecoming
  assert.equal(book.seq,book.read)
  await p.setViewportSize({width:1366,height:800})
  await snap('return35')
  await click('readNote',1)
  assert((await p.locator('#panel').innerText()).includes(found.name))
  await check()
  await click('dismiss')
  await click('quests')
  assert(await p.locator('details.homeNotes').isVisible())
  await p.locator('.homeNotes summary').click()
  await click('readNote',2)
  assert(await p.locator('#shore-leads').isVisible())
  await click('dismiss')
  await click('settings')
  await click('playStyle')
  await p.locator('[data-setting=trade]').selectOption('3')
  await p.locator('[data-menu=begin]').click()
  await click('settings')
  assert((await state()).pauses.usefulTrades)
  await p.setViewportSize({width:390,height:844})
  await check()
  await click('dismiss')
  const gate = G.fresh('ranger',416)
  G.start(gate,3)
  gate.contractsOpen=true
  entrance(gate)
  for (const route of [0,1]){
    await load(gate)
    assert.equal(await p.locator('#status .entrance button').count(), 2)
    await click('quests')
    await click('challenges')
    await check()
    assert.equal(await p.locator('[data-act="surveyRoute"]').count(),2)
    if (!route) await snap('plansPhone35')
    await p.setViewportSize({width:1366,height:800})
    if (!route) await snap('plans35')
    await click('surveyRoute',route)
    assert.equal((await state()).deep.survey,route)
    await click('map')
    assert.match(await p.locator('#panel').innerText(),route ? /Dry service stair/ : /Flooded side vault/)
    await check()
    await click('dismiss')
  }
  console.log('PASS resume choice, read state, live item inspection, loose thread, trade settings, both ruin approaches and floor maps')
}
