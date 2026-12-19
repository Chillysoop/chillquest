const assert = require('node:assert/strict')
module.exports = async function (p, snap) {
  const G = await import('./src/game.js'),
    S = await import('./src/scout.js'),
    A = await import('./src/atlas.js'),
    K = await import('./src/skills.js')
  const key = 'chillquest.campaign.v3'
  const state = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
  const press = (k) => p.keyboard.press(k)
  const toggle = () => p.locator('#combat').click()
  const land = async (x, z, right = false) => {
    const b = await p.locator('#land').boundingBox()
    await p.mouse.click(b.x + x * b.width, b.y + z * b.height, { button: right ? 'right' : 'left' })
  }
  await p.locator('#pause').click()
  await land(0.3, 0.48)
  let v = await state()
  assert(v.policy === 3 && v.explore.pin.x < v.hero.x)
  await land(0.62, 0.65, true)
  v = await state()
  assert(v.explore.pin.x > v.hero.x)
  assert(v.explore.pin.z > v.hero.z)
  await snap('order9')
  await press('m')
  assert.equal(await p.locator('.plans [data-act="policy"]').count(), 4)
  await snap('modes9')
  for (const id of [1, 0, 2, 3]) {
    await p.locator('.plans [data-act="policy"][data-id="' + id + '"]').click()
    assert.equal((await state()).policy, id)
  }
  await press('Escape')
  await press('r')
  assert.equal((await state()).policy, 0)
  await toggle()
  assert((await state()).manual)
  await land(0.24, 0.5, true)
  assert((await state()).policy === 3)
  await press('c')
  assert(!(await state()).manual)
  Math.random = A.seeded(608)
  const g = G.fresh()
  S.travelStyle(g, S.CLICK)
  G.setManual(g, true)
  g.points = 3
  for (const i of [1, 2, 3]) K.learn(g, i, 0)
  g.hero.hp = 103
  const e = g.wild[0],
    e2 = g.wild[1]
  const post = (u, x, z) => {
    Object.assign(u, {
      x: g.hero.x + x,
      z: g.hero.z + z,
      originX: g.hero.x + x,
      originZ: g.hero.z + z,
      cd: 500,
      hp: 360,
      max: 360,
      speed: 0,
      special: 500,
    })
  }
  post(e, 2.7, 0.25)
  post(e2, -2.1, -0.6)
  g.enemies = [e, e2]
  g.wild = []
  g.phase = 'fight'
  await p.addInitScript(
    ([key, game]) => {
      if (!sessionStorage.installed) {
        sessionStorage.installed = '1'
        localStorage.setItem(key, JSON.stringify(game))
      }
    },
    [key, g],
  )
  await p.reload()
  await p.waitForTimeout(850)
  await press('Space')
  await land(0.56, 0.51)
  v = await state()
  await snap('target9')
  assert.equal(v.targetId, e.id)
  assert.equal(v.swings, 0)
  await press('Space')
  // The next frame may already release a queued skill and autosave.
  // Read the input save synchronously, after the document key handler.
  await p.evaluate((k) => {
    window.addEventListener('keydown', (e) => {
      if (/^[1-4]$/.test(e.key)) window.queuedSkill = JSON.parse(localStorage.getItem(k)).cast?.id
    })
  }, key)
  for (const [slot, id] of [
    [3, 2],
    [4, 3],
    [2, 1],
    [1, 0],
  ]) {
    await press(String(slot))
    assert.equal(await p.evaluate(() => window.queuedSkill), id)
    await p.waitForTimeout(slot === 1 ? 1000 : 320)
  }
  await press('Space')
  v = await state()
  assert.equal(v.swings, 1)
  assert.equal(v.stance, 1)
  assert(v.cds[1] > 0 && v.cds[2] > 0 && v.cds[3] > 0)
  assert.equal(v.hero.hp, g.hero.hp + Math.round(g.hero.max * 0.22))
  await snap('cast9')
  await land(0.4, 0.74, true)
  v = await state()
  assert(v.explore.order.z > v.hero.z)
  assert.equal(v.targetId, e.id)
  await p.reload()
  await p.waitForTimeout(800)
  await press('Space')
  assert((await state()).manual)
  assert((await state()).explore.order)
  await p.setViewportSize({ width: 390, height: 844 })
  await snap('phone9')
  await toggle()
  assert(!(await state()).manual)
  await press('m')
  await snap('mobilemap9')
  assert(await p.locator('.plans [data-act="policy"][data-id="3"]').isVisible())
  console.log('PASS scene picking, mode controls, target, 1–4, save, mobile controls')
}
