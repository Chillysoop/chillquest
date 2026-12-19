import assert from 'node:assert/strict'
import * as G from './src/game.js'
import * as T from './src/town.js'
import * as S from './src/skills.js'
import { callings } from './src/callings.js'
import { decision } from './src/decisions.js'
import { modes } from './src/participation.js'
import { answerOpening, visitFriend } from './src/hearth.js'
import { byId, decisions } from './src/settlements.js'
import { pickSchool } from './src/legacies.js'
import { gain } from './src/loot.js'
import { here } from './src/road.js'
import { seeded } from './src/atlas.js'
import { packCampaign, unpackCampaign } from './src/backup.js'

// node opening36-test.mjs [seed] [class]
// 30 minutes of movement and combat at 1x, including time on town streets.
// A scripted player responds immediately, chooses the first skill branch,
// wears gear by score, shops for upgrades, and accepts offers and ruins as
// they appear. The only requested destination is Bram after rescuing Pip.
// Set TRACE_OPENING=1 for the first five minutes of prompts.
function run(kind, seed) {
  Math.random = seeded(seed)
  const g = G.fresh(kind, seed)
  assert(G.participate(g, 'chill', modes.chill.settings))
  assert(T.beginAtHearthmere(g,true))
  assert(g.pauses.usefulTrades && !g.assistance?.trade)
  assert.equal(g.bag.length, 0)
  assert.equal(g.firstLight.trailLoot.length, 2)
  const first = {},
    stops = {},
    visits = new Set(),
    details = []
  let frames = 0
  const mark = (k) => {
    first[k] ??= Math.round(frames / 40)
  }
  const sequence = [
    [1, 0],
    [0, 1],
    [3, 0],
    [0, 3],
    [2, 0],
    [1, 1],
    [1, 3],
    [3, 1],
    [3, 3],
    [2, 1],
    [2, 3],
    [0, 8],
    [1, 8],
  ]
  const spend = () => {
    while (g.points) {
      const move = sequence.find(([i, n]) => S.canLearn(g, i, n))
      if (!move) break
      assert(S.learn(g, ...move))
    }
    if (g.level >= 5 && !g.discipline) pickSchool(g, 0)
    if (g.level >= 9 && g.discipline?.leaf == null) pickSchool(g, 2)
    G.traits(g).forEach(([lv], i) => {
      if (g.level >= lv && g.traits?.[i] == null) G.setTrait(g, i * 2)
    })
    for (let i = g.bag.length - 1; i >= 0; i--)
      if (gain(g, g.bag[i]) > 0.01 && G.equipFromPack(g, i)) mark('equip')
    G.recalc(g)
  }
  const trade = () => {
    if (here(g, 'shop')) {
      const best = G.bestDeal(g, T.stock(g))
      if (best) G.buy(g, best.i, true)
    } else if (here(g, 'forge')) G.forge(g, g.gear[0])
  }
  let returning = false
  for (let i = 0; i < 74000 && frames < 72000; i++) {
    const key = decision(g) || (g.phase === 'dead' || g.phase === 'win' ? g.phase : null)
    if (!key && !g.town?.open) {
      if (
        !returning &&
        g.quests[0] === 'done' &&
        g.phase === 'walk' &&
        !g.town &&
        !g.trip &&
        !g.explore.retreat &&
        !g.enemies.length
      ) {
        if (visitFriend(g, 2)) returning = true
      }
      const openingKills = g.kills
      const reed = g.stones[0]
      const pulled = !!g.explore.retreat
      assert(G.playStep(g, 0.025))
      frames++
      if (g.enemies.length) mark('fight')
      if (g.kills > openingKills) mark('kill')
      if (g.deep?.slain) mark('boss')
      if (g.deep) mark('inside')
      if (g.explore.retreat && !pulled) mark('retreat')
      if (g.find?.title === 'Hidden treasure' && first.cache == null) {
        mark('cache')
        assert(g.firstLight.reed)
        assert.equal(g.stones[0], reed + 1)
      }
      if (g.level >= 2) mark('level2')
      if (g.level >= 5) mark('level5')
      if (g.high > 0) mark('district2')
      if (g.quests[0] === 'done') mark('pip')
      if (g.cleared) mark('gate')
      if (g.phase === 'fight' && g.hero.hp / g.hero.max < 0.4) mark('low')
      if (g.town && g.firstLight.departed) mark('town')
      if (g.area != null) visits.add(g.area)
      continue
    }
    if (g.town?.open) {
      if (g.town.open === 'forge' && g.town.id === 'hearthmere' && returning && first.bram == null) {
        mark('bram')
        assert(here(g, 'forge'))
        assert.equal(g.firstLight.bram, 'ready')
        const it = g.gear.find((it) => !it.empty && !it.rank && !it.locked)
        const money = [g.gold, g.gems]
        assert.deepEqual(G.upgradeCost(it, g), [0, 0])
        it.locked = true
        assert.equal(G.forge(g, it), false)
        assert.equal(g.firstLight.bram, 'ready')
        it.locked = false
        assert(G.forge(g, it))
        assert.equal(it.rank, 1)
        assert.deepEqual([g.gold, g.gems], money)
        assert.equal(g.firstLight.bram, 'used')
        assert.equal(unpackCampaign(packCampaign(g)).firstLight.bram, 'used')
        assert(
          G.upgradeCost(
            g.gear.find((it) => !it.empty && !it.rank),
            g,
          )[0] > 0,
        )
        assert(T.walkTown(g, 'return'))
        continue
      }
      g.town.open = null
      if (!key) continue
    }
    mark(key)
    stops[key] = (stops[key] || 0) + 1
    if (frames < 12000)
      details.push([
        Math.round(frames / 40),
        key,
        g.area,
        g.level,
        g.site,
        g.review?.title || g.town?.at || '',
      ])
    if (key === 'hearth') {
      assert(answerOpening(g, 0))
      continue
    }
    if (key === 'win') break
    spend()
    if (key === 'roadGear') { G.resumeRoad(g); continue }
    if (key === 'level' && g.level === 2) {
      assert.equal(g.slots.length, 2)
      assert.equal(g.points, 0)
    }
    if (key === 'dead') {
      if (g.downs >= 3) break
      G.retry(g)
    } else if (key === 'offer') {
      if (g.town?.invite) T.townChoice(g, true)
      else G.decide(g, true)
    } else if (key === 'door') G.door(g, true)
    else if (key === 'exit') assert(G.exitDungeon(g, 'entrance'))
    else if (key === 'descent') assert(G.resolveVault(g, false))
    else if (key === 'stop') {
      trade()
      G.leave(g)
    } else {
      if (key === 'trade') trade()
      const id = g.review?.council
      if (id) G.decideTown(g, byId[id], decisions[id].options[0][0])
      G.continueReview(g)
    }
  }
  if (process.env.TRACE_OPENING) console.log(JSON.stringify(details))
  console.log(
    JSON.stringify({
      seed,
      kind,
      first,
      stops,
      seconds: Math.round(frames / 40),
      level: g.level,
      areas: visits.size,
      kills: g.kills,
      downs: g.downs,
      phase: g.phase,
    }),
  )
  assert(frames === 72000 || g.downs >= 3 || g.phase === 'win')
  assert(first.kill > 0 && first.level2 >= first.kill)
  assert(!g.firstLight.trailLoot)
  if (first.pip != null) assert(first.bram >= first.pip)
  if (!process.argv[2]) {
    assert(first.offer > first.level + 3, 'Level and Mira prompts ran together')
    assert(first.bram > first.pip && first.pip > first.offer)
    assert(first.cache && first.boss && first.level5)
  }
  return first
}
const runs = []
for (const seed of process.argv[2] ? [Number(process.argv[2])] : [441, 71]) {
  for (const kind of process.argv[3] ? [process.argv[3]] : callings) runs.push(run(kind, seed))
}
if (!process.argv[2])
  assert(
    runs.some((first) => first.retreat),
    'No build met a threat worth retreating from',
  )
