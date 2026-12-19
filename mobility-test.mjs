import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { requestTown } from './src/town.js'
import { field, gap, seeded } from './src/atlas.js'
import { inside } from './src/battle.js'
import { CLICK, nav } from './src/scout.js'
import { stacks, applyMark } from './src/runes.js'
import {
  actions,
  affixes,
  defense,
  kit,
  eliteWind,
  promote,
  sweep,
  displaceHero,
  thinkMovement,
} from './src/mobility.js'

Math.random = seeded(441)
const tick = (g, n = 1) => {
  for (let i = 0; i < n; i++) G.step(g, 0.025)
}
const save = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
function encounter(kind = 'vanguard', x = 2, affix) {
  const g = G.fresh(kind)
  g.level = 4
  G.recalc(g)
  G.setManual(g, true)
  g.policy = CLICK
  nav(g).order = { x: 0, z: 0 }
  g.threshold = 0
  const [e] = g.wild
  g.phase = 'fight'
  g.wild = []
  Object.assign(e, {
    x,
    z: 0,
    originX: x,
    originZ: 0,
    cd: 99,
    special: 100,
    speed: 0,
    interval: 99,
    dmg: 12,
    hp: 10000,
    max: 10000,
    affix,
    elite: !!affix,
  })
  g.enemies = [e]
  if (affix) e.wind = eliteWind(g, e, g.hero)
  return g
}
{
  let g = encounter()
  g.level = 1
  assert.match(G.maneuver(g, 'step', { x: 8, z: 0 }), /level 2/)
  assert.match(G.maneuver(g, 'force'), /level 2/)
  g.level = 2
  assert.equal(kit(g).step, 'dash')
  assert.equal(kit(g).force, 'pull')
  assert.equal(G.maneuver(g, 'step', { x: 8, z: 0 }), '')
  assert.equal(g.hero.motion.x, actions.dash.range)
  tick(g, 5)
  assert(g.hero.x > 2 && g.hero.x < 5)
  assert.equal(stacks(g.enemies[0], 'bleed'), 1)
  g = save(g)
  tick(g, 9)
  assert.equal(stacks(g.enemies[0], 'bleed'), 1)
  assert(!g.hero.motion && g.hero.stepCD > 3)
  assert(gap(g.hero, nav(g).order) < 0.2)
  g.plans[0].step = 'blink'
  assert(G.maneuver(g, 'step', { x: 1, z: 1 }))
  assert.equal(G.maneuver(g, 'force'), '')
  tick(g, 16)
  assert(gap(g.enemies[0], g.hero) < 1.65)
  assert(g.hero.forceCD > 6)
}
{
  const g = encounter('arcanist')
  assert.equal(kit(g).step, 'blink')
  assert.equal(kit(g).force, 'push')
  assert.equal(G.maneuver(g, 'step', { x: 7, z: 0 }), '')
  assert(stacks(g.enemies[0], 'chill'))
  tick(g, 3)
  assert.equal(g.hero.x, 0)
  tick(g, 2)
  assert.equal(g.hero.x, 5.8)
  assert(!displaceHero(g, g.enemies[0], { move: 'pull' }))
}
console.log(
  'PASS level gate, through-dash, blink, bleed and chill, order pin, reload and shared slot cooldowns',
)
{
  const g = encounter('arcanist', 2, 'rush')
  const [e] = g.enemies
  const other = { ...e, id: e.id + 1, x: 1.3, z: 1.4, affix: null, elite: false, wind: null }
  const boss = { ...other, id: e.id + 2, x: 1.8, z: -1.4, kind: 'warden', boss: true }
  g.enemies.push(other, boss)
  assert.equal(defense(e), 0.75)
  assert.equal(G.maneuver(g, 'force'), '')
  assert(!e.wind && e.stun > 0 && e.motion && other.motion && !boss.motion)
  assert(gap(e, e.motion) < gap(other, other.motion))
  assert.equal(defense(e), 1.2)
  tick(g, 80)
  assert.equal(defense(e), 0.75)
  applyMark(g, e, 'bleed')
  assert.equal(defense(e), 1.2)
  g.hero.forceCD = 0
  g.enemies = [boss]
  assert(G.maneuver(g, 'force'))
  assert.equal(g.hero.forceCD, 0)
}
{
  const g = encounter('arcanist')
  const [e] = g.enemies
  const wall = sweep(g, g.hero, { x: -50, z: 0 })
  Object.assign(e, { x: wall.x + 0.6, z: wall.z })
  g.hero.x = e.x + 1.65
  assert.equal(G.maneuver(g, 'force'), '')
  assert(e.motion.wall && e.stun > 0.9)
  assert(field(g).free(e.motion.x, e.motion.z))
  assert(gap(e.motion, wall) < 0.16)
  const limited = sweep(g, g.hero, { x: -50, z: 0 }, 5.8)
  assert(gap(limited, wall) < 0.16)
}
console.log(
  'PASS group shove, guardian immunity, elite resistance, weakness, interrupt, wall stun and blocked travel',
)
for (const key of Object.keys(affixes)) {
  let g = encounter('vanguard', key === 'push' ? 2 : 4, key)
  const hp = g.hero.hp
  let [e] = g.enemies
  e.wind.t = 0.01
  tick(g)
  if (key === 'rush' || key === 'blink') {
    assert.equal(g.hero.hp, hp)
    assert.equal(e.motion.kind, key)
    for (let i = 0; i < 15 && g.hero.hp === hp; i++) tick(g)
    assert(e.motion.hit.includes(g.heroName))
    const hurt = g.hero.hp
    g = save(g)
    tick(g, 14)
    assert.equal(g.hero.hp, hurt)
    assert(!g.enemies[0].motion)
  } else {
    assert.equal(g.hero.motion.kind, key)
    assert(!displaceHero(g, e, { move: key }))
    tick(g, 20)
    assert(key === 'push' ? g.hero.x < 0 : g.hero.x > 0)
  }
  assert(g.hero.hp < hp)
  const avoided = encounter('vanguard', key === 'push' ? 2 : 4, key)
  G.setManual(avoided, false)
  const [u] = avoided.enemies
  u.wind.t = 0.55
  Object.assign(avoided.plans[0], { moveWhen: 'avoid', forceWhen: 'hold' })
  const pin = nav(avoided).order
  assert(thinkMovement(avoided, u, u, pin))
  assert(!inside(avoided.hero.motion, u.wind))
  assert(gap(avoided.hero.motion, pin) <= 6)
  tick(avoided, 38)
  assert.equal(avoided.hero.hp, hp)
  console.log('PASS', key, 'impact timing, dodge and guard radius')
}
{
  const g = encounter('vanguard', 4, 'rush')
  const [e] = g.enemies
  e.wind.t = 0.4
  Object.assign(g.plans[0], { moveWhen: 'hold', forceWhen: 'counter' })
  G.setManual(g, false)
  tick(g)
  assert(!e.wind && e.motion.kind === 'pull' && !g.hero.motion)
  const types = new Set()
  for (let i = 0; i < 4; i++) {
    const scout = { ...e, pack: 32, champion: true, elite: false, affix: null }
    g.area = i
    promote(g, scout)
    const max = scout.max
    promote(g, scout)
    assert.equal(scout.max, max)
    types.add(scout.affix)
  }
  assert.equal(types.size, 4)
}
{
  const g = encounter()
  assert.equal(G.maneuver(g, 'step', { x: 5, z: 0 }), '')
  g.enemies = []
  tick(g, 4)
  assert.equal(g.phase, 'fight')
  tick(g, 10)
  assert.equal(g.phase, 'walk')
  assert(!g.hero.motion)
}
console.log('PASS Auto interruption, four champion variants, clean end of combat during a dash')

// A melee hero who has escaped a gust should circle outside until impact.
{
  const g = encounter('vanguard', 2, 'push')
  const [e] = g.enemies
  G.setManual(g, false)
  Object.assign(g.plans[0], { moveWhen: 'hold', forceWhen: 'hold' })
  let left = false
  for (let i = 0; i < 46; i++) {
    tick(g)
    if (!inside(g.hero, e.wind)) left = true
    else assert(!left, 'stepped back into a gust after escaping')
  }
  assert(left && Math.abs(g.hero.z) > 0.4)
  console.log('PASS continuous footwork at the edge of a warning')
}
{
  const g = encounter()
  g.phase = 'win'
  G.advance(g)
  g.wild = []
  g.policy = CLICK
  nav(g).order = { x: 0, z: 0 }
  G.setManual(g, true)
  assert.equal(G.maneuver(g, 'step', { x: 4, z: 0 }), '')
  tick(g, 3)
  const x = g.hero.x
  assert(G.recruit(g, 'arcanist'))
  assert(!g.partner.hero.stepCD && !g.partner.hero.motion)
  assert(G.swapLead(g))
  assert.equal(g.partner.hero.motion.kind, 'dash')
  assert.equal(g.partner.hero.x, x)
  tick(g, 2)
  assert(g.partner.hero.x > x)
  assert(G.swapLead(g))
  g.homeId = 'hearthmere'
  g.settlements.hearthmere.unlocked = true
  assert(requestTown(g))
  assert(g.pendingTown && !g.town)
  tick(g, 8)
  assert(g.town && !g.hero.motion)
  assert.equal(g.town.returnPoint.x, 4)
  console.log('PASS independent hero cooldowns, switching leaders mid-dash and portal after landing')
}
