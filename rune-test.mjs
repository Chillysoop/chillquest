import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { learn, refund, removeRune, spent } from './src/skills.js'
import { applyMark, rune, stacks, fever, consume, selected } from './src/runes.js'
import { focus, permits } from './src/tactics.js'
import { saveSet, restoreSet } from './src/loadouts.js'
import { socket } from './src/loot.js'
import { seeded } from './src/atlas.js'
Math.random = seeded(539)
const step = (g, n = 1) => {
  for (let i = 0; i < n; i++) G.step(g, 0.025)
}
const restore = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
function setup(kind = 'vanguard') {
  const g = G.fresh(kind)
  g.level = 17
  g.points = 16
  g.manual = true
  g.threshold = 0
  G.recalc(g)
  return g
}
function fight(g) {
  const e = g.wild[0]
  g.wild = []
  g.phase = 'fight'
  Object.assign(e, {
    kind: 'bone',
    hp: 20000,
    max: 20000,
    originX: g.hero.x + 1,
    originZ: g.hero.z,
    cd: 100,
    special: 500,
    interval: 10,
    speed: 0,
  })
  e.x = e.originX
  e.z = e.originZ
  g.enemies = [e]
  g.stats.crit = 0
  g.stats.atk = 100
  return e
}
function cast(g, id) {
  g.cds[id] = 0
  assert.equal(G.castSkill(g, g.slots.indexOf(id)), '')
  step(g)
}
const shows = (g, id) => g.fx.some((f) => f.type === 'text' && f.kind === id)
for (const kind of ['vanguard', 'arcanist']) {
  for (let i = 0; i < 5; i++)
    for (const n of [8, 9]) {
      const g = setup(kind)
      if (i) {
        assert(!learn(g, i, n))
        assert(learn(g, i, 0))
      }
      assert(learn(g, i, n))
      assert(!learn(g, i, n === 8 ? 9 : 8))
      assert(learn(g, i, 1))
      assert(learn(g, i, 3))
      assert(learn(g, i, 7))
      assert.equal(spent(g, i), i ? 5 : 4)
      assert(saveSet(g, 0))
      const chosen = rune(g, i)
      assert(removeRune(g, i))
      assert(!removeRune(g, i))
      assert.equal(g.build[i].rank, 1)
      refund(g, i)
      assert.equal(g.points, 16)
      assert(restoreSet(g, 0))
      assert.equal(rune(g, i), chosen)
      const e = fight(g)
      cast(g, i)
      assert(stacks(e, chosen.mark), chosen.name)
      const copy = restore(g)
      assert.equal(rune(copy, i), chosen)
      assert.equal(stacks(copy.enemies[0], chosen.mark), stacks(e, chosen.mark))
      const cd = copy.cds[i]
      refund(copy, i)
      assert.equal(copy.points, 16)
      assert.equal(cd, copy.cds[i])
    }
  const g = setup(kind)
  G.setIdle(g, true)
  assert.equal(selected(g).length, 4)
  assert.equal(g.points + g.slots.reduce((s, i) => s + spent(g, i), 0), 16)
}
console.log('PASS all 20 runes in combat, loadouts, Idle, ranks, point refunds and save reload')
{
  const g = setup()
  learn(g, 0, 9)
  learn(g, 1, 0)
  learn(g, 1, 8)
  learn(g, 2, 0)
  const e = fight(g)
  const bystander = { ...e, id: 943, x: e.x + 2.45, originX: e.x + 2.45 }
  g.enemies.push(bystander)
  cast(g, 0)
  cast(g, 0)
  assert.equal(stacks(e, 'venom'), 2)
  assert(permits({ ...g, plans: [{ ...g.plans[0], rules: ['normal', 'combo'] }] }, 1, false))
  cast(g, 1)
  assert(shows(g, 'flash'))
  assert(!stacks(e, 'venom'))
  assert.equal(stacks(e, 'bleed'), 2)
  assert(bystander.hp < bystander.max)
  cast(g, 2)
  assert(shows(g, 'red'))
  assert.equal(stacks(e, 'bleed'), 0)
  assert(g.fx.some((f) => f.type === 'bolt' && f.tint))
}
{
  const g = setup('arcanist')
  learn(g, 0, 8)
  learn(g, 1, 0)
  const e = fight(g)
  cast(g, 0)
  step(g, 55)
  const next = restore(g)
  const target = next.enemies[0]
  const hp = target.hp
  next.stats.atk = 100
  cast(next, 0)
  step(next, 68)
  assert(!target.seal && shows(next, 'rift'))
  assert(target.hp < hp - 120)
  applyMark(g, e, 'venom', 2)
  applyMark(g, e, 'chill')
  cast(g, 1)
  assert(shows(g, 'flash') && shows(g, 'shatter') && shows(g, 'rift'))
  assert.equal(stacks(e, 'chill'), 0)
  assert.equal(stacks(e, 'void'), 0)
  assert.equal(g.fx.filter((f) => f.kind === 'rift').length, 1)
}
{
  const g = setup('arcanist')
  learn(g, 0, 9)
  const e = fight(g)
  cast(g, 0)
  assert(!shows(g, 'shatter'))
  g.stats.crit = 100
  cast(g, 0)
  assert(shows(g, 'shatter') && shows(g, 'crit') && stacks(e, 'chill'))
}
{
  const g = setup()
  const e = fight(g)
  applyMark(g, e, 'bleed', 3)
  applyMark(g, e, 'venom', 3)
  assert(fever(e))
  step(g, 42)
  assert(e.max - e.hp >= 90 && e.max - e.hp <= 108)
  assert(shows(g, 'bleed') && shows(g, 'venom'))
  step(g, 122)
  assert(!stacks(e, 'venom') && !stacks(e, 'bleed'))
}
{
  const g = setup()
  const e = fight(g)
  for (let i = 0; i < 14; i++) {
    applyMark(g, e, 'bleed', 2)
    step(g, 6)
  }
  assert(shows(g, 'bleed') && e.hp < e.max - 45, 'rapid cuts must not starve bleed ticks')
}
console.log('PASS all five reactions, stack damage, range, critical hits and void timer across reload')
{
  const g=setup()
  learn(g,0,9);learn(g,1,0)
  g.plans[0].rules[1]='combo'
  g.plans[0].priority='marked'
  const e=fight(g)
  assert(!permits(g,1,true))
  const dummy={...e,id:555,x:e.x+.5}
  applyMark(g,dummy,'bleed')
  assert.equal(focus(g,[e,dummy]),dummy)
  cast(g,0);assert(permits(g,1,true));cast(g,1)
  assert(shows(g,'flash'))
  assert(!stacks(e,'venom'))
  for(const key of ['bleed','venom']){
    applyMark(g,e,key,6)
    assert.equal(stacks(e,key),3)
  }
  const c = consume(e, 'storm', false)
  assert.deepEqual(c, [['red', 0.38 * 3]])
  assert(stacks(e, 'venom') && !stacks(e, 'bleed'))
}
{
  const g = setup()
  g.phase = 'stop'
  g.site = 'forge'
  g.gold = 600
  g.gems = 200
  for (let i = 3; i < 6; i++) {
    const town = ['hearthmere', 'kilnreach', 'starwatch'][i - 3]
    assert(!socket(g, 0, i))
    g.settlements[town].unlocked = true
    assert(socket(g, 0, i))
    G.recalc(g)
    assert.equal(g.stats[['venom', 'bleed', 'void'][i - 3]], 25)
    assert(socket(g, 0, -1))
    assert.equal(g.stones[i], 1)
  }
}
console.log('PASS solo targeting, reactions, stack caps and three forge components')
