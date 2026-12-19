const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  const G = await import('./src/game.js')
  const { seeded } = await import('./src/atlas.js')
  const { towns } = await import('./src/settlements.js')
  Math.random = seeded(541112)
  p.setDefaultTimeout(35000)
  const click = async (act, id, sel = '') =>
    p
      .locator(
        sel +
          ' button:not([inert] *)[data-act="' +
          act +
          '"]' +
          (id == null ? '' : '[data-id="' + id + '"]') +
          ':visible',
      )
      .first()
      .click()
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('chillquest.campaign.v3')))
  const close = () => p.keyboard.press('Escape')
  await p.addInitScript(() => {
    if (sessionStorage.world) {
      localStorage.setItem('chillquest.campaign.v3', sessionStorage.world)
      delete sessionStorage.world
    }
  })
  const setup = async (g) => {
    await p.evaluate((value) => (sessionStorage.world = value), JSON.stringify(g))
    await p.reload()
  }
  function until(g, test) {
    for (let n = 0; n < 300000 && !test(); n++) G.step(g, 0.025)
    assert(test(), [g.area, g.phase, g.site, g.trail, g.outing?.step])
  }
  await click('town')
  await snap('locked')
  assert.doesNotMatch(await p.locator('#panel').innerText(), /Hearthmere|Kilnreach|Starwatch/)
  assert.equal(await p.locator('.dest.unknown').count(), 3)
  await click('scoutTown', 0)
  assert((await state()).explore.seek)
  const g = G.fresh()
  G.setIdle(g, true)
  g.idleQuests = false
  g.policy = 2
  for (const [i, t] of towns.entries()) {
    until(
      g,
      () =>
        !g.town &&
        !g.outing &&
        g.explore.goal?.kind === 'settlement' &&
        g.area === t.area &&
        g.hero.z < i * 120 - 24.1,
    )
    const gate = structuredClone(g)
    G.setIdle(gate, false)
    await setup(gate)
    await p.waitForSelector('body.inTown')
    assert.equal(await p.locator('.foundTown,#townbar').count(), 0)
    assert.equal(
      await p.locator('#townSigns button:visible').count(),
      0,
      'gate ' +
        i +
        ' ' +
        JSON.stringify([gate.phase, gate.hero.z, gate.town?.id, gate.settlements[t.id].seen]),
    )
    assert(await p.locator('#minimap').isVisible())
    await snap('gate' + i)
    until(gate, () => gate.town?.node === 'cross')
    await setup(gate)
    await snap('city' + i)
    const street = structuredClone(gate)
    until(street, () => street.town?.node === 'localJob' && street.town.delay > 0)
    street.town.delay = 4
    await setup(street)
    await snap('keeper' + i)
    await click('visit', 5, '#townSigns')
    await p.waitForSelector('.localStories')
    await snap('local' + i)
    if (i === 0) {
      await click('declineJob', 1)
      assert.equal((await state()).settlements.hearthmere.jobs[1], 'declined')
      await click('takeJob', 0)
      assert.equal((await state()).town.depart, 0)
      await click('speed', 3)
      await p.waitForSelector('body:not(.inTown)')
      assert.equal((await state()).outing.index, 0)
      await snap('outing')
      await p.reload()
      await click('quests')
      await snap('local-log')
      await close()
    } else await close()
    const detour = structuredClone(g)
    until(g, () => g.town?.foot && g.town.node === 'shop' && g.town.delay > 0)
    const market = structuredClone(g)
    G.setIdle(market, false)
    market.town.delay = 3
    await setup(market)
    await snap('market' + i)
    if (!i) {
      await click('visit', 0, '#townSigns')
      await p.waitForSelector('.cards.shop')
      await close()
    }
    until(detour, () => detour.town?.foot && detour.town.node.endsWith('End') && detour.town.delay > 0)
    if (i === 0) {
      const alley = structuredClone(detour)
      alley.town.delay = 2
      await setup(alley)
      await snap('alley')
    }
    until(g, () => g.town?.foot && g.town.target === 'gate')
    if (i === 2) {
      const v = structuredClone(g)
      G.setIdle(v, false)
      v.town.delay = 3
      v.speed = 3
      await setup(v)
    }
  }
  await p.keyboard.press('m')
  await snap('streets')
  await click('visit', 6, '#panel')
  await p.waitForSelector('.destinations')
  await snap('network')
  await p.setViewportSize({ width: 390, height: 844 })
  await snap('network-mobile')
  await click('warp', 1, '#panel')
  await p.waitForFunction(() => document.querySelector('#location').textContent === 'Kilnreach')
  await snap('kiln-mobile')
  await p.keyboard.press('m')
  await snap('streets-mobile')
  await click('visit', 0, '#panel')
  await p.waitForSelector('.cards.shop')
  assert.match(await p.locator('#panel').innerText(), /Coppersmith Row/)
  await close()
  await click('town')
  await p.waitForSelector('.destinations')
  await click('warp', 0, '#panel')
  await p.waitForFunction(() => document.querySelector('#location').textContent === 'Hearthmere')
  await p.setViewportSize({ width: 1440, height: 900 })
  await p.keyboard.press('p')
  await p.waitForSelector('body:not(.inTown)')
  assert.equal((await state()).area, 6)
  const returning = G.fresh()
  returning.settlements = structuredClone(g.settlements)
  returning.homeId = towns[0].id
  returning.wild = []
  returning.speed = 3
  returning.stops.find((s) => s.kind === 'settlement').visited = true
  await setup(returning)
  await click('town')
  await snap('return-choice')
  await click('scoutTown', 0, '#panel')
  assert((await state()).explore.seek)
  await p.waitForSelector('body.inTown')
  assert((await state()).town.foot)
  console.log('PASS locked gates, three discoveries, local quest acceptance, mobile and multi-town return')
}
