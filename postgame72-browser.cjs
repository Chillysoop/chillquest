const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  const G = await import('./src/game.js'),
    T = await import('./src/town.js'),
    { seeded } = await import('./src/atlas.js'),
    { towns } = await import('./src/settlements.js'),
    { decision } = await import('./src/decisions.js')
  Math.random = seeded(199)
  p.setDefaultTimeout(18000)
  const el = (act, id) =>
    p
      .locator(
        'button:not([inert] *)[data-act="' +
          act +
          '"]' +
          (id == null ? '' : '[data-id="' + id + '"]') +
          ':visible',
      )
      .first()
  const click = (...args) => el(...args).click()
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('chillquest.campaign.v3')))
  const fit = async () => {
    const width = await p.evaluate(() => {
      const body = document.querySelector('#panel .inner')
      return Math.max(document.body.scrollWidth - innerWidth, body.scrollWidth - body.clientWidth)
    })
    assert(width < 3, width + 'px overflow')
  }
  const mobile = () => p.setViewportSize({ width: 390, height: 844 }),
    desktop = () => p.setViewportSize({ width: 1440, height: 900 })
  await p.addInitScript(() => {
    if (sessionStorage.ledger) {
      localStorage.setItem('chillquest.campaign.v3', sessionStorage.ledger)
      delete sessionStorage.ledger
    }
  })
  async function set(g) {
    await p.evaluate((g) => (sessionStorage.ledger = JSON.stringify(g)), g)
    await p.reload()
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(300)
  }

  const {entrance} = await import('./entrance-fixture.mjs')
  const {expeditionId} = await import('./src/expeditions.js')

  const {start}=await import('./active68.mjs')
  const g=start(441,false,'chill')
  g.cycle=1;g.high=8;G.start(g,8);g.atlas[8].guardian=true
  g.phase='win';g.homeId='hearthmere';g.settlements.hearthmere.unlocked=true
  g.runId='postgame72'
  assert(G.continueAdventure(g))
  g.level=30;g.difficulty=2;g.bestDepth=9;g.expeditionWins=[1,1,1];g.userPaused=true
  g.sound=false;g.voiceLevel=g.musicLevel=0
  G.recalc(g)
  entrance(g)
  const panel=p.locator('#panel')
  const view=async()=>{
    await set(g)
    await p.keyboard.press('q')
    await click('challenges')
    await click('expeditionPanel')
    await fit()
  }
  await view()
  await click('depth',10)
  await click('danger',2)
  const content=()=>panel.innerText()
  assert.match(await content(),/Reward tier \+3/)
  assert.match(await content(),/Frost|frost/)
  assert.match(await content(),/halved/)
  await panel.locator('.depthScale summary').click()
  assert.match(await content(),/×4\.11/)
  await fit();await snap('expedition72')
  await p.setViewportSize({width:375,height:812})
  await click('danger',3)
  await panel.locator('.depthScale summary').click()
  assert.match(await content(),/alternating/)
  await panel.locator('.inner').evaluate(e=>e.scrollTop=0)
  await fit();await snap('expedition72phone')
  await click('contract',expeditionId)
  const active=await state()
  assert.equal(active.contract.expedition.depth,10)
  assert.equal(active.contract.expedition.bonus,3)
  assert.equal(active.contract.expedition.danger,3)
  await p.reload()
  await p.waitForTimeout(300)
  assert.equal((await state()).contract.expedition.bonus,3)
  console.log('PASS expedition planning, postgame modifier, preview, desktop and narrow, save reload')
  await desktop()
  G.quickIdle(g)
  g.expeditionPlan={depth:10,danger:0,family:0}
  g.contractRisk=1
  await view()
  assert(await el('contract',expeditionId).isDisabled())
  assert.match(await content(),/Above Idle risk limit/)
  await click('depth',1)
  assert(!await el('contract',expeditionId).isDisabled())
  g.expeditionPlan.depth=1;g.lastContract=g.cycle
  await view()
  assert(await el('contract',expeditionId).isDisabled())
  assert.match(await content(),/Return to town/)
  console.log('PASS over-limit plan editable, risk limit respected, town reset explained')
}
