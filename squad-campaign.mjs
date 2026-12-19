import * as G from './src/game.js'
import { seeded } from './src/atlas.js'
import { setOrders } from './src/squad.js'
import assert from 'node:assert/strict'
const restore = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
for (const [kind, ally, shape, aim, seed] of [
  ['vanguard', 'ranger', 'rear', 'assist', 843],
  ['arcanist', 'reaver', 'flank', 'guard', 844],
  ['ranger', 'arcanist', 'line', 'split', 845],
  ['reaver', 'reaver', 'flank', 'assist', 846],
]) {
  Math.random = seeded(seed)
  let g = G.fresh(kind)
  g.policy = 2
  g.idleQuests = true
  G.setIdle(g, true)
  const run = (chapter) => {
    const seen = new WeakSet()
    let t = 0,
      links = 0,
      hits = 0,
      previous = 0
    // Explore all now checks both wings and the hidden treasury on 18 larger floors.
    while (t++ < 510000 && g.phase !== 'win') {
      G.step(g, 0.025)
      if (g.linkReady > previous) {
        previous = g.linkReady
        links++
      }
      // A paused effect can last for many steps. Count the impact once.
      for (const f of g.fx)
        if (f.kind === 'linked' && f.text === 'Linked +35%' && !seen.has(f)) {
          seen.add(f)
          hits++
        }
      if (t === 5000) g = restore({ ...g, fx: [] })
    }
    console.log({
      chapter,
      kind,
      ally,
      aim,
      shape,
      phase: g.phase,
      area: g.area,
      kills: g.kills,
      time: Math.ceil(g.seconds),
      links,
      hits,
      downs: g.downs,
      level: g.level,
    })
    assert.equal(g.phase, 'win')
    if (chapter === 2) assert(hits > 0 && hits <= links)
    else assert.equal(links + hits, 0)
  }
  run(1)
  G.advance(g)
  assert(G.recruit(g, ally))
  assert(setOrders(g, 1, { shape, aim }))
  run(2)
}
