const assert = require('node:assert/strict')
module.exports = async (page, snap) => {
  const [G, { seeded }, { learn }, { pickSchool }, { blank }] = await Promise.all([
    import('./src/game.js'),
    import('./src/atlas.js'),
    import('./src/skills.js'),
    import('./src/legacies.js'),
    import('./src/equipment.js'),
  ])
  Math.random = seeded(645)
  const g = G.fresh('arcanist', 441)
  g.wild = []
  g.level = 16
  g.points = 15
  g.cycle = 1
  assert(learn(g, 1, 0))
  assert(pickSchool(g, 0))
  assert(pickSchool(g, 2))
  g.gear[2] = blank(2)
  g.gear[10] = blank(10)
  const item = G.item(g, 2, 2, 8)
  item.stats = { mastery: 30 }
  item.rolls = {}
  item.name = 'Test ring'
  delete item.gift
  item.requires = null
  g.bag = [item]
  G.recalc(g)
  assert(G.recruit(g, 'ranger'))
  g.partner.gear[2] = blank(2)
  g.partner.gear[10] = blank(10)
  G.recalc(G.party(g)[1])
  const key = 'chillquest.campaign.v3'
  await page.addInitScript(({ key, g }) => localStorage.setItem(key, JSON.stringify(g)), { key, g })
  await page.reload()
  await page.locator('button[data-act=pause]:visible').first().click()
  await page.keyboard.press('i')
  const panel = page.locator('#panel.bag')
  const selected = panel.locator('.fitAdvice')
  await selected.first().waitFor()
  assert.equal(await selected.count(), 2)
  assert.match(await selected.nth(0).innerText(), /Upgrade/)
  assert.match(await selected.nth(1).innerText(), /Similar fit/)
  const get = () => page.evaluate((key) => JSON.parse(localStorage.getItem(key)), key)
  const before = await get()
  await selected.first().locator('summary').click()
  assert.match(await selected.first().innerText(), /Damage \+/)
  assert.match(await selected.first().innerText(), /Starweaver/)
  for (const width of [1440, 820, 390, 320]) {
    await page.setViewportSize({ width, height: width === 1440 ? 960 : 844 })
    await selected.first().evaluate((e) => e.scrollIntoView({ block: 'center' }))
    await page.waitForTimeout(200)
    assert(
      await panel.evaluate((el) =>
        [...el.querySelectorAll('.inner,.fitAdvice,.fitNumbers')].every(
          (x) => x.scrollWidth <= x.clientWidth + 2,
        ),
      ),
    )
    assert.doesNotMatch(await panel.innerText(), /NaN|undefined|Infinity/)
    if (width === 390 || width === 1440) await snap('advice64-' + width)
  }
  const after = await get()
  for (const k of ['gear', 'bag', 'build', 'traits', 'discipline', 'gold', 'points'])
    assert.deepEqual(after[k], before[k])
  console.log(
    'PASS separate party advice, expandable estimates, unchanged equipment and build, desktop and narrow widths',
  )
}
