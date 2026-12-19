const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  p.setDefaultTimeout(12000)
  const G = await import('./src/game.js'),
    A = await import('./src/atlas.js'),
    S = await import('./src/settlements.js'),
    N = await import('./src/scout.js')
  Math.random = A.seeded(313)
  const button = (act, id) =>
    p
      .locator(
        'button:not([inert] *)[data-act="' +
          act +
          '"]' +
          (id == null ? '' : '[data-id="' + id + '"]') +
          ':visible',
      )
      .first()
  const click = (...args) => button(...args).click()
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('chillquest.campaign.v3')))
  const fit = async () => {
    await p.waitForTimeout(250)
    const overflow = await p.evaluate(() => {
      let el = document.querySelector('.inner')
      return el.scrollWidth - el.clientWidth
    })
    assert(overflow <= 2, overflow + 'px overflow')
  }
  await p.addInitScript(() => {
    if (sessionStorage.story) {
      localStorage.setItem('chillquest.campaign.v3', sessionStorage.story)
      delete sessionStorage.story
      localStorage.setItem('chillquest.campaign.v1', 'discard')
      localStorage.setItem('chillquest.campaign.v2', 'discard')
    }
  })
  async function set(g) {
    await p.evaluate((g) => (sessionStorage.story = JSON.stringify(g)), g)
    await p.reload()
    await p.evaluate(() => document.fonts.ready)
  }
  const g = G.fresh()
  g.policy = 3
  g.explore.order = { x: g.hero.x, z: g.hero.z }
  g.homeId = 'hearthmere'
  const v = g.settlements.hearthmere
  v.unlocked = v.seen.localJob = v.earned = true
  v.jobs[0] = 'done'
  g.gold = 156
  g.gems = 23
  g.points = 2
  g.level = 3
  G.recalc(g)
  await set(g)
  assert(
    await p.evaluate(
      () =>
        !localStorage.getItem('chillquest.campaign.v1') && !localStorage.getItem('chillquest.campaign.v2'),
    ),
  )
  await p.locator('.navbtn.pending').waitFor()
  await p.keyboard.press('q')
  await fit()
  await snap('decisions17')
  await p.setViewportSize({ width: 390, height: 844 })
  await fit()
  await snap('decisions17-390')
  await click('decideTown', 0)
  assert.equal((await state()).settlements.hearthmere.choice, 'crossing')
  await p.reload()
  await p.keyboard.press('q')
  await fit()
  assert.equal(await button('decideTown', 1).count(), 0)
  assert.equal((await state()).settlements.hearthmere.choice, 'crossing')
  await click('tracePassage', 0)
  assert((await state()).explore.order)
  await p.setViewportSize({ width: 1440, height: 900 })
  assert(G.decideTown(g, S.towns[0], 'crossing'))
  const pt = S.passagePoint(S.towns[0])
  Object.assign(g.hero, { x: pt.x, z: pt.z, facing: 0 })
  N.observe(g)
  g.explore.order = { x: pt.x, z: pt.z }
  g.phase = 'door'
  g.wait = 4
  g.site = 'postern'
  await set(g)
  await p.waitForTimeout(480)
  await snap('steps17')
  await click('enter')
  assert.equal((await state()).deep.via, 'postern')
  await p.reload()
  await p.keyboard.press('q')
  await fit()
  assert.equal((await state()).deep.via, 'postern')
  const b = G.fresh()
  b.policy = 3
  b.explore.order = { x: b.hero.x, z: b.hero.z }
  for (const t of S.towns) {
    const v = b.settlements[t.id]
    v.unlocked = v.seen.localJob = v.earned = true
    v.jobs[0] = 'done'
  }
  await set(b)
  await p.keyboard.press('q')
  await click('decideTown', 3)
  await click('decideTown', 5)
  await click('decideTown', 1)
  await p.reload()
  await p.keyboard.press('q')
  await fit()
  const saved = await state()
  assert.equal(saved.settlements.kilnreach.choice, 'smith')
  assert.equal(saved.settlements.kilnreach.jobs[2], 'available')
  assert.equal(saved.settlements.starwatch.choice, 'watch')
  assert.equal(saved.settlements.hearthmere.choice, 'supply')
  await snap('outcomes17')
  await p.keyboard.press('Escape')
  await click('settings')
  await click('new')
  await p.locator('#opening [data-menu="chooseClass"][data-value="vanguard"]').click()
  await p.locator('#opening [data-menu="confirmLook"]').click()
  await p.locator('#opening [data-menu="begin"]').click()
  await p.locator('#saveNotice [data-menu=saveOK]').click()
  await p.locator('#crossing [data-finish]').click()
  const second = () => p.evaluate(() => JSON.parse(localStorage.getItem('chillquest.campaign.v3.2')))
  await p.reload()
  assert.deepEqual((await state()).settlements, saved.settlements)
  assert(!(await second()).settlements.hearthmere.choice)
  assert(!(await second()).settlements.kilnreach.choice)
  await click('settings')
  if (!await p.locator('.idlePrefs[open]').count()) await p.locator('.idlePrefs summary').click()
  await click('townPlan', 5)
  assert.equal((await second()).settlements.kilnreach.preference, 'smith')
  assert.deepEqual((await state()).settlements, saved.settlements)
  await p.setViewportSize({ width: 390, height: 844 })
  await fit()
  console.log(
    'PASS desktop and mobile town decisions, dungeon entry, reload, fresh start and Idle preferences',
  )
}
