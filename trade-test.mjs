import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { seeded } from './src/atlas.js'
import { bosses, bossDrop } from './src/bosses.js'
import { stamp, passes, relics } from './src/loot.js'
import { saveSet, surplus } from './src/loadouts.js'
import { dress, bonusAmount, rollItem, rollRange } from './src/equipment.js'
import { imprint, imprintOptions, replacements } from './src/crafting.js'
import { storeItems } from './src/town.js'
import { matchesPin, pinEffect, pinReason, removePin } from './src/wishlist.js'
import {
  wishOptions,
  possessions,
  reliesOn,
  openTray,
  commitTray,
  trayTotal,
  transferOptions,
  commitTransfer,
} from './src/trade.js'
import { learn } from './src/skills.js'
import { modes } from './src/participation.js'
Math.random = seeded(443)
const reload = (g) => G.resumeCampaign(JSON.parse(JSON.stringify({ ...g, fx: [] })))
const stop = (g, site) => Object.assign(g, { phase: 'stop', site, trail: g.hero.x })
const available = (g) => [...g.bag, ...g.overflow]
const item = (g, slot = 3, quality = 1, tier = 2) => G.item(g, slot, quality, tier)
const pick = (g, it, kind, key) =>
  wishOptions(g, it).find((p) => p.kind === kind && (key == null || p.key === key))
{
  const g = G.fresh('vanguard', 44)
  g.recipes = Object.keys(relics)
  const rare = item(g, 9, 2)
  assert(imprintOptions(g, rare).length)
  assert(!imprintOptions(g, replacements(rare, 'prefix')[0]).length)
  assert(imprintOptions(g, replacements(rare, 'suffix')[0]).length)
  for (const modifier of [{ signature: true }, { locked: true }, { suffix: null }, { bossTrait: 'poison' }])
    assert(!imprintOptions(g, { ...rare, ...modifier }).length)
  assert(imprintOptions(g, { ...rare, bossKey: 'glow', origin: 'Vault gear' }).length)
  g.deep = { run: { floor: 1 }, seed: 0 }
  for (const key of Object.keys(bosses)) {
    let drop
    do {
      assert(g.deep.seed++ < 10000)
      drop = bossDrop(g, key, 5)
    } while (!drop.bossTrait || drop.quality !== 2)
    assert.equal(imprintOptions(g, drop).length, 0)
  }
  g.deep = null
  stop(g, 'forge')
  g.gear[9] = rare
  assert(imprint(g, 9, 'undertow'))
  rare.bossTrait = 'poison'
  rare.bossStats = { venom: 6 }
  const saved = reload(g)
  assert.deepEqual(saved.gear[9], { ...JSON.parse(JSON.stringify(rare)), catalogued: true })
  assert(!imprint(saved, 9, 'undertow'))
  console.log(
    'PASS town and all dungeon signatures block new imprints, ordinary boss Rares and past imprints survive',
  )
}
{
  const g = G.fresh()
  const shell = stamp(item(g, 1, 3), 'thorns')
  const pulse = { ...item(g, 7, 2), infusion: 3 }
  const lead = pick(g, shell, 'relic')
  assert(pinEffect(g, lead) && !pinEffect(g, lead))
  assert.match(pinReason(g, shell), /Thornhide/)
  const poison = pick(g, pulse, 'mark', 'venom')
  assert(pinEffect(g, poison))
  assert(matchesPin(poison, pulse) && matchesPin(poison, shell))
  assert(!matchesPin(poison, { stats: { venom: 20 } }))
  const ring = dress(item(g, 10, 3), 'sky')
  g.gear[10] = ring
  const missing = pick(g, ring, 'set')
  assert.equal(missing.slot, 4)
  const offhand = dress(item(g, 4, 2), 'sky')
  assert(matchesPin(missing, offhand))
  assert(pinEffect(g, missing) && !pinEffect(g, pick(g, pulse, 'infusion')))
  assert(removePin(g, 0))
  assert.match(pinReason(g, shell), /Poison/)
  g.recipes = ['ferry']
  assert(pinEffect(g, pick(g, null, 'recipe')))
  const base = item(g, 3, 2)
  base.gift.key = 'pulse'
  assert(pinReason(g, base) && !pinReason(g, { ...base, bossTrait: 'near', gift: null }))
  g.bag = [pulse]
  g.overflow = [shell]
  g.storage = [offhand, base]
  g.lootFilter = { min: 4, fit: true, special: true, upgrade: true }
  assert(passes(g, pulse))
  const all = possessions(g)
    .filter(({ it }) => pinReason(g, it))
    .map(({ source }) => source)
  assert.deepEqual([...new Set(all)].slice(0, 3), ['Pack', 'Held', 'Chest'])
  assert(!storeItems(g, 'withdraw', 0))
  g.phase = 'win'
  G.advance(g)
  assert(G.recruit(g, 'ranger'))
  assert(G.swapLead(g))
  const save = reload(g)
  assert.equal(save.lootPins.length, 3)
  assert.match(pinReason(save, base), /Ferryman/)
  assert(!matchesPin(missing, ring))
  assert.match(reliesOn(save, { ...base, requires: 'arcanist' }), /Future Arcanist/)
  console.log(
    'PASS three independent pins, both heroes, exact effects, mark sources, missing set and recipe, filter and vault',
  )
}
for (const counter of ['forge', 'shop']) {
  let g = G.fresh()
  assert.equal(openTray(g), null)
  g.phase = 'win'
  G.advance(g)
  assert(G.recruit(g, 'ranger'))
  stop(g, counter)
  g.bag = []
  g.storage = [item(g)]
  const named = stamp(item(g, 1, 3), 'thorns')
  const locked = Object.assign(item(g), { locked: true })
  const special = Object.assign(item(g), { signature: true })
  const greater = item(g, 3, 2)
  Object.values(greater.rolls)[1].greater = true
  const rare = item(g, 3, 2)
  const one = item(g, 0, 1)
  const saveA = item(g),
    saveB = item(g)
  const kept = item(g, 3, 2, 25)
  const pinned = item(g)
  pinned.gift.key = 'scar'
  const satchel = [named, locked, greater, special, rare, one, saveA, saveB, kept, pinned]
  g.recipes = ['ferry']
  assert(pinEffect(g, pick(g, pinned, 'gift')))
  g.bag = [named, one, rare, greater, special, saveA, saveB, kept, pinned]
  for (const [i, owner] of [g, g.partner].entries()) {
    const slot = owner.gear[3]
    owner.gear[3] = i ? saveB : saveA
    saveSet(owner, i)
    owner.gear[3] = slot
  }
  assert.match(reliesOn(g, saveA), /Rowan · Vanguard loadout 1/)
  assert.match(reliesOn(g, saveB), /Ash · Ranger loadout 2/)
  while (g.bag.length < 80) g.bag.push(item(g))
  g.overflow = [locked, item(g), item(g)]
  g.overflow.at(-1).gift.key = 'dusk'
  // Surplus in this sale test must be weaker than both equipped pairs of boots.
  for (const owner of G.party(g)) {
    owner.gear[3] = {...kept, id: owner.gear[3].id, requires:owner.archetype, stats:{def:50, hp:140}}
    G.recalc(owner)
  }
  const keptIds = satchel.map((it) => it.id)
  const snapshot = JSON.stringify(g)
  const tray = openTray(g)
  assert(tray.rows.some((v) => v.source === 'Held') && tray.rows.some((v) => v.source === 'Pack'))
  assert(keptIds.every((id) => !tray.selected.has(id)))
  tray.selected.clear()
  assert(!commitTray(g, tray))
  assert.equal(JSON.stringify(g), snapshot)
  const stale = openTray(g)
  stale.rows[0].it.locked = true
  assert(!commitTray(g, stale))
  stale.rows[0].it.locked = false
  const enabled = openTray(g)
  const exclude = enabled.rows[0].it
  enabled.selected.delete(exclude.id)
  const value = trayTotal(enabled),
    before = available(g).length,
    quantity = enabled.selected.size
  const field = counter === 'shop' ? 'gold' : 'gems',
    balance = g[field]
  const vault = structuredClone(g.storage)
  assert(commitTray(g, enabled) && !commitTray(g, enabled))
  g = reload(g)
  assert.equal(g[field] - balance, value)
  assert.equal(available(g).length, before - quantity)
  assert(available(g).some((i) => i.id === exclude.id))
  assert(keptIds.every((id) => available(g).some((it) => it.id === id)))
  assert.deepEqual(g.storage, vault)
  assert.deepEqual(g.recipes, ['ferry'])
  assert.equal(g.overflow.length, 0)
  console.log(
    'PASS',
    counter,
    'review, declined and stale trays, protected IDs, excluded row, exact balance and campaign reload',
  )
}
{
  const g = G.fresh()
  stop(g, 'shop')
  const a = item(g),
    b = item(g),
    c = item(g, 3, 2, 39)
  a.gift.key = 'scar'
  b.gift.key = 'dusk'
  g.bag = [a, b, c]
  g.overflow = []
  g.shop = []
  assert(pinEffect(g, pick(g, a, 'gift')))
  g.gear[3]={...c,id:g.gear[3].id,stats:{def:50,hp:140}}
  G.recalc(g)
  assert(surplus(g).includes(b) && !surplus(g).includes(a))
  g.idle = true
  G.idleTrade(g)
  assert(g.bag.includes(a) && !g.bag.includes(b))
  removePin(g, 0)
  G.idleTrade(g)
  assert(!g.bag.includes(a))
  console.log('PASS Idle sale retains matching effect, removes protection only on unpin')
}
function forgePair(g, tier = 7) {
  stop(g, 'forge')
  const host = stamp(rollItem(g, 3, 3, tier, false, 0.631), 'ferry')
  host.stone = 1
  g.gear[3] = host
  g.bag = []
  for (let i = 1; i < 180; i++) {
    const donor = rollItem(g, 3, 2, 20, false, i / 180)
    g.bag = [donor]
    if (transferOptions(g, 3).some(({ before, key }) => before !== key)) return { host, donor }
  }
  throw Error('No matching donor fixture')
}
{
  const g = G.fresh()
  const { host, donor } = forgePair(g)
  const first = transferOptions(g, 3).find(({ before, key }) => before !== key)
  for (const it of [host, donor]) {
    it.locked = true
    assert(!commitTransfer(g, 3, first))
    delete it.locked
    g.loadouts = { ranger: [{ ids: [it.id] }] }
    assert(!commitTransfer(g, 3, first))
    delete g.loadouts
  }
  assert(pinEffect(g, pick(g, donor, 'gift')))
  assert(!commitTransfer(g, 3, first))
  removePin(g, 0)
  g.phase = 'walk'
  assert(!commitTransfer(g, 3, first))
  stop(g, 'forge')
  const before = reload(g)
  assert(!commitTransfer(before, 3, first))
  const choice = transferOptions(before, 3).find(({ before, key }) => before !== key)
  const { key, field } = choice,
    original = structuredClone(host)
  assert(
    choice.result.stats[key] > replacements(host, field).find((it) => it.reforged.key === key).stats[key],
  )
  assert(commitTransfer(before, 3, choice) && !commitTransfer(before, 3, choice))
  const restored = reload(before)
  const final = restored.gear[3]
  assert(!transferOptions(restored, 3).length && !available(restored).some((it) => it.id === donor.id))
  for (const k of ['id', 'relic', 'name', 'stone', 'gift', 'tier', 'quality', 'rank'])
    assert.deepEqual(final[k], original[k])
  assert.equal(Object.keys(final.stats).length, Object.keys(original.stats).length)
  assert.deepEqual(
    final.rolls[key],
    rollRange(bonusAmount(key, original.quality, original.tier), donor.rolls[key].percentile),
  )
  assert(!final.rolls[key].greater)
  assert(final.rolls[key].value <= final.rolls[key].max)
  console.log(
    'PASS same-slot one-time transfer beats reforge, bounded range, no duplication and preserved relic identity',
  )
}

// Matched fights use the same host, donor, skills, support priority, escort
// and RNG stream. Both retries start with battle plans for the gate patrol.
// One hero reforges to the same stat at its original quality.
function gate(area, transfer, rank) {
  Math.random = seeded(449)
  const g = G.fresh('vanguard', 4321)
  G.participate(g, 'chill', modes.chill.settings)
  g.level = area + 5
  g.points = g.level - 1
  for (const [i, b] of [
    [3, 0],
    [0, 1],
    [0, 3],
    [1, 0],
    [2, 0],
    [0, 8],
    [1, 8],
    [2, 9],
    [3, 2],
    [1, 1],
    [3, 5],
    [1, 3],
  ]) {
    if (g.points) assert(learn(g, i, b))
  }
  const { host } = forgePair(g, area + 1)
  const next = transferOptions(g, 3).find(({ before, key }) => before !== key)
  if (transfer) assert(commitTransfer(g, 3, next))
  else assert(G.reforge(g, host.id, next.field, next.key))
  for (const i of [0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11]) {
    g.gear[i] = G.item(g, i, rank === 1 ? 2 : 3, area + 1)
    for (let k = 0; k < rank; k++) G.strengthen(g.gear[i])
  }
  for (const p of g.plans)
    Object.assign(p, { priority: area === 5 ? 'support' : 'healer', forceWhen: 'counter', moveWhen: 'avoid' })
  G.start(g, area)
  g.atlas[area].plans = { 120: true }
  const boss = g.wild.find((v) => v.boss)
  g.wild = g.wild.filter((v) => v.pack === boss.pack)
  Object.assign(g.hero, { x: boss.x - 1, z: boss.z })
  g.pauses = { levels: false, rewards: false }
  let t = 0
  while (t++ < 4800 && !g.downs && boss.hp > 0 && !g.explore.retreat && !g.explore.regroup) G.step(g, 0.025)
  assert.equal(boss.chillGate, area)
  assert(boss.hp < boss.max)
  const result =
    boss.hp <= 0
      ? 'win'
      : g.downs
        ? 'down'
        : g.explore.retreat || g.explore.regroup
          ? 'retreat'
          : 'unresolved'
  assert.notEqual(result, 'unresolved')
  return [result, (t / 40).toFixed(1) + 's', g.hero.hp + ' HP', G.stat(next.key, host.stats[next.key])].join(
    ' · ',
  )
}
for (const rank of [1, 4])
  for (const area of [5, 8])
    console.log(
      'PASS Chill gate',
      area + 1,
      'rank',
      rank,
      'reforge',
      gate(area, false, rank),
      'transfer',
      gate(area, true, rank),
    )
