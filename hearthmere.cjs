const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  p.setDefaultTimeout(30000)
  const click = async (act, id, sel = '') =>
    p
      .locator(
        sel + ' button[data-act="' + act + '"]' + (id == null ? '' : '[data-id="' + id + '"]') + ':visible',
      )
      .first()
      .click({ timeout: 5000 })
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('chillquest.campaign.v3')))
  const ready = async () => p.waitForSelector('body.inTown #notice', { timeout: 35000 })
  const dismiss = () => p.keyboard.press('Escape')
  const checkFit = async () =>
    assert(
      await p.evaluate(() =>
        ['header', 'footer', '#townSigns', '#panel .inner'].every((s) => {
          const el = document.querySelector(s)
          return !el || el.scrollWidth <= el.clientWidth + 2
        }),
      ),
      JSON.stringify(p.viewportSize()),
    )
  const G = await import('./src/game.js')
  const prior = () => {
    const g = G.fresh()
    Object.assign(g.settlements.hearthmere, {
      visits: 2,
      unlocked: true,
      seen: Object.fromEntries(
        ['forge', 'shop', 'stash', 'waypoint', 'localJob', 'brew', 'portal'].map((k) => [k, true]),
      ),
    })
    g.homeId = 'hearthmere'
    return G.resumeCampaign(g)
  }
  const init = prior()
  await p.addInitScript(() => {
    if (sessionStorage.prior) {
      localStorage.setItem('chillquest.campaign.v3', sessionStorage.prior)
      delete sessionStorage.prior
    }
  })
  await p.evaluate((g) => (sessionStorage.prior = JSON.stringify(g)), init)
  await p.reload()
  await p.keyboard.press('p')
  await ready()
  await snap('town')
  const anchor = (await state()).town.returnPoint
  assert((await state()).town)
  for (const [width, height] of [
    [390, 844],
    [360, 740],
    [820, 390],
    [620, 750],
    [960, 720],
    [1024, 720],
    [1366, 768],
  ]) {
    await p.setViewportSize({ width, height })
    await snap('town' + width)
    await checkFit()
  }
  await p.setViewportSize({ width: 1440, height: 900 })
  await click('speed', 3)
  const visit = async (i) => {
    await p.keyboard.press('m')
    await p.waitForSelector('#panel.directory')
    await click('visit', i, '#panel')
  }
  await visit(3)
  await p.waitForSelector('.stored')
  await snap('vault')
  await click('depositAll')
  await snap('vault2')
  const stored = (await state()).storage.length
  assert(stored >= 2)
  assert.equal((await state()).bag.length, 0)
  await p.setViewportSize({ width: 390, height: 844 })
  await snap('vault-mobile')
  await checkFit()
  await click('stashSlot', 3)
  assert((await p.locator('.storagePane:last-child [data-act=withdraw]').count()) > 0)
  await click('withdraw', null, '#panel')
  assert.equal((await state()).bag[0].slot, 2)
  assert.equal((await state()).storage.length, stored - 1)
  await dismiss()
  await visit(1)
  await p.waitForSelector('.remedies')
  await snap('rue-mobile')
  await checkFit()
  await p.setViewportSize({ width: 1440, height: 900 })
  await snap('rue')
  await click('remedy', 2)
  assert((await state()).tonic)
  await dismiss()
  await p.reload()
  await ready()
  assert.equal((await state()).storage.length, stored - 1)
  await visit(0)
  await p.waitForSelector('.cards.shop')
  await snap('market')
  await click('buy', 0)
  const bought = await state()
  assert.equal(bought.bag.length, 2)
  assert.equal(bought.settlements.hearthmere.stock[0], null)
  await click('bag', null, '#panel')
  await click('sell', 0, '#panel')
  assert.equal((await state()).bag.length, 1)
  await dismiss()
  await p.keyboard.press('m')
  await p.waitForSelector('#panel.directory')
  await snap('directory')
  await click('visit', 2, '#panel')
  await p.waitForSelector('#veil:not([hidden])')
  await snap('smith')
  await click('enhance', 0)
  assert.equal((await state()).gear[0].rank, 1)
  assert.equal((await state()).town.returnPoint.x, anchor.x)
  assert.equal((await state()).town.returnPoint.z, anchor.z)
  assert.notEqual((await state()).hero.z, anchor.z)
  await dismiss()
  await p.keyboard.press('p')
  await p.waitForSelector('body:not(.inTown)')
  await snap('homeagain')
  assert.equal((await state()).town, null)

  await p.addInitScript(() => {
    if (sessionStorage.visitFixture) {
      localStorage.setItem('chillquest.campaign.v3', sessionStorage.visitFixture)
      delete sessionStorage.visitFixture
    }
  })
  const setup = async (g) => {
    await p.evaluate((value) => (sessionStorage.visitFixture = value), JSON.stringify(g))
    await p.reload()
  }
  const { seeded } = await import('./src/atlas.js')
  Math.random = seeded(1)
  const fight = prior()
  fight.policy = 0
  for (let i = 0; i < 800 && fight.phase !== 'fight'; i++) G.step(fight, 0.025)
  assert.equal(fight.phase, 'fight')
  await setup(fight)
  await click('pause')
  await p.keyboard.press('p')
  assert((await state()).pendingTown)
  await p.locator('#notice').click()
  assert(!(await state()).pendingTown)
  await p.keyboard.press('p')
  await click('pause')
  // The first pack awards a level. Acknowledge the decision in Base,
  // then confirm the deferred request leads into the streets.
  await p.waitForSelector('[data-act="continueReview"]:visible', { timeout: 35000 })
  assert((await state()).pendingTown)
  await click('continueReview')
  await ready()
  assert.equal((await state()).enemies.length, 0)
  Math.random = seeded(2)
  const underground = prior()
  underground.policy = 2
  G.setIdle(underground, true)
  for (
    let i = 0;
    i < 38000 &&
    !(underground.deep?.kind === 'cave' && underground.phase === 'walk' && underground.deep?.taken.hall);
    i++
  )
    G.step(underground, 0.025)
  assert(underground.deep?.taken.hall)
  G.setIdle(underground, false)
  await setup(underground)
  await p.keyboard.press('p')
  await ready()
  await p.keyboard.press('m')
  assert.match(await p.locator('#panel').innerText(), /Return to Briarwood Trail/)
  assert.doesNotMatch(await p.locator('#panel').innerText(), /Glowroot Grotto/)
  await click('visit', 4, '#panel')
  await p.waitForSelector('body:not(.inTown)')
  await p.waitForFunction(() => !JSON.parse(localStorage.getItem('chillquest.campaign.v3')).town)
  assert(!(await state()).deep)
  await p.waitForFunction(
    () => JSON.parse(localStorage.getItem('chillquest.campaign.v3')).deep?.kind === 'cave',
  )
  assert((await state()).deep.taken.hall)
  const g = prior()
  while (g.bag.length < 80) G.stash(g, G.item(g, 3))
  for (const it of g.bag) it.locked = true
  G.setIdle(g, true)
  await setup(g)
  await ready()
  await snap('auto-town')
  await p.waitForSelector('body:not(.inTown)', { timeout: 85000 })
  const after = await state()
  assert.equal(after.storage.filter((it) => it.locked).length, 80)
  assert(after.idle)
  assert(!after.town)
  console.log(
    'PASS Hearthmere signs, storage, restocking, trade, forging, remedies, reload, automatic visits and responsive layout',
  )
}
