import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { gap, memory, field, site, seeded, inspectTrail, nearbyTrail } from './src/atlas.js'
import { taleTarget } from './src/tales.js'
import { inView } from './src/sight.js'
import { nav, heading, placePin, horizon, hereNow } from './src/scout.js'
import { notebook, recordJunction, nextStep } from './src/roam.js'
const step = (g) => G.step(g, 0.025)
const copy = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
const make = (seed, policy = 1) => {
  Math.random = seeded(seed)
  const g = G.fresh()
  g.policy = policy
  g.idleQuests = false
  G.setIdle(g, true)
  return g
}

// Same landmarks on the ground nearby, different hidden destinations in
// the encounter list. All of the decisions up to the banners must agree.
function firstTurns(moved) {
  const g = make(1717)
  g.explore.seek = true
  if (moved) {
    for (const k of ['cave', 'dungeon', 'settlement']) {
      const s = site(g, k)
      s.x = 120
      s.z = 26
    }
  }
  const trace = []
  for (let tick = 0; tick < 3200; tick++) {
    step(g)
    assert(!memory(g).seen.settlement && !memory(g).seen.dungeon && !memory(g).seen.cave)
    assert(!['settlement', 'cave', 'dungeon', 'exit'].includes(g.explore.goal?.kind))
    assert.doesNotMatch(heading(g).label, /Hearthmere|Grotto|Crypt/)
    if (tick % 10 === 0) trace.push([g.hero.x, g.hero.z, heading(g).label])
    if (g.hero.z < -10) break
  }
  assert(g.hero.z < -10 && memory(g).banners)
  return trace
}
assert.deepEqual(firstTurns(false), firstTurns(true))
const g = make(2)
const first = nearbyTrail(field(g), g.hero)
const book = notebook(g.explore)
recordJunction(book, inspectTrail(field(g), first))
const go = nextStep(book, { policy: 1 })
assert.equal(go.kind, 'wander')
assert(gap(g.hero, go) <= 7.5)
assert.equal(Object.keys(book.nodes).length, 1)
assert.doesNotMatch(JSON.stringify(book), /settlement|dungeon|cache|cave|guardian|quest|Hearthmere/)
assert(!memory(g).seen.exit)
assert(!memory(g).seen.settlement)
assert(!memory(g).seen.dungeon)
assert(placePin(g, { x: 115, z: -20 }))
assert.equal(g.explore.pin.kind, 'pin')
assert(!memory(g).seen.dungeon)
assert(placePin(g, null))
console.log('PASS unseen destinations, banner search, local notebook, markers and navigation')

let outside = 0,
  inside = 0,
  reloaded = false,
  missedGate = false,
  missedVault = false,
  worlds = 0
const forks = new Set(),
  firstWings = new Set()
// Keep all original routes. After the hunt changes, seed 11 covers an undiscovered settlement.
for (const seed of [1, 2, 3, 4, 5, 6, 8, 25, 10, 7, 11]) {
  let g = make(seed)
  let limit=3.47
  const visitedFloors = new WeakSet()
  let prior = null,
    lastRoom = null,
    previousBook = null
  for (let frame = 0; frame < 360000 && g.phase !== 'win'; frame++) {
    const before = { x: g.hero.x, z: g.hero.z },
      at = g.area,
      d = g.deep,
      street = g.town
    const oldPhase = g.phase
    const sprinting = !!g.explore.retreat || !!d?.goal?.back
    const jogging = !d && !!g.explore.goal?.back
    step(g)
    if (g.town || g.outing || g.trip || street || at !== g.area || g.deep !== d) continue
    if (oldPhase === 'walk' && g.phase === 'walk') {
      // A jog decays over subsequent frames when leaving familiar terrain.
      const target=sprinting||g.explore.retreat||d?.goal?.back?5.65:
        jogging||g.explore.goal?.back?4.75:3.47
      limit=target+Math.max(0,limit-target)*Math.exp(-22*.025/g.speed)
      assert(gap(before,g.hero)<=limit*.025+.001,'walking must be continuous')
    } else limit=3.47
    const n = nav(g),
      b = g.deep || memory(g),
      goal = n.goal
    if (previousBook !== b) {
      previousBook = b
      if (g.deep && !visitedFloors.has(b)) {
        visitedFloors.add(b)
        assert(!b.seen.vault)
        assert(!b.wing)
      }
    }
    if (g.deep?.wing && g.deep !== lastRoom) {
      lastRoom = g.deep
      assert(b.taken[b.wing])
      firstWings.add(b.wing)
    }
    if (!goal || goal === prior) continue
    prior = goal
    if (['ramble', 'withdraw', 'safe'].includes(goal.kind)) continue
    if (goal.kind === 'pin') {
      assert(
        !g.deep &&
          Object.keys(b.shelters || {}).some(
            (k) =>
              b.seen[k] &&
              gap(
                goal,
                g.stops.find((s) => s.kind === k),
              ) < 0.1,
          ),
      )
      continue
    }
    if (goal.kind === 'intercept') {
      const target = [...g.wild, ...horizon(g)].find(e => e.id === goal.enemy && hereNow(g,e))
      assert(target && target.hp > 0 && !n.pin && !n.retreat && !g.manual)
      // A goal can be restored after a fight. It records the last visible position,
      // never a prediction of where the moving patrol will be on the next step.
      assert(gap(target,goal) < .1 + (g.seconds-goal.seen+.025)*Math.max(5.65,target.speed))
      assert(inView(g,target,(target.kind === 'slime' ? .48 : 1.12)*(target.size||1),0,1.1))
      assert(goal.until <= g.seconds+6)
      continue
    }
    if (goal.kind === 'detour') {
      assert(!g.deep && g.policy === 1 && !n.pin && !g.manual)
      if (goal.key === 'star') assert.equal(b.event.type, 0)
      else if (goal.key === 'gate') assert(g.settlements[b.traffic.guild].unlocked)
      else if (goal.key === 'rescue') assert(b.traffic.spotted)
      else {
        assert.equal(goal.key, 'spring')
        assert(b.seen[goal.token])
      }
      continue
    }
    if (d?.tale && !b.seen[goal.kind]) {
      // A boss can fall while the hero is still en route to the sanctum.
      const [index] = goal.kind === 'sanctum' && d.slain ? [4] : taleTarget(d)
      assert.equal(goal.kind, d.rooms[index].kind)
      assert.equal(gap(goal,d.rooms[index]),0)
      continue
    }
    if (goal.kind !== 'wander') {
      assert(b.seen[goal.kind], 'target chosen before discovery: ' + goal.kind)
      continue
    }
    const nodes = n.roam.nodes
    const here = nodes[n.roam.at]
    if (goal.back && goal.label === 'Backtracking') {
      const prev = here.exits.find((q) => gap(q, goal) < 0.01)
      assert(prev && nodes[prev.key], 'retrace known trail segments')
      if (d) inside++
      else outside++
      if (!reloaded && outside > 2) {
        const saved = copy(g)
        assert.deepEqual(saved.explore.roam, g.explore.roam)
        assert.equal(saved.explore.goal.label, 'Backtracking')
        g = saved
        reloaded = true
      }
    } else if (goal.fork) {
      forks.add(goal.mark)
      assert(here.exits.some((exit) => gap(exit, goal) < 0.01))
    }
    if (goal.mark) assert(gap(goal, here) <= 7.5)
  }
  assert.equal(g.phase, 'win')
  assert(g.quests.every((q) => q === 'declined' || q === 'unseen'))
  if (Object.values(g.settlements).some((t) => !t.unlocked)) missedGate = true
  if (Object.values(g.atlas).some((b) => !b.seen.cave || !b.seen.dungeon)) missedVault = true
  worlds++
}
assert(
  missedGate && missedVault && reloaded && inside > 0 && outside > 0,
  JSON.stringify({ missedGate, missedVault, reloaded, inside, outside }),
)
assert(firstWings.size === 2 && forks.size >= 3)
console.log(
  'PASS',
  worlds,
  'Wander campaigns, missed sites, both first wings, save while backtracking,',
  outside,
  'outdoor and',
  inside,
  'underground steps along known trails',
)
