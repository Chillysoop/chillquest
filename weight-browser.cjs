const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  const [G, { fightingWeight }, { seeded }, { saveSet }] = await Promise.all([
    import('./src/game.js'), import('./src/weight.js'),
    import('./src/atlas.js'), import('./src/loadouts.js'),
  ])
  Math.random = seeded(411)
  const key = 'chillquest.campaign.v3'
  const state = () => p.evaluate(k => JSON.parse(localStorage.getItem(k)), key)
  await p.addInitScript(k => {
    if (!sessionStorage.worn) return
    localStorage.setItem(k, sessionStorage.worn)
    delete sessionStorage.worn
  }, key)
  const load = async g => {
    await p.evaluate(save => { sessionStorage.worn = JSON.stringify(save) }, g)
    await p.reload()
    await p.evaluate(() => document.fonts.ready)
  }
  const click = (act, id) => p.locator('button[data-act="' + act + '"]' +
    (id != null ? '[data-id="' + id + '"]' : '') + ':visible:not([inert] *)').first().click()
  const checkFit = async () => {
    const overflow = await p.locator('#panel .inner, .weightSummary, .weightSwap, .weightForge').evaluateAll(nodes =>
      nodes.filter(el => el.scrollWidth > el.clientWidth + 2).map(el => el.className))
    assert.deepEqual(overflow, [])
  }
  const profile = p.locator('.weightSummary')
  const preview = p.locator('.quickCompare .weightSwap')
  const checkProfile = async (label, n) => {
    assert.equal(await profile.getAttribute('data-band'), label)
    assert.equal(await profile.getAttribute('data-load'), String(n))
    assert.equal(await profile.locator('.weightTicks .filled').count(), n)
    assert.equal(fightingWeight((await state()).gear).label, label)
  }
  const g = G.fresh('vanguard', 411)
  g.level = 5
  g.points = 4
  g.userPaused = true
  const heavy = { ...G.item(g, 1, 2, 1), fittedWeight: 3 }
  const light = { ...G.item(g, 1, 2, 1), fittedWeight: 1 }
  g.bag = [heavy, light, G.item(g, 2, 2, 1)]
  G.recalc(g)
  assert(saveSet(g, 0))
  await load(g)
  await p.keyboard.press('i')
  await checkProfile('Medium', 6)
  assert.equal(await p.locator('.itemSocket .pieceWeight').count(), 3)
  assert.equal(await preview.getAttribute('data-band'), 'Heavy')
  assert.match(await preview.innerText(), /\+30%/)
  assert.equal(await p.locator('.compareHeading .pieceWeight').getAttribute('data-weight'), '3')
  await click('equip', 0)
  await checkProfile('Heavy', 7)
  await profile.locator('summary').click()
  assert.match(await profile.innerText(), /Dash knocks/)
  await click('select', 1)
  assert.equal(await preview.getAttribute('data-band'), 'Light')
  assert.match(await preview.innerText(), /−20%/)
  assert.match(await profile.innerText(), /free at a forge/)
  await checkFit()
  await p.locator('#toast.show').waitFor({ state: 'hidden' })
  await snap('weight-swap')
  await click('equip', 1)
  await checkProfile('Light', 5)
  await click('select', 2)
  assert.equal(await preview.count(), 0)
  assert.equal(await p.locator('.compareHeading .pieceWeight').count(), 0)
  await click('wear', 1)
  assert.equal(await p.locator('.packSide .detail .pieceWeight').getAttribute('data-weight'), '1')
  await click('sheet')
  await checkProfile('Light', 5)
  assert.match(await profile.innerText(), /−20%/)
  await checkFit()
  await p.locator('#toast.show').waitFor({ state: 'hidden' })
  await snap('weight-sheet')
  await p.setViewportSize({ width: 390, height: 844 })
  await checkFit()
  await click('bag')
  await click('select', 1)
  await checkFit()
  await click('loadouts')
  await click('saveBuild', 1)
  assert.match(await p.locator('.pairStats').innerText(), /Combat weight/)
  await checkFit()
  await p.reload()
  await p.keyboard.press('i')
  await checkProfile('Light', 5)
  await p.setViewportSize({ width: 1440, height: 900 })
  g.phase = 'stop'
  g.site = 'shop'
  g.hero.x = g.trail
  g.wait = 8
  g.bag = []
  g.shop = [heavy, light]
  await load(g)
  await click('shop')
  assert.equal(await p.locator('.cards.shop .pieceWeight').count(), 2)
  assert.equal(await p.locator('.cards.shop .weightSwap').count(), 2)
  await checkFit()
  await snap('weight-shop')
  g.site = 'forge'
  g.gear[3].locked = true
  await load(g)
  await click('forge')
  const fit = p.locator('.weightForge')
  assert.equal(await fit.count(), 0, 'Weapons cannot be refitted')
  await click('select', 3)
  assert.equal(await fit.locator('button:disabled').count(), 3)
  await click('select', 1)
  assert.match(await fit.locator('button[aria-pressed=true]').innerText(), /Medium · 6/)
  await click('fitArmor', 3)
  assert.match(await fit.locator('button[aria-pressed=true]').innerText(), /Heavy · 7/)
  assert.match(await fit.locator('.weightEffects').innerText(), /−35%/)
  assert.equal((await state()).gold, g.gold)
  assert.deepEqual((await state()).gear[1].stats, g.gear[1].stats)
  await checkFit()
  await snap('weight-fit')
  await p.setViewportSize({width: 390, height: 844})
  await checkFit()
  await click('fitArmor', 1)
  await p.reload()
  await p.keyboard.press('i')
  await checkProfile('Light', 5)
  assert.equal((await state()).gear[1].fittedWeight, 1)
  console.log('PASS combat weight, equip previews, loadouts, sheet, shop, free forge fit, locks, reload and narrow panels')
}
