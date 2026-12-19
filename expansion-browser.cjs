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

  const { learn } = await import('./src/skills.js')
  const hero = G.fresh()
  hero.level = 12
  hero.points = 11
  learn(hero, 0, 9)
  learn(hero, 1, 0)
  learn(hero, 2, 0)
  G.recalc(hero)
  await set(hero)
  await click('talents')
  await click('mastery')
  await click('school', 1)
  await p.locator('.powered [data-act=school][data-id="2"]').click()
  assert.equal((await state()).discipline.leaf, 0)
  await fit()
  await snap('mastery22')
  await mobile()
  await fit()
  await click('talents')
  await click('synergies')
  await click('specialize', 2)
  assert.equal((await state()).specs.flash, 2)
  await fit()
  await snap('paths22-mobile')
  await desktop()
  await click('specialize', 4)
  await p.locator('.reactionList').evaluate((el) => el.scrollIntoView({ block: 'start' }))
  await fit()
  await snap('paths22')
  console.log('PASS paths and mastery')
  const w = client(towns[1], 60)
  w.lioSafe = w.contractsOpen = true
  w.atlas[3].claimed.dungeon = w.atlas[3].seen.cave = true
  w.expeditionWins = [1, 1, 1]
  await set(w)
  await click('writPanel')
  await snap('writ22')
  await fit()
  await mobile()
  await fit()
  await desktop()
  ;(await import('./entrance-fixture.mjs')).entrance(w, 'dungeon')
  await set(w)
  assert.equal(await p.locator('#status .entrance button').count(), 2)
  await p.keyboard.press('q')
  await click('challenges')
  await click('expeditionPanel')
  await click('danger', 1)
  await click('family', 2)
  const depthRows = async () => {
    const grid = p.locator('.depthChoices')
    assert.equal(await grid.locator('button').count(), 10)
    // Offset parents differ between the active button and disabled depths.
    return grid.evaluate((el) => getComputedStyle(el).gridTemplateRows.split(' ').length)
  }
  assert.equal(await depthRows(), 1)
  await snap('expedition22')
  await fit()
  await mobile()
  await fit()
  assert.equal(await depthRows(), 2)
  await snap('expedition22-mobile')
  await click('contract', 17)
  assert.equal((await state()).contract.expedition.family, 2)
  await desktop()
  console.log('PASS forged writ and expedition departures')
  const smith = client(towns[0], 65, 'forge')
  smith.gear[9] = G.item(smith, 9, 4, 7)
  G.recalc(smith)
  await set(smith)
  await click('select', 9)
  await click('temperMenu', 9)
  await fit()
  await snap('temper22')
  await click('temper', 1)
  assert.equal((await state()).gear[9].attempts, 1)
  await mobile()
  await fit()
  console.log('PASS tempering')
  const d = G.fresh('arcanist')
  d.level = 9
  d.points = 8
  learn(d, 1, 0)
  learn(d, 2, 0)
  G.start(d, 3)
  d.manual = true
  d.phase = 'door'
  d.site = 'dungeon'
  ;(await import('./entrance-fixture.mjs')).entrance(d, 'dungeon')
  G.door(d, true)
  const p1 = d.deep.rooms[4]
  d.hero.x = p1.x
  d.hero.z = p1.z
  d.gear[1].stats.def += 57
  G.recalc(d)
  const { prime } = await import('./src/terrain.js')
  prime(d, 'fire', p1, 3)
  prime(d, 'storm', p1, 3)
  G.step(d, 0.025)
  await desktop()
  await set(d)
  await snap('terrain22')
  console.log('PASS burning oil and electrified water')
}
