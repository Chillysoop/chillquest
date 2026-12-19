// Offline regression sampling. No changes to a player's game or local storage.
import * as G from './src/game.js'
import * as L from './src/loot.js'
import { seeded, gap } from './src/atlas.js'
import assert from 'node:assert/strict'

const types = ['vanguard', 'arcanist']
function run(g) {
  let full = 0,
    lastTown = null,
    first = null,
    firstFit = null,
    drops = 0,
    other = 0,
    upgrades = 0,
    guard = 0,
    longGap = 0,
    separated = 0,
    ticks = 0,
    wind = 0,
    retreats = 0,
    emergency = 0,
    hunts = 0,
    outriders = 0,
    afterPlans = 0,
    deadly = 0,
    lastRetreat = null,
    ready = false,
    prevWind = null
  const begin = g.kills,
    downs = g.downs
  for (; ticks < 320000 && g.phase !== 'win'; ticks++) {
    const last = g.kills,
      seq = g.seq
    G.step(g, 0.025)
    if (last !== g.kills && g.seq > seq) {
      const loot = [...g.bag, ...g.gear, ...g.overflow, ...(g.partner?.gear || [])].filter(
        (it) => it.id > seq,
      )
      for (const it of loot) {
        if (it.hunted) hunts++
        drops++
        if (!L.fits(g, it)) other++
        else firstFit ??= g.kills - begin
        if (g.gear.includes(it)) {
          upgrades++
          first ??= g.kills - begin
        }
      }
    }
    if (g.explore.retreat && g.explore.retreat !== lastRetreat) {
      lastRetreat = g.explore.retreat
      retreats++
      if (lastRetreat.emergency) emergency++
      if (lastRetreat.scout) outriders++
    }
    if (g.phase === 'fight' && g.hero.hp < g.hero.max * 0.5) deadly++
    if (lastRetreat && g.enemies.length && g.atlas[g.area]?.plans?.[g.enemies[0].pack] && !ready) {
      afterPlans++
      ready = true
    }
    if (!g.enemies.length) ready = false
    if (g.town !== lastTown && g.town?.reason?.what === 'full') full++
    lastTown = g.town
    if (g.partner && g.partner.hero.hp > 0 && gap(g.partner.hero, g.hero) > 7) {
      separated++
      longGap = Math.max(longGap, separated)
    } else separated = 0
    const boss = g.enemies.find((e) => e.kind === 'warden')
    if (boss) {
      guard++
      if (boss.wind && boss.wind !== prevWind) {
        wind++
        prevWind = boss.wind
      }
    }
  }
  const ash = { archetype: types[1 - types.indexOf(g.archetype)] }
  const bank = g.storage.filter((it) => L.fits(ash, it))
  const result = {
    win: g.phase === 'win',
    first,
    firstFit,
    drops,
    other,
    upgrades,
    full,
    stored: g.storage.length,
    usable: bank.length,
    guard: +(guard / 40).toFixed(1),
    wind,
    longGap: +(longGap / 40).toFixed(1),
    retreats,
    emergency,
    hunts,
    outriders,
    afterPlans,
    belowHalf: +(deadly / 40).toFixed(1),
    seals: G.seals(g),
    downs: g.downs - downs,
    kills: g.kills - begin,
    sec: Math.round(ticks / 40),
  }
  console.log(JSON.stringify(result))
  assert(
    result.win,
    'Did not finish ' + JSON.stringify([g.area, g.phase, g.outing?.step, g.hero.x, g.hero.z]),
  )
}
const seed = Number(process.argv[2] || 17),
  hero = types[Number(process.argv[3] || 0)]
Math.random = seeded(seed)
const first = G.fresh(hero)
first.policy = 1
G.setIdle(first, true)
run(first)
for (const partner of [null, hero, types.find((t) => t !== hero)]) {
  Math.random = seeded(seed + 200)
  const g = G.resumeCampaign(JSON.parse(JSON.stringify(first)))
  G.advance(g)
  if (partner) G.recruit(g, partner)
  run(g)
}
