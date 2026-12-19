const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  const G = await import('./src/game.js')
  const { seeded } = await import('./src/atlas.js')
  const { saveLook, indices } = await import('./src/appearance.js')
  const key = 'chillquest.campaign.v3'
  const state = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
  const press = (a, n) =>
    p
      .locator(
        'button[data-act="' + a + '"]:visible:not([inert] *)' + (n == null ? '' : '[data-id="' + n + '"]'),
      )
      .first()
      .click()
  const menu = (n, v) =>
    p
      .locator('#opening [data-menu="' + n + '"]' + (v == null ? '' : '[data-value="' + v + '"]'))
      .first()
      .click()
  await p.addInitScript((k) => {
    if (sessionStorage.artTest) {
      localStorage.setItem(k, sessionStorage.artTest)
      delete sessionStorage.artTest
    }
  }, key)
  const fixture = async (g) => {
    await p.evaluate((g) => (sessionStorage.artTest = JSON.stringify(g)), g)
    await p.reload()
    await p.locator('#pause').waitFor()
  }
  Math.random = seeded(878)
  const g = G.fresh('vanguard', 41)
  g.heroName = 'Willow'
  g.level = 17
  g.points = 16
  g.phase = 'win'
  g.appearance = saveLook(g, 'vanguard', 2, { ...indices('vanguard', g), hairColor: 8, skin: 5 })
  await fixture(g)
  await p.locator('.chapterEnding:not(.marches)').waitFor()
  await snap('beaconEnding')
  G.advance(g)
  assert(G.recruit(g, 'vanguard'))
  g.gear = g.gear.map((_, i) => ({
    ...G.item(g, i, 3, 14),
    requires: 'vanguard',
    weapon: i === 0 ? 'axe' : undefined,
  }))
  G.recalc(g)
  await fixture(g)
  await press('pause')
  await snap('together38')
  await press('heroes')
  await press('appearance', 0)
  const stage = p.locator('.studio canvas')
  await stage.waitFor()
  await snap('geared38')
  await menu('back')
  await press('appearance', 1)
  await menu('identity', 1)
  await menu('lookTab', 2)
  await p.locator('[data-key="skin"][data-value="1"]').click()
  await menu('confirmLook')
  await press('swap')
  const after = await state()
  assert.equal(after.heroName, 'Ash')
  assert.equal(after.appearance.looks.vanguard.skin, 1)
  assert.equal(after.partner.appearance.looks.vanguard.skin, 5)
  assert.equal(after.partner.gear.filter((it) => !it.empty).length, 12)
  await p.reload()
  await p.locator('.profile .portrait .ashFace').waitFor()
  assert.equal((await state()).partner.heroName, 'Willow')
  await p.setViewportSize({ width: 390, height: 844 })
  g.phase = 'win'
  await fixture(g)
  await p.locator('.chapterEnding.marches').waitFor()
  await snap('marchesEndingPhone')
  await p.setViewportSize({ width: 1366, height: 800 })
  await snap('marchesEnding')
  console.log(
    'PASS both endings, two customized Vanguards, equipped full outfit, ally editor, lead swap and reload',
  )
}
