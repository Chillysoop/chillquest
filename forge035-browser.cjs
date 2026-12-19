const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  p.setDefaultTimeout(16000)
  const [G, T, H, { seeded }, { temperInfo }, { relics }] = await Promise.all([
    import('./src/game.js'),
    import('./src/town.js'),
    import('./src/hearth.js'),
    import('./src/atlas.js'),
    import('./src/legacies.js'),
    import('./src/loot.js'),
  ])
  const key = 'chillquest.campaign.v3'
  const state = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
  const button = (act, id) =>
    p
      .locator(
        '#panel button[data-act="' + act + '"]' + (id == null ? '' : '[data-id="' + id + '"]') + ':visible',
      )
      .first()
  const click = (act, id) => button(act, id).click()
  const tab = async (id) => {
    await click('smithTab', id)
    assert.equal(await button('smithTab', id).getAttribute('aria-pressed'), 'true')
    assert.equal(await p.locator('.smithTabs [aria-pressed=true]').count(), 1)
  }
  const fits = async () => {
    const overflow = await p
      .locator('#panel')
      .evaluate((el) =>
        [el, el.querySelector('.inner'), el.querySelector('.smithTabs')]
          .filter(Boolean)
          .map((v) => [v.className, v.scrollWidth - v.clientWidth]),
      )
    assert(
      overflow.every(([, d]) => d < 2),
      JSON.stringify(overflow),
    )
  }

  // Walk a real campaign to the smith. Resume at the instant the counter opens.
  Math.random = seeded(1056)
  const g = G.fresh('vanguard', 57)
  g.gear[0] = G.item(g, 0, 2, 3)
  g.gear[1] = G.item(g, 1, 3, 4)
  g.gear[1].locked = true
  g.level = 5
  g.points = 4
  g.gold = g.gems = 800
  g.stones[0] = 1
  g.recipes = ['ferry']
  G.recalc(g)
  const until = (condition) => {
    for (let i = 0; i < 1400 && !condition(); i++) G.playStep(g, 0.025)
    assert(condition())
  }
  assert(T.beginAtHearthmere(g))
  until(() => g.town?.prologue === 'talk')
  assert(H.answerOpening(g, 0))
  until(() => !g.town)
  assert(H.visitFriend(g, 2))
  until(() => g.town?.open === 'forge')
  assert.equal(g.town.at, 'forge')
  await p.addInitScript((k) => {
    if (sessionStorage.fixture) {
      localStorage.setItem(k, sessionStorage.fixture)
      delete sessionStorage.fixture
    }
  }, key)
  await p.evaluate((g) => (sessionStorage.fixture = JSON.stringify(g)), g)
  await p.reload()
  await p.locator('#panel.forge:visible').waitFor()
  assert.deepEqual(await p.locator('.smithTabs button').allTextContents(), [
    'Improve',
    'Craft',
    'Components',
    'Recipes',
  ])
  assert.equal(await button('smithTab', 0).getAttribute('aria-pressed'), 'true')
  await click('select', 1)
  assert(await button('enhance', 1).isDisabled())
  assert(await button('temperMenu', 1).isDisabled())
  await click('select', 0)
  await snap('forge035-improve')
  await fits()
  const before = await state()
  const [gold, cost] = G.upgradeCost(before.gear[0], before)
  await click('enhance', 0)
  const improved = await state()
  assert.equal(improved.gear[0].rank, 1)
  assert.equal(improved.gold, before.gold - gold)
  assert.equal(improved.gems, before.gems - cost)
  await click('temperMenu', 0)
  assert.equal(await p.locator('#panel [data-act=temper]').count(), 3)
  const reference = structuredClone(improved)
  const price = temperInfo(reference.gear[0])
  const result = G.temper(reference, 0, 0)
  await click('temper', 0)
  assert.match(await p.locator('.smithResult').innerText(), new RegExp(result))
  const tempered = await state()
  assert.equal(tempered.gold, improved.gold - price.gold)
  assert.equal(tempered.gems, improved.gems - price.cost)
  assert.equal(tempered.gear[0].attempts, 1)
  assert.deepEqual(tempered.gear[0].temper, reference.gear[0].temper)
  assert.equal(tempered.gear[0].rank, improved.gear[0].rank)
  await snap('forge035-temper')
  await click('backForge', 0)
  await tab(1)
  await click('craftType', 2)
  await click('craft', 2)
  const crafted = await state()
  assert.equal(crafted.bag.length, tempered.bag.length + 1)
  assert.equal(crafted.bag[0].slot, 2)
  assert.equal(crafted.gold, tempered.gold - 35)
  assert.equal(crafted.gems, tempered.gems - 6)
  await p.setViewportSize({ width: 390, height: 844 })
  await fits()
  await tab(2)
  await fits()
  await click('select', 1)
  assert(await button('socket', 0).isDisabled())
  await click('select', 0)
  await click('socket', 0)
  const socketed = await state()
  assert.equal(socketed.stones[0], 0)
  assert.equal(socketed.gear[0].stone, 0)
  await click('unsocket', 0)
  assert.equal((await state()).stones[0], 1)
  await tab(3)
  await fits()
  await click('makeRelic', Object.keys(relics).indexOf('ferry'))
  const made = await state()
  assert.equal(made.bag[0].relic, 'ferry')
  assert.equal(made.bag.length, crafted.bag.length + 1)
  assert.equal(made.gold, socketed.gold - 70)
  assert.equal(made.gems, socketed.gems - 14)
  await tab(0)
  await fits()
  await snap('forge035-phone')
  await p.reload()
  await p.locator('body.inTown').waitFor()
  const saved = await state()
  assert.equal(saved.bag[0].relic, 'ferry')
  assert.deepEqual(saved.gear[0].temper, reference.gear[0].temper)
  assert.equal(saved.gear[0].attempts, 1)
  assert.equal(saved.gear[1].locked, true)
  console.log(
    'PASS Bram’s forge, gear locks, upgrade costs, tempering, craft, components, recipes, mobile tabs and reload',
  )
}
