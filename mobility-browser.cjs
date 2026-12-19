const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  const G = await import('./src/game.js'),
    M = await import('./src/mobility.js'),
    A = await import('./src/atlas.js')
  Math.random = A.seeded(441)
  const make = (name = 'vanguard') => {
    const g = G.fresh(name)
    g.level = 4
    g.points = 3
    g.policy = 3
    g.explore.order = { x: 0, z: 0 }
    G.recalc(g)
    return g
  }
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('chillquest.campaign.v3')))
  const set = async (g, lock = false) => {
    await p.evaluate(
      ({ g, lock }) => {
        sessionStorage.motionFixture = JSON.stringify(g)
        sessionStorage.motionLock = +lock
      },
      { g, lock },
    )
    await p.reload()
    await p.evaluate(() => document.fonts.ready)
    if (lock) await frame(0)
  }
  const frame = (ms = 45) => p.evaluate((ms) => window.stepFrame(ms), ms)
  await p.addInitScript(() => {
    if (sessionStorage.motionFixture) {
      localStorage.setItem('chillquest.campaign.v3', sessionStorage.motionFixture)
      delete sessionStorage.motionFixture
    }
    if (+sessionStorage.motionLock) {
      let t
      const queue = []
      window.requestAnimationFrame = (cb) => queue.push(cb)
      window.stepFrame = (ms) => {
        t = t ? t + ms : performance.now()
        for (const fn of queue.splice(0)) fn(t)
      }
    }
  })
  assert(!(await p.locator('#mobility').isVisible()))
  await set(make())
  await p.keyboard.press('k')
  await p.locator('.motionChoices label:has([value=blink])').click({ timeout: 4500 })
  await p.locator('.motionChoices label:has([value=push])').click()
  await p.selectOption('select[name=moveWhen]', 'avoid')
  await p.selectOption('select[name=forceWhen]', 'counter')
  await p.selectOption('select[name=priority]', 'breach')
  await p.evaluate(() => (document.querySelector('.inner').scrollTop = 0))
  await snap('moves14')
  await p.locator('button[data-act=planUse]').first().click()
  await p.reload()
  const saved = (await state()).plans[0]
  assert.deepEqual(
    [saved.step, saved.force, saved.moveWhen, saved.forceWhen, saved.priority],
    ['blink', 'push', 'avoid', 'counter', 'breach'],
  )
  assert.equal(await p.locator('#mob0').getAttribute('aria-label'), 'Blink')
  await p.keyboard.press('c')
  for (const width of [320, 390, 600, 620, 650, 768, 960, 1024, 1280, 1440]) {
    await p.setViewportSize({ width, height: width <= 650 ? 844 : 900 })
    await p.waitForTimeout(100)
    const rects = await p.evaluate(() =>
      Array.from(document.querySelectorAll('footer section'))
        .map((e) => e.getBoundingClientRect())
        .filter((b) => b.width && b.height)
        .map((b) => [Math.round(b.left), Math.round(b.right), Math.round(b.y), Math.round(b.bottom)]),
    )
    const fail = rects.some(
      ([x, y, top, bottom], i) =>
        x < -2 ||
        y > width + 2 ||
        bottom > 905 ||
        rects.slice(0, i).some(([l, r, t, b]) => r > x + 2 && l < y - 2 && t < bottom - 2 && b > top + 2),
    )
    if (fail) console.log('overlap', width, rects)
    assert(!fail)
    if (width === 390) {
      await p.keyboard.press('k')
      await p.waitForTimeout(2300)
      assert(
        await p.evaluate(() => {
          let e = document.querySelector('.inner')
          return e.scrollWidth <= e.clientWidth + 2
        }),
      )
      await snap('mobileplans14')
      await p.keyboard.press('Escape')
    }
  }
  console.log('PASS saved tactics, controls and responsive layout')
  function battle(name, affix) {
    const g = make(name)
    G.setManual(g, true)
    g.phase = 'fight'
    g.enemies = g.wild.splice(0, 3)
    g.wild = []
    for (const [i, u] of g.enemies.entries()) {
      const [x, z] = [
        [4.6, 0],
        [1.7, 0.75],
        [2.4, -1.75],
      ][i]
      Object.assign(u, { x, z, originX: x, originZ: z, cd: 1.5, max: 170, hp: 170, special: 50 })
    }
    const e = g.enemies[0]
    e.elite = true
    e.affix = affix
    e.wind = M.eliteWind(g, e, g.hero)
    e.size *= 1.18
    G.selectTarget(g, e.id)
    return g
  }
  await set(battle('vanguard', 'rush'), true)
  await frame(135)
  await snap('elite14')
  await p.keyboard.press('d')
  assert.equal((await state()).enemies[0].motion.kind, 'pull')
  await frame(115)
  await snap('pull14')
  await frame(200)
  await p.mouse.move(985, 430)
  await p.keyboard.press('e')
  assert.equal((await state()).hero.motion?.kind, 'dash')
  await frame(126)
  await snap('dash14')
  await set(battle('arcanist', 'blink'), true)
  await p.keyboard.press('d')
  assert.equal((await state()).enemies[1].motion?.kind, 'push')
  await frame(110)
  await snap('push14')
  await p.evaluate(() => document.querySelector('#mob0').click())
  await p.mouse.move(470, 525)
  await frame(110)
  await snap('aim14')
  await p.mouse.click(470, 525)
  assert.equal((await state()).hero.motion?.kind, 'blink')
  await frame(103)
  await snap('blink14')
  await p.setViewportSize({ width: 390, height: 844 })
  await set(battle('arcanist', 'pull'), true)
  await frame(127)
  await snap('mobphone14')
  console.log('PASS enemy cues, E and D hotkeys, tap aiming, dash, blink, push, pull and mobile combat')
}
