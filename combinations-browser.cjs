const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  const G = await import('./src/game.js')
  const { learn } = await import('./src/skills.js')
  const { seeded } = await import('./src/atlas.js')
  Math.random = seeded(227)
  const key = 'chillquest.campaign.v3'
  p.setDefaultTimeout(8000)
  const state = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
  const click = (name, id) =>
    p
      .locator(
        'button:not([inert] *)[data-act="' +
          name +
          '"]' +
          (id == null ? '' : '[data-id="' + id + '"]') +
          ':visible',
      )
      .first()
      .click()
  const check = async () => {
    await p.evaluate(() => document.fonts.ready)
    const details = await p.locator('#panel .inner').evaluate((el) => [el.clientWidth, el.scrollWidth])
    assert(details[0] >= details[1] - 2, 'Overflow ' + details)
    assert.doesNotMatch(await p.locator('#panel').innerText(), /undefined|NaN/)
  }
  const resize = async (width) => {
    await p.setViewportSize({ width, height: width < 500 ? 844 : 900 })
    await check()
  }
  await p.addInitScript((k) => {
    if (sessionStorage.comboFixture) {
      localStorage.setItem(k, sessionStorage.comboFixture)
      delete sessionStorage.comboFixture
    }
  }, key)
  const load = async (g) => {
    await p.evaluate((g) => (sessionStorage.comboFixture = JSON.stringify(g)), g)
    await p.reload()
    await click('pause')
  }
  const ranger = G.fresh('ranger', 44)
  ranger.level = 7
  ranger.points = 6
  ranger.bossHistory = { glow: { kills: 1, found: 0 } }
  learn(ranger, 0, 8)
  learn(ranger, 1, 0)
  G.recalc(ranger)
  await load(ranger)
  await p.keyboard.press('t')
  await click('inspect', 0)
  await check()
  await click('rangerStudy', 1)
  assert.equal((await state()).build[0].technique, 1)
  assert(await p.locator('[data-act="rangerStudy"][data-id="2"]').isDisabled())
  await p.waitForTimeout(2000)
  await p.locator('.rangerTrophy').scrollIntoViewIfNeeded()
  await snap('glowmaw35')
  await resize(390)
  await p.locator('.rangerTrophy').scrollIntoViewIfNeeded()
  await snap('glowmawPhone35')
  await click('rangerStudy', 0)
  assert.equal((await state()).build[0].rune, 0)
  assert.equal((await state()).build[0].technique, 0)
  await resize(320)
  await resize(1366)
  await p.keyboard.press('Escape')
  const g = G.fresh('vanguard', 44)
  g.high = 1 // The skill-page synergy link opens after district one.
  g.level = 6
  g.points = 5
  g.plans[0].rules[1] = 'venom'
  learn(g, 1, 0)
  g.gear[1].infusion = 3
  g.bag[0] = G.item(g, 1, 1, 1, true)
  G.recalc(g)
  await load(g)
  await click('bag')
  await p.locator('.gridpack [data-id="0"]').click()
  assert.match(await p.locator('.packSide').innerText(), /Lose last source of Venom.*Ember Nova/)
  assert.match(await p.locator('.packSide').innerText(), /Auto needs a source/)
  await check()
  await p.locator('.packSide .detail').evaluate((el) => el.scrollIntoView({ block: 'end' }))
  await snap('chain35')
  await resize(390)
  await p.locator('.buildChain').first().scrollIntoViewIfNeeded()
  await snap('chainPhone35')
  await click('equip', 0)
  await p.keyboard.press('Escape')
  await p.keyboard.press('k')
  await check()
  assert.match(await p.locator('.needsSource').innerText(), /Ember Nova waits for Venom/)
  await p.keyboard.press('Escape')
  await click('bag')
  await p.locator('.gridpack [data-id="0"]').click()
  assert.match(await p.locator('.packSide').innerText(), /Briar.*Venom.*Flashover/)
  await click('equip', 0)
  await p.keyboard.press('Escape')
  await p.keyboard.press('t')
  await click('inspect', 1)
  assert.match(await p.locator('.buildChain').innerText(), /Briar.*Ember Nova.*Flashover/)
  await click('synergies')
  await check()
  assert.match(await p.locator('.reactionCard').first().innerText(), /Briar.*Ember Nova/)
  await resize(320)
  await resize(1440)
  console.log('PASS inventory, tactic, synergy and trophy controls on desktop, 390 and 320 px layouts')
  const { stamp } = await import('./src/loot.js')
  const { applyMark } = await import('./src/runes.js')
  g.gear[5] = stamp(G.item(g, 5, 1, 1, true), 'spore')
  g.phase = 'fight'
  g.enemies = g.wild.splice(0, 3)
  g.wild = []
  g.stats.crit = 0
  for (const [id, foe] of g.enemies.entries()) {
    const x = g.hero.x + 1.3 + id
    const z = g.hero.z + id * 0.4
    Object.assign(foe, {
      x,
      z,
      originX: x,
      originZ: z,
      max: 800,
      hp: id ? 800 : 1,
      cd: 8,
      special: 40,
      speed: 0,
    })
  }
  applyMark(g, g.enemies[0], 'venom')
  // Keep the normal game renderer and advance the fight one frame at a time.
  await p.addInitScript((game) => {
    localStorage.setItem('chillquest.campaign.v3', JSON.stringify(game))
    const queue = []
    window.requestAnimationFrame = (cb) => queue.push(cb)
    let time = 0,
      spores = 0
    const fill = CanvasRenderingContext2D.prototype.fill
    CanvasRenderingContext2D.prototype.fill = function (...args) {
      if (this.canvas.id === 'float' && this.fillStyle === '#98dc55') spores++
      return fill.apply(this, args)
    }
    window.sporeFrame = (ms) => {
      time = time ? time + ms : performance.now()
      for (const cb of queue.splice(0)) cb(time)
      return spores
    }
  }, g)
  await p.reload()
  await p.evaluate(() => document.fonts.ready)
  await p.evaluate(() => sporeFrame(0))
  const sprites = await p.evaluate(() => sporeFrame(180))
  assert(sprites > 0, 'Spore Crown patch visible in combat')
  await snap('spores35')
  console.log('PASS Spore Crown patch rendered in combat')
}
