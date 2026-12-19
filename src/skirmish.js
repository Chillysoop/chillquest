import { clear, field, gap } from './atlas.js'
import { inside } from './battle.js'

// Keep the opening lesson and named encounters intact. A pack's style
// belongs to the creature so retreats and campaign reloads keep it.
export function assignStyle(g, e) {
  if (
    e.styleAI ||
    e.role ||
    e.boss ||
    e.elite ||
    e.affix ||
    e.side ||
    e.below ||
    (!g.area && !g.cycle && e.pack === 8)
  )
    return
  if (e.kind === 'wisp') {
    e.styleAI = 'quill'
    e.badge = 'Frost quill'
  } else if (e.kind === 'imp') {
    e.styleAI = 'skitter'
    e.badge = 'Thorn runner'
  } else if (e.kind === 'bone') {
    e.styleAI = 'hunt'
    e.badge = 'Pack hunter'
  } else if (e.kind === 'slime' && (e.solitary || e.champion || e.pack === 58) && e.pack !== 120) {
    e.styleAI = 'brood'
    e.badge = 'Broodmother'
    e.size = 1.25
  }
}

// Quills commit to a line on release. The moving head is also the start
// of the remaining warning corridor, so a hero can cross behind a shot.
export function shoot(g, e, h) {
  const d = gap(e, h) || 1
  const dx = (h.x - e.x) / d,
    dz = (h.z - e.z) / d
  const m = field(g)
  let end = { x: h.x, z: h.z }
  for (let i = 1; i <= 5; i++) {
    const next = { x: h.x + dx * i * 0.4, z: h.z + dz * i * 0.4 }
    if (!clear(m, end, next)) break
    end = next
  }
  const delay = 0.35,
    speed = 7.4
  const t = delay + gap(e, end) / speed
  ;(g.fronts ??= []).push({
    ...end,
    owner: e.id,
    from: { x: e.x, z: e.z },
    missile: { delay, speed },
    type: 'Frost quill',
    element: 'frost',
    mult: 1.75,
    r: 0.48,
    t,
    max: t,
  })
}

export function advanceMissile(g, p, e, dt, party, fx, hurt) {
  const shot = p.missile
  const wait = Math.min(dt, shot.delay)
  shot.delay -= wait
  if (dt <= wait) return true
  const from = p.from
  const step = Math.min(1, ((dt - wait) * shot.speed) / (gap(from, p) || 0.01))
  const head = { x: from.x + step * (p.x - from.x), z: from.z + step * (p.z - from.z) }
  p.from = head
  for (const u of party(g)) {
    if (u.hero.hp <= 0 || !inside(u.hero, { ...head, from, r: p.r }) || !clear(field(g), head, u.hero))
      continue
    fx(g, head, 'burst', 0.38, { r: 1.3, color: '#9dfaff' })
    hurt(u, e, e.dmg * p.mult, p.element)
    return false
  }
  return step < 1 && p.t > 0
}

export function drawMissile(ctx, p, xy, scale, sc) {
  const [x, y] = xy(p.from.x, p.from.z, 0.14)
  const [tx, ty] = xy(p.x, p.z, 0.14)
  const [hx, hy] = xy(p.from.x, p.from.z, 0.82)
  ctx.save()
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(tx, ty)
  ctx.strokeStyle = '#88ebff48'
  ctx.lineWidth = scale * p.r * 1.5
  ctx.stroke()
  ctx.strokeStyle = '#ccffff'
  ctx.lineWidth = 1.5 * sc
  ctx.setLineDash([4 * sc, 6 * sc])
  ctx.stroke()
  ctx.setLineDash([])
  ctx.translate(hx, hy)
  ctx.rotate(Math.atan2(ty - y, tx - x))
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, sc * 22)
  glow.addColorStop(0, '#b6ffff')
  glow.addColorStop(1, '#45ddff00')
  ctx.fillStyle = glow
  ctx.fillRect(-22 * sc, -22 * sc, 44 * sc, 44 * sc)
  ctx.beginPath()
  ctx.moveTo(10 * sc, 0)
  ctx.lineTo(-2 * sc, 5 * sc)
  ctx.lineTo((p.missile.delay > 0 ? -8 : -25) * sc, 0)
  ctx.lineTo(-2 * sc, -5 * sc)
  ctx.closePath()
  ctx.fillStyle = '#efffff'
  ctx.fill()
  ctx.strokeStyle = '#2299bf'
  ctx.stroke()
  ctx.restore()
}

// A single clutch per parent, including across retreats. Find real ground
// around the parent rather than copying modifiers, quest flags or loot.
export function hatch(g, e, fx) {
  if (e.hatched) return
  e.hatched = true
  const m = field(g)
  const max = Math.ceil(e.max * 0.29)
  let count = e.solitary ? 3 : 2
  for (const offset of [1.25, -1.25, 2.8, -0.34, 2.04, -2.1]) {
    const a = e.facing + offset
    const p = { x: e.x + Math.sin(a) * 1.92, z: e.z + Math.cos(a) * 1.92 }
    if (
      !clear(m, e, p) ||
      gap(g.hero, p) < 1.42 ||
      g.enemies.some((u) => gap(u, p) < 0.9 * (u.size + 0.58))
    )
      continue
    g.enemies.push({
      ...p,
      id: ++g.seq,
      originX: p.x,
      originZ: p.z,
      pack: e.pack,
      kind: 'slime',
      styleAI: 'mite',
      title: 'Briar mite',
      size: 0.58,
      max,
      hp: max,
      dmg: e.dmg * 0.57,
      speed: 2.42,
      range: 1.2,
      interval: 1.28,
      cd: 0.58,
      flash: 0,
      anim: 0.28,
      moving: false,
      facing: e.facing,
      special: 999,
      wind: null,
      slow: 0,
      prepared: true,
      worldTier: e.worldTier,
    })
    fx(g, p, 'burst', 0.48, { color: '#b9f68a', r: 1.16 })
    if (!--count) break
  }
}

// Runners spring away after a hit. Quills keep a firing lane. Hunters
// and mites fan out, preferring the side that is clear of their allies.
export function skirmish(g, e, h, dt, d) {
  if (!e.styleAI || !e.speed || e.rooted || e.role || e.familyRole === 'mender' || e.boss) return false
  const runner = e.styleAI === 'skitter'
  const kite = e.styleAI === 'quill' && e.cd > 0.32 && d < 4.5
  const back = runner && e.cd > e.interval * 0.53 && e.rebounding && d < 3.9
  const rush = runner && !back && e.cd < 0.33 && d < 4.55
  const hunt = (e.styleAI === 'hunt' || e.styleAI === 'mite') && d < 5.8
  if (!back && !kite && (!(rush || hunt) || d <= e.range)) return false
  const m = field(g)
  const hand = e.id % 2 ? 1 : -1
  const dir = Math.atan2(h.z - e.z, h.x - e.x)
  const arc = back ? 2.6 : kite ? 2.38 : hunt && d > e.range + 0.34 ? 0.64 : 0.1
  let best,
    score = -Infinity
  for (const side of [arc, -arc, back || kite ? Math.PI : 0]) {
    const x = Math.cos(dir + hand * side),
      z = Math.sin(dir + hand * side)
    const p = { x: e.x + x * 0.72, z: e.z + z * 0.72 }
    if (!clear(m, e, p) || !clear(m, p, h)) continue
    let value = side === arc ? 0.22 : 0
    for (const u of g.enemies) if (u !== e) value -= Math.max(0, u.size + e.size + 0.25 - gap(u, p))
    if (value > score) {
      score = value
      best = { x, z }
    }
  }
  if (!best) return false
  const pace = back || rush ? 2.35 : kite ? 1.68 : 1.38
  const step = Math.min(0.72, dt * pace * e.speed * (e.slow || e.chill > 0 ? 0.45 : 1))
  e.x += best.x * step
  e.z += best.z * step
  e.moving = true
  return true
}
