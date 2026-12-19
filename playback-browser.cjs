const assert = require('node:assert/strict')
module.exports = async (page, snap) => {
  page.setDefaultTimeout(9000)
  const idle = page.locator('#auto')
  const speed = n => page.locator('[data-act=speed][data-id="' + n + '"]')
  const verify = async (on, rate) => {
    assert.equal(await idle.getAttribute('aria-checked'), String(on))
    assert.equal(await idle.locator('b').textContent(), on ? 'On' : 'Off')
    assert.equal(await page.locator('.speeds button:visible').count(), 4)
    assert.deepEqual(await page.locator('.speeds button').allTextContents(), ['½×','1×','2×','3×'])
    assert.equal(await page.locator('.speeds [aria-pressed=true]').count(), 1)
    assert.equal(await speed(rate).getAttribute('aria-pressed'), 'true')
    assert.match(await speed(rate).getAttribute('class'), /chosen/)
    const state = await page.evaluate(() => {
      const g = JSON.parse(localStorage.getItem('chillquest.campaign.v3'))
      return [g.idle, g.speed]
    })
    assert.deepEqual(state, [on, rate])
  }
  await idle.waitFor()
  await verify(false, 1)
  await speed(2).click()
  await idle.click()
  await verify(true, 2)
  for (const rate of [3,1,0.5]) {
    await speed(rate).click()
    await verify(true, rate)
  }
  await snap('idleHalf')
  await page.reload()
  await idle.waitFor()
  await verify(true, 0.5)
  await idle.click()
  await verify(false, 0.5)
  for (const [width,height] of [[390,844],[320,640],[844,390]]) {
    await page.setViewportSize({width,height})
    await speed(1).click()
    await idle.click()
    await verify(true, 1)
    await speed(0.5).click()
    await verify(true, 0.5)
    await snap('idleHalf'+width)
    const overflow = await page.locator('.speeds button,#auto').evaluateAll(nodes => nodes
      .filter(b => b.scrollWidth > b.clientWidth + 1 || b.getBoundingClientRect().right > innerWidth + 1)
      .map(b => [b.textContent, b.clientWidth, b.scrollWidth]))
    assert.deepEqual(overflow, [])
    await idle.click()
    await verify(false, 0.5)
  }
  console.log('PASS Idle switch, speed buttons, persistence and narrow layouts')
}
