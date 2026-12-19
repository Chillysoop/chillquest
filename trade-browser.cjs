const assert = require('node:assert/strict')
module.exports = async (page, snap) => {
  const [G, { seeded }, { stamp }, { rollItem }, { transferOptions }] = await Promise.all([
    import('./src/game.js'),
    import('./src/atlas.js'),
    import('./src/loot.js'),
    import('./src/equipment.js'),
    import('./src/trade.js'),
  ])
  Math.random = seeded(403)
  page.setDefaultTimeout(10000)
  const key = 'chillquest.campaign.v3'
  const read = () => page.evaluate((key) => JSON.parse(localStorage.getItem(key)), key)
  await page.addInitScript((key) => {
    if (sessionStorage.tradeFixture) {
      localStorage.setItem(key, sessionStorage.tradeFixture)
      delete sessionStorage.tradeFixture
    }
  }, key)
  const load = async (g) => {
    if (g)
      await page.evaluate((g) => {
        sessionStorage.tradeFixture = JSON.stringify(g)
      }, g)
    await page.reload()
    await page.evaluate(() => document.fonts.ready)
  }
  const el = (action, id) =>
    page
      .locator(
        'button:not([inert] *)[data-act="' +
          action +
          '"]' +
          (id == null ? '' : '[data-id="' + id + '"]') +
          ':visible',
      )
      .first()
  const click = (act, id) => el(act, id).click()
  const check = async () => {
    const dims = await page
      .locator('#panel .inner')
      .evaluate((inner) => [
        inner.clientWidth - inner.scrollWidth,
        innerWidth - document.body.scrollWidth,
        ...Array.from(document.querySelectorAll('#panel .topline'), (v) => v.clientWidth - v.scrollWidth),
      ])
    assert(Math.min(...dims) >= -2, JSON.stringify(dims))
    assert.doesNotMatch(await page.locator('#panel').innerText(), /undefined|NaN/)
  }
  const smallest = async () => {
    await page.setViewportSize({ width: 320, height: 650 })
    await check()
    await page.setViewportSize({ width: 390, height: 844 })
  }
  const at = (site) => {
    const g = G.fresh('vanguard', 4321)
    Object.assign(g, { phase: 'stop', site, wait: 30, trail: g.hero.x, shop: [], bag: [], userPaused: false })
    return g
  }
  const pins = at('shop')
  const make = () => Object.assign(G.item(pins, 7, 1), { infusion: 3 })
  pins.bag.push(make())
  while (pins.bag.length < 80) pins.bag.push(G.item(pins, 6, 1))
  pins.overflow = [make(), G.item(pins, 6, 1)]
  pins.storage = [make()]
  // An empty slot makes every usable candidate an upgrade. Test that protection first.
  const { duplicates }=await import('./src/loadouts.js')
  assert.equal(duplicates(pins).length,0)
  pins.gear[6]=G.item(pins,6,4,20)
  G.recalc(pins)
  assert(duplicates(pins).length>1)
  await load(pins)
  await click('bag')
  await click('select', 0)
  await page.locator('.packSide .wishBtn').click()
  await click('wishAdd', 0)
  assert.equal((await read()).lootPins[0].label, 'Briar infusion')
  for (const tag of ['Pack', 'Held', 'Chest'])
    assert((await page.locator('#panel').innerText()).includes(tag))
  assert.equal(await el('wishTake').count(), 0)
  await check()
  await snap('trade-pins')
  await smallest()
  await check()
  await snap('trade-pins-phone')
  await click('wishBack')
  await click('openTray')
  await smallest()
  await check()
  await click('trayLine')
  await check()
  const initial = await read()
  await click('trayCancel')
  assert.deepEqual((await read()).bag, initial.bag)
  assert(await page.locator('#panel.bag').isVisible())
  assert(await page.locator('.packSide .wishBtn').isVisible())
  await page.keyboard.press('Escape')
  await click('shop')
  await smallest()
  const offered = await el('openTray').innerText()
  assert.match(offered, /Review duplicates · [1-9]/)
  assert((await el('openTray').boundingBox()).y < 700)
  assert.match(await page.locator('#panel').innerText(), /Pack 80\/80 · 2 held/)
  await click('openTray')
  assert.equal(await page.locator('.trayRow').count(), Number(offered.split('·')[1]))
  await click('trayToggle')
  assert.match(await page.locator('#panel').innerText(), /Pack full · 2 held · Use Store all at a town chest/)
  assert(await el('trayCommit').isDisabled())
  await click('trayToggle')
  assert.match(await page.locator('#panel').innerText(), /free pack slots/)
  await click('trayLine')
  await snap('trade-review-phone')
  await click('trayCommit')
  const sold = await read()
  assert(sold.gold > initial.gold)
  assert.equal(sold.bag.filter((it) => it.infusion === 3).length, 2)
  assert.equal(sold.storage.length, 1)
  await load()
  await click('bag')
  await click('lootPins', 0)
  await click('wishRemove', 0)
  assert.equal((await read()).lootPins.length, 0)
  const pressure = at('forge')
  pressure.gear[6]=pins.gear[6]
  G.recalc(pressure)
  pressure.bag = pins.bag.map((it) => ({ ...it, locked: true }))
  pressure.overflow = pins.overflow.map((it) => ({ ...it, locked: true }))
  await load(pressure)
  await click('forge')
  await smallest()
  assert.match(await page.locator('#panel').innerText(), /Pack 80\/80 · 2 held · Use Store all at a town chest/)
  assert.equal(await el('openTray').count(), 0)
  pressure.bag = pins.bag
  await load(pressure)
  await click('forge')
  await click('select', 3)
  await click('openTray')
  await click('trayCommit')
  const salvaged = await read()
  assert(salvaged.gems > pressure.gems)
  assert.equal(salvaged.bag.filter((it) => it.locked).length, 2)
  assert.deepEqual(salvaged.gear.map((it) => it.id), pressure.gear.map((it) => it.id))
  const forge = at('forge')
  const host = stamp(rollItem(forge, 3, 3, 7, false, 0.631), 'ferry')
  forge.gear[3] = host
  for (let i = 1; i <= 300; i++) {
    forge.bag = [rollItem(forge, 3, 2, 19, false, i / 300)]
    if (transferOptions(forge, 3).length) break
  }
  assert(transferOptions(forge, 3).length)
  forge.gear[9] = Object.assign(G.item(forge, 9, 2), { bossTrait: 'poison', bossKey: 'glow' })
  forge.recipes = ['undertow']
  await load(forge)
  await click('forge')
  await click('select', 9)
  assert.match(await page.locator('#panel').innerText(), /Signature gear cannot/)
  await click('select', 3)
  await click('transferRoll')
  await click('transferPreview')
  await smallest()
  await check()
  await snap('trade-transfer-phone')
  await page.setViewportSize({ width: 1300, height: 810 })
  await check()
  await snap('trade-transfer')
  await click('transferCancel')
  assert.equal((await read()).bag.length, 1)
  await click('transferRoll')
  await click('transferPreview')
  await click('transferCommit')
  const result = await read()
  assert.equal(result.gear[3].relic, 'ferry')
  assert(result.gear[3].transferred && !result.bag.length)
  await load()
  await click('forge')
  await click('select', 3)
  assert(await el('transferRoll').isDisabled())
  console.log(
    'PASS mobile and desktop loot pins, duplicate selection, cancel, sale, signature warning, transfer, persistence',
  )
}
