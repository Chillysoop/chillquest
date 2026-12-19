const assert = require('node:assert/strict')
const fs = require('node:fs')
const { execFileSync } = require('node:child_process')
module.exports = async (p, snap) => {
  p.setDefaultTimeout(8500)
  execFileSync(process.execPath, [require.resolve('./labyrinth-test.mjs')], { env: { ...process.env, MAP_SCENES: '1' } })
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
        document.querySelectorAll(
          '#panel,#panel .inner,.floorChart,.survey,.surveyBody,.roadcard,.roadcard .actions',
        ),
      )
        .filter((el) => el.clientWidth && el.scrollWidth > el.clientWidth + 2)
        .map((el) => [el.className, el.clientWidth, el.scrollWidth]),
    )
    assert.deepEqual(over, [])
  }
  await p.addInitScript((k) => {
    if (!sessionStorage.chart) return
    localStorage.clear()
    localStorage.setItem(k, sessionStorage.chart)
    delete sessionStorage.chart
  }, key)
  const load = async (name, pause = true) => {
    const g = JSON.parse(fs.readFileSync('chart30-' + name + '.json', 'utf8'))
    g.userPaused = pause
    if (name === 'waypoint') g.town.open = 'waypoint'
    await p.evaluate((g) => (sessionStorage.chart = JSON.stringify(g)), g)
    await p.reload()
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(400)
    return g
  }
  const assertDoor = async () => {
    const card = p.locator('#status .entrance')
    await card.waitFor()
    assert.deepEqual(await card.locator('button').evaluateAll(els => els.map(el => el.dataset.act)), ['pass', 'enter'])
    assert.match(await card.locator('[data-act="pass"]').innerText(), /^Leave$/i)
    assert.match(await card.locator('[data-act="enter"]').innerText(), /^Enter\b/i)
    assert.match(await card.locator('.threatRank').innerText(), /Easy|Medium|Challenging/i)
  }
  const first = await load('door')
  await assertDoor()
  await fit()
  await snap('door30')
  assert(first.level >= 5 && !first.idle)
  await click('enter')
  assert.equal((await state()).deep.run.limit, 5)
  assert.equal((await state()).deep.run.floor, 1)
  await p.keyboard.press('m')
  await click('floorZoom', 3)
  const view = p.locator('#atlasView')
  const rect = await view.boundingBox()
  await view.click({ position: { x: rect.width / 2 + 18, y: rect.height / 2 } })
  assert((await state()).deep.pin)
  await click('clearFloorPin')
  assert(!(await state()).deep.pin)
  await p.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2)
  await p.mouse.down()
  await p.mouse.move(rect.x + rect.width / 2 + 12, rect.y + rect.height / 2, { steps: 3 })
  await p.mouse.up()
  assert(!(await state()).deep.pin)
  await load('valve')
  await snap('valve30')
  await p.keyboard.press('m')
  await click('floorZoom', 2)
  await fit()
  await snap('survey30')
  await load('descent', false)
  assert.match(await p.locator('.descentCard .threatRank').innerText(), /Easy|Medium|Challenging/i)
  await fit()
  await snap('choice30')
  await p.keyboard.press('m')
  await fit()
  await snap('map30')
  await p.keyboard.press('Escape')
  await click('deeper')
  assert.equal((await state()).deep.run.floor, 2)
  const old = await load('descent')
  await click('cashOut')
  assert.equal((await state()).ore, old.ore + 2)
  await load('waypoint', false)
  assert.equal(
    await p
      .locator(
        '[data-act="mapBook"],#surveyCode,[data-act="launchMap"],[data-act="expeditionPanel"],[data-act="contract"][data-id="1"]',
      )
      .count(),
    0,
  )
  await fit()
  await snap('waystones31')
  await click('useStone', 1)
  const after = await state()
  assert(!after.town && !after.deep && after.phase === 'walk')
  await snap('outdoors31')
  await p.keyboard.press('m')
  await click('pinEntrance', 1)
  assert((await state()).explore.pin)
  await p.waitForSelector('#status .entrance [data-act="enter"]', { timeout: 40000 })
  await assertDoor()
  await click('enter')
  assert.equal((await state()).deep.run.limit, 5)
  await load('challenge', false)
  await assertDoor()
  await p.keyboard.press('q')
  assert.match(await p.locator('#panel.quests [data-act="challenges"]').innerText(), /Quest routes/i)
  await click('challenges')
  await fit()
  await snap('challenge31')
  await click('contract', 1)
  assert.equal((await state()).contract.id, 1)
  await p.setViewportSize({ width: 390, height: 844 })
  await load('door')
  await assertDoor()
  await fit()
  await snap('doorPhone30')
  await click('pass')
  assert(!(await state()).deep && (await state()).phase !== 'door')
  await load('descent')
  await fit()
  await snap('choicePhone30')
  await p.keyboard.press('m')
  await fit()
  await snap('mapPhone30')
  await load('waypoint', false)
  await fit()
  await snap('waystonesPhone31')
  await click('useStone', 1)
  assert(!(await state()).deep)
  console.log('PASS discovery-only travel, outdoor landing, physical entrance, challenges and phone')
  console.log('PASS entrance, map, banking and descent')
}
