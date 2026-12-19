const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  p.setDefaultTimeout(17000)
  const G = await import('./src/game.js'),
    T = await import('./src/town.js'),
    A = await import('./src/atlas.js'),
    N = await import('./src/scout.js')
  Math.random = A.seeded(352)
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
    await p.waitForTimeout(250)
    const overflow = await p.evaluate(() => {
      let el = document.querySelector('.inner')
      return el.scrollWidth - el.clientWidth
    })
    assert(overflow <= 2, overflow + 'px overflow')
  }
  await p.addInitScript(() => {
    if (sessionStorage.guild) {
      localStorage.setItem('chillquest.campaign.v3', sessionStorage.guild)
      delete sessionStorage.guild
    }
  })
  async function set(g) {
    await p.evaluate((g) => (sessionStorage.guild = JSON.stringify(g)), g)
    await p.reload()
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(330)
  }
  const until = (g, fn) => {
    for (let i = 0; i < 23000 && !fn() && g.phase !== 'dead'; i++) G.step(g, 0.025)
    assert(fn(), JSON.stringify([g.phase, g.contract?.stage, g.town?.at, g.town?.open]))
  }
  const mobile = () => p.setViewportSize({ width: 390, height: 844 })
  const desktop = () => p.setViewportSize({ width: 1440, height: 900 })
  const g = G.fresh()
  g.homeId = 'hearthmere'
  g.level = 9
  g.points = 8
  g.gold = 482
  g.gems = 26
  g.gear[0].stats.atk += 68
  g.gear[1].stats.def += 60
  g.hunt = { kind: 'arcanist', slot: 4 }
  G.recalc(g)
  const v = g.settlements.hearthmere
  v.unlocked = v.seen.waypoint = true
  assert(T.requestTown(g))
  assert(T.walkTown(g, 'waypoint'))
  until(g, () => g.town?.open === 'waypoint')
  g.speed = 3
  const traveler = G.fresh()
  traveler.homeId = g.homeId
  traveler.policy = N.CLICK
  traveler.explore.order = { x: traveler.hero.x, z: traveler.hero.z }
  traveler.settlements.hearthmere.unlocked = traveler.settlements.hearthmere.seen.waypoint = true
  await set(traveler)
  await p.keyboard.press('q')
  await p.waitForSelector('#panel.quests')
  assert.equal(await p.locator('#panel [data-act="visitBoard"]').count(), 0)
  traveler.level = 3
  G.recalc(traveler)
  await set(traveler)
  await p.keyboard.press('q')
  await p.locator('#panel.quests .journalFold > summary').filter({ hasText: 'Available contracts' }).click()
  await click('visitBoard')
  await el('contract', 2).waitFor()
  await set(g)
  await el('contract', 2).waitFor()
  await fit()
  assert.equal(await el('contract', 0).count(), 0)
  assert((await p.locator('.postingGrid').innerText()).includes('Arcanist'))
  await snap('board18')
  await mobile()
  await fit()
  await snap('board18-mobile')
  await desktop()
  await click('contract', 2)
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('chillquest.campaign.v3')).contract?.field)
  await p.keyboard.press('q')
  await fit()
  assert.equal(await p.locator('.checkpoints li').count(), 4)
  await snap('hunt18')
  await click('quitContract')
  await el('contract', 2).waitFor()
  assert.equal(await el('contract', 2).innerText(), 'Resume hunt')
  await click('contract', 2)
  await p.waitForFunction(
    () => JSON.parse(localStorage.getItem('chillquest.campaign.v3')).contract?.stage >= 1,
  )
  await p.reload()
  await p.keyboard.press('q')
  await fit()
  assert((await state()).contract.stage >= 1)
  console.log('PASS local board, reward preview, departure, resume and saved clues')
  g.town.open = null
  g.speed = 1
  const copy = () => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
  const h = copy()
  assert(G.startContract(h, 2))
  until(h, () => h.contract?.stage === 1 && h.phase === 'walk' && A.gap(h.hero, h.contract.point) < 5.7)
  N.travelStyle(h, N.CLICK)
  await set(h)
  await snap('dial18')
  await p.keyboard.press('m')
  await fit()
  await snap('map18')
  await p.keyboard.press('Escape')
  await p.keyboard.press('q')
  await click('orderContract')
  assert((await state()).explore.order)
  const b = copy()
  assert(G.startContract(b, 3))
  until(b, () => b.contract?.stage === 2 && b.phase === 'walk' && A.gap(b.hero, b.contract.point) < 7.5)
  N.travelStyle(b, N.CLICK)
  await set(b)
  await snap('bounty18')
  await p.keyboard.press('q')
  await fit()
  await snap('steps18')
  await mobile()
  await fit()
  await snap('steps18-mobile')
  await desktop()
  console.log('PASS in-world leads, map, Click order, bounty and phone journal')
  const d = copy()
  d.contractsOpen = true
  d.town.open = 'waypoint'
  await set(d)
  await fit()
  await snap('guild18')
  await click('jumpTravel')
  await p.waitForTimeout(240)
  assert(await p.locator('.destinations').evaluate((el) => el.getBoundingClientRect().top < innerHeight))
  assert.equal(await p.locator('[data-act="contract"][data-id="1"]').count(), 0)
  ;(await import('./entrance-fixture.mjs')).entrance(d, 'dungeon')
  await set(d)
  assert.equal(await p.locator('#status .entrance button').count(), 2)
  await p.keyboard.press('q')
  await click('challenges')
  await click('contract', 1)
  await p.keyboard.press('q')
  await fit()
  assert.equal((await state()).contract.id, 1)
  await snap('vault18')
  await p.keyboard.press('Escape')
  await click('settings')
  if (!await p.locator('.idlePrefs[open]').count()) await p.locator('.idlePrefs summary').click()
  await click('risk')
  await click('contractMode')
  assert.equal((await state()).contractMode, 'treasure')
  await mobile()
  await fit()
  console.log('PASS vault and Idle controls')
}
