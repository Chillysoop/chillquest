const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  p.setDefaultTimeout(12000)
  const G = await import('./src/game.js'),
    T = await import('./src/town.js'),
    { decision } = await import('./src/decisions.js'),
    { seeded } = await import('./src/atlas.js')
  Math.random = seeded(441)
  const g = G.fresh()
  g.speed = 3
  g.policy = 0
  g.gear[0].stats.atk += 45
  g.gear[1].stats.def += 58
  G.recalc(g)
  const next = (expected) => {
    for (let i = 0; i < 20000 && !decision(g); i++) G.playStep(g, 0.025)
    assert.equal(decision(g), expected)
  }
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('chillquest.campaign.v3')))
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
  const held = p.locator('#status.waiting')
  async function fit() {
    await held.waitFor()
    assert(!/\d+s\b/.test(await held.innerText()))
    assert(await p.locator('#pause').isDisabled())
    const sizes = await held.evaluate((el) =>
      [el, ...el.querySelectorAll('.roadcard,button')].map((node) => {
        const r = node.getBoundingClientRect()
        return [
          node.tagName,
          r.left,
          r.right,
          r.top,
          r.bottom,
          node.scrollWidth - node.clientWidth,
          innerWidth,
          innerHeight,
        ]
      }),
    )
    for (const [tag, left, right, top, bottom, extra, w, h] of sizes)
      assert(
        left >= 0 && right <= w + 1 && top >= 0 && bottom <= h + 1 && extra <= 2,
        tag + JSON.stringify(sizes),
      )
  }
  await p.addInitScript(() => {
    if (sessionStorage.example) {
      localStorage.setItem('chillquest.campaign.v3', sessionStorage.example)
      delete sessionStorage.example
    }
  })
  async function set(data) {
    await p.evaluate((x) => (sessionStorage.example = JSON.stringify(x)), data)
    await p.reload()
    await p.evaluate(() => document.fonts.ready)
    await fit()
  }
  const mobile = () => p.setViewportSize({ width: 390, height: 844 })
  const desktop = () => p.setViewportSize({ width: 1440, height: 900 })
  // Let the live 3× simulation stop itself, then check even the last substep.
  await click('home')
  await click('policy', 0)
  await click('dismiss')
  await click('speed', 3)
  await button('reviewSkills').waitFor({ timeout: 30000 })
  assert.equal((await state()).level, 2)
  await fit()
  await snap('level19')
  await click('reviewSkills')
  await click('learn', 0)
  await p.keyboard.press('Escape')
  await fit()
  await click('continueReview')
  await button('accept').waitFor({ timeout: 30000 })
  const offer = await state()
  assert.equal(offer.phase, 'offer')
  assert.equal(offer.wait, 8)
  await p.keyboard.press('Space')
  await p.keyboard.press('p')
  await p.mouse.click(610, 300, { button: 'right' })
  await p.waitForTimeout(8300)
  await fit()
  await click('settings')
  assert.equal((await state()).seconds, offer.seconds)
  await click('playStyle')
  const offerRule=p.locator('[data-setting=quests]'),levels=p.locator('[data-setting=levels]')
  assert.equal(await offerRule.inputValue(),'3')
  for(const v of ['2','1','0'])await offerRule.selectOption(v)
  assert.equal(await levels.inputValue(),'3')
  await levels.selectOption('0')
  await levels.selectOption('1')
  await snap('settings19')
  await p.locator('[data-menu=begin]').click()
  await p.reload()
  await fit()
  assert.equal((await state()).pauses.levels, false)
  await snap('quest19')
  await click('accept')
  assert.equal((await state()).quests[0], 'active')
  next('level')
  G.continueReview(g)
  next('offer')
  G.decide(g, true)
  next('reward')
  g.lootFilter = { min: 4, special: true, fit: true, upgrade: true }
  await set(g)
  await snap('pause19')
  await mobile()
  await fit()
  await snap('pause19-mobile')
  await click(
    'bag',
    g.bag.findIndex((x) => x.id === g.review.item),
  )
  assert((await p.locator('.detail').innerText()).includes(g.review.name))
  await click('equip')
  await click('dismiss')
  assert((await held.innerText()).includes('Equipped by'))
  await p.reload()
  await fit()
  assert.equal((await state()).gold, g.gold)
  await click('continueReview')
  assert.equal((await state()).review, undefined)
  await desktop()
  G.continueReview(g)
  next('stop')
  await set(g)
  await click('shop')
  await click('dismiss')
  await fit()
  await click('leave')
  G.leave(g)
  next('trade')
  await set(g)
  await snap('trade19')
  await click(g.town.trade)
  await click('dismiss')
  await fit()
  await click('continueReview')
  G.continueReview(g)
  next('trade')
  G.continueReview(g)
  next('offer')
  await set(g)
  await fit()
  await click('goLocal')
  T.townChoice(g, true)
  next('reward')
  assert(g.pendingLevel && g.review.council)
  await set(g)
  await snap('council19')
  await mobile()
  await fit()
  await snap('council19-mobile')
  await click('traits')
  await click('trait', 0)
  await click('dismiss')
  await click('council')
  await click('decideTown', 0)
  await click('dismiss')
  assert.equal((await state()).settlements.hearthmere.choice, 'crossing')
  await fit()
  await click('continueReview')
  assert(!(await state()).pendingLevel)
  await desktop()
  await set(g)
  await click('idle')
  assert((await state()).idle)
  assert(!(await state()).review)
  assert(!(await state()).settlements.hearthmere.choice)
  assert.equal(await held.count(), 0)
  console.log(
    'PASS live 3x freeze, saved offers, no timeout, preferences, item review, trade, council, traits and Idle on desktop and phone',
  )
}
