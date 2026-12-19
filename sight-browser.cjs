const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  const G = await import('./src/game.js')
  const A = await import('./src/atlas.js')
  Math.random = A.seeded(70)
  const g = G.fresh('vanguard', 441)
  Object.assign(g, {
    userPaused: true,
    policy: 2,
    manual: false,
    sound: false,
    voyage: { seen: 1, signal: 0, scenes: [] },
  })
  const h = g.hero,
    gate = A.site(g, 'settlement')
  Object.assign(h, { x: gate.x, z: gate.z + 8 })
  let e = g.wild[0]
  g.wild = [e]
  Object.assign(e, {
    id: 900,
    pack: 'roamer',
    x: h.x + 9.45,
    originX: h.x + 9.45,
    z: h.z,
    originZ: h.z,
    hp: 5,
    max: 5,
    dmg: 1,
  })
  g.stops.forEach((s) => (s.visited = !['settlement', 'cache0'].includes(s.kind)))
  Object.assign(A.site(g, 'cache0'), { x: h.x - 6, z: h.z })
  g.explore.goal = { kind: 'settlement', x: gate.x, z: gate.z }
  A.memory(g).seen.cache0 = true
  await p.addInitScript((g) => {
    localStorage.clear()
    localStorage.setItem('chillquest.campaign.v3', JSON.stringify(g))
  }, g)
  await p.reload()
  const resume = p.locator('#pause[aria-label=Resume]')
  await resume.waitFor()
  await snap('sight-gate')
  await resume.click()
  const waitFor = (stage) =>
    p.waitForFunction(
      (stage) => {
        const g = JSON.parse(localStorage.getItem('chillquest.campaign.v3'))
        if (stage === 'fight') return g.phase === 'fight' && !g.atlas[0].claimed.cache0
        if (stage === 'chest') return g.atlas[0].claimed.cache0 && !g.town
        return !!g.town
      },
      stage,
      { timeout: 45000 },
    )
  await waitFor('fight')
  await waitFor('chest')
  await snap('sight-loot')
  await waitFor('town')
  assert.equal(
    await p.evaluate(() => JSON.parse(localStorage.getItem('chillquest.campaign.v3')).town.id),
    'hearthmere',
  )
  console.log('PASS visible patrol before chest before town on the live Three.js camera')
}
