const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  const G = await import('./src/game.js'),
    T = await import('./src/town.js'),
    { seeded } = await import('./src/atlas.js'),
    { towns } = await import('./src/settlements.js'),
    { decision } = await import('./src/decisions.js')
  Math.random = seeded(199)
  p.setDefaultTimeout(18000)
  const el = (act, id) =>
    p
      .locator(
        'button:not([inert] *)[data-act="' +
          act +
          '"]' +
          (id == null ? '' : '[data-id="' + id + '"]') +
          ':visible',
      )
      .first()
  const click = (...args) => el(...args).click()
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('chillquest.campaign.v3')))
  const fit = async () => {
    const width = await p.evaluate(() => {
      const body = document.querySelector('#panel .inner')
      return Math.max(document.body.scrollWidth - innerWidth, body.scrollWidth - body.clientWidth)
    })
    assert(width < 3, width + 'px overflow')
  }
  const mobile = () => p.setViewportSize({ width: 390, height: 844 }),
    desktop = () => p.setViewportSize({ width: 1440, height: 900 })
  await p.addInitScript(() => {
    if (sessionStorage.ledger) {
      localStorage.setItem('chillquest.campaign.v3', sessionStorage.ledger)
      delete sessionStorage.ledger
    }
  })
  async function set(g) {
    await p.evaluate((g) => (sessionStorage.ledger = JSON.stringify(g)), g)
    await p.reload()
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(300)
  }
  const until = (g, done) => {
    for (let i = 0; i < 18000 && !done(); i++) G.step(g, 0.025)
    assert(done(), JSON.stringify([g.phase, g.contract?.stage, g.site, g.log.slice(0, 2)]))
  }
  function client(t, rep = 40, visit = 'waypoint') {
    const g = G.fresh()
    g.level = 12
    g.gear[0].stats.atk += 56
    g.gear[1].stats.def += 92
    G.start(g, t.area)
    g.gold = 565
    g.gems = 64
    g.homeId = t.id
    const v = g.settlements[t.id]
    v.unlocked = v.seen.waypoint = true
    v.standing = rep
    v.favors = {}
    assert(T.requestTown(g))
    assert(T.walkTown(g, visit))
    until(g, () => g.town.open === visit)
    return g
  }
  const g = G.fresh('ranger')
  g.level = 10
  g.points = 9
  g.wild = []
  G.recalc(g)
  await set(g)
  await p.keyboard.press('h')
  await fit()
  await snap('classes23')
  assert.equal(await p.locator('[data-act=class]').count(),0)
  assert.equal((await state()).archetype, 'ranger')
  await mobile()
  await fit()
  await snap('classes23-mobile')
  await desktop()
  await p.keyboard.press('Escape')
  const field = G.fresh('ranger')
  field.wild = []
  field.level = 10
  field.points = 9
  const { learn } = await import('./src/skills.js')
  for (const [i, n] of [
    [0, 8],
    [1, 0],
    [2, 0],
    [3, 0],
  ])
    assert(learn(field, i, n))
  for (const n of [4, 5, 6, 7, 8, 9]) field.gear[n] = G.item(field, n, (n % 4) + 1, 2)
  G.recalc(field)
  await set(field)
  await snap('ranger23')
  await p.keyboard.press('k')
  await click('sequence')
  await click('seqExample', 0)
  await fit()
  await p.locator('[name=forboss]').selectOption('2')
  await p.locator('[name=forpack]').selectOption('0')
  await p.locator('[name=range]').selectOption('5')
  await snap('tactics23')
  await mobile()
  await fit()
  await snap('tactics23-mobile')
  await click('seqAdd')
  await click('seqCut', 5)
  await click('seqSave')
  assert.equal((await state()).matchups.boss, 2)
  assert.equal((await state()).plans[0].sequence.rows.length, 5)
  await desktop()
  await p.keyboard.press('Escape')
  await p.keyboard.press('t')
  await click('passives')
  for (const n of [0, 1, 2, 4, 5]) await click('pathPick', n)
  await fit()
  await p.waitForTimeout(2100)
  await snap('paths23')
  await mobile()
  await fit()
  await snap('paths23-mobile')
  assert.equal((await state()).passives.length, 5)
  await desktop()
  await p.keyboard.press('Escape')
  // Settings always exposes World, even when no bounty is active.
  await click('settings')
  await click('realm')
  await click('tier', 1)
  await fit()
  await snap('realm23')
  assert.equal((await state()).difficulty, 1)
  const smith = client(towns[0], 55, 'forge')
  smith.gear[0] = G.item(smith, 0, 4, 3)
  smith.ore = 15
  smith.enchanting = 3
  await set(smith)
  await click('inscription')
  await click('etch', 1)
  await fit()
  await p.waitForTimeout(2100)
  await snap('enchant23')
  await mobile()
  await fit()
  await click('etch', 6)
  assert.equal((await state()).gear[0].aspect, 0)
  await desktop()
  const shop = client(towns[0], 40, 'shop')
  shop.credit = 3
  await set(shop)
  await p.locator('.tradeBook summary').click()
  await click('tradeWrit', 0)
  assert.equal((await state()).credit, 2)
  const r = G.fresh('reaver')
  r.wild = []
  r.site = 'dungeon'
  r.phase = 'door'
  ;(await import('./entrance-fixture.mjs')).entrance(r, 'dungeon')
  G.door(r, true)
  r.wild = []
  r.policy = 3
  r.manual = true
  Object.assign(r.hero, { x: r.deep.rooms[1].x - 0.75, z: r.deep.rooms[1].z })
  r.deep.order = { x: r.hero.x, z: r.hero.z }
  await set(r)
  await snap('stones23')
  await p.keyboard.press('q')
  await fit()
  await snap('echo23')
  const b = G.fresh('ranger')
  b.level = 9
  b.points = 8
  G.start(b, 5)
  const w = b.wild.find((e) => e.kind === 'warden')
  b.wild = [w]
  w.hp = Math.ceil(w.max * 0.58)
  Object.assign(b.hero, { x: w.x - 4, z: w.z })
  b.policy = 3
  b.manual = true
  b.gear[1].stats.def += 150
  G.recalc(b)
  await set(b)
  await snap('warden23')
  console.log(
    'PASS classes, sequence editor, passives, difficulty, enchantments, merchant, dungeon and boss',
  )
}
