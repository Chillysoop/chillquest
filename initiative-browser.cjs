const assert = require('node:assert/strict')
const fs = require('node:fs')
const { execFileSync } = require('node:child_process')
module.exports = async (p, snap) => {
  p.setDefaultTimeout(12000)
  execFileSync(process.execPath, ['initiative-test.mjs'], { env: { ...process.env, ROAD_SCENES: '1' } })
  const key = 'chillquest.campaign.v3'
  const state = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
  const button = (a, i) =>
    p
      .locator(
        'button:not([inert] *)[data-act="' +
          a +
          '"]' +
          (i === undefined ? '' : '[data-id="' + i + '"]') +
          ':visible',
      )
      .first()
  const click = (a, i) => button(a, i).click()
  const fit = async () => {
    const over = await p.evaluate(() =>
      Array.from(
        document.querySelectorAll('#panel, #panel .inner,.detourChoice,.detourReserve,.wanderTools'),
      )
        .filter((el) => el.clientWidth && el.scrollWidth > el.clientWidth + 2)
        .map((el) => [el.className, el.clientWidth, el.scrollWidth]),
    )
    assert.deepEqual(over, [])
  }
  await p.addInitScript((k) => {
    if (!sessionStorage.road) return
    localStorage.clear()
    localStorage.setItem(k, sessionStorage.road)
    delete sessionStorage.road
  }, key)
  const load = async (name, pause = true) => {
    const g = JSON.parse(fs.readFileSync('route29-' + name + '.json', 'utf8'))
    g.userPaused = pause
    await p.evaluate((g) => (sessionStorage.road = JSON.stringify(g)), g)
    await p.reload()
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(250)
    return g
  }
  const road = await load('wagon')
  assert.match(await p.locator('#trailText').innerText(), /Protecting/)
  assert.match(await p.locator('#trailDist').innerText(), /s/)
  await snap('approach29')
  await p.keyboard.press('m')
  await fit()
  await snap('plan29')
  await click('detours')
  await fit()
  await snap('detours29')
  await click('preference', 1)
  await click('roadReserve', 2)
  assert.equal((await state()).priorities.reserve, 2)
  assert.equal((await state()).priorities.star, false)
  await p.reload()
  await p.keyboard.press('m')
  await click('detours')
  assert.equal(await button('preference', 1).getAttribute('aria-checked'), 'false')
  assert.deepEqual((await state()).explore.goal, road.explore.goal)
  for (const [width, height] of [
    [390, 844],
    [320, 640],
    [844, 390],
  ]) {
    await p.setViewportSize({ width, height })
    await fit()
    if (width === 390) await snap('detoursPhone29')
    await click('backToMap')
    await fit()
    await click('detours')
  }
  await click('passDetour')
  const skipped = await state()
  assert.equal(skipped.atlas[0].passed.rescue, true)
  assert.deepEqual(skipped.explore.goal, road.explore.goal.resume)
  await p.setViewportSize({ width: 1440, height: 900 })
  await p.keyboard.press('k')
  await click('planTab', 1)
  await p.locator('#strategy select[name="priority"]').selectOption('nemesis')
  await p.locator('select[name="forceWhen"]').selectOption('escape')
  await p.locator('select[name="rule1"]').selectOption('smoke')
  await click('planSave', 1)
  await click('sequence', 1)
  await p.locator('select[name="fornemesis"]').selectOption('1')
  await snap('tactics29')
  await click('seqSave')
  await p.keyboard.press('Escape')
  await p.reload()
  const saved = await state()
  assert.equal(saved.plans[1].priority, 'nemesis')
  assert.equal(saved.plans[1].forceWhen, 'escape')
  assert.equal(saved.plans[1].rules[1], 'smoke')
  assert.equal(saved.matchups.nemesis, 1)
  await load('star')
  assert.match(await p.locator('#trailText').innerText(), /Gathering/)
  await snap('star29')
  await load('wagon', false)
  await p.waitForFunction(
    (k) => JSON.parse(localStorage.getItem(k)).atlas[0].traffic.trade === 'selling',
    key,
    { timeout: 35000 },
  )
  await snap('rescued29')
  console.log(
    'PASS live detour, sale, star timer, desktop and phone layouts, settings, skip, reload, tactics and matchup',
  )
}
