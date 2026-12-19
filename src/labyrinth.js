// The campaign seed fixes the geography and encounters. Combat and loot use their own rolls.
// Each level is generated on demand, so completed levels cost no navigation or rendering work.
export const themes = [
  { name: 'Cinderworks', color: '#ffab69', element: 'oil', enemies: ['imp', 'bone'] },
  { name: 'Tideglass', color: '#61e6e7', element: 'water', enemies: ['wisp', 'slime'] },
  { name: 'Amethyst Hollow', color: '#d4a0ff', element: 'water', enemies: ['stone', 'wisp'] },
  { name: 'Gilded Warrens', color: '#ffda77', element: 'oil', enemies: ['bone', 'slime'] },
]
// Match the district curve used to spawn underground enemies.
export function undergroundPower(g){
  const d=g.area+2*g.cycle
  return {life:1+d*.215+d**2*.022,damage:1+d*.164+d**2*.022}
}
export const floorPower = (floor) => ({ life: 1.29 ** (floor - 1), damage: 1.17 ** (floor - 1) })
export const stake = (floor) => floor * (floor + 1)

// The survey is tied to the writ's ruin. Resolve the joints afresh, before
// floorMap caches geometry, so both mirrored layouts stay connected.
export const ruinChoices = [
  ['Flooded side vault', 'Two storm wardens guard 2 star ore. Lightning charges the water under both sides.'],
  ['Dry service stair', 'Take a maintenance passage around the hall patrol. The old hall remains accessible.'],
]
export function fitSurvey(d, choice) {
  const [entry, hall, , , boss] = d.rooms
  const dry = choice === 1
  // One wing always reaches the sanctum. Join its near end, never the boss.
  const far = d.lines.find(line => line.at(-1) === boss)[0]
  const sign = Math.sign(far.z - entry.z)
  const next = d.rooms.find(q => q.x === hall.x && q.z === entry.z + sign * 11)
  const room = {
    x: entry.x, z: entry.z + (dry ? sign : -sign) * 11, r: dry ? 3.5 : 4.7,
    role: dry ? 'stair' : 'sluiceVault', kind: 'survey', title: ruinChoices[choice][0],
  }
  d.rooms.push(room)
  d.lines.push([entry, room])
  if (dry) {
    d.lines = d.lines.filter(line => !(line[0] === entry && line.at(-1) === hall))
    d.lines.push([room, next])
  }
  d.survey = choice
}
export function layout(g, kind, origin, seed, run, random) {
  const cave = kind === 'cave',
    pick = (a) => a[Math.floor(random() * a.length)]
  const level =
    run.floor - 1 + Math.floor(g.area / 3) + Math.min(4, (g.contract?.expedition?.depth || 1) - 1)
  const theme = ((run.seed >>> 9) + run.floor - 1) % themes.length
  const span = 3 + Math.floor(level / 2) + pick([0, 1])
  const side = pick([-1, 1]),
    step = 11,
    lattice = new Map(),
    lines = [],
    edges = new Set()
  let serial = 0
  function node(x, z, kind = 'way' + ++serial, r = 3.3 + random() * 0.85) {
    const key = x + ',' + z
    if (lattice.has(key)) return lattice.get(key)
    const q = { x: origin + x * step, z: 90 + z * step, kind, r }
    lattice.set(key, q)
    return q
  }
  function join(a, b) {
    const key = [a.kind, b.kind].sort().join('-')
    if (edges.has(key)) return
    edges.add(key)
    lines.push(
      cave
        ? [a, { x: (a.x + b.x) / 2 + random() * 2 - 1, z: (a.z + b.z) / 2 + random() * 2 - 1 }, b]
        : [a, b],
    )
  }
  const start = node(0, 0, 'entry', 4.4),
    hall = node(1, 0, 'hall', 5.1)
  const guard = node(span + 1, 0, 'sanctum', 5.65),
    vault = node(span + 2, 0, 'vault', 4.1)
  join(start, hall)
  join(guard, vault)
  // Keep the central aqueduct dry and sealed until the player reads the hall glyphs.
  // One outer path always connects. The opposite gallery can break off or loop.
  const fork = pick([-1, 1]),
    cut = random() < 0.54,
    keyColumn = 2 + Math.floor(random() * (span - 1))
  const switches = [],
    wings = []
  for (const sign of [side, -side]) {
    const den = sign === side
    let z = 1,
      prev = hall
    const end = cut && sign === fork ? span : span + 1
    const branch = []
    for (let x = 1; x <= end; x++) {
      const needKey = x === keyColumn
      if (x > 1 && (needKey || x === end || random() < 0.36)) {
        const next = needKey || x === end ? 1 : pick([1, 2, 2])
        if (next !== z) {
          z = next
          const elbow = node(x - 1, z * sign)
          if (elbow !== prev) {
            join(prev, elbow)
            prev = elbow
          }
        }
      }
      const q = needKey ? node(x, z * sign, den ? 'den' : 'passage', 4.45) : node(x, z * sign)
      if (needKey) wings.push(q)
      branch.push(q)
      join(prev, q)
      prev = q
    }
    if (end === span + 1) join(prev, guard)
    if (den && !cave && g.area === 0 && run.floor === 1 && (!g.contract || g.contract.keeper === 0))
      join(branch[0], node(0, sign, 'belfry', 4.1))
    // Extend outward from the frontier. A spur may rejoin another branch, but
    // cannot accidentally open the boss vault or the sealed central route.
    const growth = 1 + Math.floor(random() * 2) + Math.floor(level / 2)
    let last
    for (let i = 0; i < growth; i++) {
      const x = 1 + Math.floor(random() * end)
      let y = 1
      while (lattice.has(x + ',' + sign * (y + 1))) y++
      last = node(x, sign * (y + 1))
      join(lattice.get(x + ',' + sign * y) || branch[x - 1], last)
      for (const dx of [-1, 1]) {
        const near = lattice.get(x + dx + ',' + sign * (y + 1))
        if (near && random() < 0.47) join(last, near)
      }
    }
    switches.push(last)
  }
  const rooms = [start, hall, ...wings, guard, vault]
  const other = [...lattice.values()].filter((q) => !rooms.includes(q))
  rooms.push(...other)
  const sealed = !g.contract
  if (sealed) {
    for (const [i, q] of switches.entries())
      Object.assign(q, { role: 'valve', bit: 1 << i, title: i ? 'Moon sluice' : 'Sun sluice' })
    pick(switches).outlet = true
  }
  const extras = other.filter((q) => !q.role && q.kind !== 'belfry')
  function assign(role, title) {
    if (extras.length)
      Object.assign(extras.splice(Math.floor(random() * extras.length), 1)[0], { role, title })
  }
  assign('seam', 'Star ore seam')
  if (!g.contract) {
    for (let i = 0; i < Math.ceil(level / 2); i++)
      assign('nest', pick(['Ambush', 'Brood chamber', 'Hunter camp']))
    if (level > 0) assign('spring', 'Miner’s spring')
  }
  for (const q of extras)
    q.title = pick(
      cave
        ? ['Basalt shelf', 'Drift tunnel', 'Crystal grotto']
        : ['Broken cloister', 'Watch post', 'Silent gallery'],
    )
  // Rotate the deeper planes around the stairwell. Keep forward and lateral
  // axes for shortcuts opened later, including those opened after a reload.
  const turn = run.floor === 1 ? 0 : ((seed >>> 16) + run.floor) % 4
  const [dx, dz] = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ][turn]
  if (turn)
    for (const p of new Set(lines.flat())) {
      const u = p.x - origin,
        v = p.z - 90
      p.x = origin + u * dx - v * dz
      p.z = 90 + u * dz + v * dx
    }
  return { rooms, lines, theme, valves: 0, sealed, axis: { x: dx, z: dz } }
}
