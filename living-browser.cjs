const assert = require('node:assert/strict'),
  fs = require('node:fs')
const { execFileSync } = require('node:child_process')
module.exports = async (p, snap) => {
  p.setDefaultTimeout(18000)
  execFileSync(process.execPath, ['living-test.mjs'], { env: { ...process.env, FIELD_SCENES: '1' } })
  const key = 'chillquest.campaign.v3'
  const state = () => p.evaluate((key) => JSON.parse(localStorage.getItem(key)), key)
  const btn = (act) => p.locator('button:not([inert] *)[data-act="' + act + '"]:visible').first()
  const campaign = () => p.locator('#opening [data-menu="new"]').first()
  await p.addInitScript((key) => {
    if (!sessionStorage.scenario) return
    localStorage.clear()
    localStorage.setItem(key, sessionStorage.scenario)
    delete sessionStorage.scenario
  }, key)
  const setup = async (name, pause = true) => {
    const g = JSON.parse(fs.readFileSync('field28-' + name + '.json', 'utf8'))
    g.userPaused = pause
    await p.evaluate((g) => (sessionStorage.scenario = JSON.stringify(g)), g)
    await p.reload()
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(220)
  }
  const fit = async () => {
    const ok = await p.evaluate(() =>
      Array.from(document.querySelectorAll('.roadNews,.nemesis,#panel .inner,.entryPane'))
        .filter((el) => el.offsetWidth > 0)
        .every((el) => el.scrollWidth <= el.clientWidth + 3),
    )
    assert(ok, 'Overflow at ' + p.viewportSize().width)
  }
  // Open a new game through the real setup screen before loading saved encounters.
  await btn('settings').click()
  const leave = btn('mainMenu')
  if (!(await leave.count())) throw Error(await p.locator('#panel').innerText())
  await leave.click()
  await campaign().click()
  await p.locator('#opening [data-menu="chooseClass"][data-value="vanguard"]').click()
  await p.locator('#opening [data-menu="confirmLook"]').click()
  await p.locator('#worldSeed').fill('1234q56789')
  await p.locator('[data-menu="mode"][data-value="active"]').click()
  // Enter the open world directly so M shows the seeded surface map.
  await p.locator('#hearthStart').uncheck()
  assert.equal(await p.locator('#worldSeed').inputValue(), '12345678')
  await fit()
  await snap('setup28')
  await p.setViewportSize({ width: 320, height: 720 })
  await fit()
  await p.locator('[data-menu="begin"]').click()
  await p.locator('#saveNotice [data-menu=saveOK]').click()
  await p.keyboard.press('m')
  assert(
    await p.evaluate(() =>
      Object.values(localStorage).some((data) => data.includes('"worldSeed":12345678')),
    ),
  )
  assert((await p.locator('.seedMark').innerText()).includes('12345678'))
  await snap('seed28')
  await p.setViewportSize({ width: 1440, height: 900 })
  for (const n of ['fight', 'smoke', 'patrol', 'raid']) {
    await setup(n)
    await snap(n + '28')
  }
  await setup('sale', false)
  assert.match(await p.locator('#status').innerText(), /Caravan sale/)
  const old = await state()
  await btn('shop').click()
  assert.match(await p.locator('#panel').innerText(), /−25%/)
  await snap('trade28')
  await btn('buy').click()
  assert((await state()).gold < old.gold)
  await btn('dismiss').click()
  await btn('leave').click()
  assert(!(await state()).caravan)
  await setup('journal')
  await p.keyboard.press('q')
  await p.locator('#panel.quests .journalFold summary').filter({ hasText: 'News from the road' }).click()
  await p.locator('.nemesis').waitFor({ state: 'visible' })
  assert.match(await p.locator('.nemesis').innerText(), /28%/)
  const r = (await state()).rivals.hearthmere
  assert((await p.locator('.nemesis').innerText()).includes(r.name))
  await snap('rival28')
  await fit()
  await p.setViewportSize({ width: 320, height: 720 })
  await fit()
  await snap('rivalPhone28')
  await btn('defendRoad').click()
  assert((await state()).explore.pin)
  await p.reload()
  assert.deepEqual((await state()).rivals.hearthmere, r)
  console.log(
    'PASS setup, shared world seed, cart, faction duel, siege, saved pin and caravan trading, desktop and mobile',
  )
}
