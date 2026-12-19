import { site, surface, seeded, pathfind } from './src/atlas.js'
import * as G from './src/game.js'
import * as L from './src/loot.js'
import assert from 'node:assert/strict'
let missing = []
for (let n = 1; n <= 12; n++) {
  Math.random = seeded(n)
  const g = G.fresh('vanguard')
  g.phase = 'win'
  G.advance(g)
  for (let i = 0; i < 9; i++) {
    G.start(g, i)
    const m = surface(g)
    for (const s of g.stops) if (pathfind(m, g.hero, s).length === 0) missing.push([n, i, s.kind])
  }
}
assert.equal(missing.length, 0)
console.log('Chapter II · 108 district checks', missing.length, missing.slice(0, 6))
for (const kind of ['vanguard', 'arcanist', 'ranger','reaver']) {
  const g = G.fresh(kind)
  const ids = new Set()
  for (let i = 0; i < 2000; i++)
    for (let j = 0; j < G.slots.length; j++) {
      const it = L.rollDrop(g, G.item(g, j, 1))
      if (it.relic) ids.add(it.relic)
    }
  assert.deepEqual(ids, new Set(Object.keys(L.relics).filter(k=>!L.relics[k][4] || L.relics[k][4]===kind)))
  console.log('All eligible relics droppable for', kind)
}
for (const [n, policy] of [
  [19, 2],
  [17, 1],
]) {
  Math.random = seeded(n)
  const g = G.fresh('arcanist')
  g.policy = policy
  g.level = 14
  g.points = 13
  g.phase = 'win'
  G.advance(g)
  assert.equal(G.party(g).length,1)
  G.setIdle(g, true)
  for (let i = 0; i < 400000 && g.phase !== 'win'; i++) G.step(g, 0.025)
  assert.equal(g.phase, 'win')
  if (policy === 2) assert.equal(G.seals(g), 9)
  console.log('Solo Arcanist', policy, g.phase, g.area, g.level, g.downs, g.kills, G.seals(g), g.town?.id)
}
