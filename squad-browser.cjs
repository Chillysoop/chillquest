const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  const G = await import('./src/game.js')
  const { learn } = await import('./src/skills.js')
  const { seeded } = await import('./src/atlas.js')
  Math.random = seeded(841)
  p.setDefaultTimeout(14000)
  const key = (k) => p.keyboard.press(k)
  const click = (a, id) =>
    p
      .locator('#panel button[data-act="' + a + '"]' + (id == null ? '' : '[data-id="' + id + '"]'))
      .first()
      .click()
  const save = () => p.evaluate(() => JSON.parse(localStorage.getItem('chillquest.campaign.v3')))
  const f = p.locator('#partyOrders')
  const shape = (k) => f.locator('input[value="' + k + '"]+span').click()
  const name = f.locator('input[name=title]')
  const fit = async () =>
    assert(
      await p.evaluate(() => {
        const el = document.querySelector('#panel .inner')
        return el.scrollWidth <= el.clientWidth + 1 && document.body.scrollWidth <= innerWidth + 1
      }),
      'overflow',
    )
  await key('h')
  assert.equal(await p.locator('#panel button[data-act=squad]').count(), 0)
  await key('Escape')
  await p.addInitScript(() => {
    if (sessionStorage.scene) {
      localStorage.setItem('chillquest.campaign.v3', sessionStorage.scene)
      delete sessionStorage.scene
    }
  })
  async function load(g) {
    await p.evaluate((g) => (sessionStorage.scene = JSON.stringify(g)), g)
    await p.reload()
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(250)
  }
  const g = G.fresh('ranger')
  g.level = 14
  g.points = 13
  g.phase = 'win'
  G.advance(g)
  g.userPaused = true
  learn(g, 1, 0)
  G.recalc(g)
  await load(g)
  await key('h')
  await click('recruit', 1)
  await click('squad')
  await click('partyTab', 2)
  assert.match(await f.locator('.linkHelp').innerText(), /Inactive/)
  await shape('guard')
  await name.fill('Watch & ward')
  await f.locator('select[name=reply]').selectOption('0')
  await click('partySave')
  let data = await save()
  assert.equal(data.squad.plans[2].name, 'Watch & ward')
  assert.equal(data.squad.plans[2].aim, 'guard')
  await p.reload()
  await p.waitForTimeout(300)
  await key('k')
  await click('squad')
  assert.equal(await name.inputValue(), 'Watch & ward')
  await click('partyTab', 1)
  await fit()
  await snap('party26')
  await shape('line')
  await shape('split')
  await name.fill('Second wind')
  await click('partySave')
  await key('j')
  assert.equal(await name.inputValue(), 'Second wind')
  await p.setViewportSize({ width: 320, height: 720 })
  await fit()
  await click('partyReset')
  assert.equal(await name.inputValue(), 'Cover fire')
  await click('partySave')
  await key('j')
  await p.setViewportSize({ width: 390, height: 844 })
  await fit()
  await snap('partyMobile26')
  await click('partyTab', 0)
  await shape('line')
  await click('partySave')
  data = await save()
  assert.equal(data.squad.plans[0].shape, 'line')
  assert.equal(data.squad.plans[1].shape, 'rear')
  assert.equal(data.squad.plans[2].name, 'Watch & ward')
  await key('h')
  await click('swap')
  await click('squad')
  assert.match(await f.locator('.linkSkills').innerText(), /Ash opens/)
  await p.setViewportSize({ width: 1440, height: 900 })
  await click('partyTab', 1)
  await click('partySave')
  // Reload a paused engagement after the opening hit, then let the ally act.
  const scene = await save()
  const e = scene.wild[0]
  Object.assign(e, { x: scene.hero.x + 3, z: scene.hero.z, max: 5000, hp: 5000, cd: 60, special: 60 })
  scene.enemies = [e]
  scene.wild = []
  scene.phase = 'fight'
  scene.partner.cds[0] = 1.6
  G.step(scene, 0.025)
  assert(scene.link)
  await load(scene)
  await snap('link26')
  await key('Space')
  await p.waitForTimeout(3000)
  await key('Space')
  const result = await save()
  assert(result.seconds > scene.seconds)
  assert(result.enemies[0].hp < scene.enemies[0].hp)
  console.log(
    'PASS Chapter II recruitment, party editor, rules, desktop and mobile, reset, save, leader swap and combat',
  )
}
