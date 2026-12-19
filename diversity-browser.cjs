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

  const g=G.fresh('ranger', 44)
  g.high=1 // Unlock the technique controls on the skill page.
  g.level=6
  g.points=5
  for(const i of [1,2,4]) assert(learn(g,i,0))
  g.gear[4]=G.item(g,4,1)
  g.gear[4].requires=g.archetype
  g.gear[0].weapon='longbow'
  g.bag=[{...G.item(g,0,1),weapon:'arbalest',requires:'ranger'}]
  G.recalc(g)
  await load(g)
  await p.keyboard.press('t')
  await click('inspect',2)
  const panel=p.locator('.techPanel')
  await panel.locator('summary').click()
  await click('technique',1)
  await click('technique',3)
  assert.equal((await state()).weaponArt,true)
  assert.equal((await state()).supportArt,'winter')
  assert.equal(await panel.locator('[aria-pressed=true]').count(),2)
  assert.match(await p.locator('.skillFocus').innerText(),/Crossfire/)
  await resize(1320)
  await panel.scrollIntoViewIfNeeded()
  await snap('techniques601')
  await resize(390)
  await panel.evaluate(el=>el.scrollIntoView({block:'start'}))
  await snap('techniques601narrow')
  await click('technique',4)
  assert.equal((await state()).supportArt,'well')
  await p.keyboard.press('Escape')
  await p.keyboard.press('i')
  await check()
  assert.match(await p.locator('.packSide').innerText(),/Crossfire → Concentrate/)
  await panel.locator('summary').click()
  await click('technique',0)
  assert.equal((await state()).weaponArt,false)
  await check()
  await click('loadouts')
  await click('saveBuild',0)
  assert.match(await p.locator('.savedBuilds').innerText(),/Second wind/)
  await check()
  console.log('Technique choice, replacement preview and loadout passed')
}
