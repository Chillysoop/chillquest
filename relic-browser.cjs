const assert = require('node:assert/strict')
module.exports = async (page, snap) => {
  const [G, A, L] = await Promise.all([
    import('./src/game.js'),
    import('./src/atlas.js'),
    import('./src/loot.js'),
  ])
  Math.random = A.seeded(651)
  const g = G.fresh('ranger', 441)
  g.level = 7
  g.wild = []
  g.focusProgress = { swiftwing: 1 }
  const key = 'chillquest.campaign.v3'
  await page.addInitScript(
    ({ key, g }) => {
      if (!sessionStorage.relicTest) {
        localStorage.setItem(key, JSON.stringify(g))
        sessionStorage.relicTest = '1'
      }
    },
    { key, g },
  )
  await page.reload()
  await page.locator('button[data-act=pause]:visible').first().click()
  await page.keyboard.press('i')
  const button = (act, id) =>
    page
      .locator(
        '#panel button[data-act=' + act + ']' + (id != null ? '[data-id="' + id + '"]' : '') + ':visible',
      )
      .first()
  const check = async () => {
    await page.waitForTimeout(250)
    assert(
      await page
        .locator('.inner:visible')
        .first()
        .evaluate((e) => e.scrollWidth <= e.clientWidth + 2),
      'overflow',
    )
  }
  await button('hunt').click()
  await button('relicBook').click()
  await page.locator('.classShelf:visible').waitFor({ timeout: 4000 })
  for (const name of ['Vanguard', 'Arcanist', 'Reaver', 'Ranger']) {
    await page.locator('.classShelf button').filter({ hasText: name }).click()
    assert.equal(await page.locator('.keeperList .trophy').count(), 8)
    await check()
  }
  await snap('relic65desk')
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 820 })
    await check()
    assert(
      await page
        .locator('.recordHead')
        .evaluate(
          (el) =>
            el.querySelector('b').getBoundingClientRect().bottom <=
            el.querySelector(':scope>span').getBoundingClientRect().top,
        ),
    )
    await snap('relic65phone' + width)
  }
  const b = button('focusRelic', Object.keys(L.relics).indexOf('swiftwing'))
  assert.match(await b.innerText(), /1\s*\/\s*3/)
  await b.click()
  await check()
  await snap('relic65active')
  assert.match(await page.locator('#panel .huntBar').innerText(), /Swiftwing/i)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(600)
  await page.reload()
  await page.keyboard.press('i')
  await button('hunt').click()
  assert.match(await page.locator('#panel .huntBar').innerText(), /Swiftwing/i)
  await button('huntStart').click()
  assert.doesNotMatch(await page.locator('#panel .huntBar').innerText(), /Swiftwing/i)
  console.log('Relic filters, focus, resume and slot hunt passed')
}
