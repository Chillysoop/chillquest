import assert from 'node:assert/strict'
import { fresh, step, resumeCampaign } from './src/game.js'
import { clear, field, gap, inspectTrail, obstacleRoom, seeded } from './src/atlas.js'
import { horizon, order, reachedTrail, walkingPath } from './src/scout.js'
import { notebook, recordJunction, nextStep } from './src/roam.js'

const make = () => {
  Math.random = seeded(27)
  return fresh()
}
const tick = (g) => step(g, 0.025)
const point = ({ x, z }) => ({ x, z })

{
  const map = { free: (x, z) => !(Math.round(x) === 0 && Math.round(z) === 1) }
  assert(!clear(map, { x: 0, z: 0 }, { x: 2, z: 2.02 }))
  assert(!clear(map, { x: 0, z: 0 }, { x: 2, z: 2 }))
  assert(clear(map, { x: 0, z: 0 }, { x: 2, z: 1.1 }))
  assert.equal(obstacleRoom(map, 0, 0, 1), 0)
  assert(obstacleRoom(map, 0, 1, 1) < 0.23)
  const g = make()
  const m = field(g)
  g.wild = []
  assert(order(g, { x: 85, z: -12 }))
  const end = g.explore.order
  const path = walkingPath(m, g.hero, end)
  assert(path.length > 5)
  for (const [i, p] of path.entries()) assert(clear(m, i ? path[i - 1] : g.hero, p))
  let frames = 0
  while (g.explore.pin && frames++ < 2000) {
    const prior = point(g.hero)
    tick(g)
    assert(m.free(g.hero.x, g.hero.z))
    if (g.explore.pin && frames>5 && gap(prior,end)>.5) assert(gap(prior, g.hero) > 0.09, 'no pause on a grid bend')
  }
  assert(gap(end, g.hero) < 0.001)
  console.log('PASS corner clearance, scenery footprint, steady pacing, exact order endpoint')
}

{
  // The nearer branch has two short bends. The other is one long leg
  // away. Crossing the district line would leave both behind.
  const book = notebook({})
  const pointAt = (key, x, z, mark = 'road') => ({ key, x, z, mark })
  const border = pointAt('border', 0, 0)
  const bend = pointAt('bend', -1, 0)
  const near = pointAt('near', -2, 0)
  const far = pointAt('far', 0, 6)
  const beyond = pointAt('beyond', 4, 0)
  recordJunction(book, { ...near, exits: [bend, pointAt('spur', -2, 2, 'faint')] })
  recordJunction(book, { ...far, exits: [border, pointAt('hill', -3, 6, 'path')] })
  recordJunction(book, { ...bend, exits: [border, near] })
  recordJunction(book, { ...border, exits: [far, bend, beyond] })
  const options = { policy: 2, local: (p) => p.x <= 0 }
  assert.deepEqual(point(nextStep(book, options)), point(bend))
  recordJunction(book, book.nodes.bend)
  assert.deepEqual(point(nextStep(book, options)), point(near))
  recordJunction(book, book.nodes.near)
  assert.equal(nextStep(book, options).mark, 'faint')
  assert(!book.nodes.beyond && book.nodes.border.exits.includes(beyond))
  console.log('PASS survey takes the shorter known route and retains the border crossing')
}

{
  const g = make()
  const threat = g.wild[0]
  g.wild = []
  g.explore.goal = { kind: 'wander', x: 9, z: 0, back: true, label: 'Backtracking' }
  const speed = () => {
    const prior = point(g.hero)
    tick(g)
    return gap(prior, g.hero) * 40
  }
  assert(Math.abs(speed()-3.47*(1-Math.exp(-15*.025)))<1e-6)
  for (let i = 0; i < 25; i++) assert(speed() <= 4.751)
  assert(Math.abs(speed()-4.75)<.02)
  g.wild = [threat]
  threat.originX = threat.x = g.hero.x + 9
  threat.originZ = threat.z = 0
  const braking=speed()
  assert(braking<4.73 && braking>3.47)
  for(let i=0;i<11;i++)assert(speed()<braking)
  assert(Math.abs(speed()-3.47)<.001)
  console.log('PASS returning traveler eases into a jog and slows near enemies')
}

{
  const g = make()
  const m = field(g),
    tip = m.localTurns[0].tip
  const before = inspectTrail(m, tip).exits[0]
  Object.assign(g.hero, tip)
  recordJunction(notebook(g.explore), inspectTrail(m, before))
  assert(reachedTrail(g))
  assert.equal(g.explore.goal?.kind, 'ramble')
  assert(clear(m, tip, g.explore.goal))
  assert(gap(g.explore.goal, before) > gap(tip, before))
  const saved = resumeCampaign(JSON.parse(JSON.stringify(g)))
  assert.deepEqual(saved.explore.ramble, g.explore.ramble)
  console.log('PASS a trail end leads into open ground, including after a reload')
}

{
  const g = make()
  assert(g.wild.filter((e) => e.solitary).length >= 3)
  assert(g.wild.filter((e) => e.pack === 120).length === 4)
  assert(g.wild.every((e) => field(g).free(e.x, e.z)))
  const e = g.wild[0]
  g.wild = [e]
  Object.assign(e, { x: 6.8, originX: 6.8, z: 0, originZ: 0, pack: 'wanderer' })
  tick(g)
  assert(g.enemies.includes(e))
  console.log('PASS loose packs, individuals, intact gate, nearby hostile engages while wandering')
}

{
  let g = make()
  g.wild = []
  g.hero.x = 119
  assert(order(g, { x: 136, z: 0 }))
  tick(g)
  assert(!g.atlas[1])
  const seen = horizon(g).find((e) => e.pack === 8)
  assert(seen)
  g = resumeCampaign(JSON.parse(JSON.stringify(g)))
  const preview = horizon(g).find((e) => e.id === seen.id)
  assert(preview)
  for (let i = 0; i < 200 && g.area === 0; i++) tick(g)
  assert.equal(g.area, 1)
  assert([...g.wild, ...g.enemies].includes(preview))
  assert(!horizon(g).includes(preview))
  console.log('PASS adjacent patrol visible early, uncharted until arrival, same actor at crossing')
}
