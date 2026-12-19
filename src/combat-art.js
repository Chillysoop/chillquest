import { strokes } from './strike-ink.js'
import { timing, tension, finishStrike } from './weapon-motion.js'
import { guardWindow } from './gates.js'
import * as T from 'three'
import { props, impactStyle, hues } from './impact.js'
const { cos, sin, PI, abs, max, min } = Math
const sat = (v) => max(0, min(1, v))
const smooth = (x) => sat(x) ** 2 * (3 - 2 * sat(x))
const tau = PI * 2

// Wind-up comes from distance and remaining cooldown. The rest uses
// elapsed simulation time, so neither idle speed nor pausing changes a pose.
export function strikePose(o, u, seconds, hit, steady=false) {
  const { body, arms, legs, blade } = o
  const hero = u.kind === 'hero',
    style = impactStyle(o.form)
  const kick = u.kick
  const jolt = kick ? hit * hit * kick.power : 0
  body.position.x = (kick?.dx || 0) * jolt * 0.31
  body.position.z = (kick?.dz || 0) * jolt * 0.31
  if (u.motion || !arms.length) { tension(blade,0,0); return }
  const elapsed = 1 - u.anim / 0.37
  const phase = hero ? timing(o.form,u.anim,u.windup) : null
  const spell =
    hero && u.spellPose && u.spellPose.until > seconds ? (u.spellPose.until - seconds) / 0.36 : 0
  const load =
    hero ? phase.load : u.anim > 0 ? 1 - smooth(elapsed * 5.3) : u.wind ? 0 : sat(1 - u.cd / 0.17)
  const cut = hero ? phase.cut : u.anim > 0 ? smooth(elapsed / 0.26) * (1 - smooth((elapsed - 0.25) / 0.75)) : 0
  const hand = u.stroke % 2 ? 1 : -1
  const drive = cut - 0.48 * load
  if (!load && !cut && !spell) { tension(blade,0,0); return }
  body.rotation.x += drive * 0.14
  body.position.y -= load * 0.085
  if (!hero) {
    const heavy=u.kind==='stone' || u.boss
    const ranged=u.range>3
    const power=heavy?1.28:ranged?.6:1
    body.rotation.y -= .43 * drive * power
    arms[0].rotation.x -= load * (heavy?1.16:.87)
    arms[1].rotation.z += ranged?.46*load:.23*cut
    if (!steady) {
      body.position.y-=heavy?.11*cut:.046*load
      body.rotation.x+=ranged?-.26*cut:.16*drive
      legs[0].rotation.x-=.19*drive
    }
    return
  }
  const front = style === 'thrust' ? 0.44 : style === 'cast' ? 0.09 : 0.21
  body.position.x += sin(u.facing) * front * drive
  body.position.z += cos(u.facing) * front * drive
  legs[0].rotation.x -= 0.38 * drive
  legs[1].rotation.x += 0.39 * drive
  arms[1].rotation.x -= 0.41 * load
  if (blade) {
    if (style === 'draw') {
      body.rotation.y -= 0.32 * load
      arms[1].rotation.y = -0.99 * load
      arms[1].rotation.x = -1.1 + 0.52 * load - 0.36 * cut
      blade.position.z = 0.117
      blade.rotation.z = 0.28 - 0.26 * load + 0.1 * cut
      arms[0].rotation.y = 0.13 + 0.15 * load
      arms[0].rotation.x = -1.51 + 0.23 * cut
    } else if (style === 'cast') {
      body.rotation.y += 0.34 * drive
      arms[0].rotation.x = -1.11 - 0.98 * load + 0.48 * cut
      arms[1].rotation.x = -0.3 - 1.17 * load
      arms[0].rotation.y = -0.36 * load + 0.4 * cut
      blade.rotation.x += 0.5 * cut
    } else if (style === 'crush' || style === 'chop') {
      body.rotation.y += style === 'chop' ? 0.92 * drive : 0.21 * drive
      arms[0].rotation.x = -1.1 - 1.22 * load + 1.04 * cut
      arms[0].rotation.y = -0.53 * load + 0.38 * cut
      blade.rotation.z = style === 'chop' ? -0.85 * drive : 0
      blade.rotation.x = 0.12 + 0.36 * cut
      body.position.y -= 0.13 * cut
    } else if (style === 'thrust') {
      body.rotation.y += 0.52 * drive
      arms[0].rotation.x = -0.87 - 0.48 * cut
      blade.rotation.x = 0.62 + 0.56 * cut
      blade.position.z = 0.28 - 0.21 * load + 0.57 * cut
    } else {
      const spin = style === 'reap' ? 1.09 : 0.71
      const dir = style === 'reap' ? 1 : hand
      body.rotation.y += dir * drive * spin
      arms[0].rotation.y = dir * (-1.14 * load + 1.02 * cut)
      arms[0].rotation.x = -1.12 - 0.41 * load + 0.77 * cut
      blade.rotation.z = dir * (0.75 * load - 1.25 * cut)
    }
  }
  finishStrike(o,u,phase,steady)
  if (spell > 0) {
    const wave = sin(PI * sat(spell))
    arms[1].rotation.x -= 1.24 * wave
    arms[1].rotation.z += 0.75 * wave
    body.rotation.x += 0.13 * wave
  }
}
// Animate the actual articulated model after the enemy leaves the simulation.
// No dead unit stays in the targeting, XP or collision lists.
export function fall(o, f) {
  const t = 1 - f.life / f.max,
    p = smooth(t * 1.45),
    { body, base, arms, legs } = o
  const ice = f.element === 'frost',
    spark = f.element === 'storm',
    fire = f.element === 'fire',
    voided = f.element === 'void'
  const recoil = ice ? 0 : voided ? -0.28 : spark ? 0.38 : fire ? 0.47 : 0.94
  base.position.set(f.x + recoil * p * f.dx, 0, f.z + recoil * p * f.dz)
  body.visible = true
  o.unitShadow.scale.setScalar(1 - p * 0.9)
  body.position.set(0, ice ? 0 : voided ? 0.96 * sin(PI * t) : 0.49 * sin(p * PI), 0)
  body.rotation.y = (f.facing || 0) + (voided ? 7 : spark ? 2.7 : 0.83) * p
  body.rotation.x = ice ? 0 : voided ? 1.3 * p : -(fire ? 0.45 : 1.42) * p
  body.rotation.z = spark ? 0.15 * sin(t * 55) : fire ? 0.38 * p : 0
  const shrink = ice ? 1 - smooth((t - 0.27) / 0.12) : 1 - smooth((t - 0.24) / 0.63)
  body.scale.set(shrink, shrink * (fire ? 1 - 0.48 * p : 1), shrink)
  for (let j = 0; j < arms.length; j++) {
    arms[j].rotation.z = (j ? 1 : -1) * (0.2 + 1.18 * p)
    legs[j].rotation.x = (j ? 0.65 : -0.4) * p
  }
  o.flash.emissive
    .set(hues[f.element] || hues.physical)
    .multiplyScalar(ice ? 1.1 : fire ? 0.68 : spark ? 0.92 : 0.13)
  for (const part of o.pieces) part.material = o.flash
}
export function actionScale(g, delta, last, steady) {
  if (steady || g.manual || g.town || g.policy === 3) return 1
  const boss = g.enemies.some((e) => e.boss || e.kind === 'warden')
  const end = g.fx.find((f) => f.type === 'death' && f.major)
  const zoom = end
    ? 1 + 0.105 * sin((PI * end.life) / end.max)
    : boss
      ? 0.875
      : g.enemies.length >= 5
        ? 0.93
        : 1
  return last + (zoom - last) * (1 - Math.exp(-Math.min(delta, 0.15) * (end ? 9 : 3.4)))
}

// One instanced batch for scenery, another for luminous effects. No
// per-frame geometry allocation or use of the gameplay random stream.
function batch(scene, lit, count) {
  const cells = new T.InstancedMesh(
    new T.BoxGeometry(),
    lit ? new T.MeshLambertMaterial() : new T.MeshBasicMaterial(),
    count,
  )
  cells.instanceMatrix.setUsage(T.DynamicDrawUsage)
  cells.frustumCulled = false
  cells.receiveShadow = lit
  scene.add(cells)
  const obj = new T.Object3D(),
    color = new T.Color()
  let used = 0
  return {
    add(x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) {
      if (used >= count || w < 0.002 || h < 0.002 || d < 0.002) return
      obj.position.set(x, y, z)
      obj.scale.set(w, h, d)
      obj.rotation.set(rx, ry, rz, 'YXZ')
      obj.updateMatrix()
      cells.setMatrixAt(used, obj.matrix)
      cells.setColorAt(used++, color.set(c))
    },
    flush() {
      cells.count = used
      cells.visible = used > 0
      if (used) {
        cells.instanceMatrix.needsUpdate = true
        cells.instanceColor.needsUpdate = true
      }
      used = 0
    },
  }
}
function container(box, b) {
  const { x, z, kind } = box
  if (kind === 'crate') {
    b(x, 0.4, z, 0.81, 0.77, 0.79, 0x80452d)
    for (let i = -1; i <= 1; i++) {
      b(x + i * 0.239, 0.4, z + 0.405, 0.206, 0.63, 0.04, i === 0 ? 0xd68c46 : 0xbb6635)
      b(x + i * 0.239, 0.803, z, 0.214, 0.04, 0.73, 0xe4a353)
    }
    for (const sign of [-1, 1]) {
      b(x + 0.366 * sign, 0.43, z, 0.106, 0.8, 0.85, 0x643831)
      b(x, 0.44 + 0.315 * sign, z, 0.87, 0.105, 0.93, 0xefac5c)
    }
    b(x, 0.43, z + 0.455, 0.11, 0.87, 0.073, 0xffbf6c, 0, 0, -0.78)
  } else {
    const ore = kind === 'ore',
      clay = ore ? 0x234973 : 0xa3492a
    b(x, 0.43, z, 0.74, 0.5, 0.68, clay)
    b(x, 0.38, z, 0.76, 0.095, 0.7, ore ? 0x6afff3 : 0xffc568)
    b(x, 0.2, z, 0.54, 0.25, 0.55, clay)
    b(x, 0.76, z, 0.46, 0.21, 0.45, clay)
    b(x, 0.89, z, 0.58, 0.12, 0.56, 0xf5bb63)
    b(x, 0.957, z, 0.38, 0.02, 0.37, 0x402639)
    if (ore)
      for (let i = -1; i <= 1; i++)
        b(x + 0.1 * i, 1.07, z, 0.13, 0.52 - 0.13 * abs(i), 0.11, 0x66ffff, 0, 0, -0.55 * i)
  }
}

function fragments(f, t, b) {
  const death = f.type === 'death',
    splinter = f.type === 'splinters',
    ice = f.element === 'frost',
    fire = f.element === 'fire'
  const charge = f.element === 'storm',
    vortex = f.element === 'void'
  const color = splinter
    ? f.kind === 'ore'
      ? 0x74fafa
      : f.kind === 'pot'
        ? 0xf48242
        : 0xeea158
    : hues[f.element] || f.color || 0xffdd91
  const count = death ? (f.major ? 44 : 25) : splinter ? 14 : f.direct ? 9 : 4
  const u = death && ice ? sat((t - 0.28) / 0.72) : t
  const size = death ? f.size : 1
  if (ice && death && t < 0.28) return
  for (let i = 0; i < count; i++) {
    const phase = (i * 0.61803) % 1
    const a = i * 2.39996 + f.x + (vortex ? u * 6 : 0)
    const d =
      (vortex ? 1 - u : u ** 0.68) * (death ? 2.15 : splinter ? 1.66 : 1.14) * (0.45 + phase * 0.7) * size
    const weight = death ? 0.18 : splinter ? 0.135 : 0.082
    const w = (1 - u * u) * weight * (1 + phase) * size
    const y0 = splinter ? 0.46 : death ? 0.97 * size : f.height || 0.82
    const y =
      fire || charge || vortex
        ? y0 * (0.5 + phase) + u * (0.65 + 1.04 * phase)
        : max(w * 0.44, y0 + (1.25 + 3.2 * phase) * u - (death || splinter ? 6.6 : 3.5) * u * u)
    const x = f.x + cos(a) * d + (f.dx || 0) * u * 0.74,
      z = f.z + sin(a) * d + (f.dz || 0) * u * 0.74
    const c = i % 4 === 0 ? (fire ? 0xffdf53 : 0xfffce6) : i % 3 === 0 && splinter ? 0x7c4230 : color
    b(
      x,
      y,
      z,
      w,
      (ice || charge ? 2.25 : fire ? 1.8 : splinter ? 1.85 : 0.84) * w,
      w * 0.74,
      c,
      fire ? 0 : u * 9 + a,
      a,
      fire ? 0.12 : sin(a + u * 7),
    )
  }
}
function flames(b, x, z, r, t, heat) {
  for (let i = 0; i < 24; i++) {
    const a = i * 2.4,
      l = (i % 7) / 9 + 0.22
    const k = 0.13 + 0.125 * sin(12 * t + i * 3.7)
    const v = heat * (0.24 + k * 1.4)
    const px = x + cos(a) * l * r,
      pz = z + sin(a) * l * r
    b(
      px,
      v * 0.58,
      pz,
      v * 0.69,
      v * 1.33,
      v * 0.68,
      i % 2 ? 0xff5718 : 0xe83518,
      0,
      a,
      0.15 * sin(t * 12 + i),
    )
    b(px, 0.12 + v * 0.58, pz + 0.04, v * 0.58, v * 0.9, v * 0.62, 0xffb11f, 0, a, 0.08)
    b(px, v * 1.5 + k, pz, k * 0.47 * heat, k * heat, k * 0.43 * heat, 0xffdb60)
  }
}
export function makeEffects(scene) {
  const ink=strokes(scene)
  const matter = batch(scene, true, 580),
    light = batch(scene, false, 1440)
  return (g, clock, track, trackZ, quiet=false, low=false) => {
    const b = light.add
    if (!g.town) {
      for (const box of props(g))
        if (!box.broken && abs(track - box.x) < 20 && abs(trackZ - box.z) < 16) container(box, matter.add)
      let strikes=quiet?0:low||g.enemies.some(e=>e.wind)?1:3
      for (const f of g.fx) {
        if (abs(track - f.x) > 20 || abs(trackZ - f.z) > 16) continue
        if(f.type==='impact' && strikes--<=0)continue
        const t = sat(1 - f.life / f.max)
        if (f.type === 'swing') ink.add(f,t,quiet||low)
        if (f.type === 'splinters' || f.type === 'death' || f.type === 'impact')
          fragments(f, t, f.type === 'splinters' ? matter.add : b)
        if (f.type === 'burst' && f.element === 'fire')
          flames(b, f.x, f.z, f.r * (0.21 + t * 0.84), clock, 1.38 * sin(PI * t))
      }
      for (const u of g.enemies) {
        const def = guardWindow(g, u)
        if (def && !def.open)
          for (let i = 0; i < 10; i++) {
            const a = (i * PI) / 5 + clock * 0.83
            const x = u.x + sin(a) * u.size * 1.3,
              z = u.z + cos(a) * u.size * 1.3
            const y = 0.7 + 0.15 * cos(a * 3)
            b(x, y, z, 0.34, 0.34, 0.075, def.color, 0, a, PI / 4)
            b(x, y + 0.35, z, 0.09, 0.09, 0.09, 0xffe7ac, 0, a, 0.78)
          }
        if (u.chill > 0 || u.rooted > 0) {
          const ice = u.chill > 0
          for (let i = 0; i < 8; i++) {
            const a = (i * PI) / 4,
              h = (0.4 + 0.24 * sin(i * 17.27 + clock)) * u.size
            b(
              u.x + sin(a) * 0.71 * u.size,
              0.08 + h * 0.4,
              u.z + cos(a) * 0.71 * u.size,
              0.17,
              h,
              0.19,
              ice ? (i % 2 ? 0x57c8ff : 0xc2faff) : 0x7abe60,
              0.47,
              a,
              0.11,
            )
          }
        }
        if (u.burn > 0) flames(b, u.x, u.z, 0.88 * u.size, clock, 0.79)
      }
      for (const p of g.deep?.surfaces || [])
        if (p.t > 0 && p.kind === 'oil') flames(b, p.x, p.z, p.r, clock, 1)
    }
    ink.flush()
    matter.flush()
    light.flush()
  }
}
