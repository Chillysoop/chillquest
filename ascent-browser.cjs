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
  const g=G.fresh('arcanist')
  g.level=18
  g.cycle=2
  g.contractsOpen=true
  g.bestDepth=5
  g.trialDepths={1:4,2:1,4:1,3:1}
  G.start(g,0)
  entrance(g)
  await set(g)
  await p.keyboard.press('q')
  const journal = p.locator('#panel .trials.journalFold')
  await journal.locator('summary').click()
  assert.match(await journal.innerText(), /Best depth 4/)
  await fit()
  await click('challenges')
  await click('expeditionPanel')
  await click('family',3)
  assert.match(await p.locator('#panel .powerLink').first().innerText(), /Epic or Mythic/)
  await click('family',0)
  await click('depth',2)
  assert.doesNotMatch(await p.locator('#panel .depthChoices + p').innerText(), /first clear/)
  await click('trial',1)
  await click('trial',3)
  await click('depth',6)
  assert.match(await p.locator('#panel .trials').innerText(), /same time/)
  await click('depth',2)
  await click('trialFocus',0)
  assert(await el('trialFocus',1).isDisabled())
  assert(await el('trial',7).isDisabled())
  assert.match(await p.locator('#panel .powerLink').first().innerText(),/Risk 4/)
  await fit()
  await snap('trials62')
  await mobile()
  await fit()
  await el('trialFocus',0).scrollIntoViewIfNeeded()
  await snap('trials62mobile')
  await p.setViewportSize({width:320,height:568})
  await fit()
  await click('trial',0)
  assert.equal(await el('trialFocus',0).count(),0)
  await click('trial',4)
  await click('trialFocus',5)
  await click('contract',expeditionId)
  await p.waitForFunction(()=>JSON.parse(localStorage.getItem('chillquest.campaign.v3')).contract?.trial?.mask===4)
  assert.equal((await state()).contract.expedition.focus,5)
  await desktop()
  await p.reload()
  await p.waitForFunction(()=>document.querySelector('#stage')?.innerText?.toLowerCase().includes('bastion'))
  await p.keyboard.press('q')
  await fit()
  assert.match(await p.locator('#panel').innerText(), /while shielded/)
  console.log('PASS trial setup, locks, risk, focus, narrow layouts, active trial reload and journal')
}
