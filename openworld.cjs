const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  const G = await import('./src/game.js'),
    A = await import('./src/atlas.js'),
    S = await import('./src/scout.js')
  const key = 'chillquest.campaign.v3'
  const state = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
  const click = (act, id) =>
    p
      .locator('button[data-act="' + act + '"]' + (id == null ? '' : '[data-id="' + id + '"]') + ':visible')
      .first()
      .click({ timeout: 6000 })
  const map = p.locator('#minimap')
  const canvas = p.locator('#atlasView')
  await click('pause')
  assert(await map.isVisible())
  const miniPin = async () => {
    // Opening the minimap must never issue an order at the tapped point.
    await map.click()
    await canvas.waitFor({ state: 'visible', timeout: 6000 })
    assert(!(await state()).explore.pin)
    await click('mapZoom', 2)
    const r = await canvas.boundingBox()
    await canvas.click({ position: { x: r.width * 0.55, y: r.height * 0.68 } })
    const g = await state()
    assert(g.explore.pin)
    assert(g.explore.pin.x > g.hero.x + 12)
    assert(g.explore.pin.z > g.hero.z + 5)
    assert(await p.locator('#panel.map [data-act="unpin"]').isVisible())
    await p.keyboard.press('Escape')
    await p.locator('#cancelPin').waitFor({ state: 'visible', timeout: 6000 })
  }
  await miniPin()
  await snap('pinned8')
  await p.locator('#cancelPin').click()
  assert(!(await state()).explore.pin)
  await p.keyboard.press('m')
  await snap('chart8')
  const box = await canvas.boundingBox()
  await canvas.click({ position: { x: box.width * 0.63, y: box.height * 0.53 } })
  assert((await state()).explore.pin)
  await click('unpin')
  assert(!(await state()).explore.pin)
  await click('mapZoom', 3)
  await snap('world8')
  await canvas.click({ position: { x: box.width * 0.56, y: box.height * 0.81 } })
  const goal = (await state()).explore.pin
  assert(goal.z >= 185)
  await click('unpin')
  await p.keyboard.press('Escape')
  await p.setViewportSize({ width: 390, height: 844 })
  await miniPin()
  await snap('mini8')
  await p.locator('#cancelPin').click()
  await p.keyboard.press('m')
  await snap('mobile8')
  await p.keyboard.press('Escape')
  await p.setViewportSize({ width: 1440, height: 900 })
  await p.addInitScript((k) => {
    if (sessionStorage.fixture) {
      localStorage.setItem(k, sessionStorage.fixture)
      delete sessionStorage.fixture
    }
  }, key)
  const show = async (g, file) => {
    await p.evaluate((data) => {
      sessionStorage.fixture = data
    }, JSON.stringify(g))
    await p.reload()
    await snap(file)
  }
  Math.random = A.seeded(1)
  const g = G.fresh()
  g.idleQuests = false
  G.setIdle(g, true)
  for (let j = 0; j < 1800; j++) {
    G.step(g, 0.025)
    if (g.find?.title === 'Forager’s hollow' && g.phase === 'discover') break
  }
  if (g.find?.title === 'Forager’s hollow') await show(g, 'hollow8')
  for (let i = 0; i < 195000 && g.phase !== 'win'; i++) {
    G.step(g, 0.025)
    if (g.phase !== 'walk' || g.deep || g.outing || g.town || g.trip) continue
    if (g.area === 3 && g.hero.z > 118 && !g.shown) {
      await show(g, 'vale8')
      g.shown = true
    }
    if (g.area === 6 && g.hero.z > 225) {
      await show(g, 'pass8')
      await p.keyboard.press('m')
      await snap('open8')
      await click('mapZoom', 3)
      await snap('atlas8')
      break
    }
  }
  Math.random = A.seeded(3)
  const d = G.fresh()
  G.setIdle(d, true)
  d.idleQuests = false
  assert(S.placePin(d, { x: 120, z: 238 }))
  for (let j = 0; j < 7200 && !d.explore.retreat; j++) G.step(d, 0.025)
  assert(d.explore.retreat)
  await show(d, 'retreat8')
  await p.keyboard.press('m')
  await snap('danger8')
  console.log(
    'PASS pins on desktop and touch layouts, clearing, world map, region changes, wilderness and danger warnings',
  )
}
