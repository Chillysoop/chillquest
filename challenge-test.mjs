// Hold all points, ignore improvements and revisit the first checkpoint after defeat.
// Stop at every Chill prompt. No bypass of decisions or change to travel settings.
import assert from 'node:assert/strict'
import * as G from './src/game.js'
import * as T from './src/town.js'
import * as S from './src/skills.js'
import { gain } from './src/loot.js'
import { decision } from './src/decisions.js'
import { seeded } from './src/atlas.js'
import { modes, choices } from './src/participation.js'
const reload = (g) => G.resumeCampaign(JSON.parse(JSON.stringify({ ...g, fx: [] })))
const seeds = process.argv.includes('--sample') ? [17, 46, 71, 19, 42, 379] : [46]
const order = [
  [3, 0],
  [0, 1],
  [1, 0],
  [0, 3],
  [2, 0],
  [0, 8],
  [1, 8],
  [2, 8],
]
for (const seed of seeds)
  for (const kind of ['vanguard', 'arcanist', 'ranger', 'reaver']) {
    Math.random = seeded(seed)
    let g = G.fresh(kind)
    G.participate(g, 'chill', modes.chill.settings)
    const initial = JSON.stringify(g.gear)
    function upgrade() {
      for (const [id, node] of order) if (g.points) S.learn(g, id, node)
      G.recalc(g)
      for (let i = g.bag.length - 1; i >= 0; i--) if (gain(g, g.bag[i]) > 0.01) G.equipFromPack(g, i)
    }
    function play(rebuilt = false) {
      for (
        let i = 0;
        i < 90000 && !g.atlas[0].guardian && g.phase !== 'dead' && !g.atlas[1]?.guardian;
        i++
      ) {
        const stop = decision(g)
        if (stop) {
          if (rebuilt) upgrade()
          if (stop === 'offer') {
            if (g.town?.invite) T.townChoice(g, true)
            else G.decide(g, true)
          } else if (stop === 'door') G.door(g, true)
          else if (stop === 'exit') assert(G.exitDungeon(g, 'entrance'))
          else if (stop === 'stop') G.leave(g)
          else G.continueReview(g)
        } else if (g.town?.open) g.town.open = null
        else assert(G.playStep(g, 0.025))
      }
    }
    play()
    assert.deepEqual(choices(g), modes.chill.settings)
    assert.equal(JSON.stringify(g.gear), initial)
    assert.equal(g.level - 1, g.points)
    assert.deepEqual(g.slots, [0])
    const fall = g.phase === 'dead',
      level = g.level
    if (fall) {
      g = reload(g)
      const held = JSON.stringify(g)
      for (let i = 0; i < 2400; i++) G.playStep(g, 0.025)
      assert.equal(JSON.stringify(g), held)
      assert(!G.adventuring(g))
      upgrade()
      assert.equal(g.hero.hp, 0)
      G.retry(g)
      play(true)
    }
    console.log(
      JSON.stringify({
        seed,
        kind,
        fall,
        level,
        downs: g.downs,
        cleared: !!g.atlas[0].guardian,
        area: g.area,
      }),
    )
    assert(fall && g.downs === 1 && g.atlas[0].guardian)
  }
