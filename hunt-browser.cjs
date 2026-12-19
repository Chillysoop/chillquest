const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  p.setDefaultTimeout(5000)
  const G = await import('./src/game.js'),
    A = await import('./src/atlas.js'),
    C = await import('./src/crafting.js')
  Math.random = A.seeded(711)
  const button = (act, id) =>
    p
      .locator(
        'button:not([inert] *)[data-act="' +
          act +
          '"]' +
          (id == null ? '' : '[data-id="' + id + '"]') +
          ':visible',
      )
      .first()
  const click = (...args) => button(...args).click()
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('chillquest.campaign.v3')))
  const fit = async () => {
    await p.waitForTimeout(190)
    const overflow = await p.evaluate(() => {
      let e = document.querySelector('.inner')
      return e.scrollWidth - e.clientWidth
    })
    assert(overflow <= 2, overflow + 'px overflow')
  }
  await p.addInitScript(() => {
    if (sessionStorage.hunt) {
      localStorage.setItem('chillquest.campaign.v3', sessionStorage.hunt)
      delete sessionStorage.hunt
    }
  })
  const set = async (g) => {
    await p.evaluate((g) => (sessionStorage.hunt = JSON.stringify(g)), g)
    await p.reload()
    await p.evaluate(() => document.fonts.ready)
  }
  const g = G.fresh()
  g.level = 3
  g.points = 2
  g.homeId = 'hearthmere'
  g.settlements.hearthmere.unlocked = true
  g.settlements.hearthmere.seen.waypoint = true
  g.policy = 3
  g.explore.order = { x: 0, z: 0 }
  G.recalc(g)
  await set(g)
  await p.keyboard.press('i')
  await p.locator('#panel.bag').waitFor()
  assert.equal(await p.locator('#panel.bag [data-act=hunt]').count(), 0)
  assert(await p.locator('#panel.bag [data-act=loadouts]').isVisible())
  await p.keyboard.press('Escape')
  await click('quests')
  for (const [label, section] of [['Available contracts', '.boardSummary'], ['News from the road', '.roadNews']]) {
    const fold = p.locator('#panel.quests .journalFold').filter({ hasText: label })
    assert(!(await fold.locator(section).isVisible()))
    await fold.locator('summary').click()
    assert(await fold.locator(section).isVisible())
  }
  assert.match(await p.locator('#panel.quests .boardSummary').innerText(), /Hearthmere .* Contract board/)
  await fit()
  g.level = 4
  g.points = 3
  G.recalc(g)
  await set(g)
  await p.keyboard.press('i')
  await p.locator('#panel.bag .huntBar').click()
  assert.match(await p.locator('#panel.hunt .huntSteps').innerText(), /Pick a slot for your Vanguard/)
  console.log('PASS loadouts at level 3 and loot hunt discovery at level 4 without a previous hunt')
  g.level = 8
  g.points = 7
  g.gold = 532
  g.gems = 63
  for (let i = 0; i < 12; i++) g.gear[i] = G.item(g, i, i === 0 ? 3 : (i % 3) + 1, 4)
  for (let i = 0; i < 11; i++) G.stash(g, G.item(g, i, i % 4, 5))
  g.hunt = { kind: 'vanguard', slot: 3 }
  g.huntPoints = 14
  G.recalc(g)
  await set(g)
  await p.keyboard.press('i')
  await fit()
  await snap('inventory15')
  await click('hunt')
  assert.equal(await p.locator('[data-act="huntClass"]').count(),0)
  await click('huntSlot', 0)
  await fit()
  await snap('hunt15')
  await p.setViewportSize({ width: 390, height: 844 })
  await fit()
  await snap('huntphone15')
  await click('huntStart')
  await fit()
  assert.deepEqual((await state()).hunt, { slot: 0, kind: 'vanguard' })
  await p.reload()
  assert.equal((await state()).huntPoints, 14)
  await p.keyboard.press('i')
  await click('hunt')
  assert(await button('huntStart').isDisabled())
  await click('huntStop')
  assert(!(await state()).hunt)
  console.log('PASS class and slot, shared progress, stop, reload and mobile')
  g.phase = 'stop'
  g.site = 'forge'
  g.trail = g.hero.x
  g.wait = 8
  await p.setViewportSize({ width: 1440, height: 900 })
  await set(g)
  await click('forge')
  assert.equal(await button('smithTab', 0).getAttribute('aria-pressed'), 'true')
  await fit()
  await snap('forge15')
  await click('refit')
  const it = g.gear[0]
  const next = C.replacements(it, 'suffix').at(-1)
  await click('fromBonus', 1)
  await click('toBonus', C.replacements(it, 'suffix').length - 1)
  await fit()
  await snap('refit15')
  for (const width of [320, 390, 650, 768]) {
    await p.setViewportSize({ width, height: 844 })
    await fit()
    if (width === 390) await snap('refitphone15')
  }
  await click('applyBonus')
  const after = await state()
  assert.equal(after.gear[0].id, it.id)
  assert.deepEqual(after.gear[0].stats, next.stats)
  assert.equal(after.gold, g.gold - C.reforgeCost(it)[0])
  await p.reload()
  await click('forge')
  await click('refit')
  assert.equal(await p.locator('.chooseBonus button').count(), 1)
  console.log('PASS exact change, wallet, single bonus restriction, phone and reload')
  // Replay a real campaign retreat without advancing while assets load.
  // Seed 2 reaches an unsafe patrol in the third district while on Auto.
  Math.random = A.seeded(2)
  const run = G.fresh()
  run.policy = 0
  G.setIdle(run, true)
  for (let i = 0; i < 150000 && !run.explore.retreat; i++) G.step(run, 0.025)
  assert(run.explore.retreat)
  await p.setViewportSize({ width: 1440, height: 900 })
  await set(run)
  await p.waitForTimeout(350)
  await snap('retreat15')
  assert.match(await p.locator('#trailText').innerText(), /Retreat/)
  console.log('PASS live retreat on the campaign route')
}
