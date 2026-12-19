import assert from 'node:assert/strict'
import * as G from './src/game.js'
import {
  huntTarget,
  setHunt,
  progressHunt,
  replaceable,
  replacements,
  reforgeCost,
  huntGoal,
} from './src/crafting.js'
import { seeded, gap, field } from './src/atlas.js'
import { stamp, fits, passes } from './src/loot.js'
import { dress, positions } from './src/equipment.js'
import { surplus, saveSet } from './src/loadouts.js'
import { risk, prepare, plansFor, fallback } from './src/pressure.js'
import { CLICK } from './src/scout.js'
import { threat } from './src/wilds.js'
Math.random = seeded(310)
const copy = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
const step = (g, n = 1) => {
  for (let i = 0; i < n; i++) G.step(g, 0.025)
}
function until(g, cond, n = 30000) {
  while (!cond() && n-- > 0) step(g)
  assert(cond(), JSON.stringify([g.area, g.phase, g.explore.goal, g.explore.hazards]))
}

{
  const g = G.fresh()
  assert.equal(huntTarget(g), null)
  g.level = 3
  assert(!setHunt(g, 2, 'vanguard'))
  g.level = 4
  G.recalc(g)
  assert(!setHunt(g, 42, 'arcanist'))
  assert(!setHunt(g, 0, 'wizard'))
  assert(setHunt(g, 2, 'vanguard'))
  assert.equal(progressHunt(g, { elite: true }, 4), null)
  assert.equal(g.huntPoints, 4)
  assert(!setHunt(g, 0, 'arcanist'))
  assert(setHunt(g, 0))
  assert.equal(progressHunt(g, { boss: true }, 4), null)
  assert.equal(g.huntPoints, 10)
  assert(setHunt(g, -1))
  assert.equal(progressHunt(g, { boss: true }, 4), null)
  assert.equal(g.huntPoints, 10)
  const pending = copy(g)
  setHunt(pending, 0)
  pending.huntPoints = huntGoal - 1
  const claim = (state) => progressHunt(state, { elite: true }, 5)
  const original = claim(copy(pending))
  assert.deepEqual(claim(copy(pending)), original)
  const other = copy(pending)
  other.atlas[0].seed ^= 12345
  assert.notDeepEqual(claim(other).rolls, original.rolls)
  for (const kind of ['vanguard', 'arcanist','ranger','reaver']) {
    const check = G.fresh(kind, 310)
    check.level=4
    for (let i = 0; i < positions.length; i++) {
      assert(setHunt(check, i, kind))
      for (let j = 0; j < 30; j++) {
        check.huntPoints = huntGoal - 1
        const it = progressHunt(check, { pursuit: {} }, 5)
        assert(
          it.hunted && it.slot === i && fits({ archetype: kind }, it) && it.quality >= 2 && it.tier === 5,
        )
        assert.equal(check.huntPoints, 5)
        if (i === 0) assert.equal(it.requires, kind)
        assert(!Object.values(it.stats).some(Number.isNaN))
      }
    }
  }
  console.log('PASS 1800 class and slot rewards including special gear, point carry, pause and reload')
}
{
  const g = G.fresh('arcanist')
  g.level = 4
  G.recalc(g)
  g.huntPoints = 19
  setHunt(g, 0, 'arcanist')
  const gear = structuredClone(g.gear)
  g.lootFilter = { fit: true, upgrade: true, special: true, min: 4 }
  for (let i = 0; i < 80; i++) G.stash(g, G.item(g, 1))
  until(g, () => g.kills >= 1)
  const prize = g.overflow.find((it) => it.hunted)
  assert(prize && prize.requires === 'arcanist' && passes(g, prize) && !surplus(g).includes(prize))
  assert.deepEqual(g.gear, gear)
  const loaded = copy(g)
  assert.equal(loaded.overflow.filter((it) => it.hunted).length, 1)
  G.setIdle(loaded, true)
  assert.equal(huntTarget(loaded).kind, 'arcanist')
  setHunt(loaded, -1)
  for (const it of loaded.gear) if (!it.empty) it.locked = true
  assert(loaded.gear[huntTarget(loaded).slot].empty)
  console.log('PASS live hunt, overflow, protected reward, Idle target, no Base equipment changes')
}
{
  let g = G.fresh()
  g.gold = 600
  g.gems = 80
  // Exercise both replacements on a host that hasn't already rolled either bonus.
  let host
  do {
    host = G.item(g, 0, 3, 6)
  } while (host.stats.bleed || host.stats.void)
  const it = (g.gear[0] = stamp(host, 'bloodthorn'))
  it.stone = 0
  G.strengthen(it)
  G.strengthen(it)
  G.recalc(g)
  assert(saveSet(g, 0))
  const { field } = replaceable(it)[0]
  const next = replacements(it, field).find((n) => n.reforged.key === 'bleed')
  const tryIt = () => G.reforge(g, it.id, field, 'bleed')
  assert(!tryIt())
  Object.assign(g, { phase: 'stop', site: 'forge', trail: g.hero.x })
  it.locked = true
  assert(!tryIt())
  delete it.locked
  g.idle = true
  g.reserve = 590
  assert(!tryIt())
  g.idle = false
  g.gems = 0
  assert(!tryIt())
  g.gems = 80
  assert(!G.reforge(g, it.id, 'stats', 'atk'))
  assert(!G.reforge(g, it.id, field, 'atk'))
  assert.deepEqual([g.gold, g.gems], [600, 80])
  const [cost, gems] = reforgeCost(it)
  assert(tryIt())
  assert.deepEqual(it, next)
  assert.equal(it.rank, 2)
  assert.equal(it.relic, 'bloodthorn')
  assert.equal(it.stone, 0)
  const otherBleed = g.stats.bleed-it.stats.bleed
  assert(otherBleed>=0&&it.stats.bleed>0)
  assert.deepEqual([g.gold, g.gems], [600 - cost, 80 - gems])
  assert(!G.reforge(g, it.id, 'suffix', 'void'))
  g = copy(g)
  assert.equal(replaceable(g.gear[0]).length, 1)
  assert(G.reforge(g, it.id, field, 'void'))
  assert.equal(reforgeCost(g.gear[0])[0], cost + 16)
  assert.equal(g.stats.bleed,otherBleed)
  assert(g.stats.void>0 && g.gear[0].stats.void>0)
  const suit = (g.gear[5] = dress(G.item(g, 5, 2, 3), 'cinder'))
  const swap = replacements(suit, 'suffix')[0]
  assert(G.reforge(g, suit.id, 'suffix', swap.reforged.key))
  assert(suit.suit === 'cinder' && suit.name === swap.name)
  console.log('PASS forge location, reserve, locks, rank, sockets, set, relic, single affix and preview')
}
{
  const g = G.fresh()
  const guard = { ...g.wild[0], kind: 'warden', boss: true, pack: 120 }
  const before = guard.hp
  prepare(g, guard)
  const once = structuredClone(guard)
  prepare(g, guard)
  assert.deepEqual(guard, once)
  assert(guard.hp > before * 2.6)
  const risks = risk(g, [guard])
  g.stats.atk *= 2
  assert.equal(risk(g, [guard]), risks / 2)
  G.recalc(g)
  g.wild = [
    { ...guard, x: 6, z: 0, originX: 6, originZ: 0, dmg: 60 },
    { ...g.wild[0], pack: 120, x: 7, z: 0, originX: 7, originZ: 0, id: 77 },
  ]
  assert(threat(g))
  const h = g.explore.hazards[0]
  assert(h.scout === 77)
  assert(!plansFor(g, guard))
  let saved = copy(g)
  assert.deepEqual(saved.explore.retreat, g.explore.retreat)
  until(saved, () => !saved.explore.retreat, 200)
  assert(gap(saved.hero, h) > 10)
  assert(!plansFor(saved, guard))
  until(saved, () => plansFor(saved, guard), 1500)
  assert(saved.kills >= 1)
  assert(!plansFor(saved, { ...guard, pack: 84 }) && !plansFor(saved, { ...guard, below: true }))
  assert(!saved.explore.hazards.some((v) => v.pack === 120))
  assert(plansFor(copy(saved), guard))
  console.log('PASS actual pre-combat stats, pursuit, retreat save, victory and patrol-specific advantage')
}
{
  const g = G.fresh()
  g.phase = 'fight'
  const at = { x: 19, z: 0 }
  const h = g.hero
  const e = g.wild[0]
  Object.assign(h, { ...at, hp: 22 })
  Object.assign(e, { ...at, originX: 19, originZ: 0, hp: 780, max: 800, cd: 100 })
  g.wild = []
  g.enemies = [e]
  g.explore.track = [{ x: 0, z: 0 }, at]
  assert(field(g).free(0, 0))
  assert(!fallback(g))
  g.kit = 0
  g.manual = true
  assert(!fallback(g))
  g.manual = false
  g.policy = CLICK
  assert(!fallback(g))
  g.policy = 1
  step(g)
  assert(g.explore.retreat.emergency && g.wild.includes(e) && e.escaped)
  assert.equal(e.hp, 780)
  assert.equal(g.kills, 0)
  assert.equal(h.hp, 22)
  until(g, () => !g.explore.retreat, 300)
  assert(h.hp > 22 && !g.downs)
  assert.equal(g.explore.bailouts, 1)
  console.log('PASS low-health escape, player override, no phantom XP, healing only on reaching safety')
}
