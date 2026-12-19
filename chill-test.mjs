import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import * as G from './src/game.js'
import * as T from './src/town.js'
import * as S from './src/skills.js'
import { setOrders, orders } from './src/squad.js'
import { pick } from './src/paths.js'
import { pickSchool } from './src/legacies.js'
import { gain } from './src/loot.js'
import { decision } from './src/decisions.js'
import { here } from './src/road.js'
import { byId, decisions, found } from './src/settlements.js'
import { seeded } from './src/atlas.js'
import { modes, choices } from './src/participation.js'
import { openTray, commitTray, trayTotal } from './src/trade.js'
const sample = process.env.CHILL_MINUTES ? Number(process.env.CHILL_MINUTES) * 2400 : 0
const seed = Number(process.argv[2]) || 441
const companion = process.argv[4]
// A comparison player uses found gear at level-ups and skips paid upgrades.
// A second comparison keeps allocating skills but stops equipping loot
// on leaving the first district. Stop after two deaths to expose roadblocks.
const freezeGear = process.env.CHILL_FREEZE_GEAR === '1'
const foundOnly = freezeGear || process.env.CHILL_FOUND_ONLY === '1'
const maxDeaths = freezeGear ? 2 : 8
// Optional paired 15-minute runs. The script can count passes, but only a
// player can tell us which stops they miss. Keep the default full campaign.
const roadside = process.env.CHILL_STOPS
// Optional matched policies. Inspect counts ordinary play. Manual reviews at
// each real counter. Bank adds player-directed chest visits at 32 spare items.
const duplicatePolicy = process.env.CHILL_DUPLICATES
if (duplicatePolicy) assert(['inspect', 'manual', 'bank'].includes(duplicatePolicy))
const preset = roadside && roadside !== 'useful' ? { ...modes.chill.settings, trade: 0 } : modes.chill.settings
const builds = (g) =>
  G.party(g)
    .map((p) => [p.heroName, equipment(p), p.build])
    .sort(([a], [b]) => a.localeCompare(b))
const fresh = (kind) => {
  const g = G.fresh(kind)
  assert(G.participate(g, 'chill', preset))
  if (process.env.CHILL_RESERVE) g.priorities = { reserve: Number(process.env.CHILL_RESERVE) }
  return g
}
const tick = (g) => G.playStep(g, 0.025)
const snap = (g) => JSON.stringify({ ...g, fx: [] })
const reload = (g) => G.resumeCampaign(JSON.parse(snap(g)))
const classes = ['vanguard', 'arcanist', 'ranger', 'reaver']
const order = [
  [3, 0],
  [0, 1],
  [1, 0],
  [0, 3],
  [2, 0],
  [0, 8],
  [1, 8],
  [2, 8],
  [1, 1],
  [1, 3],
  [2, 1],
  [2, 3],
  [3, 1],
  [3, 3],
  [3, 8],
  [0, 7],
  [1, 7],
  [2, 7],
  [3, 7],
]
const equipment = (g) => g.gear.map((it) => [it.id, it.rank])
for (const kind of process.argv[3] ? [process.argv[3]] : classes) {
  Math.random = seeded(seed)
  let g = fresh(kind)
  for (let chapter = 1; chapter <= (companion ? 2 : 1); chapter++) {
    const count = {
      chapter,
      seed,
      kind,
      stops: {},
      saves: 0,
      swaps: 0,
      bought: 0,
      forged: 0,
      decisions: 0,
      doors: 0,
      levels: 0,
      withdrawals: 0,
      escapes: 0,
      fights: [],
    }
    const seen = new Set()
    if (duplicatePolicy) count.inventory = {
      policy: duplicatePolicy, counters: 0, offered: 0, removed: 0,
      gold: 0, crystals: 0, full: 0, stillFull: 0, maxHeld: 0, endedWith: 0, deposits: 0, stored: 0
    }
    const freeze = (key) => {
      const data = JSON.stringify(g)
      for (let i = 0; i < 10; i++) assert.equal(tick(g), key === 'dead' || key === 'win')
      assert.equal(JSON.stringify(g), data)
      count.stops[key] = (count.stops[key] || 0) + 1
      if (count.stops[key] === 1 || count.stops[key] % 4 === 0) {
        if (process.env.CHILL_FIXTURES && count.stops[key] === 1)
          writeFileSync('sample-' + key + '.json', snap(g))
        g = reload(g)
        count.saves++
        assert.equal(decision(g) || g.phase, key)
      }
    }
    const plan = () => {
      while (g.points) {
        const move = order.find(([i, n]) => S.canLearn(g, i, n))
        if (!move) break
        assert(S.learn(g, ...move))
      }
      for (const i of [0, 1, 2, 4, 10, 11, 12, 13, 5, 6, 7, 8, 15, 16, 17, 18]) pick(g, i)
      if (!g.discipline) pickSchool(g, 0)
      if (g.discipline?.leaf == null) pickSchool(g, 2)
      G.traits(g).forEach(([lv], i) => {
        if (g.level >= lv && g.traits?.[i] == null) G.setTrait(g, i * 2)
      })
      G.recalc(g)
      if (!foundOnly || (decision(g) === 'level' && !(freezeGear && seen.size > 1)))
        for (let i = g.bag.length - 1; i >= 0; i--)
          if (gain(g, g.bag[i]) > 0.01 && G.equipFromPack(g, i)) count.swaps++
      assert.equal(g.points + g.build.reduce((s, _, i) => s + S.spent(g, i), 0), g.level - 1)
    }
    const trade = () => {
      if (foundOnly) return
      if (duplicatePolicy) {
        const pressure = count.inventory, tray = openTray(g)
        assert(tray)
        pressure.counters++
        if (g.bag.length >= 80) pressure.full++
        if (tray.selected.size) {
          pressure.offered++
          if (duplicatePolicy !== 'inspect') {
            const remain = [...g.bag,...g.overflow].filter((it) => !tray.selected.has(it.id)).map((it) => it.id)
            const chest = g.storage.map((it) => it.id), loadout = builds(g)
            const coins = tray.counter === 'shop'
            const payout = trayTotal(tray), before = coins ? g.gold : g.gems
            pressure.removed += tray.selected.size
            assert(commitTray(g,tray))
            assert.equal((coins ? g.gold : g.gems) - before, payout)
            assert.deepEqual([...g.bag,...g.overflow].map((it) => it.id).sort(), remain.sort())
            assert.deepEqual(g.storage.map((it) => it.id),chest)
            assert.deepEqual(builds(g),loadout)
            pressure[coins ? 'gold' : 'crystals'] += payout
          }
        }
        if (g.bag.length >= 80) pressure.stillFull++
      }
      if (here(g, 'shop')) {
        const best = G.bestDeal(g, T.stock(g))
        if (best && G.buy(g, best.i, true)) count.bought++
      } else if (here(g, 'forge')) {
        for (const id of [0, 1]) if (G.forge(g, g.gear[id])) count.forged++
      }
    }
    function planBoth() {
      plan()
      if (g.partner && G.swapLead(g)) {
        plan()
        assert(G.swapLead(g))
      }
    }
    const beforeKills = g.kills,
      beforeDowns = g.downs
    if (chapter === 2) {
      assert(G.recruit(g, companion))
      planBoth()
      assert(setOrders(g, 2, { aim: 'assist' }))
      g = reload(g)
      count.companion = companion
      count.links = 0
    }
    const acquired=new Set(), sources={}
    let firstFull=0, peak=0
    let build = JSON.stringify(builds(g)),
      advances = 0,
      lastLink = 0
    // Same simulation ceiling as journey63, including detours and recovery after death.
    for (let i = 0; i < 540000; i++) {
      if (sample) {
        peak=Math.max(peak,T.loadCount(g))
        if(g.bag.length>=80 && !firstFull)firstFull=advances/40
        if(advances%20===0)for(const it of [...g.bag,...g.overflow,...g.gear]){
          if(!it || acquired.has(it.id)) continue
          acquired.add(it.id)
          const source=it.relic?'relic':it.origin?.includes('Field gear')?'field':it.origin||'other'
          sources[source]=(sources[source]||0)+1
        }
        if(advances===sample) break
      }
      if (roadside && advances === 36000) break
      const key = decision(g) || (['dead', 'win'].includes(g.phase) ? g.phase : null)
      if (duplicatePolicy) count.inventory.maxHeld = Math.max(count.inventory.maxHeld, g.overflow.length)
      if (duplicatePolicy === 'bank' && !key) {
        if (g.town?.open === 'stash') {
          assert(here(g, 'stash'))
          const prior = builds(g), spares = [...g.overflow, ...g.bag, ...g.storage].map((it) => it.id)
          count.inventory.stored += T.loadCount(g)
          assert(T.storeItems(g, 'depositAll'))
          assert.deepEqual(g.storage.map((it) => it.id), spares)
          assert.deepEqual(builds(g), prior)
          count.inventory.deposits++
          assert(T.walkTown(g, 'return'))
        } else if (T.loadCount(g) >= 32 && g.phase === 'walk' && !g.town && !g.pendingTown &&
            !g.contract && !g.enemies.length && !g.hero.motion && !g.explore.retreat && found(g, byId[g.homeId])) {
          assert(T.requestTown(g))
          assert(T.walkTown(g, 'stash'))
        }
      }
      if (!key && !g.town?.open) {
        if (g.enemies.length && !seen.has(g.area)) {
          seen.add(g.area)
          const hp = g.hero.hp
          g = reload(g)
          count.saves++
          assert.equal(g.hero.hp, hp)
        }
        const withdrawing = !!g.explore.retreat
        const gate = g.enemies.find((e) => e.chillGate)
        const before = g.logId
        assert(tick(g))
        if (roadside && before !== g.logId)
          for (const row of g.log.slice(0, g.logId - before))
            if (row.msg.includes('No pinned find or planned upgrade')) count.skips = (count.skips || 0) + 1
        if (g.partner) {
          assert.equal(orders(g).name, 'Crossfire')
          if (g.linkReady > lastLink) {
            lastLink = g.linkReady
            count.links++
          }
        }
        if (!withdrawing && g.explore.retreat) {
          if (g.explore.retreat.emergency) {
            count.escapes++
            if (
              process.env.CHILL_GATE_SAVE &&
              (process.env.CHILL_GATE_AREA
                ? g.area === Number(process.env.CHILL_GATE_AREA)
                : count.escapes === 1)
            )
              writeFileSync('withdraw-' + seed + '-' + kind + '.json', snap(g))
          } else count.withdrawals++
        }
        if (!gate && g.enemies.some((e) => e.chillGate)) {
          count.fights.push(g.area)
          if (process.env.CHILL_GATE_SAVE && g.area === 5 && !g.enemies.some((e) => e.escaped))
            writeFileSync('gate-' + seed + '-' + kind + '.json', snap(g))
        }
        advances++
        if (i % 200 === 0) assert(Number.isFinite(g.hero.hp + g.hero.x + g.hero.z))
        continue
      }
      assert.deepEqual(choices(g), preset)
      assert.equal(JSON.stringify(builds(g)), build)
      if (g.town?.open) {
        g.town.open = null
        if (!key) continue
      }
      freeze(key)
      if (key === 'win') break
      if (
        process.env.CHILL_GATE_SAVE &&
        ['regroup', 'dead'].includes(key) &&
        (process.env.CHILL_GATE_AREA
          ? g.area === Number(process.env.CHILL_GATE_AREA)
          : count.stops[key] === 1)
      )
        writeFileSync(key + '-' + seed + '-' + kind + '.json', snap(g))
      planBoth()
      if (process.env.CHILL_ADAPT && ['regroup', 'dead'].includes(key)) {
        if (g.traits?.[0] !== 1) assert(G.setTrait(g, 1))
        g.plans[g.tactic].priority = 'healer'
        g.threshold = g.plans[g.tactic].threshold = 60
      }
      if (key === 'dead') {
        assert(!G.adventuring(g))
        if (g.downs - beforeDowns >= maxDeaths) break
        G.retry(g)
      } else if (key === 'offer') {
        const take = seed !== 71 || count.stops.offer % 3 !== 0
        if (g.town?.invite) T.townChoice(g, take)
        else G.decide(g, take)
      } else if (key === 'door') {
        const enter = seed !== 71 || count.stops.door % 2 === 1
        if (enter) count.doors++
        G.door(g, enter)
      } else if (key === 'exit') {
        assert(G.exitDungeon(g, 'entrance'))
      } else if (key === 'stop') {
        trade()
        G.leave(g)
      } else {
        if (key === 'trade') trade()
        if (g.review?.council) {
          const id = g.review.council
          if (G.decideTown(g, byId[id], decisions[id].options[0][0])) count.decisions++
        }
        G.continueReview(g)
      }
      build = JSON.stringify(builds(g))
    }
    if (duplicatePolicy) count.inventory.endedWith = T.loadCount(g)
    if (freezeGear) count.frozenAfterFirstDistrict = true
    Object.assign(count, {
      spotted: Object.values(g.atlas).filter((b) => b.traffic?.spotted).length,
      saved: Object.values(g.atlas).filter((b) =>
        ['saved', 'selling', 'leaving', 'delivered'].includes(b.traffic?.trade),
      ).length,
      sales: Object.values(g.atlas).filter((b) => ['leaving', 'delivered'].includes(b.traffic?.trade))
        .length,
      lost: Object.values(g.atlas).filter((b) => b.traffic?.trade === 'lost').length,
      rivals: Object.keys(g.rivals || {}).length,
      defeated: Object.values(g.rivals || {}).filter((r) => r.state === 'slain').length,
      unmet: Object.values(g.rivals || {}).filter(
        (r) => r.state === 'raid' && g.settlements[r.guild].unlocked,
      ).length,
      returns: Object.values(g.rivals || {}).filter((r) => r.encounters > 1).length,
      stars: Object.values(g.atlas)
        .filter((b) => b.event?.type === 0)
        .map((b) => b.event.ended),
      levels: g.level,
      worldTreasures: g.lootRun.worldDrops,
      signaturePieces: Object.values(g.bossHistory || {}).reduce(
        (sum, b) => sum + b.found.toString(2).split('1').length - 1,
        0,
      ),
      held: g.overflow.length,
      infused: g.gear.filter((it) => it.infusion != null).length,
      kills: g.kills - beforeKills,
      downs: g.downs - beforeDowns,
      guardians: Object.values(g.atlas).filter((a) => a.guardian).length,
      areas: seen.size,
      seconds: Math.round(advances / 40),
      end: g.phase,
    })
    if(sample){
      assert.equal(advances,sample)
      count.sample={peak,firstFull,sources,pauses:Object.values(count.stops).reduce((n,i)=>n+i,0)}
      console.log(JSON.stringify(count))
      break
    }
    console.log(JSON.stringify(count))
    if (roadside) {
      assert(advances === 36000 || g.phase === 'win' || g.downs - beforeDowns >= maxDeaths)
      break
    }
    if (g.phase !== 'win')
      console.log(
        JSON.stringify([
          g.area,
          g.site,
          g.town?.target,
          g.town?.delay,
          g.town?.guided,
          g.town?.exploring,
          g.explore.goal,
          g.hero.x,
          g.hero.z,
          g.log.slice(0, 3),
        ]),
      )
    if (foundOnly && g.phase === 'dead' && count.downs >= maxDeaths) break
    assert.equal(g.phase, 'win')
    // Open-world routes can skirt an optional guardian. The final one gates the ending.
    assert(g.atlas[8].guardian)
    assert.equal(count.areas, 9)
    assert.equal(g.cycle, chapter - 1)
    assert(count.swaps > 0 && count.stops.level && count.stops.offer && count.stops.reward)
    if (chapter === 2) assert(count.links > 0)
    G.advance(g)
    g = reload(g)
    assert.equal(g.cycle, chapter)
  }
}
