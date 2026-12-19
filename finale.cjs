const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  const G = await import('./src/game.js')
  await p.addInitScript(() => {
    if (sessionStorage.fixture) {
      localStorage.setItem('chillquest.campaign.v3', sessionStorage.fixture)
      delete sessionStorage.fixture
    }
  })
  const set = async (g) => {
    await p.evaluate((g) => (sessionStorage.fixture = JSON.stringify(g)), g)
    await p.reload()
    await p.waitForTimeout(320)
  }
  const { seeded } = await import('./src/atlas.js')
  Math.random = seeded(7)
  const g = G.fresh()
  g.policy = 0
  G.setIdle(g, true)
  let area = -1
  for (let i = 0; i < 380000; i++) {
    G.step(g, 0.025)
    if (g.area !== area && g.trip?.depth >= ([1, 5, 7].includes(g.area) ? 14 : 25)) {
      area = g.area
      await set(g)
      await snap('trail-' + area)
      assert.equal(await p.locator('#world-error,.plate.error').count(), 0)
    }
    if (g.area === 8 && g.enemies.some((e) => e.boss)) break
  }
  assert(g.enemies.some((e) => e.kind === 'warden'))
  assert(g.quests.every((s) => s === 'done'))
  G.setIdle(g, false)
  g.speed = 1
  await set(g)
  await snap('last-boss')
  await p.locator('[data-act="speed"][data-id="3"]').click()
  await p.locator('[data-act="journey"]').waitFor({ timeout: 35000 })
  await snap('victory2')
  await p.locator('#panel [data-act="town"]').click()
  await p.locator('#panel [data-act=warp][data-id="0"]').click()
  await p.waitForSelector('body.inTown')
  await p.keyboard.press('p')
  await p.locator('#panel [data-act="journey"]').waitFor()
  await p.locator('[data-act="journey"]').click()
  assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem('chillquest.campaign.v3')).cycle), 1)
  console.log('PASS all regions, nine quests, final boss and new journey')
}
