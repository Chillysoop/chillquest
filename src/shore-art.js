import { landing, berth } from './settlements.js'

// Use the village's shared voxel batches. Building a new landing never
// consumes the district's random stream or changes unrelated scenery.
export function wharf(g, b, glow, light) {
  const { x, z } = landing,
    s = g.shore
  const beam = 0x68402c,
    oak = 0xb77944,
    dark = 0x403844,
    gold = 0xffbf4f
  // Keep both lanterns clear of the arrival mark and the hero's silhouette.
  for (const side of [-1, 1]) {
    const post = z + side * 1.48,
      px = x - 1.56
    b(px, 0.82, post, 0.29, 2.28, 0.29, beam)
    b(px, 1.76, post, 0.44, 0.17, 0.44, oak)
    b(px, 1.99, post, 0.55, 0.13, 0.55, dark)
    if (side < 0 || s?.lit) {
      const tint = side < 0 ? gold : 0x56ffeb
      glow(px, 2.28, post, 0.41, 0.48, 0.41, tint)
      glow(px, 2.28, post + 0.22, 0.22, 0.34, 0.04, 0xfffddc)
      light(px, 2.28, post, tint, 1.85)
    } else b(px, 2.28, post, 0.41, 0.48, 0.41, 0x2c4350)
    b(px, 2.59, post, 0.59, 0.17, 0.59, dark)
    b(px, 2.77, post, 0.26, 0.18, 0.26, gold)
  }
  // One working bell, one loose end trailing below the water line.
  b(x - 0.58, 1.8, z - 1.37, 3.24, 0.21, 0.19, beam)
  for (const off of [0.52, -0.83]) {
    b(x + off, 0.84, z - 1.36, 0.074, 2.12, 0.073, 0xffda92)
    b(x + off, 1.44, z - 1.36, 0.18, 0.12, 0.18, 0xb43532)
  }
  b(x + 0.52, 1.23, z - 1.36, 0.37, 0.34, 0.37, 0xb87526)
  b(x + 0.52, 1.02, z - 1.36, 0.54, 0.13, 0.54, gold)
  if (!s?.answered) return
  for (let j = 0; j < 10; j++) {
    const px = x - j * 0.38
    b(px, -0.02, z, 0.37, 0.18, 3.18, j % 2 ? 0xb47843 : 0xcf9150)
    for (const side of [-1, 1]) b(px, 0.08, z + side * 1.25, 0.05, 0.035, 0.06, dark)
  }
  // A sheltered berth, not a crossing. The ferryman stands just outside
  // the walkable strip, poling a blue skiff alongside it.
  const a = berth.x
  b(a - 0.52, 0.38, z, 0.18, 0.9, 3.25, beam)
  b(a + 0.42, 0.35, z - 1.5, 1.89, 0.82, 0.16, beam)
  for (const side of [-1, 1]) {
    b(a - 0.52, 0.62, z + side * 1.53, 0.29, 1.68, 0.29, oak)
    b(a - 0.52, 1.46, z + side * 1.53, 0.33, 0.17, 0.33, gold)
  }
  if (!s.tally) {
    b(a + 0.05, 0.39, z, 0.85, 0.26, 0.4, beam)
    glow(a + 0.05, 0.54, z, 0.87, 0.1, 0.28, 0xffde88)
    b(a - 0.17, 0.46, z, 0.14, 0.33, 0.43, 0xbf3647)
  }
}

// Boat and ferryman share a pivot on the waterline.
export function skiff(b) {
  // The river surface sits 0.24 below the road. Keep the keel submerged at the crest.
  b(0, -0.11, 0, 1.01, 0.61, 2.54, 0x135770)
  for (const side of [-1, 1]) {
    b(0, 0.18, side * 1.37, 0.9, 0.24, 0.47, 0x3986a2, 0, -side * 0.31)
    b(0, 0.36, side * 1.56, 0.83, 0.09, 0.12, 0xffc262)
    b(side * 0.47, 0.24, 0, 0.08, 0.17, 2.47, 0x43919f)
    b(side * 0.47, 0.34, 0, 0.09, 0.06, 2.47, 0xffd885)
  }
  b(0, 0.34, 0.8, 0.95, 0.09, 0.28, 0xb77944)
  b(-0.5, 1.14, -0.21, 0.11, 3.05, 0.11, 0xb77944, 0, 0, 0.08)
  b(-0.61, 2.54, -0.21, 0.17, 0.12, 0.16, 0xffdc81)
  b(-0.78, 2.4, -0.21, 0.44, 0.14, 0.12, 0xd33c36, 0, 0, 0.18)
}

export function replica(b, glow, x, z, shape) {
  const bronze = 0xf39447,
    gilt = 0xffd684
  b(x, 1.38, z, 0.2, 2.75, 0.23, 0x63332b)
  b(x, 2.57, z, 1.62, 1.77, 0.16, bronze)
  b(x, 2.57, z + 0.09, 1.48, 1.62, 0.12, 0x353149)
  const mark = (u, v, w, h, a = 0, col = gilt) =>
    glow(x + u, 2.57 + v, z + 0.17, w, h, 0.085, col, 0, 0, a)
  if (['longbow', 'shortbow', 'arbalest'].includes(shape)) {
    mark(0.25, 0, 0.04, 1.38)
    mark(-0.23, 0, 0.15, 0.56)
    for (const side of [-1, 1]) mark(0.01, 0.45 * side, 0.13, 0.7, -side * 0.84)
    mark(0, 0, 0.99, 0.07, 0, bronze)
  } else if (['sickle', 'hook', 'reaper'].includes(shape)) {
    mark(-0.3, -0.13, 0.12, 1.12)
    mark(0, 0.46, 0.78, 0.15)
    mark(0.37, 0.25, 0.12, 0.47, 0.25)
    mark(0.28, 0.07, 0.27, 0.09, 0.2)
  } else if (['focus', 'wand', 'orb', 'badge'].includes(shape)) {
    if (shape !== 'badge') mark(0, -0.24, 0.11, 0.9)
    mark(0, 0.24, 0.48, 0.48, 0.785)
    mark(0, 0.24, 0.21, 0.21, 0.785, bronze)
  } else if (shape === 'maul' || shape === 'axe') {
    mark(0, -0.18, 0.12, 0.98)
    mark(0, 0.39, 0.93, 0.38)
  } else {
    mark(0, 0, 0.14, 1.23)
    mark(0, -0.26, 0.66, 0.11)
    mark(0, 0.56, 0.16, 0.16, 0.785)
  }
}
