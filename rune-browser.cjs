const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  const G = await import('./src/game.js'),
    S = await import('./src/skills.js'),
    A = await import('./src/atlas.js')
  const button = (name, id) =>
    p
      .locator(
        'button:not([inert] *)[data-act="' +
          name +
          '"]' +
          (id == null ? '' : '[data-id="' + id + '"]') +
          ':visible',
      )
      .first()
  const click = (name, id) => button(name, id).click({ timeout: 4200 })
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('chillquest.campaign.v3')))
  const fit = async () => {
    await p.waitForTimeout(220)
    assert(
      await p.evaluate(
        () =>
          document.querySelector('.inner').scrollWidth <= document.querySelector('.inner').clientWidth + 2,
      ),
    )
    assert(
      await p.evaluate(() => [...document.querySelectorAll('#panel img')].every((i) => i.naturalWidth)),
    )
  }
  Math.random = A.seeded(608)
  const g = G.fresh()
  g.level = 11
  g.points = 10
  for (const [i, n] of [
    [0, 1],
    [0, 4],
    [1, 0],
    [1, 8],
    [2, 0],
    [2, 9],
    [3, 0],
    [3, 8],
  ])
    assert(S.learn(g, i, n))
  G.recalc(g)
  await p.addInitScript(() => {
    if (sessionStorage.runeFixture) {
      localStorage.setItem('chillquest.campaign.v3', sessionStorage.runeFixture)
      delete sessionStorage.runeFixture
    }
  })
  await p.evaluate((g) => (sessionStorage.runeFixture = JSON.stringify(g)), g)
  await p.reload()
  await click('pause')
  await p.locator('button.profile[data-act=talents]').click()
  await p.locator('#panel.talents').waitFor()
  await click('inspect', 0)
  await fit()
  await snap('skills13')
  await click('learn', 9)
  assert.equal((await state()).build[0].rune, 1)
  assert(await button('learn', 8).isDisabled())
  await fit()
  await snap('runes13')
  await click('synergies')
  assert.equal(await p.locator('.reactionCard.ready').count(), 4)
  await fit()
  await snap('synergies13')
  await p.setViewportSize({ width: 390, height: 844 })
  await fit()
  await snap('synmobile13')
  await p.locator('.tryRune').first().click({ timeout: 4300 })
  await fit()
  await click('inspect', 0)
  await p.locator('.runeCard').first().scrollIntoViewIfNeeded()
  await snap('skillmobile13')
  await click('removeRune')
  await click('learn', 8)
  assert.equal((await state()).build[0].rune, 0)
  assert.equal((await state()).points, 1)
  await p.setViewportSize({ width: 1440, height: 900 })
  await p.keyboard.press('Escape')
  await p.keyboard.press('k')
  await p.selectOption('select[name=priority]', 'marked')
  await p.selectOption('select[name=rule2]', 'combo')
  await p.selectOption('select[name=rule1]', 'chill')
  await click('planUse', 0)
  await p.reload()
  const loaded = await state()
  assert.equal(loaded.plans[0].rules[2], 'combo')
  assert.equal(loaded.plans[0].priority, 'marked')
  assert.equal(loaded.build[0].rune, 0)
  assert.equal(await p.locator('#skillRow .runeMini').count(), 4)
  console.log('PASS rune choices, point recovery, guide suggestions, mobile UI, tactics and reload')
  // Use the live render loop to catch the reaction exactly at impact.
  S.learn(g, 0, 9)
  g.phase = 'fight'
  g.enemies = g.wild.splice(0, 3)
  g.stats.crit = 0
  for (const [i, u] of g.enemies.entries()) {
    const [dx, dz] = [
      [1.41, 0.15],
      [-2.0, 1.45],
      [2.49, -2.4],
    ][i]
    Object.assign(u, {
      x: g.hero.x + dx,
      z: g.hero.z + dz,
      originX: g.hero.x + dx,
      originZ: g.hero.z + dz,
      cd: 1,
      max: 800,
      hp: 800,
      special: 40,
    })
  }
  g.cds[2] = 3
  await p.addInitScript((game) => {
    localStorage.setItem('chillquest.campaign.v3', JSON.stringify(game))
    const frames = []
    window.requestAnimationFrame = (cb) => frames.push(cb)
    let t
    const fill = CanvasRenderingContext2D.prototype.fillText
    const hits = []
    CanvasRenderingContext2D.prototype.fillText = function (...args) {
      if (this.canvas.id === 'float' && args[2] === 0) hits.push(args[0])
      return fill.apply(this, args)
    }
    window.runeFrame = (ms) => {
      t = t ? t + ms : performance.now()
      for (const cb of frames.splice(0)) cb(t)
      return hits
    }
  }, g)
  for (const [w, h] of [
    [1440, 900],
    [390, 844],
  ]) {
    await p.setViewportSize({ width: w, height: h })
    await p.reload()
    await p.evaluate(() => document.fonts.ready)
    await p.evaluate(() => runeFrame(0))
    const hits = await p.evaluate(() => runeFrame(170))
    assert(hits.includes('Flashover'), hits)
    await snap('flash' + w)
  }
  console.log('PASS live Flashover, mark icons and damage numbers on desktop and mobile')
}
