const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  const G = await import('./src/game.js')
  const L = await import('./src/loot.js')
  const E = await import('./src/equipment.js')
  const B = await import('./src/loadouts.js')
  const { seeded } = await import('./src/atlas.js')
  const { applyPlan } = await import('./src/tactics.js')
  const key = 'chillquest.campaign.v3'
  const state = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
  const click = (act, id) =>
    p
      .locator(
        'button:not([inert] *)[data-act="' +
          act +
          '"]' +
          (id == null ? '' : '[data-id="' + id + '"]') +
          ':visible',
      )
      .first()
      .click()
  const press = (k) => p.keyboard.press(k)
  const phone = () => p.setViewportSize({ width: 390, height: 844 })
  const desktop = () => p.setViewportSize({ width: 1440, height: 900 })
  const fit = async () => {
    await p.waitForTimeout(250)
    assert(
      await p.evaluate(() =>
        [document.body, document.querySelector('.inner')].every(
          (el) => !el || el.scrollWidth <= el.clientWidth + 2,
        ),
      ),
      'horizontal overflow',
    )
    assert.deepEqual(
      await p.evaluate(() =>
        Array.from(document.querySelectorAll('#panel img'))
          .filter((i) => !i.naturalWidth)
          .map((i) => i.src.slice(0, 35)),
      ),
      [],
    )
  }
  await p.addInitScript((k) => {
    if (sessionStorage.fixture) {
      localStorage.setItem(k, sessionStorage.fixture)
      delete sessionStorage.fixture
    }
  }, key)
  const set = async (g) => {
    await p.evaluate((g) => (sessionStorage.fixture = JSON.stringify(g)), g)
    await p.reload()
    await p.waitForTimeout(240)
  }
  await click('pause')
  await click('settings')
  await click('tourStart')
  await snap('tour12')
  await press('r')
  assert.match(await p.locator('#tour').innerText(), /map ping/i)
  await p.locator('#minimap').click()
  const atlas = p.locator('#panel.map #atlasView')
  await atlas.waitFor()
  assert(!(await state()).explore.pin)
  const canvas = await atlas.boundingBox()
  // At the western edge the opening road is left of the map center.
  await atlas.click({ position: { x: canvas.width * 0.28, y: canvas.height * 0.5 } })
  await p.locator('#panel.map [data-act=unpin]').waitFor()
  assert((await state()).explore.pin)
  await press('Escape')
  await p.locator('#tour').filter({ hasText: /lasting order/i }).waitFor({ timeout: 4000 })
  const b = await p.locator('#land').boundingBox()
  await p.mouse.click(b.x + b.width * 0.65, b.y + b.height * 0.64, { button: 'right' })
  await press('c')
  assert.match(await p.locator('#tour').innerText(), /Choose a target/)
  await click('tourNext')
  await click('tourNext')
  await click('tourResume')
  assert(!(await state()).manual && (await state()).policy === 1)
  console.log('PASS travel mode walkthrough, map ping, persistent order and takeover')
  Math.random = seeded(274)
  const g = G.fresh('vanguard', 274)
  // Loadout changes are allowed between battles. Keep this comparison out of aggro range.
  g.wild = []
  g.level = 12
  g.points = 11
  g.gold = 540
  g.gems = 95
  G.setIdle(g, true)
  G.setIdle(g, false)
  g.bag = []
  for (let i = 0; i < 12; i++) {
    const it = G.item(g, i, 2, 6)
    g.gear[i] = it
    if ([5, 6, 7].includes(i)) E.dress(it, 'cinder')
    if ([3, 4].includes(i)) E.dress(it, 'tide')
    if (i === 11) L.stamp(it, 'laststand')
    if (i === 0) L.stamp(it, 'stormcaller')
    if (i === 2) L.stamp(it, 'shepherd')
  }
  G.recalc(g)
  assert(B.saveSet(g, 0))
  const shoulders = E.dress(G.item(g, 8, 3, 9), 'cinder')
  g.bag = [shoulders, L.stamp(G.item(g, 0, 4, 12), 'comet'), L.stamp(G.item(g, 2, 4, 9), 'dawn')]
  for (let i = 0; i < 17; i++) g.bag.push(L.rollDrop(g, G.item(g, (i + 3) % 12, i % 4, 8)))
  await set(g)
  await click('pause')
  await press('i')
  assert.equal(await p.locator('[data-act=wear]').count(), 15)
  await fit()
  await snap('gear12')
  await click('equip')
  assert.equal((await state()).gear[8].suit, 'cinder')
  await click('sheet')
  await fit()
  await p.waitForTimeout(2400)
  await snap('stats12')
  assert.match(await p.locator('.inner').innerText(), /4 equipped/)
  await phone()
  await fit()
  await snap('statsphone12')
  await click('bag')
  await click('select', 2)
  await click('ringHand', 10)
  await click('equip', 2)
  assert.equal((await state()).gear[10].relic, 'dawn')
  await fit()
  await p.waitForTimeout(2400)
  await snap('bagphone12')
  await click('filters')
  for(let i=1;i<=4;i++){
    await click('bankRule')
    assert.equal((await state()).bankRule,i%4)
    if(i===3){ assert.match(await p.locator('.inner').innerText(),/All spares/); await fit() }
  }
  await click('filterFlag', 2)
  await click('rarity', 2)
  await fit()
  await snap('filterphone12')
  await click('bag')
  const shown = await p.locator('.gridpack button').count()
  assert(shown > 0 && shown < 20)
  assert.equal((await state()).bag.length, 20)
  await desktop()
  await click('filters')
  await click('clearFilters')
  await click('bag')
  await click('loadouts')
  await click('saveBuild', 1)
  await p.waitForTimeout(2400)
  await fit()
  await snap('comparison12')
  assert.equal(B.inspectSet(await state(), 0).error, '')
  await click('restoreBuild', 0)
  assert.equal((await state()).gear[10].id, g.gear[10].id)
  await press('Escape')
  await p.reload()
  await press('i')
  assert.equal((await state()).gear.length, 15)
  console.log('PASS new slots, dual rings, set bonuses, sheet, loot rules, comparisons, mobile and reload')
  g.high = 1 // Reach the district that unlocks the advanced forge tabs.
  g.phase = 'stop'
  g.site = 'forge'
  g.hero.x = g.trail
  g.wait = 8
  await set(g)
  await click('forge')
  assert.equal(await p.locator('.smithTabs button').count(), 4)
  await click('smithTab', 1)
  await click('craftType', 11)
  await fit()
  await snap('forge12')
  await click('makeSet', 2)
  assert.equal((await state()).bag[0].suit, 'sky')
  assert.equal((await state()).bag[0].slot, 11)
  await click('smithTab', 0)
  await click('select', 11)
  assert(await p.locator('#panel [data-act=inscription][data-id="11"]').isVisible())
  await click('enhance', 11)
  assert.equal((await state()).gear[11].rank, 1)
  await phone()
  await fit()
  await click('smithTab', 2)
  assert.match(await p.locator('#panel .module').innerText(), /One component per item/i)
  await fit()
  await click('smithTab', 3)
  assert.match(await p.locator('#panel .module').innerText(), /Named recipes/i)
  await fit()
  await desktop()
  const old = G.fresh()
  old.gold = 1391
  await set(old)
  await press('i')
  assert.equal((await state()).gold, 1391)
  assert.equal((await state()).gear.length, 15)
  Object.assign(old, { high: 1, phase: 'stop', site: 'forge', wait: 8 })
  for (const [level, ore] of [[2, 0], [2, 1], [3, 0]]) {
    Object.assign(old, { level, ore, points: level - 1 })
    G.recalc(old)
    await set(old)
    await click('forge')
    const runes = p.locator('#panel.forge [data-act=inscription]')
    if (level < 3 && !ore) {
      assert.equal(await runes.count(), 0)
      continue
    }
    await runes.click()
    assert.match(await p.locator('#panel.inscription').innerText(), /Enchant a stat/)
    await click('backForge')
    assert(await p.locator('#panel.forge [data-act=enhance]').isVisible())
  }
  console.log('PASS forge, set crafting, save reload and all icons')
}
