const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  p.setDefaultTimeout(12000)
  const menu = (k) =>
    p
      .locator('#opening [data-menu="' + k + '"]')
      .first()
      .click()
  const button = (k, v) =>
    p
      .locator(
        'button:not([inert] *)[data-act="' +
          k +
          '"]' +
          (v != null ? '[data-id="' + v + '"]' : '') +
          ':visible',
      )
      .first()
  const act = (k, v) => button(k, v).click()
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('chillquest.campaign.v3')))
  const restore = async () => {
    const g = await state()
    await p.reload()
    await menu('resume')
    await p.locator('#status.waiting').waitFor()
    const copy = await state()
    assert.equal(g.seconds, copy.seconds)
    assert.equal(g.speed, copy.speed)
    assert.deepEqual(g.build, copy.build)
    assert.deepEqual(g.gear, copy.gear)
    assert.deepEqual(g.review, copy.review)
    assert.equal(g.gold, copy.gold)
    assert.equal(g.phase, copy.phase)
  }
  await menu('new')
  await p.locator('#opening [data-menu="chooseClass"][data-value="vanguard"]').click()
  await menu('confirmLook')
  await p.locator('#hearthStart').uncheck()
  // The default collects fixed rewards without interrupting play. Opt into
  // individual reviews for the persistence checks below.
  await menu('customize')
  const rewards = p.locator('[data-setting="rewards"]')
  assert.equal(await rewards.inputValue(), '1')
  await rewards.selectOption('0')
  await p.evaluate(() => {
    let n = 441
    Math.random = () => (n = (Math.imul(1664525, n) + 1013904223) >>> 0) / 4294967296
  })
  await menu('begin')
  await p.locator('#saveNotice [data-menu=saveOK]').click()
  const start = await state()
  assert(!start.manual && !start.idle && start.mode === 'chill' && start.speed === 1 && start.policy === 1)
  assert.equal(start.pauses.rewards, true)
  assert.deepEqual(start.slots, [0])
  await snap('chill-walk24')
  const reviewSkills = p.locator('#status.waiting [data-act=reviewSkills]')
  await reviewSkills.waitFor({ timeout: 60000 })
  const level = await state()
  assert.equal(level.level, 2)
  assert.equal(level.points, 1)
  assert.deepEqual(level.gear, start.gear)
  await snap('chill-level24')
  await restore()
  await reviewSkills.click()
  await act('inspect', 3)
  await act('learn', 0)
  await p.keyboard.press('Escape')
  assert.deepEqual((await state()).slots, [0, 3])
  assert.equal(await p.locator('#spend [data-act=reviewSkills]').count(), 0)
  await act('bag')
  // A fresh drop goes first and can belong to a different class.
  const signet = level.bag.findIndex((it) => it.origin === 'Starting pack')
  assert(signet >= 0)
  await act('select', signet)
  const idx = await button('equip').getAttribute('data-id')
  assert.equal(Number(idx), signet)
  await act('equip')
  assert((await state()).gear.some((it) => it.id === level.bag[idx].id))
  await p.keyboard.press('Escape')
  await p.keyboard.press('k')
  await p.locator('#panel.tactics:visible').waitFor()
  await p.keyboard.press('Escape')
  await restore()
  await act('continueReview')
  await act('speed', 3)
  const history = []
  for (let i = 0; i < 9; i++) {
    await p.locator('#status.waiting').waitFor({ timeout: 65000 })
    const g = await state()
    const reason = g.review ? 'reward' : g.town?.trade || g.phase
    history.push(reason)
    console.log('Paused', reason, g.level, g.area)
    await restore()
    if (g.review) {
      await snap('chill-prize24')
      await act('continueReview')
    } else if (g.phase === 'offer') {
      await p.keyboard.press('Space')
      await p.waitForTimeout(1000)
      assert.equal((await state()).seconds, g.seconds)
      await act('accept')
    } else if (g.phase === 'door') await act('pass')
    else if (g.phase === 'stop' || g.town?.trade) {
      const shop = g.town?.trade || g.site
      await p.locator('#status [data-act="' + shop + '"]').click()
      await p.locator('#panel.' + shop + ':visible').waitFor()
      await p.keyboard.press('Escape')
      await act(g.town?.trade ? 'continueReview' : 'leave')
    } else if (g.town?.invite) await act('goLocal')
    else await act('continueReview')
    if (history.includes('offer') && history.includes('reward') && history.includes('stop')) break
  }
  assert(history.includes('offer') && history.includes('reward') && history.includes('stop'))
  await act('pause')
  await act('mainMenu')
  await menu('resume')
  const paused = await state()
  assert(paused.userPaused)
  await p.waitForTimeout(2400)
  assert.equal((await state()).seconds, paused.seconds)
  await act('pause')
  console.log(
    'PASS fresh Chill, auto exploration and combat, player-selected training, equipment, tactics panel, quest, reward, vendor, reload and pause',
  )
}
