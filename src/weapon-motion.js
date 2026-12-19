import { blockState } from './combat-feedback.js'
import { fightingWeight } from './weight.js'

const { sin, cos, PI, min, max } = Math
const unit = (n) => min(1, max(0, n))
function ease(n) {
  const v = unit(n)
  return v * v * (3 - 2 * v)
}
// Fraction of the existing strike spent reaching contact, crossing the
// center line and settling. Independent of damage and action rate.
const profiles = {
  blade: [0.22, 0.52, 0.61],
  gale: [0.14, 0.32, 0.27],
  axe: [0.29, 0.65, 0.91],
  maul: [0.35, 0.71, 1],
  longbow: [0.15, 0.55, 0.65],
  shortbow: [0.11, 0.37, 0.36],
  arbalest: [0.09, 0.63, 0.79],
  sickle: [0.18, 0.49, 0.45],
  hook: [0.24, 0.57, 0.71],
  reaper: [0.32, 0.68, 1],
  wand: [0.14, 0.42, 0.32],
  orb: [0.27, 0.66, 0.63],
  focus: [0.23, 0.54, 0.76],
}
export function timing(form, anim, windup) {
  const [peak, through, mass] = profiles[form] || profiles.blade
  if (!(anim > 0)) return { load: ease(windup || 0), cut: 0, follow: 0, settle: 0, mass }
  const t = unit(1 - anim / 0.37)
  const send = ease(t / peak)
  const finish = ease((t - through) / (1 - through))
  return {
    load: 1 - send,
    cut: send * (1 - ease((t - peak) / (1 - peak))),
    follow: ease((t - peak) / (through - peak)) * (1 - finish),
    settle: sin(PI * finish),
    mass,
  }
}

// Deform only the string and nocked arrow, captured when the mesh was built.
// Use the rest vertices on every sample. A paused frame never adds tension.
export function tension(blade, load, cut) {
  const rig = blade?.geometry.userData.nock
  if (!rig) return
  const displacement = rig.depth * load - 0.093 * cut
  if (rig.last === displacement) return
  rig.last = displacement
  const pos = blade.geometry.attributes.position
  for (const [i, x, z, weight] of rig.vertices) {
    pos.array[i] = x + displacement * weight
    pos.array[i + 2] = z - displacement * weight
  }
  pos.needsUpdate = true
}

// Local pose offsets. Never translate the hitbox or advance a cooldown.
export function finishStrike(o, u, phase, steady) {
  const { arms, body, blade, legs, head, cloth, form } = o
  if (!blade || !arms.length) return
  const { load, cut, follow, settle, mass } = phase
  tension(blade, load, cut)
  if (u.motion || !(load + cut + follow + settle)) return
  const dir = u.stroke % 2 ? 1 : -1
  const tail = steady ? 0 : settle * mass
  const split = load * 0.12 + follow * 0.11
  legs[0].rotation.z -= split
  legs[1].rotation.z += split
  body.position.y += 0.045 * tail
  body.rotation.x += 0.11 * mass * follow - 0.08 * tail
  head.rotation.x -= 0.11 * mass * follow
  if (!steady)
    for (const [i, c] of cloth.entries()) c.rotation.z += (follow - 0.38 * cut) * mass * (i ? -0.16 : 0.18)
  switch (form) {
    case 'blade':
      arms[0].rotation.y += dir * 0.42 * follow
      arms[1].rotation.z += 0.21 * cut
      body.rotation.y += dir * 0.26 * follow
      break
    case 'gale':
      arms[0].rotation.z -= 0.15 * load
      body.rotation.y -= 0.33 * follow
      arms[1].rotation.z += 0.68 * cut
      blade.rotation.x -= 0.21 * follow
      break
    case 'axe':
      arms[0].rotation.z += 0.47 * follow - 0.54 * load
      body.rotation.z += 0.19 * follow - 0.12 * load
      blade.rotation.z -= 0.51 * follow
      break
    case 'maul':
      body.rotation.x += 0.24 * follow - 0.11 * load
      arms[1].rotation.x -= 0.55 * load
      arms[1].rotation.y -= 0.47 * load
      blade.rotation.x += 0.29 * follow - 0.11 * tail
      break
    case 'sickle':
      blade.rotation.y += 0.58 * follow
      arms[0].rotation.z += 0.47 * cut
      body.rotation.y -= 0.32 * follow
      break
    case 'hook':
      blade.position.z += 0.36 * cut - 0.14 * follow
      arms[0].rotation.x -= 0.82 * follow
      body.rotation.x -= 0.33 * follow
      break
    case 'reaper':
      body.rotation.y += 0.61 * follow
      body.rotation.z -= 0.15 * follow
      blade.rotation.z -= 0.83 * follow
      arms[1].rotation.z += 0.57 * cut
      break
    case 'shortbow':
      blade.rotation.z -= 0.37 * load + 0.31 * cut
      arms[1].rotation.x -= 0.28 * follow
      break
    case 'longbow':
      arms[1].rotation.x -= 0.7 * load
      arms[1].rotation.z += 0.53 * load + 0.47 * follow
      body.rotation.y -= 0.29 * load
      break
    case 'arbalest':
      blade.rotation.z += 1.17 * (load + cut + 0.47 * follow)
      arms[1].rotation.x -= 0.5 * cut
      body.rotation.x -= 0.34 * cut
      break
    case 'wand':
      blade.rotation.z += 0.62 * (cut - load)
      arms[0].rotation.z -= 0.54 * follow
      break
    case 'focus':
      body.rotation.z -= 0.14 * load
      blade.rotation.x -= 0.73 * load
      arms[1].rotation.y -= 0.68 * follow
      break
    case 'orb':
      blade.position.y += 0.34 * load - 0.11 * follow
      arms[1].rotation.y -= 0.9 * (load + cut * 0.72)
      arms[1].rotation.z += 0.41 * follow
      break
  }
}

export function brace(o, u, g, steady) {
  if (u.kind !== 'hero' || !o.arms.length) return
  const hit = blockState(u, g.seconds)
  if (!hit || u.motion) return
  const weight = fightingWeight(g.gear)
  const t = hit.age / 0.55
  const pulse = 1 - ease(t)
  const side = hit.side || 1
  const give = (hit.broken ? 0.24 : 0.12) * weight.knock * pulse
  const { arms, body, legs, head } = o
  arms[1].rotation.x -= pulse * (u.anim ? 0.57 : 1.12)
  arms[1].rotation.y -= 0.41 * pulse * side
  body.position.y -= 0.082 * pulse
  body.rotation.x -= give
  body.rotation.z -= side * give * 0.56
  if (head) head.rotation.x += give * 0.73
  if (!steady) {
    legs[0].rotation.x += give
    legs[1].rotation.x -= give
    body.rotation.y += 0.23 * side * sin(PI * t) * pulse
  }
}
