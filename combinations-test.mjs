import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { learn, removeRune } from './src/skills.js'
import { applyMark, stacks, study, rune } from './src/runes.js'
import { permits } from './src/tactics.js'
import { sourceReport, skillLine, swapLine, tacticWarnings } from './src/combinations.js'
import { saveSet, restoreSet } from './src/loadouts.js'
import { stamp, dormant, rollDrop } from './src/loot.js'
import { activePulses, pulseText } from './src/drops.js'
import { seeded } from './src/atlas.js'
import { bossDrop } from './src/bosses.js'
Math.random = seeded(9105)
const reload = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
const base = new Map()
function fresh(kind = 'vanguard', ally = false) {
  if (!base.has(kind)) base.set(kind, G.fresh(kind, 44))
  const g = reload(base.get(kind))
  g.manual = true
  g.level = 13
  g.points = 12
  g.threshold = 0
  if (ally) {
    g.phase = 'win'
    G.advance(g)
    assert(G.recruit(g, ally))
  }
  G.recalc(g)
  return g
}
function fight(g, n = 1) {
  const first = g.wild[0]
  g.wild = []
  g.phase = 'fight'
  g.enemies = Array.from({ length: n }, (_, i) => ({
    ...first,
    id: first.id + i + 100,
    kind: 'bone',
    hp: 20000,
    max: 20000,
    x: g.hero.x + 1,
    z: g.hero.z + 0.3 * i,
    originX: g.hero.x + 1,
    originZ: g.hero.z + 0.3 * i,
    info: null,
    cd: 100,
    special: 500,
    interval: 10,
    speed: 0,
  }))
  g.stats.crit = 0
  g.stats.atk = 100
  return g.enemies[0]
}
const step = (g, n = 1) => {
  for (let i = 0; i < n; i++) G.step(g, 0.025)
}
function cast(g, id) {
  g.cds[id] = 0
  assert.equal(G.castSkill(g, g.slots.indexOf(id)), '')
  step(g)
}
const reaction = (g, id) => g.fx.some((f) => f.kind === id)
for (const [id, key, k, react] of [
  [0, 'venom', 1, 'flash'],
  [2, 'bleed', 2, 'red'],
]) {
  const g = fresh()
  assert(learn(g, k, 0))
  const e = fight(g)
  g.gear[2].infusion = id
  assert.match(pulseText(g.gear[2]), /marks intact/)
  applyMark(g, e, key)
  g.swings = 4
  cast(g, 0)
  assert(!reaction(g, react))
  assert.equal(stacks(e, key), 1)
  cast(g, k)
  assert(reaction(g, react))
  assert.equal(stacks(e, key), 0)
}
console.log('PASS Ember and Tempest pulses preserve marks for direct fire and storm skills')

for (const state of ['live', 'expired', 'extended', 'broken']) {
  let g = fresh('arcanist')
  assert(learn(g, 4, 0))
  assert(learn(g, 4, 8))
  g.gear[2].infusion = 1
  let e = fight(g)
  const attack = () => {
    e.cd = e.anim = 0
    e.dmg = 3
    e.range = 3
    step(g, 8)
  }
  cast(g, 4)
  assert(stacks(e, 'bleed'))
  if (state === 'broken') {
    g.ward = 1
    attack()
    assert.equal(g.ward, 0)
    assert.equal(stacks(e, 'bleed'), 2, 'The final absorbed hit still reflects')
  }
  if (state === 'expired') step(g, 212)
  if (state === 'extended') step(g, 174)
  if (state !== 'live') {
    g.swings = 4
    cast(g, 0)
    g = reload(g)
    e = g.enemies[0]
    if (state === 'extended') step(g, 38)
  }
  assert(g.ward > 0)
  delete e.bleeds
  attack()
  assert.equal(stacks(e, 'bleed'), Number(state === 'live'), 'Mirror Veil · ' + state)
}
console.log('PASS Rime can extend a shield without reviving a spent Mirror Veil')

for (const setup of ['tie', 'priority changed', 'marked']) {
  const g = fresh('arcanist')
  assert(learn(g, 1, 0))
  g.manual = false
  const far = fight(g, 2)
  far.x = far.originX = g.hero.x - 5
  const near = g.enemies[1]
  const plan = g.plans[g.tactic]
  plan.priority = 'strong'
  plan.moveWhen = 'hold'
  plan.forceWhen = 'hold'
  plan.rules[1] = 'venom'
  if (setup === 'tie') plan.rules[0] = 'off'
  else far.hp -= 1
  applyMark(g, setup === 'marked' ? near : far, 'venom')
  step(g)
  if (setup !== 'tie') assert(near.hp < near.max, 'Opening attack landed on the strongest foe')
  assert.equal(g.cds[1] > 0, setup === 'marked', 'Auto should check its actual target · ' + setup)
  assert.equal(reaction(g, 'flash'), setup === 'marked')
}
console.log('PASS Auto checks the target of the spell even if HP priorities shift during a swing')

{
  const g = fresh()
  learn(g, 1, 0)
  const plain = g.gear[2]
  const briar = { ...plain, infusion: 3, id: 111 }
  g.plans[2].rules[1] = 'venom'
  g.plans[1].sequence = { mode: 'loop', rows: [[1, 'poison']] }
  assert(tacticWarnings(g, g, 2).length)
  assert(tacticWarnings(g, g, 1).length)
  assert.match(swapLine(g, g, briar, 2), /Briar.*Venom.*Ember Nova.*Flashover/)
  g.gear[2] = briar
  assert.equal(tacticWarnings(g, g, 2).length, 0)
  assert.match(skillLine(g, 1), /Briar.*Ember Nova/)
  assert.match(swapLine(g, g, plain, 2), /Lose last.*Venom.*Auto needs a source.*Boss guard/)
  const second = { ...g.gear[1], infusion: 3 }
  assert.match(swapLine(g, g, second, 1), /once per swing/)
  g.gear[1] = second
  assert.doesNotMatch(swapLine(g, g, plain, 2), /Lose last|Auto needs a source/)
  const e = fight(g)
  g.tactic = 2
  g.swings = 4
  assert(!permits(g, 1, true))
  cast(g, 0)
  assert.equal(activePulses(g).length, 1)
  assert.equal(stacks(e, 'venom'), 1)
  assert(permits(g, 1, false))
  cast(g, 1)
  assert.equal(stacks(e, 'venom'), 0)
  assert(reaction(g, 'flash'))
}
{
  const g = fresh()
  learn(g, 1, 0)
  const boots = stamp(G.item(g, 3, 1, 1, true), 'ferry')
  g.gear[1] = stamp(G.item(g, 1, 1, 1, true), 'thorns')
  g.gear[5] = stamp(G.item(g, 5, 1, 1, true), 'furnace')
  assert(dormant(g.gear[1], g))
  assert(!sourceReport(g).have.has('venom'))
  assert.match(
    swapLine(g, g, boots, 3),
    /Ferryman.*Thornhide.*absorbed hit.*Venom.*Ember Nova.*Flashover.*Furnace Crown/,
  )
  g.gear[3] = boots
  assert(!dormant(g.gear[1], g))
  const e = fight(g)
  g.strides = 5
  cast(g, 0)
  assert(g.ward > 0)
  e.cd = 0
  e.anim = 0
  e.dmg = 3
  e.range = 3
  step(g, 8)
  assert(stacks(e, 'venom'))
  g.hero.hp -= 30
  const hp = g.hero.hp
  cast(g, 1)
  assert(reaction(g, 'flash'))
  assert(g.hero.hp > hp)
}
{
  const g = fresh('arcanist')
  learn(g, 1, 0)
  learn(g, 1, 9)
  g.plans[0].rules[1] = 'venom'
  assert(tacticWarnings(g).length, 'Witchfire cannot seed its own very first cast')
  g.gear[1].gift = { key: 'nettle', part: 4 }
  assert(tacticWarnings(g).length === 0, 'Blink can seed Lodestone')
  g.plans[0].moveWhen = 'hold'
  assert(tacticWarnings(g).length)
  g.gear[1].gift = { key: 'nettle', part: 3 }
  assert.match(sourceReport(g).labels('venom').join(' '), /elite or boss hits/)
  assert.equal(tacticWarnings(g).length, 0)
}
{
  const g = fresh('vanguard', 'arcanist')
  learn(g, 1, 0)
  g.plans[0].rules[1] = 'venom'
  const owner = g.partner
  const before = owner.gear[2]
  owner.gear[2] = { ...before, infusion: 3 }
  assert.equal(tacticWarnings(g).length, 0)
  assert.match(skillLine(g, 1), /Ash.*Briar/)
  assert.match(swapLine(g, owner, before, 2), /Rowan.*Trail.*waits for Venom/)
}
console.log(
  'PASS gear comparisons, conditional ward chain, plan/sequence warnings, partner and duplicate sources',
)

{
  const g = fresh()
  let spore
  for (let i = 0; i < 1000 && !spore; i++) {
    const it = rollDrop(g, G.item(g, 5, 2))
    if (it.relic === 'spore') spore = it
  }
  assert(spore, 'Spore Crown in ordinary loot pool')
}
for (const kind of ['vanguard', 'ranger']) {
  const g = fresh(kind)
  learn(g, 1, 0)
  g.gear[5] = stamp(G.item(g, 5, 1, 1, true), 'spore')
  if (kind === 'ranger') g.gear[2].infusion = 3
  else learn(g, 0, 9)
  const e = fight(g, 2)
  g.swings = 4
  cast(g, 0)
  assert(stacks(e, 'venom') > 0)
  e.hp = 1
  cast(g, 0)
  assert.equal(g.spores.length, 1)
  const loaded = reload(g)
  const earlier = stacks(loaded.enemies[0], 'venom')
  step(loaded, 9)
  const survivor = loaded.enemies[0]
  assert.equal(stacks(survivor, 'venom'), earlier + 1)
  cast(loaded, 1)
  assert.equal(stacks(survivor, 'venom'), 0)
  assert(reaction(loaded, 'flash'))
  step(loaded, 130)
  assert(!loaded.spores?.length)
  assert.equal(loaded.kills, 1)
}
{
  const g = fresh()
  g.gear[5] = stamp(G.item(g, 5, 1), 'spore')
  learn(g, 1, 0)
  fight(g, 7)
  for (const u of g.enemies.slice(0, 6)) {
    u.hp = 1
    applyMark(g, u, 'venom')
  }
  cast(g, 1)
  assert.equal(g.kills, 6)
  assert.equal(g.spores.length, 1, 'Flashover kills cannot propagate')
  const u = g.enemies[0]
  u.hp = 1
  applyMark(g, u, 'venom')
  const before = g.fx.filter((v) => v.kind === 'spore').length
  step(g, 42)
  assert.equal(g.kills, 7)
  assert(g.fx.filter((v) => v.kind === 'spore').length <= before)
  assert(!g.spores)
}
{
  const g = fresh()
  g.gear[5] = stamp(G.item(g, 5, 1), 'spore')
  learn(g, 1, 0)
  fight(g, 7)
  for (const u of g.enemies.slice(0, 6)) {
    u.hp = 1
    applyMark(g, u, 'venom')
  }
  g.specs = { flash: 1 }
  cast(g, 1)
  assert.equal(g.kills, 6)
  assert.equal(g.spores.length, 3)
}
{
  const g = fresh('vanguard', 'ranger')
  for (const m of G.party(g)) m.gear[5] = stamp(G.item(g, 5, 1), 'spore')
  const e = fight(g, 2)
  applyMark(g, e, 'venom')
  e.hp = 1
  cast(g, 0)
  assert.equal(g.kills, 1)
  assert.equal(g.spores.length, 1)
  assert(G.swapLead(g))
  step(g, 10)
  assert(g.enemies[0].venoms.Rowan.length)
}
{
  const g = fresh()
  g.gear[5] = stamp(G.item(g, 5, 1), 'spore')
  const e = fight(g)
  e.boss = true
  applyMark(g, e, 'venom')
  cast(g, 0)
  assert(!g.spores)
}
console.log(
  'PASS Spore Crown drop, direct kills, two sources and finishers, party cap, no secondary chain, reload',
)

{
  const g = fresh('ranger')
  assert.deepEqual(g.slots, [0])
  assert(!study(g, 1))
  learn(g, 0, 8)
  assert(saveSet(g, 0))
  const base = g.build[0].rune
  const kill = () => {
    g.deep = { seed: 44, run: { floor: 1 } }
    bossDrop(g, 'glow', 2)
    g.deep = null
  }
  kill()
  assert(study(g, 1))
  assert(!study(g, 2))
  assert(study(g, 0))
  assert.equal(rune(g, 0).name, 'Thorn tip')
  assert(study(g, 1))
  assert(saveSet(g, 1))
  assert(restoreSet(g, 0))
  assert.equal(g.build[0].technique, undefined)
  assert(!study(g, 2))
  assert(restoreSet(g, 1))
  kill()
  assert.equal(reload(g).archetype, 'ranger')
  assert.equal(g.build[0].technique, 1)
  assert.equal(g.build[0].rune, base)
  assert.equal(rune(g, 0).name, 'Spore volley')
  const crowd = reload(g)
  fight(crowd, 4)
  cast(crowd, 0)
  assert.equal(crowd.enemies.filter((e) => stacks(e, 'venom')).length, 3)
  assert(!study(crowd, 0))
  assert(study(g, 2))
  const lone = reload(g)
  const boss = fight(lone)
  boss.boss = true
  boss.hp = 6400
  cast(lone, 0)
  assert.equal(stacks(boss, 'bleed'), 2)
  assert.equal(stacks(boss, 'venom'), 0)
  assert(6400 - boss.hp > 125)
  g.phase = 'win'
  G.advance(g)
  assert(G.recruit(g, 'ranger'))
  assert(G.swapLead(g))
  assert.equal(g.rangerStudy, undefined)
  learn(g, 0, 9)
  assert(study(g, 1))
  assert.equal(g.partner.build[0].technique, 2)
  assert(removeRune(g, 0))
  assert.equal(g.build[0].technique, undefined)
}
{
  const g = fresh('ranger')
  g.bossHistory = { glow: { kills: 1 } }
  g.plans[0].tag = 'boss'
  g.gear[0].locked = true
  const id = g.gear[0].id
  G.setIdle(g, true)
  assert.equal(g.build[0].technique, 2)
  assert.equal(g.gear[0].id, id)
}
console.log(
  'PASS Ranger Glowmaw studies, rematch, earlier loadout, both classes, manual attacks, Idle and Chapter II',
)
