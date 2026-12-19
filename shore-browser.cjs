const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
module.exports = async (p, snap) => {
  p.setDefaultTimeout(15000)
  const fixtures = execFileSync(process.execPath, ['shore-test.mjs'], {
    encoding: 'utf8',
    maxBuffer: 8 * 1024 * 1024,
    env: { ...process.env, SHORE_SCENES: '1' },
  })
  const scenes = Object.fromEntries(
    fixtures
      .split('\n')
      .filter((s) => s.startsWith('SCENE '))
      .map((s) => JSON.parse(s.slice(6))),
  )
  const key = 'chillquest.campaign.v3'
  const state = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
  const panel = p.locator('#panel .inner')
  const button = (act) => panel.locator('[data-act="' + act + '"]').first()
  await p.addInitScript((k) => {
    if (!sessionStorage.shoreScene) return
    localStorage.setItem(k, sessionStorage.shoreScene)
    delete sessionStorage.shoreScene
  }, key)
  const load = async (name, open = null) => {
    const g = scenes[name]
    assert(g)
    g.userPaused = true
    g.musicLevel = 0
    g.sound = false
    if (open) g.town.open = open
    await p.evaluate((g) => (sessionStorage.shoreScene = JSON.stringify(g)), g)
    await p.reload()
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(330)
  }
  const fit = async () => {
    const sizes = await p
      .locator('#panel .inner, .shoreLead, .shoreTools')
      .evaluateAll((els) =>
        els.filter((el) => el.clientWidth).map((el) => [el.className, el.clientWidth, el.scrollWidth]),
      )
    assert(
      sizes.every(([, w, s]) => s <= w + 3),
      JSON.stringify(sizes),
    )
  }
  await load('missingBell')
  await p.keyboard.press('q')
  await p.locator('#shore-leads').scrollIntoViewIfNeeded()
  const lead=p.locator('#shore-leads .shoreLead').first()
  assert.match(await lead.innerText(), /Bell Keeper in Thornwatch Crypt/)
  assert.match(await lead.locator('.nextAction').innerText(),/Wear the Undertow Bell/)
  await fit()
  await snap('missingBell51')
  await load('rope')
  await p.keyboard.press('q')
  await p.locator('.homeNote', { hasText: 'Follow lead' }).first().click()
  assert.match(await p.locator('#shore-leads').innerText(), /Undertow Bell/)
  await fit()
  await snap('shoreJournal35')
  await p.setViewportSize({ width: 390, height: 844 })
  await button('shorePin').scrollIntoViewIfNeeded()
  await fit()
  await snap('shorePhone35')
  await button('shorePin').click()
  assert.equal((await state()).explore.pin.x, 18)
  await p.setViewportSize({ width: 1280, height: 800 })
  await load('answer')
  await snap('shore35')
  assert((await state()).shore.answered)
  await load('lights')
  await snap('shoreLights35')
  await load('order', 'brew')
  await panel.locator('.shoreLead').waitFor()
  assert.match(await panel.locator('.shoreLead').innerText(), /Nemesis first/)
  await fit()
  await button('tactics').click()
  await p.locator('#strategy').waitFor()
  await load('forge', 'forge')
  await button('shoreCast').waitFor()
  await fit()
  await snap('runaForge35')
  await p.setViewportSize({ width: 390, height: 844 })
  await fit()
  await button('shoreCast').click()
  assert((await state()).keepsake.display)
  assert.equal(await button('shoreCast').count(), 0)
  await p.setViewportSize({ width: 1280, height: 800 })
  await load('replica')
  await snap('runa35')
  console.log(
    'PASS journal to pin, real 3D dock and lit landing, inn to tactics, forge replica, mobile fit',
  )
}
