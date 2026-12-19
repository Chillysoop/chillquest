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
  const until = (g, done) => {
    for (let i = 0; i < 18000 && !done(); i++) G.step(g, 0.025)
    assert(done(), JSON.stringify([g.phase, g.contract?.stage, g.site, g.log.slice(0, 2)]))
  }
  function client(t, rep = 40, visit = 'waypoint') {
    const g = G.fresh()
    g.level = 12
    g.gear[0].stats.atk += 56
    g.gear[1].stats.def += 92
    G.start(g, t.area)
    g.gold = 565
    g.gems = 64
    g.homeId = t.id
    const v = g.settlements[t.id]
    v.unlocked = v.seen.waypoint = true
    v.standing = rep
    v.favors = {}
    assert(T.requestTown(g))
    assert(T.walkTown(g, visit))
    until(g, () => g.town.open === visit)
    return g
  }
  await p.keyboard.press('l')
  await el('oath').waitFor()
  assert(await el('oath').isDisabled())
  await fit()
  await click('dismiss')
  const g = client(towns[0])
  await set(g)
  await el('contract', 4).waitFor()
  await fit()
  await snap('board20')
  await click('contract', 4)
  assert.equal((await state()).town.posting, 4)
  g.town.open = null
  assert(G.startContract(g, 4))
  until(g, () => g.contract?.stage === 1 && g.phase === 'walk')
  await set(g)
  await snap('lio20')
  await p.keyboard.press('q')
  await fit()
  await snap('quest20')
  await click('quitContract')
  await el('contract', 4).waitFor()
  assert.equal(await el('contract', 4).innerText(), 'Resume commission')
  until(g, () => g.review)
  assert.equal(g.invitation, 'hearthmere')
  await set(g)
  await snap('invite20')
  await click('continueReview')
  assert(!(await state()).alliance)
  await p.keyboard.press('l')
  await fit()
  await snap('guild20')
  await click('factions', 1)
  assert(await el('oath', 1).isDisabled())
  await click('factions', 0)
  await mobile()
  await fit()
  await snap('guild20-mobile')
  await click('oath', 0)
  await fit()
  await snap('oath20-mobile')
  await click('factions', 0)
  assert(!(await state()).alliance)
  await click('oath', 0)
  await desktop()
  await snap('oath20')
  await click('pledge', 0)
  assert.equal((await state()).alliance, 'hearthmere')
  await p.reload()
  await p.keyboard.press('l')
  await fit()
  assert.equal(await el('oath').count(), 0)
  await snap('ally20')
  const forge = client(towns[1], 100, 'forge')
  G.pledge(forge, 'kilnreach')
  await set(forge)
  await click('smithTab', 3)
  assert.equal(await el('smithTab', 3).getAttribute('aria-pressed'), 'true')
  await fit()
  await el('guildCraft', 2).scrollIntoViewIfNeeded()
  await snap('forge20')
  await mobile()
  await fit()
  await click('guildCraft', 2)
  assert.equal((await state()).bag[0].name, 'Heart of the Kiln')
  assert.equal((await state()).gold, 485)
  await desktop()
  const shop = client(towns[2], 25, 'shop')
  await set(shop)
  await fit()
  await snap('wares20')
  const guildSlot = (await state()).settlements.starwatch.guildSlot
  await click('buy', guildSlot)
  assert.equal((await state()).bag[0].name, 'Nightglass Hood')
  const star = client(towns[2])
  star.town.open = null
  G.startContract(star, 4)
  until(star, () => star.contract?.stage === 2 && star.ranger && star.phase === 'fight')
  await set(star)
  await snap('patrol20')
  const guard = G.fresh()
  guard.level = 10
  guard.gear[1].stats.def += 45
  G.recalc(guard)
  guard.settlements.hearthmere.unlocked = true
  guard.settlements.hearthmere.standing = 60
  guard.policy = 0
  G.pledge(guard, 'hearthmere')
  until(guard, () => guard.enemies.some((e) => e.hunter))
  await set(guard)
  await snap('hunter20')
  const offer = client(towns[1], 55)
  offer.town.open = null
  offer.invitation = 'kilnreach'
  assert.equal(decision(offer), 'alliance')
  await set(offer)
  await click('factions', 1)
  await click('oath', 1)
  await click('pledge', 1)
  await click('dismiss')
  assert.equal((await state()).alliance, 'kilnreach')
  assert.equal(await p.locator('#status.waiting').count(), 0)
  console.log(
    'PASS faction journal, commissions, deferred alliance, confirm and reload, ranger, hunter, shop and forge on desktop and mobile',
  )
}
