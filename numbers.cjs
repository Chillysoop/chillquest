const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  const G = await import('./src/game.js')
  const A = await import('./src/atlas.js')
  const K = await import('./src/skills.js')
  Math.random = A.seeded(608)
  const g = G.fresh()
  g.level = 4
  g.points = 3
  K.learn(g, 2, 0)
  K.learn(g, 0, 1)
  K.learn(g, 0, 4)
  G.recalc(g)
  g.enemies = g.wild.splice(0, 3)
  g.phase = 'fight'
  for (let i = 0; i < 3; i++) {
    const [dx, dz] = [
      [-3.8, 1.5],
      [2.7, 1.25],
      [4.9, -2],
    ][i]
    const e = g.enemies[i]
    Object.assign(e, { x: g.hero.x + dx, z: g.hero.z + dz, facing: dx < 0 ? 1 : -1, cd: 1 })
  }
  // Inspect what the actual Three.js overlay paints at two viewport sizes.
  await p.addInitScript((game) => {
    localStorage.setItem('chillquest.campaign.v3', JSON.stringify(game))
    const frames = []
    window.requestAnimationFrame = (cb) => frames.push(cb)
    let time = 0
    const fill = CanvasRenderingContext2D.prototype.fillText
    let hits = []
    CanvasRenderingContext2D.prototype.fillText = function (...args) {
      if (this.canvas.id === 'float' && this.textBaseline === 'middle' && args[2] === 0) {
        const { e, f } = this.getTransform()
        hits.push({ number: args[0], color: this.fillStyle, x: e, y: f, size: parseFloat(this.font) })
      }
      return fill.apply(this, args)
    }
    window.drawFrame = (ms, first) => {
      // Seed this single spell's visual regression test. Crit chances in
      // the product are determined by the character's unmodified stats.
      if (first) {
        const original = Math.random
        const samples = [0.8, 0.5, 0.4, 0.1, 0.5, 0.5, 0.6, 0.6, 0.6, 0.9, 0.6, 0.5]
        Math.random = () => (samples.length ? samples.shift() : original())
      }
      hits = []
      time = time ? time + ms : performance.now()
      for (const cb of frames.splice(0)) cb(time)
      return hits
    }
  }, g)
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    await p.setViewportSize({ width, height })
    await p.reload()
    await p.evaluate(() => document.fonts.ready)
    // Load the Three.js scene before seeding the first simulation step.
    // Geometry creation also consumes random numbers for object IDs.
    await p.evaluate(() => drawFrame(0))
    const hits = await p.evaluate(() => drawFrame(185, true))
    await snap('hits' + width)
    assert(hits.some((h) => h.color === '#ffec15'))
    assert(hits.some((h) => h.color === '#ffffff'))
    const crit = hits.find((h) => h.color === '#ffec15')
    const regular = hits.find((h) => h.color === '#ffffff')
    assert(crit.size > regular.size)
    assert.equal(hits.length, 3)
    for (const h of hits) {
      assert(h.x > h.size * 0.53 && h.x < width - h.size * 0.53 && h.y > 0 && h.y < height)
      for (const b of hits) if (h !== b) assert(Math.hypot(h.x - b.x, h.y - b.y) > 23)
    }
    await p.keyboard.press('c')
    await p.evaluate(() => document.querySelector('button[data-act="speed"][data-id="3"]').click())
    const later = await p.evaluate(() => {
      drawFrame(200)
      drawFrame(200)
      return drawFrame(200)
    })
    assert(later.some((h) => h.color === '#ffec15'))
    assert(later.some((h) => h.color === '#ffffff'))
    assert(later.some((h) => h.color === '#ff8278'))
    await snap('rapid' + width)
    const gone = await p.evaluate(() => {
      drawFrame(200)
      drawFrame(200)
      return drawFrame(200)
    })
    assert(!gone.some((h) => ['#ffec15', '#ffffff'].includes(h.color)))
  }
  console.log('PASS critical and normal damage in-game, screen placement and 3x lifetime')
}
