const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  const G = await import('./src/game.js')
  const { surface, nearest, seeded } = await import('./src/atlas.js')
  const { section } = await import('./src/road.js')
  const { grovePlan } = await import('./src/backcountry.js')
  const { forms } = await import('./src/callings.js')
  const salt = (x, z) => {
    const n = Math.sin(x * 17.7 + z * 31.221) * 613.377
    return n - Math.floor(n)
  }
  Math.random = seeded(60)
  await p.addInitScript(() => {
    if (sessionStorage.m60) localStorage.setItem('chillquest.campaign.v3', sessionStorage.m60)
  })
  p.setDefaultTimeout(20000)
  const load = async (g) => {
    Object.assign(g, { userPaused: true, sound: false, musicLevel: 0 })
    await p.evaluate((d) => (sessionStorage.m60 = JSON.stringify(d)), g)
    await p.reload()
    await p.waitForFunction(() => window.inkStats?.calls > 0)
    await p.evaluate(() => document.fonts.ready)
  }
  const list = Object.keys(forms)
  await p.setViewportSize({ width: 1280, height: 840 })
  for (let i = 0; i < 4; i++) {
    const kind = list[i]
    const g = G.fresh(kind, 441)
    if (i === 3) {
      g.phase = 'win'
      G.advance(g)
    }
    const m = surface(g),
      seed = m.parts[0].seed
    const crowns = grovePlan(m, salt)
    const group = m.groves.filter(
      (t) =>
        t.kind === 'trees' && t.radius > 1.55 && Math.floor(section(t.x, t.z) / 3) === i % 3 && crowns.has(t),
    )
    assert(group.length > 0)
    const a = group[0]
    G.start(g, section(a.x, a.z))
    g.wild = []
    g.enemies = []
    const ground = nearest(m, { x: a.x - 3.6, z: a.z + 1 })
    Object.assign(g.hero, { x: ground.x, z: ground.z, facing: 1.45, anim: i === 2 ? 0.34 : 0.215, stroke: 1 })
    g.seconds = 55
    g.steady = i === 3
    g.bag = Object.values(forms)
      .flat()
      .map((weapon, j) => ({
        ...g.gear[0],
        id: 512 + j,
        weapon,
        slot: 0,
        quality: j % 5,
        requires: list.find((k) => forms[k].includes(weapon)),
      }))
    await load(g)
    await snap('field60-' + i)
    if (i === 0 || i === 2) {
      const { x, z } = g.hero
      g.fx =
        i === 0
          ? [
              {
                type: 'swing',
                x,
                z,
                angle: 1.45,
                weapon: 'blade',
                style: 'cut',
                hand: 1,
                reach: 1.9,
                max: 0.32,
                life: 0.16,
              },
            ]
          : [{ type: 'arrow', x, z, tx: x + 5, tz: z + 0.2, weapon: 'longbow', max: 0.19, life: 0.09 }]
      await load(g)
      await snap('stroke60-' + i)
    }
    const stats = await p.evaluate(() => window.inkStats)
    console.log(kind, stats.calls, 'draws', stats.triangles, 'triangles')
    await p.keyboard.press('i')
    await p.locator('.itemSocket .weaponBadge').first().waitFor()
    const icons = await p.locator('#panel.bag img.weaponBadge').evaluateAll(async (els) => {
      await Promise.all(els.map((e) => e.decode()))
      return new Set(els.filter((e) => e.naturalWidth > 0).map((e) => e.src)).size
    })
    assert(icons >= Object.values(forms).flat().length, 'weapon icons ' + icons)
    if (i === 0) await snap('inventory60')
    await p.keyboard.press('Escape')
  }
  await p.setViewportSize({ width: 390, height: 844 })
  await p.keyboard.press('i')
  await p.locator('.itemSocket .weaponBadge').first().waitFor()
  assert(await p.locator('#panel .inner').evaluate((el) => el.scrollWidth <= el.clientWidth + 2))
  await snap('mobile60')
  console.log('PASS seeded landscape, all classes, equipment illustrations, reduced motion, phone inventory')
}
