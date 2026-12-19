const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  const G = await import('./src/game.js'),
    S = await import('./src/skills.js'),
    A = await import('./src/atlas.js')
  Math.random = A.seeded(1217)
  p.setDefaultTimeout(15000)
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('chillquest.campaign.v3')))
  const btn = async (act, id) =>
    p.evaluate(
      ({ act, id }) => {
        const b = Array.from(document.querySelectorAll('button[data-act="' + act + '"]')).find(
          (b) => !b.closest('[inert]') && b.offsetWidth && (id == null || Number(b.dataset.id) === id),
        )
        if (!b) throw Error('Missing ' + act + ' ' + id)
        b.click()
      },
      { act, id },
    )
  const fit = async () =>
    assert(
      await p.evaluate(() => {
        const i = document.querySelector('#panel .inner')
        return i.scrollWidth - i.clientWidth <= 2
      }),
      'horizontal overflow ' + JSON.stringify(p.viewportSize()),
    )
  await p.addInitScript(() => {
    if (!sessionStorage.vista) return
    localStorage.setItem('chillquest.campaign.v3', sessionStorage.vista)
    delete sessionStorage.vista
    const queue = []
    let time = 0
    window.requestAnimationFrame = (fn) => queue.push(fn)
    window.frame = (ms) => {
      time = time ? time + ms : performance.now()
      for (const fn of queue.splice(0)) fn(time)
    }
    window.sounds = 0
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      window.sounds++
      return start.apply(this, args)
    }
  })
  const load = async (g) => {
    await p.evaluate((g) => (sessionStorage.vista = JSON.stringify(g)), g)
    await p.reload()
    await p.evaluate(() => document.fonts.ready)
    await p.evaluate(() => window.frame(0))
  }
  const frame = (dt) => p.evaluate((dt) => window.frame(dt), dt)
  const g = G.fresh()
  g.userPaused = true
  await load(g)
  await p.keyboard.press('m')
  await btn('instinct', 1)
  await fit()
  assert.equal((await state()).instinct, 1)
  await snap('wandering27')
  await p.setViewportSize({ width: 320, height: 720 })
  await fit()
  await btn('dismiss')
  await p.keyboard.press('k')
  await p.evaluate(() => {
    const el = document.querySelector('select[name=footwork]')
    el.value = 'flank'
    el.dispatchEvent(new Event('change', { bubbles: true }))
  })
  await fit()
  await p.locator('#strategy select[name=priority]').selectOption('threat')
  await snap('priority58')
  await btn('planUse')
  assert.equal((await state()).plans[0].priority, 'threat')
  assert.equal((await state()).plans[0].footwork, 'flank')
  await btn('settings')
  await btn('steady')
  await btn('sound')
  await fit()
  const saved = await state()
  assert(saved.sound && saved.steady)
  await p.setViewportSize({ width: 1440, height: 900 })
  await load(saved)
  await p.keyboard.press('k')
  assert.equal(await p.locator('select[name=footwork]').inputValue(), 'flank')
  assert.equal(await p.locator('#strategy select[name=priority]').inputValue(), 'threat')
  await btn('dismiss')
  await p.keyboard.press('m')
  assert.equal(await p.locator('.travelInstinct .goldbtn').innerText(), 'Prospector')
  await btn('dismiss')
  console.log('PASS travel instincts, footwork, camera and sound saved, 320 and 1440 layouts')
  function scene(attack, kind = 'vanguard') {
    const g = G.fresh(kind)
    g.level = 8
    g.points = 7
    g.sound = true
    g.gear[0].quality = 3
    if (kind === 'vanguard') g.gear[0].weapon = 'axe'
    if (attack) S.learn(g, attack, 0)
    G.recalc(g)
    Object.assign(g.hero, { x: 9, z: 1, facing: Math.PI / 2, stepCD: 8, forceCD: 8 })
    g.hero.hp = g.hero.max
    g.enemies = g.wild.splice(0, 3)
    g.wild = []
    g.phase = 'fight'
    g.cds[0] = attack ? 0.53 : 0.105
    g.atlas[0].props = [
      { x: 10.7, z: 2.54, kind: 'crate' },
      { x: 6.7, z: 1.45, kind: 'ore' },
      { x: 5.51, z: -2.41, kind: 'pot' },
    ]
    const places =
      attack === 2
        ? [
            [3.5, -1.3],
            [-2.55, -1.54],
            [3.5, 2.8],
          ]
        : [
            [1.85, 0],
            [-2, 1.3],
            [0.55, -2.22],
          ]
    g.enemies.forEach((e, i) => {
      const [dx, dz] = places[i]
      Object.assign(e, {
        kind: ['imp', 'slime', 'bone'][i],
        x: 9 + dx,
        z: 1 + dz,
        originX: 9 + dx,
        originZ: 1 + dz,
        cd: 2,
        special: 4,
        speed: 0.3,
        hp: i === 1 ? 2 : 130,
        max: 130,
      })
    })
    return g
  }
  for (const k of [0, 1, 2]) {
    await load(scene(k))
    await p.keyboard.press('Space')
    await p.keyboard.press('Space')
    await p.waitForTimeout(120)
    if (!k) {
      await frame(85)
      await snap('wind27')
      await frame(140)
    } else await frame(190)
    await snap(['cleave27', 'blaze27', 'chain27'][k])
    const audio = await p.evaluate(() => window.sounds)
    assert(audio > 0, 'No sound events')
    for (let i = 0; i < 9; i++) await frame(110)
    await btn('pause')
    const saved = await state()
    assert(saved.seconds > 0.9)
    if (k === 1) assert(saved.atlas[0].props[0].broken)
    console.log('PASS weapon or spell', k, 'source starts', audio)
  }
  const b = G.fresh('arcanist')
  G.start(b, 5)
  b.level = 11
  b.points = 10
  const enemy = b.wild.find((e) => e.kind === 'warden')
  b.enemies = [enemy]
  b.wild = []
  Object.assign(enemy, {
    chillGate: 5,
    stage: 1,
    x: b.hero.x + 4,
    z: b.hero.z,
    hp: enemy.max * 0.62,
    cd: 5,
    special: 5,
  })
  Object.assign(b.hero, { stepCD: 9, forceCD: 9 })
  b.phase = 'fight'
  b.cds[0] = 2
  b.stats.crit = 0
  await load(b)
  for (let i = 0; i < 6; i++) await frame(95)
  await snap('guard27')
  await btn('pause')
  assert((await state()).enemies[0].guardUsed)
  console.log('PASS actual phase-two guardian window')
}
