// This decision layer only receives a notebook of junctions already reached.
// Exits are short visible trail segments. There are no references here to the
// world generator, future landmarks, enemies, room lists or the loaded map.
export function notebook(nav) {
  return (nav.roam ??= {
    nodes: {},
    at: null,
    from: null,
    leg: null,
    visits: 0,
    turns: 0,
    backs: 0,
    ends: [],
    retrace: [],
  })
}

export function recordJunction(r, node) {
  r.leg = null
  if (!node) return false
  const first = !r.nodes[node.key]
  if (r.at !== node.key) {
    r.from = r.at
    r.at = node.key
  }
  if (first) {
    r.nodes[node.key] = node
    if (node.exits.length > 2) r.turns++
  }
  r.visits++
  return first
}

const untried = (r, p) => p.exits.filter((q) => !r.nodes[q.key] && !r.avoid?.[q.key])
const route = (r, accept) => {
  // Find a way back only through junctions in the notebook.
  const queue = [r.at], parent = new Map([[r.at, null]])
  for (const key of queue) {
    const at = r.nodes[key]
    if (accept(at)) {
      const path = []
      for(let k=key; k!==r.at; k=parent.get(k)) path.push(k)
      return path.reverse()
    }
    for (const q of at.exits) {
      if (!r.nodes[q.key] || r.avoid?.[q.key] || parent.has(q.key)) continue
      parent.set(q.key,key)
      queue.push(q.key)
    }
  }
  return null
}

// With no unexplored turns left, revisit a different branch on the mapped
// network. Never feed recent footsteps back into the lost-trail search.
function revisit(r, district) {
  const here=r.nodes[r.at], area=district(here.x,here.z)
  const groups=new Map()
  for(const p of Object.values(r.nodes)){
    if(r.avoid?.[p.key] || Math.hypot(p.x-here.x,p.z-here.z)<24)continue
    const id=district(p.x,p.z)
    if(!groups.has(id))groups.set(id,[])
    groups.get(id).push(p)
  }
  const ids=[...groups.keys()].sort((a,b)=>a-b)
  const next=ids.find(i=>i>area) ?? ids[0]
  if(next==null)return
  const points=groups.get(next), ends=points.filter(p=>p.exits.length===1)
  const targets=ends.length ? ends : points
  const index=r.revisits||0
  const goal=targets[index%targets.length]
  const path=route(r,p=>p===goal) || route(r,p=>Math.hypot(p.x-here.x,p.z-here.z)>=24)
  if(path?.length)r.revisits=index+1
  return path
}

// Junctions aren't evenly spaced. For a survey, measure the actual walk
// back to pending branches using only paths in the traveler's notebook.
function nearestFork(r, accepts, local = null, limit = Infinity) {
  const pending = new Map([[r.at, 0]]), from = new Map([[r.at, null]]), done = new Set()
  while (pending.size) {
    let key, cost = Infinity
    for (const [k, d] of pending) {
      if (d >= cost) continue
      key = k
      cost = d
    }
    const p = r.nodes[key]
    if (key !== r.at && untried(r, p).some(accepts)) {
      const path = []
      for (let id = key; id !== r.at; id = from.get(id)) path.push(id)
      return path.reverse()
    }
    pending.delete(key)
    done.add(key)
    for (const q of p.exits) {
      if (done.has(q.key) || !r.nodes[q.key] || r.avoid?.[q.key] || (local && !local(q))) continue
      const d = cost + Math.hypot(q.x - p.x, q.z - p.z)
      if (d > limit || d >= (pending.get(q.key) ?? Infinity)) continue
      pending.set(q.key, d)
      from.set(q.key, key)
    }
  }
}

function pickTurn(r, exits, options) {
  const { policy, search, tip, below, previousCrossing } = options
  const here = r.nodes[r.at]
  const random = (xs) => xs[Math.floor(Math.random() * xs.length)]
  if (exits.length === 1) return exits[0]
  // A fork in the dark doesn't say which gallery is open.
  if (below) return random(exits)
  const roads = exits.filter((q) => q.mark === 'road')
  const onward = roads.find((q) => q.onward)
  const flags = exits.filter((q) => q.mark === 'banner')
  const sides = exits.filter((q) => q.mark !== 'road')
  if (flags.length) {
    if (search || !roads.length || policy !== 1 || Math.random() < 0.8) return random(flags)
    return onward || random(roads)
  }
  if (search && onward) return onward
  if (policy === 0 && roads.length) return onward || random(roads)
  if (tip && sides.some((q) => q.mark === 'faint')) return sides.find((q) => q.mark === 'faint')
  // At a river the visible bank offers several tracks. Prefer a different
  // bank on a return visit, based on the direction of the previous crossing.
  if (sides.length === 2 && onward && sides.every((q) => q.mark === 'path')) {
    const choices = [onward, ...sides].filter(
      (q) => (q === onward ? 0 : Math.sign(q.z - here.z)) !== previousCrossing,
    )
    return random(choices)
  }
  const pref = options.preference
  const faint = sides[0]?.mark === 'faint'
  const chance = (faint ? 0.46 : 0.74) + (pref?.side || 0) + (faint ? pref?.faint || 0 : 0)
  if (sides.length && (policy === 2 || !onward || Math.random() < Math.max(0.08, Math.min(0.97, chance)))) {
    if (pref?.focus === 1 && sides.some((q) => q.mark === 'faint'))
      return sides.find((q) => q.mark === 'faint')
    return random(sides)
  }
  return onward || random(exits)
}

export function nextStep(r, options) {
  const here = r.nodes[r.at]
  if (!here) return
  const fresh = untried(r, here)
  // At the last visible bend leave the exit until the remaining forks
  // have been checked in thorough mode.
  const finish = options.finish
  const sweep = options.policy === 2 || options.search
  if (finish && !sweep) return finish
  if (r.retrace.length && !r.nodes[r.retrace[0]]) r.retrace = []
  if (options.search && !r.retrace.length) {
    const flags = route(r, (n) => untried(r, n).some((q) => q.mark === 'banner'))
    if (flags?.length) r.retrace = flags
  }
  const local = options.local
  if (local && !r.retrace.length) {
    // Resolve a nearby side trail before pressing on along the main road.
    // At a district edge, finish any remaining local fork first. Exits
    // across the border stay in the notebook for the eventual crossing.
    const localExits = fresh.filter(local)
    let path
    if (!localExits.length) {
      path = nearestFork(r, local, local)
      if (!path && !fresh.length) path = nearestFork(r, () => true)
    } else if (localExits.every((q) => q.mark === 'road')) {
      path = nearestFork(r, (q) => local(q) && q.mark !== 'road', local, 24)
    }
    if (path) {
      r.retrace = path
      r.backs++
    }
  }
  if (!r.retrace.length && fresh.length) {
    const q = pickTurn(r, fresh, options)
    const fork = fresh.length > 1
    const label =
      q.mark === 'banner'
        ? 'Following banners'
        : q.mark === 'tunnel'
          ? 'Exploring passages'
          : q.mark === 'faint'
            ? options.tip
              ? 'Following a tip'
              : 'Faint tracks'
            : fork && q.mark !== 'road'
              ? 'Trying a side path'
              : q.mark === 'road'
                ? 'Following the road'
                : 'Exploring'
    r.back = false
    return { x: q.x, z: q.z, kind: 'wander', label, fork, mark: q.mark }
  }
  if (!r.retrace.length) {
    let path = route(r, (n) => untried(r, n).length > 0)
    if (!path && r.finishAt) {
      if (here.key === r.finishAt) return finish
      path = route(r, (n) => n.key === r.finishAt)
    }
    if (!path?.length && !finish && options.revisit) path = revisit(r, options.revisit)
    if (!path?.length) return finish
    r.retrace = path
    r.backs++
  }
  const q = r.nodes[r.retrace.shift()]
  const turning = !r.back
  r.back = true
  return { x: q.x, z: q.z, kind: 'wander', label: r.revisits ? 'Revisiting mapped trails' : 'Backtracking', back: true, turning }
}
