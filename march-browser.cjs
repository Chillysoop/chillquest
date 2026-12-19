const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  p.setDefaultTimeout(12000)
  const G = await import('./src/game.js')
  const T = await import('./src/town.js')
  const L = await import('./src/loot.js')
  const { district } = await import('./src/streets.js')
  const { seeded } = await import('./src/atlas.js')
  Math.random = seeded(19)
  const key = 'chillquest.campaign.v3'
  const click = (a, id) =>
    p
      .locator(
        'button:not([inert] *)[data-act="' +
          a +
          '"]' +
          (id == null ? '' : '[data-id="' + id + '"]') +
          ':visible',
      )
      .first()
      .click()
  const state = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
  await p.addInitScript((k) => {
    if (sessionStorage.fixture) {
      localStorage.setItem(k, sessionStorage.fixture)
      delete sessionStorage.fixture
    }
  }, key)
  async function set(g) {
    await p.evaluate((data) => (sessionStorage.fixture = JSON.stringify(data)), g)
    await p.reload()
    await p.waitForTimeout(280)
  }
  function march() {
    const g = G.fresh()
    g.level = 15
    g.points = 14
    g.phase = 'win'
    G.advance(g)
    return g
  }
  function town(g, at) {
    const t = g.settlements.hearthmere
    t.unlocked = true
    t.visits++
    g.homeId = 'hearthmere'
    assert(T.requestTown(g))
    Object.assign(g.town, { at, target: null, queue: [], exploring: false, open: at, node: at || 'cross' })
    const node = district(0, g.worldSeed).nodes[at || 'cross']
    Object.assign(g.hero, { x: node.x, z: node.z })
  }
  const g = march()
  const { learn } = await import('./src/skills.js')
  for (const i of [1, 3, 2]) learn(g, i, 0)
  G.setTrait(g, 0)
  G.setTrait(g, 3)
  G.setTrait(g, 4)
  G.recalc(g)
  G.recruit(g, 'arcanist')
  g.bag.unshift(L.stamp(G.item(g, 0, 4, 21), 'embers'))
  await set(g)
  await p.locator('#crossing[open] [data-finish]').first().click()
  await click('pause')
  await click('bag')
  await click('lockGear', 0)
  assert((await state()).bag[0].locked)
  await snap('inventory11')
  await click('loadouts')
  await click('saveBuild', 0)
  await click('bag')
  await click('equip', 0)
  await click('tactics')
  await click('planTab', 1)
  await click('planUse', 1)
  await click('bag')
  await click('loadouts')
  await click('saveBuild', 1)
  await p.waitForTimeout(2400)
  await snap('sets11')
  await click('restoreBuild', 0)
  assert.equal((await state()).gear[0].id, g.gear[0].id)
  await click('dismiss')
  await click('idle')
  let changed = await state()
  assert(changed.idle && changed.bag.some((it) => it.locked))
  assert.equal(changed.points + changed.partner.points, 0)
  await click('bag')
  const lock = changed.bag.findIndex((it) => it.locked)
  await click('select', lock)
  await click('lockGear', lock)
  assert((await state()).idle)
  await click('lockGear', lock)
  await p.setViewportSize({ width: 390, height: 844 })
  await p.waitForTimeout(2400)
  await snap('lockphone11')
  await click('loadouts')
  await snap('setsphone11')
  await click('restoreBuild', 1)
  changed = await state()
  assert(!changed.idle && changed.gear[0].locked && changed.points === 11)
  await p.setViewportSize({ width: 1440, height: 900 })
  console.log('PASS Base and Idle ownership, locks, loadouts and switching control')
  const vault = march()
  G.recruit(vault, 'arcanist')
  vault.storage = [
    L.stamp(G.item(vault, 0, 4, 14), 'comet'),
    L.stamp(G.item(vault, 1, 3, 13), 'silk'),
    L.stamp(G.item(vault, 2, 3, 12), 'lens'),
    L.stamp(G.item(vault, 3, 3, 11), 'mist'),
  ]
  town(vault, 'stash')
  await set(vault)
  await click('lockStored', vault.storage[1].id)
  assert((await state()).storage[1].locked)
  await click('lockStored', vault.storage[1].id)
  await click('vaultTab', 2)
  await snap('vault11')
  await click('vaultEquip', vault.storage[0].id)
  assert.equal((await state()).partner.gear[0].id, vault.storage[0].id)
  await p.setViewportSize({ width: 390, height: 844 })
  await p.waitForTimeout(2300)
  await snap('vaultphone11')
  await p.setViewportSize({ width: 1440, height: 900 })
  console.log('PASS locked vault and direct equip on Ash')
  const home = march()
  town(home, 'localJob')
  await set(home)
  await snap('jobs11')
  assert.match(await p.locator('#panel').innerText(), /Lanterns for the Living/)
  home.settlements.hearthmere.jobs = ['done', 'done']
  home.town.open = null
  const gate = district(0, home.worldSeed).nodes.gate
  Object.assign(home.hero, { x: gate.x, z: gate.z - 8 })
  await set(home)
  await snap('lanterns11')
  // A chapter II hero needs a trained build to reach Fenn in Base.
  Math.random = seeded(19)
  const offer = march()
  offer.policy = 0
  G.setIdle(offer, true)
  G.setIdle(offer, false)
  for (let i = 0; i < 40000 && offer.phase !== 'offer'; i++) G.step(offer, 0.025)
  assert.equal(offer.phase, 'offer')
  await set(offer)
  await snap('offer11')
  await click('accept')
  assert((await state()).trip)
  await snap('fen11')
  Math.random = seeded(19)
  const bossRun = march()
  bossRun.policy = 2
  G.recruit(bossRun, 'arcanist')
  G.setIdle(bossRun, true)
  for (let i = 0; i < 400000 && bossRun.phase !== 'win' && !bossRun.enemies.some((e) => e.wind?.inner); i++)
    G.step(bossRun, 0.025)
  const boss = bossRun.enemies.find((e) => e.wind?.inner)
  assert(boss.wind?.inner)
  await set(bossRun)
  await snap('eclipse11')
  console.log('PASS Marches offers, town stories, restored district and Eclipse after reload')
}
