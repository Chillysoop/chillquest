const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  p.setDefaultTimeout(8000)
  const click = (a, id) =>
    p
      .locator('[data-act="' + a + '"]' + (id == null ? '' : '[data-id="' + id + '"]') + ':visible')
      .first()
      .click()
  const key = 'chillquest.campaign.v3'
  const state = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
  const mode = async (name) => p.locator('select[name="' + name + '"]')
  await click('pause')
  await click('tactics')
  await snap('plans10')
  await click('planTab', 2)
  await p.locator('[name=title]').fill('Spellbreaker')
  await (await mode('priority')).selectOption('support')
  await (await mode('rule4')).selectOption('warning')
  await (await mode('idlePlan')).selectOption('2')
  await click('planSave', 2)
  await click('planUse', 2)
  assert.equal((await state()).tactic, 2)
  await p.reload()
  await p.keyboard.press('k')
  assert.equal(await p.locator('[name=title]').inputValue(), 'Spellbreaker')
  await p.setViewportSize({ width: 390, height: 844 })
  await snap('plansphone10')
  await p.setViewportSize({ width: 1440, height: 900 })
  await p.keyboard.press('Escape')
  const G = await import('./src/game.js')
  const L = await import('./src/loot.js')
  await p.addInitScript((k) => {
    if (sessionStorage.fixture) {
      localStorage.setItem(k, sessionStorage.fixture)
      delete sessionStorage.fixture
    }
  }, key)
  const set = async (g) => {
    await p.evaluate((data) => (sessionStorage.fixture = JSON.stringify(data)), g)
    await p.reload()
    await p.waitForTimeout(350)
  }
  const solo = G.fresh('arcanist')
  solo.classBook = {ranger:{slots:[0]}}
  await set(solo)
  await p.keyboard.press('h')
  await snap('class10')
  assert.equal(await p.locator('[data-act="recruit"]').count(), 0)
  assert.equal(await p.locator('[data-act="class"]').count(),0)
  assert.equal(await p.locator('#panel .heroHeading span').last().innerText(),'Arcanist')
  assert.equal((await state()).archetype, 'arcanist')
  await p.locator('#panel [data-act=talents]').click()
  await snap('mage10')
  await p.keyboard.press('Escape')
  const duo = G.fresh()
  duo.level = 14
  duo.points = 13
  duo.phase = 'win'
  G.advance(duo)
  G.setIdle(duo, true)
  G.setIdle(duo, false)
  // Inspect recruitment at camp before a patrol can lock roster changes.
  duo.userPaused = true
  await set(duo)
  await p.keyboard.press('h')
  await click('recruit', 1)
  assert.equal(await p.locator('[data-act=class], [data-act=recruit]').count(),0)
  assert.equal((await state()).partner.archetype, 'arcanist')
  await snap('ally10')
  await click('traits')
  await click('trait', 1)
  assert.equal((await state()).traits[0], 1)
  await snap('traits10')
  await p.locator('#panel [data-act=heroes]').click()
  await click('swap')
  assert.equal((await state()).heroName, 'Ash')
  assert.equal((await state()).archetype,'arcanist')
  assert.equal((await state()).partner.archetype,'vanguard')
  await click('dismiss')
  await snap('duo10')
  await p.setViewportSize({ width: 390, height: 844 })
  await p.reload()
  await snap('travelphone10')
  await p.keyboard.press('h')
  await snap('allyphone10')
  await p.setViewportSize({ width: 1440, height: 900 })
  const vendor = G.fresh()
  vendor.bag.unshift(L.stamp(G.item(vendor, 0, 3), 'comet'))
  vendor.phase = 'stop'
  vendor.wait = 8
  vendor.hero.x = vendor.trail
  vendor.site = 'shop'
  vendor.shop = G.shopStock(vendor)
  await set(vendor)
  await p.keyboard.press('i')
  await snap('spare10')
  assert(await p.locator('[data-act=equip]').isDisabled())
  await click('lockGear', 0)
  assert(await p.locator('[data-act=sell]').isDisabled())
  await click('lockGear', 0)
  await click('sell', 0)
  assert((await state()).gold > vendor.gold)
  const T = await import('./src/town.js')
  const chest = G.fresh()
  chest.settlements.hearthmere.unlocked = true
  chest.settlements.hearthmere.visits++
  chest.homeId = 'hearthmere'
  T.requestTown(chest)
  chest.town.at = 'stash'
  chest.town.target = null
  chest.town.queue = []
  chest.town.exploring = false
  chest.town.open = 'stash'
  chest.bag.unshift(L.stamp(G.item(chest, 1, 4, 5), 'silk'), L.stamp(G.item(chest, 0, 3, 3), 'comet'))
  await set(chest)
  await click('depositOther')
  await click('stashSlot', 6)
  assert.equal((await state()).storage.length, 2)
  await p.waitForTimeout(1800)
  await snap('global10')
  await click('withdraw', 0)
  assert.equal((await state()).storage.length, 1)
  const party = G.fresh()
  party.gold = 10531
  party.gems = 712
  party.phase = 'win'
  G.advance(party)
  G.recruit(party, 'arcanist')
  party.bag.unshift(L.stamp(G.item(party, 0, 3, 3), 'comet'))
  await set(party)
  await p.locator('#crossing[open] [data-finish]').first().click()
  await p.keyboard.press('i')
  await click('equipAlly', 0)
  assert.equal((await state()).partner.gear[0].relic, 'comet')
  await click('wear', 0)
  await click('dropGear', -1)
  assert((await state()).gear[0].empty)
  await click('pickup')
  assert.equal((await state()).drops.length, 0)
  await click('equip', 0)
  assert(!(await state()).gear[0].empty)
  await p.keyboard.press('Escape')
  for (const w of [1920, 1536, 1440, 1280, 1120, 1024, 900, 768, 600, 430, 390, 360, 320]) {
    await p.setViewportSize({ width: w, height: w > 900 ? 900 : 800 })
    const edge = await p.locator('#bank').evaluate((el) => el.getBoundingClientRect().right)
    assert(edge <= w, 'Header overflow ' + w + ' ' + edge)
  }
  await p.setViewportSize({ width: 1440, height: 900 })
  duo.settlements.hearthmere.visits = 1
  duo.settlements.hearthmere.unlocked = true
  duo.homeId = 'hearthmere'
  T.requestTown(duo)
  duo.town.at = 'waypoint'
  duo.town.target = null
  duo.town.queue = []
  assert(!G.startContract(duo,0))
  ;(await import('./entrance-fixture.mjs')).entrance(duo,'cave')
  assert(G.startContract(duo,0))
  await set(duo)
  await snap('contract10')
  assert((await state()).contract)
  console.log('PASS presets, class, party, switching, locked sale, off-class sale, contract and reload')
}
