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

  const g = G.fresh()
  g.level = 4
  G.recalc(g)
  for (let i = 0; i < 10; i++) G.stash(g, G.item(g, i, (i % 4) + 1, 3))
  let roll
  for (let i = 0; i < 400; i++) {
    roll = G.keeperPrize(g, 0, null, true)
    if (roll.quality === 4 && Object.values(roll.rolls).some((v) => v.greater)) break
  }
  G.stash(g, roll)
  g.keeperSites = { 0: 0 }
  g.keeperKills = { 0: 1 }
  g.rumors = { 0: true, 1: true }
  await set(g)
  await p.keyboard.press('i')
  await el('journalRelics').waitFor()
  await click('select', 0)
  await fit()
  assert.equal(await p.locator('.rollLine').count(), 5)
  assert(await p.locator('.giftLine').isVisible())
  await snap('item21')
  await click('journalRelics')
  await click('trackRelic', 5)
  await fit()
  await snap('book21')
  await mobile()
  await fit()
  await snap('book21-mobile')
  await click('bag')
  await click('select', 0)
  await fit()
  await p.locator('.rollList').scrollIntoViewIfNeeded()
  await p.locator('.compareHeading').evaluate((e) => e.scrollIntoView({ block: 'start' }))
  await snap('item21-mobile')
  await desktop()
  await click('filters')
  await click('filterMaker')
  await click('filterGreater')
  await fit()
  await click('clearFilters')
  await click('bag')
  await click('sheet')
  await fit()
  await snap('sheet21')
  const w = client(towns[0])
  G.stash(w, structuredClone({ ...roll, catalogued: false }))
  w.keeperSites = { 0: 0 }
  w.wantedRelic = 5
  await set(w)
  await click('journalRelics')
  await fit()
  await snap('bounty21')
  assert.equal(await p.locator('[data-act="contract"][data-id="5"]').count(), 0)
  ;(await import('./entrance-fixture.mjs')).entrance(w, 'dungeon')
  await set(w)
  assert.equal(await p.locator('#status .entrance button').count(), 2)
  await p.keyboard.press('q')
  await click('challenges')
  await click('contract', 5)
  await p.keyboard.press('q')
  await fit()
  await snap('track21')
  await click('quitContract')
  assert(G.startContract(w, 5))
  until(w, () => w.enemies.some((e) => e.keeper === 0))
  await set(w)
  await snap('belfry21')
  const smith = client(towns[0], 55, 'forge')
  const { stamp, salvageRelic } = await import('./src/loot.js')
  const sample = stamp(G.item(smith, 9, 4, 2), 'undertow')
  salvageRelic(smith, sample)
  smith.gear[9] = G.item(smith, 9, 2, 4)
  smith.gear[9].stone = 2
  G.recalc(smith)
  await set(smith)
  await click('select', 9)
  await click('imprintPanel', 9)
  await fit()
  await snap('imprint21')
  await click('imprint')
  const worn = (await state()).gear[9]
  assert(worn.relic === 'undertow' && worn.stone === 2)
  await set(client(towns[0], 75, 'shop'))
  await fit()
  await snap('market21')
  await mobile()
  await fit()
  console.log('PASS item roll details, marker, tracking, filters, keeper return and 3D belfry')
}
