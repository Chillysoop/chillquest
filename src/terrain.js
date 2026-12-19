import { impulseDistance } from './weight.js'
import { gap, clear, field } from './atlas.js'
import { themes } from './labyrinth.js'
import { applyMark } from './runes.js'

// Friendly spores grow in the field as well as on dungeon floors. They
// belong to the encounter, so a leader swap cannot pause or double-tick them.
export function plantSpores(g, foe) {
  const party = g.root || g
  const patches = (party.spores ??= [])
  if (patches.length >= 3) patches.shift()
  const patch = { x: foe.x, z: foe.z, r: 2.6, t: 3, pulse: 0.18, owner: g.heroName }
  patches.push(patch)
  return patch
}
export function tickSpores(g, dt) {
  if (!g.spores?.length) return
  if (!g.enemies.length) {
    delete g.spores
    return
  }
  for (const p of g.spores) {
    p.t -= dt
    if ((p.pulse -= dt) > 0) continue
    p.pulse += 1
    if(p.owner!==g.heroName)continue
    for (const e of g.enemies) if (covers(p, e) && clear(field(g), p, e)) applyMark(g, e, 'venom')
    g.fx.push({ type: 'burst', x: p.x, z: p.z, r: p.r, life: 0.32, max: 0.32, color: '#c2ec72' })
  }
  g.spores = g.spores.filter((p) => p.t > 0.00001)
}
export const ground = (g) => g.deep?.surfaces || []
export const covers = (p, u, padding = 0) => gap(p, u) <= p.r + padding
export const danger = (g, u) => ground(g).find((p) => p.t > 0 && covers(p, u, 0.12))
import { tales } from './tales.js'
export function placeTerrain(g) {
  const d = g.deep,
    [, hall, den, , boss] = d.rooms
  const list = (d.surfaces = [])
  const add = (p, kind, dx, dz, r) => {
    const surface = {
      kind,
      x: p.x + dx,
      z: p.z + dz,
      r,
      base: r,
      t: 0,
      type: kind === 'water' ? 'Charged water' : 'Burning oil',
      surface: true,
    }
    list.push(surface)
    return surface
  }
  const region = Math.floor(g.area / 3)
  if (d.tale) {
    for (const [room,kind,x,z,r] of tales[d.tale].ground) {
      if(d.tale===17 && d.crew[1] && kind==='oil')continue
      const pool = add(d.rooms.find(p=>p.kind===room),kind,x,z,r)
      if (room==='sanctum') pool.oven=true
    }
    return
  }
  const flip = d.seed % 2 ? 1 : -1
  add(hall, 'oil', -0.5, flip * 0.7, 1.9)
  add(den, 'water', 0, 0, 2.25)
  add(boss, 'water', 2.05, flip * 1.3, 1.95)
  add(boss, 'oil', -2, -flip, 1.85)
  for (const q of d.rooms) if (q.role === 'nest') add(q, themes[d.theme].element, 0, 0, 2.15)
  if (d.sealed && d.valves !== 3) {
    const f = add(boss, 'furnace', 0, 0, 1.26)
    Object.assign(f, { boiler: true, origin: boss.x, t: 2, max: 2, pulse: 0.65, type: 'Vault furnace' })
  }
  const bell = d.rooms.find((r) => r.kind === 'belfry')
  if (bell) add(bell, 'water', 0.25, 1, 2.1)
  if (region === 1 || g.contract?.expedition?.danger === 1) {
    const f = add(den, 'furnace', 0, 0, 1.24)
    Object.assign(f, { origin: den.x, t: 2, max: 2, pulse: 0.65, type: 'Moving furnace' })
  }
  if (g.contract?.expedition?.danger === 0) add(hall, 'water', 2.5, -flip * 2, 1.75)
  if (region === 2 && d.locked) d.gateOpen = false
}
export function prime(g, element, point, radius, from = null, enemy = false) {
  if (!g.deep) return
  for (const p of ground(g)) {
    if (p.t > 0 || p.spent || p.kind !== (element === 'storm' ? 'water' : 'oil')) continue
    let q = point
    if (from) {
      const x = point.x - from.x,
        z = point.z - from.z
      const k = Math.max(0, Math.min(1, ((p.x - from.x) * x + (p.z - from.z) * z) / (x * x + z * z || 1)))
      q = { x: from.x + k * x, z: from.z + k * z }
    }
    if (!covers(p, q, radius) || !clear(field(g), q, p)) continue
    const oil = p.kind === 'oil'
    p.t = p.max = oil ? 3 : 2.5
    p.pulse = 0.65
    p.source = enemy ? null : g.heroName
    if (oil) p.spent = true
    if (!oil)
      for (const e of g.enemies) if (e.role === 'lantern' && covers(p, e)) e.stun = Math.max(e.stun || 0, 2)
    g.fx.push({
      x: p.x,
      z: p.z,
      type: 'burst',
      life: 0.5,
      max: 0.5,
      r: p.r,
      color: oil ? '#ffaf55' : '#74f0ff',
      ignition:oil?'fire':'storm',
      vapor:ground(g).some(b=>b!==p && ((oil&&b.kind==='water')||(!oil&&b.kind==='oil'&&b.t>0)) && gap(b,p)<p.r+b.r),
    })
  }
}
export function primeEnemy(g, e) {
  if (e.sparked || e.wind || e.role === 'lantern' || gap(g.hero, e) > 6.5) return false
  const p = ground(g).find(
    (p) => p.kind === e.spark && !p.spent && !p.t && covers(p, g.hero, 1.25) && clear(field(g), e, p),
  )
  if (!p) return false
  e.wind = {
    x: p.x,
    z: p.z,
    r: p.r,
    t: 1.15,
    max: 1.15,
    element: p.kind === 'water' ? 'storm' : 'fire',
    type: p.kind === 'water' ? 'Conduct' : 'Ignite',
  }
  e.sparked = true
  return true
}
export function tickTerrain(g, dt, team, hit, hurt) {
  const d = g.deep
  d.clock = (d.clock || 0) + dt
  for (const p of ground(g)) {
    if (p.kind === 'water' && (g.area < 3 || g.contract?.expedition?.danger === 0))
      p.r = p.base + 0.6 * Math.sin(d.clock * 1.4)
    if (p.kind === 'furnace') {
      p.x = p.origin + Math.sin(d.clock * 1.12) * 2.6
      p.t = 2
    }
    if (!(p.t > 0)) continue
    p.t = Math.max(0, p.t - dt)
    if ((p.pulse -= dt) > 0) continue
    p.pulse = 0.5
    if (!g.enemies.length) continue
    const storm = p.kind === 'water',
      el = storm ? 'storm' : 'fire'
    const who = team.find((m) => m.heroName === p.source) || g
    for (const e of [...g.enemies])
      if (covers(p, e)) {
        if (storm) e.slow = 0.65
        hit(who, e, storm ? 0.32 : 0.42, storm ? '#90f5ff' : '#ff9e52', el, true)
      }
    for (const u of team)
      if (u.hero.hp > 0 && g.enemies.length && covers(p, u.hero))
        hurt(u, { kind: 'terrain', id: -999 }, u.hero.max * (storm ? 0.04 : 0.055), el)
  }
}
export function usefulGround(g, id, foe) {
  const kind = id === 1 ? 'oil' : 'water'
  return ground(g).some((p) => p.kind === kind && !p.t && !p.spent && covers(p, foe, 0.1))
}
export function avoidCast(g, id, foe) {
  if (!g.deep || g.stance === 0 || !foe || (id !== 1 && id !== 2)) return false
  const h = g.hero
  return ground(g).some(
    (p) => !p.spent && !p.t && p.kind === (id === 1 ? 'oil' : 'water') && covers(p, h) && covers(p, foe, 3),
  )
}
export function pitTarget(g, targets, pull, sweep) {
  const zones = ground(g)
  if (!zones.some(p=>p.t>0)) return
  const h = g.hero
  return targets.find((e) => {
    const d = gap(e, h) || 1
    const k = impulseDistance(g,e,h,pull,pull ? 6.4 : 3.6) * (pull ? -1 : 1) / d
    const aim = { x: e.x + (e.x - h.x) * k, z: e.z + (e.z - h.z) * k }
    const landing = sweep ? sweep(g,e,aim) : aim
    return zones.some(p => p.t > 0 && !covers(p,e) && covers(p,landing))
  })
}
