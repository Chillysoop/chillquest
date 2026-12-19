import * as T from 'three'

const { sin, cos, PI, min, max, sqrt } = Math
// Reuse an indexed strip for every swing, including party attacks. Its
// three painted bands share vertices, material and depth with the world.
export function strokes(scene) {
  const steps = 22,
    count = 8,
    rows = steps + 1,
    stride = 4,
    size = rows * stride * count
  const geometry = new T.BufferGeometry()
  const positions = new T.BufferAttribute(new Float32Array(size * 3), 3)
  const colors = new T.BufferAttribute(new Float32Array(size * 3), 3)
  geometry.setAttribute('position', positions.setUsage(T.DynamicDrawUsage))
  geometry.setAttribute('color', colors.setUsage(T.DynamicDrawUsage))
  const index = []
  for (let slot = 0; slot < count; slot++)
    for (let j = 0; j < steps; j++)
      for (let a = 0; a < stride - 1; a++) {
        const k = (slot * rows + j) * stride + a
        index.push(k, k + stride, k + 1, k + 1, k + stride, k + stride + 1)
      }
  geometry.setIndex(index)
  const mesh = new T.Mesh(geometry, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }))
  mesh.visible = false
  mesh.frustumCulled = false
  scene.add(mesh)
  let used = 0
  const shade = new T.Color()
  const palette = [new T.Color(), new T.Color(), new T.Color(), new T.Color(0xfff4cb)]
  return {
    add(f, t, quiet) {
      if (used >= count || t <= 0 || t >= 1 || !f.reach) return
      const { weapon, style } = f
      const overhead = style === 'crush',
        thrust = style === 'thrust',
        reap = style === 'reap',
        chop = style === 'chop'
      const hook = weapon === 'hook',
        long = weapon === 'reaper'
      const width = quiet ? 0.12 : long ? 0.39 : overhead ? 0.36 : thrust ? 0.13 : chop ? 0.33 : 0.24
      const span = long ? 4.35 : hook ? 1.92 : reap ? 3.26 : chop ? 3.1 : 2.68
      const dir = reap ? 1 : f.hand || 1
      const reach = f.reach
      const angle = f.angle || 0
      const fade = sin(PI * t)
      shade.set(hook ? 0xff7987 : reap ? 0xe95084 : chop ? 0xff9947 : f.tint || 0xeec887)
      palette[0].copy(shade).multiplyScalar(0.38)
      palette[1].copy(shade)
      palette[2].copy(shade).lerp(palette[3], 0.53)
      const tip = min(1, t * 1.59),
        tail = max(0, 1 - (1 - t) * 1.82)
      for (let i = 0; i <= steps; i++) {
        const q = i / steps,
          u = tail + (tip - tail) * q
        const s = sin(PI * u),
          power = width * fade * sqrt(max(0, sin(PI * q))) * (0.55 + 0.64 * q)
        const a = angle + (overhead || thrust ? 0 : span * (u - 0.5) * dir)
        const r =
          reach *
          (thrust
            ? 0.26 + 0.93 * u
            : overhead
              ? 0.58 + 0.43 * sin(u * 2.13)
              : hook
                ? 0.55 + 0.57 * s
                : 0.86 + 0.17 * s)
        const y = overhead
          ? 2.78 - 2.54 * u
          : chop
            ? 1.96 - 1.51 * u
            : thrust
              ? 1.13 - 0.12 * u
              : 1.14 + 0.39 * cos(PI * u)
        const x = f.x + sin(a) * r,
          z = f.z + cos(a) * r
        for (let k = 0; k < stride; k++) {
          const w = (k === 0 ? -0.73 : k === 1 ? -0.38 : k === 2 ? 0.17 : 0.29) * power
          const at = (used * rows + i) * stride + k
          const lateral = overhead || thrust ? w : 0
          const depth = thrust ? 0 : overhead ? w * 0.54 : w
          positions.setXYZ(
            at,
            x + sin(a) * depth + cos(a) * lateral,
            y + w * (overhead ? 0.21 : 0.57),
            z + cos(a) * depth - sin(a) * lateral,
          )
          const c = palette[k]
          colors.setXYZ(at, c.r, c.g, c.b)
        }
      }
      used++
    },
    flush() {
      mesh.visible = used > 0
      geometry.setDrawRange(0, used * steps * (stride - 1) * 6)
      if (used) positions.needsUpdate = colors.needsUpdate = true
      used = 0
    },
  }
}

// A shank, split fletching and two facets on the point keep ammunition
// legible against a dark floor and a bright clearing at the same scale.
export function quill(ctx, fx, scale, sc) {
  const heavy = fx.weapon === 'arbalest',
    short = fx.weapon === 'shortbow'
  const size = scale * (heavy ? 0.72 : short ? 0.81 : 1.03)
  const point = (heavy ? 13 : 9) * sc
  ctx.fillStyle = fx.evil ? '#ffa17c' : '#ffecc0'
  ctx.fillRect(-size, -1.4 * sc, size, 2.8 * sc)
  for (const side of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(6 * sc, 0)
    ctx.lineTo(-point, side * point * 0.48)
    ctx.lineTo(-point * 0.68, 0)
    ctx.fillStyle = side < 0 ? '#fff9da' : heavy ? '#e89c62' : '#8acaa8'
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(-size * 0.7, 0)
    ctx.lineTo(-size * 0.91, side * 6 * sc)
    ctx.lineTo(-size * 1.16, side * 6 * sc)
    ctx.lineTo(-size, 0)
    ctx.fillStyle = fx.evil ? '#ea623e' : side === 1 ? '#2b9b87' : '#81fbd6'
    ctx.fill()
  }
}

export function spellStroke(ctx, f, x, y, u, v, scale, t, quiet) {
  const orb = f.weapon === 'orb',
    staff = f.weapon === 'focus'
  const d = Math.hypot(u - x, v - y)
  if (!d) return
  const ink = orb ? '#b2c6ff' : staff ? '#f8ba7a' : '#83e6ec'
  const r = scale * (orb ? 0.245 : staff ? 0.18 : 0.14)
  const front = d * t,
    tail = max(0, front - d * 0.53)
  const arc = quiet ? 0 : sin(PI * t) * min(scale * 0.48, d * 0.13)
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(Math.atan2(v - y, u - x))
  ctx.fillStyle = ink
  ctx.beginPath()
  ctx.moveTo(tail, 0)
  ctx.quadraticCurveTo((front + tail) * 0.5, -arc, front, -arc - r * 0.62)
  ctx.lineTo(front, -arc + r * 0.64)
  ctx.closePath()
  ctx.fill()
  ctx.translate(front, -arc)
  if (orb) {
    ctx.beginPath()
    ctx.arc(0, 0, r, 0, PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#fbf4d6'
    ctx.lineWidth = 1.35
    ctx.beginPath()
    ctx.ellipse(0, 0, r * 1.45, r * 0.4, -0.69, 0, PI * 2)
    ctx.stroke()
  }
  ctx.fillStyle = '#fffae5'
  ctx.beginPath()
  const spikes = staff ? 6 : 4
  for (let j = 0; j < 2 * spikes; j++) {
    const a = (j * PI) / spikes,
      size = r * (j % 2 ? 0.4 : 1)
    ctx.lineTo(cos(a) * size * (orb ? 0.81 : 1.4), sin(a) * size)
  }
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}
