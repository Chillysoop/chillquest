import { classMetalFor } from './class-relics.js'
import { gifts, rand } from './equipment.js'
import { forms } from './callings.js'

// Forged metal, textile, polished edge and light stone. Named finds keep
// their own colors across classes, even after an imprint or a stat change.
const materials = {
  steel: [0x6789a3, 0x25364d, 0xffcc70, 0x55efff],
  bronze: [0xb46c43, 0x482834, 0xffdd88, 0x77ffd6],
  teal: [0x368f87, 0x18364a, 0xffc568, 0x6bfff1],
  silver: [0xa4adbb, 0x41415e, 0xffedbb, 0xff7397],
  leaves: [0x629758, 0x193d38, 0xffcd71, 0xc8ff73],
  hide: [0x985a39, 0x43293a, 0xffbb62, 0xa6ff81],
  bone: [0xd5b389, 0x452c45, 0xffebbd, 0xff4668],
  plum: [0x905baf, 0x362256, 0xffbb71, 0xff95ff],
  azure: [0x446ec2, 0x22294f, 0xb5ecff, 0x65fffc],
  ash: [0x544657, 0x231e35, 0xffb344, 0xff6d32],
  flame: [0xa93c30, 0x482138, 0xffbb42, 0xffec78],
  frost: [0x5dadd4, 0x2b416a, 0xd3f6ff, 0x6bffff],
  void: [0x4e387b, 0x211835, 0xd4c7ff, 0xff6aff],
  blood: [0x97304d, 0x301c38, 0xfed08c, 0xff4569],
  dawn: [0xe09642, 0x58344a, 0xffedb6, 0xfffd7e],
}
const named = {
  cinder: 'ash',
  tide: 'frost',
  sky: 'plum',
  ferry: 'teal',
  embers: 'flame',
  glass: 'teal',
  thaw: 'frost',
  bell: 'bronze',
  dawn: 'dawn',
  comet: 'plum',
  lens: 'void',
  silk: 'azure',
  mist: 'frost',
  stormcaller: 'azure',
  bloodthorn: 'blood',
  ashwalk: 'ash',
  laststand: 'dawn',
  shepherd: 'leaves',
  spore: 'teal',
  undertow: 'teal',
  bloodletter: 'blood',
  pilgrim: 'void',
  thorns: 'leaves',
  pact: 'blood',
  furnace: 'flame',
  anvil: 'dawn',
  venomheart: 'leaves',
  winterdebt: 'frost',
  hoarfrost: 'frost',
  stormheart: 'azure',
  eclipse: 'void',
}
// Boss identifiers overlap relic identifiers, for instance Bell Keeper and Bellows Edge.
const foundry = {
  glow: 'teal',
  root: 'leaves',
  fox: 'flame',
  choir: 'silver',
  jaw: 'bone',
  king: 'bronze',
  ash: 'ash',
  brass: 'dawn',
  coil: 'bronze',
  chime: 'steel',
  tide: 'frost',
  ink: 'blood',
  glass: 'azure',
  echo: 'plum',
  well: 'void',
  court: 'ash',
  silence: 'frost',
  stars: 'azure',
  sentinel: 'dawn',
  toll: 'blood',
  unbound: 'void',
  bell: 'teal',
}
const classMetal = {
  vanguard: ['steel', 'silver', 'bronze', 'teal'],
  arcanist: ['plum', 'azure', 'void', 'frost'],
  ranger: ['leaves', 'hide', 'teal', 'bronze'],
  reaver: ['bone', 'blood', 'ash', 'void'],
}
const sockets = [0x74f5d8, 0xffa449, 0x9adaff, 0xaff75f, 0xff4271, 0xd28bff, 0xffda53, 0xf1a8ff]
const sides = [-1, 1]
const diamond = Math.PI / 4
function tint(c, d, a) {
  const ch = (n) => Math.round(((c >> n) & 255) * (1 - a) + ((d >> n) & 255) * a)
  return (ch(16) << 16) + (ch(8) << 8) + ch(0)
}

export function gearStyle(it, kind) {
  if (!it || it.empty) return null
  const quality = it.quality || 0
  const sig = classMetalFor(it.relic) || named[it.relic || it.suit] || foundry[it.bossKey]
  const starter = it.name?.startsWith('Wanderer')
  const seed =
    (starter ? it.slot + 1 : (it.luck ?? it.id ?? 0)) +
    1399 * it.slot +
    (starter ? it.slot + 1 : it.id || 0) * 17
  const variant = Math.floor(rand(seed, 83) * 4)
  const pool = classMetal[kind] || classMetal.vanguard
  const type = sig || pool[starter ? 0 : Math.floor(rand(seed, 71) * 4)]
  const [alloy, base, gilding, light] = materials[type]
  const gift = gifts[it.gift?.key]
  const gem = sockets[it.stone] ?? (!sig && gift ? parseInt(gift[2].slice(1), 16) : light)
  const rank = it.rank || 0
  const metal = tint(alloy, base, 0.28 * rand(seed, 51))
  const trim = tint(
    gilding,
    sig ? 0xfffada : [0x978782, 0x84e892, 0x76c6ff, 0xee91ff, 0xffb142][quality],
    sig ? 0.045 * rank : 0.52 - 0.05 * rank,
  )
  const edge = tint(metal, 0xfffaff, 0.53 + 0.046 * quality)
  const ornate = !!sig || quality >= 3 || rank >= 3
  const cut = 0.91 + rand(seed, 31) * 0.15 + 0.018 * quality
  return { metal, trim, gem, base, variant, edge, quality, ornate, cut }
}

// The portraits repeat a gold compass and jewel on weapons and armor.
// Build it on the local XY face, so the crest travels with the moving wrist.
function star(b, x, y, z, radius, color, rays = 8) {
  for (let j = 0; j < rays; j++) {
    const a = (2 * Math.PI * j) / rays
    const r = j % 2 && rays === 8 ? 0.68 * radius : radius
    b.flow(
      color,
      [
        [x, y, z, 0.25 * radius, 0.105 * radius],
        [x + r * Math.cos(a), y + r * Math.sin(a), z, 0.002, 0.002],
      ],
      4,
    )
  }
}

function jewel(b, x, y, z, r, gem, edge) {
  b.loft(
    gem,
    [
      [y - r, 0.09 * r, 0.07 * r, x, z],
      [y - 0.12 * r, 0.9 * r, 0.73 * r, x, z],
      [y + 0.38 * r, 0.76 * r, 0.69 * r, x, z],
      [y + r, 0.08 * r, 0.09 * r, x, z, edge],
    ],
    6,
  )
}

// The weapon axis is local +Z. The grip extends through the moving palm.
function shaft(b, near, far, r, { base, metal, trim }) {
  b.flow(
    base,
    [
      [0, 0, near, r],
      [0, 0, far, r * 0.8],
    ],
    9,
  )
  b.flow(
    trim,
    [
      [0, 0, near - 0.055, r * 0.67],
      [0, 0, near, r * 1.46],
      [0, 0, near + 0.045, r],
    ],
    8,
  )
  b.flow(
    metal,
    [
      [0, 0, -0.09, r * 1.12],
      [0, 0, 0.06, r * 1.08],
    ],
    8,
  )
  for (const z of [-0.082, 0.053])
    b.flow(
      trim,
      [
        [0, 0, z, r * 1.25],
        [0, 0, z + 0.022, r * 1.25],
      ],
      8,
    )
}

// Limb, nock and arrow use the same rotated drawing plane. Curled horn
// tips, a supple wood belly and a gilded inlay meet at each string notch.
function bow(b, form, style) {
  const { metal, trim, gem, base, edge, variant: v, ornate, cut } = style
  const cross = form === 'arbalest'
  const span = (cross ? 0.72 : form === 'shortbow' ? 0.67 : 0.87) * cut
  const bend = cross ? 0.38 : 0.295
  const rig=b.nock={depth:cross?.053:form==='shortbow'?.132:.209,vertices:[],last:0}
  const movable=(string,fn)=>{
    const a=b.data.xyz
    const start=a.length
    fn()
    for(let i=start;i<a.length;i+=3) {
      const factor=string && Math.abs(a[i+1])>.5*span ? 0 : 1
      if(factor)rig.vertices.push([i,a[i],a[i+2],factor])
    }
  }
  const limb = (s, t, d, r, w = r) => [d, s * t * span, -d, r, w]
  for (const s of sides) {
    const pts = [
      limb(s, 0, 0, 0.053),
      limb(s, 0.22, -0.017, 0.063),
      limb(s, 0.44, 0.029, 0.052),
      limb(s, 0.72, bend * 0.67, 0.042),
      limb(s, 0.94, bend, 0.028),
      limb(s, 1.055, bend - 0.075, 0.003),
    ]
    b.flow(base, pts, 8)
    b.flow(
      metal,
      pts.slice(1).map(([x, y, z, r]) => [x - 0.015, y, z + 0.023, 0.87 * r]),
      7,
    )
    b.flow(
      trim,
      pts.slice(1).map(([x, y, z, r]) => [x - 0.54 * r, y, z + 1.06 * r, 0.28 * r]),
      5,
    )
    b.flow(trim, [limb(s, 0.16, 0, 0.089), limb(s, 0.24, -0.043, 0.066), limb(s, 0.38, -0.096, 0.002)], 6)
    jewel(b, -0.055, s * 0.237 * span, 0.084, 0.047, gem, edge)
    if (cross || ornate || v === 2)
      b.flow(trim, [limb(s, 0.42, 0.027, 0.033), limb(s, 0.49, 0.13, 0.033), limb(s, 0.59, 0.205, 0.002)], 6)
    b.flow(trim, [limb(s, 0.887, bend - 0.016, 0.036), limb(s, 0.948, bend, 0.043)], 6)
    movable(true,()=>b.flow(edge, [limb(s, 0.942, bend, 0.014), limb(s, 0, 0.44, 0.014)], 5))
    movable(false,()=>{
    b.flow(
      s > 0 ? gem : trim,
      [
        [0.31, s * 0.02, -0.31, 0.013],
        [0.405, s * 0.048, -0.405, 0.034],
        [0.466, s * 0.069, -0.466, 0.002],
      ],
      5,
    )
    })
  }
  if (cross) {
    b.flow(
      metal,
      [
        [0.525, -0.02, -0.525, 0.076],
        [0.25, -0.028, -0.25, 0.102],
        [-0.267, -0.027, 0.267, 0.065],
      ],
      7,
    )
    b.flow(
      trim,
      [
        [0.042, 0.021, -0.042, 0.097],
        [-0.046, 0.021, 0.046, 0.097],
      ],
      7,
    )
    b.flow(
      base,
      [
        [0.29, -0.024, -0.29, 0.046],
        [0.44, -0.138, -0.44, 0.071],
        [0.48, -0.197, -0.48, 0.054],
      ],
      7,
    )
  }
  movable(false,()=>{
  b.flow(
    trim,
    [
      [0.455, 0.016, -0.455, 0.019],
      [-0.428, 0.016, 0.428, 0.019],
    ],
    6,
  )
  b.flow(
    edge,
    [
      [-0.37, 0.016, 0.37, 0.035],
      [-0.421, 0.016, 0.421, 0.085],
      [-0.54, 0.016, 0.54, 0.002],
    ],
    5,
  )
  })
}

// Broad, forward-weighted reaper blade, tight hooked sickle and chain hook.
// A second stroke traces the sharpened inside edge all the way to the point.
function crescent(b, form, style) {
  const { metal, trim, gem, base, edge, cut, ornate, variant: v } = style
  const hook = form === 'hook',
    heavy = form === 'reaper'
  const tip = (heavy ? 1.33 : hook ? 1.13 : 0.99) * cut
  shaft(b, -0.411, tip, 0.059, style)
  const sweep = (x, d, r) => [x * (heavy ? 1.14 : hook ? 0.71 : 0.91), x * 0.22, tip - d, r * 0.49, r]
  const curve = [
    sweep(-0.122, 0.064, 0.011),
    sweep(0.027, 0.01, 0.138),
    sweep(0.304, 0.023, 0.149),
    sweep(0.588, 0.157, 0.117),
    sweep(0.795, 0.391, 0.077),
    sweep(hook ? 0.81 : 0.99, hook ? 0.584 : 0.71, 0.003),
  ]
  b.flow(metal, curve, 8)
  b.flow(
    edge,
    curve.slice(1).map(([x, y, z, r], i) => [x - i * r * 0.32, y, z - (1.72 - 0.142 * i) * r, r * 0.43]),
    6,
  )
  b.flow(
    trim,
    curve.slice(1).map(([x, y, z, r]) => [x, y - r * 0.97, z + 0.38 * r, 0.21 * r]),
    5,
  )
  if (hook) {
    b.flow(edge, [sweep(0.743, 0.366, 0.047), sweep(0.633, 0.474, 0.072), sweep(0.51, 0.492, 0.002)], 6)
    for (let j = 0; j < 4; j++) {
      const z = 0.256 + j * 0.127
      b.flow(
        trim,
        [
          [0, 0, z, 0.071],
          [0, 0, z + 0.051, 0.067],
        ],
        6,
      )
    }
  } else if (heavy || ornate) {
    for (const x of [0.21, 0.36, 0.51])
      b.flow(base, [sweep(x, 0.063, 0.071), sweep(x - 0.057, -0.153, 0.002)], 5)
  }
  b.flow(
    trim,
    [
      [0, 0, tip - 0.205, 0.086],
      [0, 0, tip - 0.096, 0.155],
      [0, 0, tip + 0.093, 0.11],
      [0, 0, tip + 0.222, 0.002],
    ],
    7,
  )
  jewel(b, 0, -0.134, tip - 0.036, 0.099, gem, edge)
  if (v === 1 || ornate)
    b.flow(
      gem,
      [
        [0, 0, 0.152, 0.057],
        [0, 0, 0.212, 0.054],
      ],
      7,
    )
}

function focus(b, form, style) {
  const { metal, trim, gem, base, edge, cut, ornate, variant: v } = style
  if (form === 'orb') {
    const radius = 0.32 * cut
    const bead = (a, r) => [radius * Math.cos(a), radius * Math.sin(a), 0.56 + 0.107 * Math.sin(2 * a), r]
    for (let i = 0; i < 8; i++) {
      const a = i * diamond
      b.flow(
        i % 2 ? trim : metal,
        [bead(a, 0.021), bead(a + diamond * 0.5, 0.032), bead(a + diamond, 0.021)],
        6,
      )
      if (!(i % 2)) {
        const [x, y, z] = bead(a, 0)
        b.flow(
          trim,
          [
            [x * 0.8, y * 0.8, z, 0.005],
            [x, y, z, 0.063],
            [x * 1.42, y * 1.42, z, 0.003],
          ],
          5,
        )
      }
    }
    b.oval(0, 0, 0.56, 0.41, 0.41, 0.41, gem)
    star(b, 0.036, 0.037, 0.759, 0.111, edge, 4)
    return
  }
  const wand = form === 'wand'
  const tip = (wand ? 0.91 : 1.195) * cut
  shaft(b, wand ? -0.359 : -0.485, tip - 0.155, wand ? 0.049 : 0.063, style)
  b.flow(
    trim,
    [
      [0, 0, tip - 0.41, 0.055],
      [0, 0, tip - 0.267, 0.133],
      [0, 0, tip - 0.196, 0.077],
      [0, 0, tip - 0.122, 0.091],
    ],
    8,
  )
  const r = wand ? 0.127 : 0.178
  b.flow(
    gem,
    [
      [0, 0, tip - r * 1.33, 0.012],
      [0, 0, tip - r * 0.26, r],
      [0, 0, tip + 0.062, r * 0.82],
      [0, 0, tip + r * 1.38, 0.002],
    ],
    7,
  )
  for (const s of sides) {
    const arm = (x, d, w) => [s * x, s * x * 0.36, tip + d, w]
    if (!wand || ornate) {
      b.flow(
        trim,
        [
          arm(0.065, -0.263, 0.057),
          arm(0.234, -0.122, 0.035),
          arm(0.267, 0.057, 0.028),
          arm(0.197, 0.201, 0.003),
        ],
        7,
      )
      b.flow(metal, [arm(0.124, -0.224, 0.054), arm(0.27, -0.169, 0.056), arm(0.365, -0.041, 0.002)], 7)
      if (ornate || v === 2) jewel(b, s * 0.27, s * 0.097, tip + 0.014, 0.063, gem, edge)
    } else b.flow(trim, [arm(0.05, -0.22, 0.04), arm(0.174, 0.012, 0.003)], 6)
  }
  b.flow(
    edge,
    [
      [0.04, -r * 0.62, tip - 0.132, 0.009],
      [0.045, -r * 0.92, tip - 0.04, 0.023],
      [0.02, -r * 0.38, tip + r * 0.92, 0.001],
    ],
    5,
  )
  if (wand || v === 3)
    b.flow(
      base,
      [
        [0, 0, 0.097, 0.046],
        [0.066, 0, 0.32, 0.034],
        [0.127, 0, 0.47, 0.002],
      ],
      6,
    )
}

function heavyWeapon(b, form, style) {
  const { metal, trim, gem, base, edge, cut } = style
  const tip = 1.017 * cut
  shaft(b, -0.39, tip, 0.064, style)
  if (form === 'axe') {
    // A single broad crescent plate and a narrow balance pick.
    b.flow(
      metal,
      [
        [0.01, 0, tip, 0.085, 0.121],
        [0.258, 0, tip, 0.091, 0.157],
        [0.49, 0, tip - 0.056, 0.074, 0.364],
        [0.593, 0, tip - 0.068, 0.018, 0.335],
      ],
      8,
    )
    b.flow(
      edge,
      [
        [0.452, 0, tip - 0.56, 0.002],
        [0.602, 0, tip - 0.319, 0.053],
        [0.66, 0, tip, 0.061],
        [0.61, 0, tip + 0.212, 0.04],
        [0.54, 0, tip + 0.391, 0.002],
      ],
      6,
    )
    b.flow(
      trim,
      [
        [0.333, -0.078, tip - 0.172, 0.009],
        [0.444, -0.081, tip - 0.087, 0.026],
        [0.48, -0.069, tip + 0.223, 0.003],
      ],
      5,
    )
    b.flow(
      edge,
      [
        [-0.07, 0, tip, 0.11],
        [-0.231, 0, tip + 0.043, 0.077],
        [-0.415, 0, tip + 0.036, 0.002],
      ],
      7,
    )
  } else {
    b.flow(
      metal,
      [
        [-0.413, 0, tip, 0.24],
        [0, 0, tip, 0.17],
        [0.413, 0, tip, 0.24],
      ],
      8,
    )
    for (const s of sides) {
      b.flow(
        trim,
        [
          [s * 0.347, 0, tip, 0.246],
          [s * 0.4, 0, tip, 0.296],
          [s * 0.47, 0, tip, 0.275],
        ],
        8,
      )
      b.flow(
        edge,
        [
          [s * 0.462, 0, tip, 0.257],
          [s * 0.542, 0, tip, 0.241],
        ],
        8,
      )
    }
  }
  b.flow(
    base,
    [
      [0, 0, tip - 0.166, 0.105],
      [0, 0, tip, 0.235],
      [0, 0, tip + 0.166, 0.104],
    ],
    6,
  )
  b.flow(
    trim,
    [
      [0, 0, tip + 0.162, 0.124],
      [0, 0, tip + 0.258, 0.012],
    ],
    7,
  )
  jewel(b, 0, -0.18, tip, 0.105, gem, edge)
}

function sword(b, form, style) {
  const { metal, trim, gem, edge, variant: v, ornate, cut } = style
  const foil = form === 'gale'
  const length = (foil ? 0.863 : 1.088) * cut
  const w = foil ? 0.076 : 0.137
  shaft(b, -0.405, 0.102, 0.054, style)
  // A diamond section running into a single tapered point.
  b.flow(
    metal,
    [
      [0, 0, 0.073, w * 0.71, 0.039],
      [0, 0, 0.222, w, 0.054],
      [0, 0, 0.36, w * 0.81, 0.043],
      [0, 0, length - 0.053, w * 0.63, 0.028],
      [0, 0, length + 0.171, 0.002, 0.002],
    ],
    4,
  )
  for (const s of sides) {
    b.flow(
      edge,
      [
        [s * w * 0.98, 0, 0.205, 0.018],
        [s * w * 0.77, 0, 0.385, 0.026],
        [s * w * 0.62, 0, length - 0.055, 0.019],
        [0, 0, length + 0.18, 0.001],
      ],
      5,
    )
    b.flow(
      trim,
      [
        [0, 0, 0.108, 0.076],
        [s * 0.144, 0, 0.123, 0.05],
        [s * 0.264, 0, foil ? 0.049 : 0.189, 0.038],
        [s * 0.32, 0, foil ? -0.102 : 0.252, 0.002],
      ],
      7,
    )
    if (v === 2 || ornate)
      b.flow(
        trim,
        [
          [s * 0.158, 0, 0.122, 0.032],
          [s * 0.205, 0, 0.271, 0.002],
        ],
        5,
      )
    if (ornate || v === 1)
      b.flow(
        gem,
        [
          [0, s * 0.049, 0.223, 0.017],
          [0, s * 0.038, 0.468, 0.012],
          [0, s * 0.027, length - 0.084, 0.001],
        ],
        5,
      )
  }
  if (foil)
    b.flow(
      trim,
      [
        [0.263, 0, 0.051, 0.037],
        [0.23, 0, -0.176, 0.026],
        [0.134, 0, -0.333, 0.021],
        [0, 0, -0.396, 0.032],
      ],
      6,
    )
  b.flow(
    trim,
    [
      [0, 0, 0.033, 0.101],
      [0, 0, 0.166, 0.108],
      [0, 0, 0.28, 0.002],
    ],
    7,
  )
  jewel(b, 0, -0.084, 0.145, 0.072, gem, edge)
}

function weapon(b, it, kind) {
  const form = it.weapon || forms[kind][it.form || 0]
  const style = gearStyle(it, kind)
  if (kind === 'ranger') bow(b, form, style)
  else if (kind === 'reaver') crescent(b, form, style)
  else if (kind === 'arcanist') focus(b, form, style)
  else if (form === 'axe' || form === 'maul') heavyWeapon(b, form, style)
  else sword(b, form, style)
}

function torso(b, kind, gear) {
  const coat = gearStyle(gear[1], kind)
  const belt = gearStyle(gear[7], kind)
  const neck = gearStyle(gear[9], kind)
  const idol = gearStyle(gear[11], kind)
  const quiver = kind === 'ranger' && gearStyle(gear[4], kind)
  const cloak=gearStyle(gear[12],kind)
  if(cloak) cloakCollar(b,cloak)
  if (coat) {
    const { metal, base, trim, gem, cut, ornate, variant: v, edge } = coat
    // Fit the ribs of the coat to the tunic. Its upper edge disappears
    // under the chosen collar, and the separate belt sits over the hem.
    b.loft(
      base,
      [
        [0.568, 0.291, 0.212],
        [0.598, 0.326, 0.23, 0, 0, trim],
        [0.628, 0.329, 0.233],
        [0.684, 0.325, 0.23],
        [0.715, 0.339, 0.234, 0, 0, metal],
        [0.878, 0.385, 0.254, 0, 0, metal],
        [0.966, 0.39, 0.249, 0, 0, metal],
        [1.032, 0.356, 0.228, 0, 0, base],
      ],
      16,
    )
    if (kind === 'arcanist') {
      for (const d of sides) {
        // Long curved lapels frame the amulet and carry a star field.
        b.flow(
          base,
          [
            [d * 0.268, 1.016, 0.169, 0.079, 0.043],
            [d * 0.209, 0.819, 0.211, 0.076, 0.038],
            [d * 0.12, 0.548, 0.228, 0.082, 0.035],
            [d * 0.079, 0.428, 0.233, 0.008],
          ],
          8,
        )
        b.flow(
          trim,
          [
            [d * 0.201, 1.012, 0.198, 0.017],
            [d * 0.153, 0.808, 0.248, 0.013],
            [d * 0.066, 0.514, 0.248, 0.008],
          ],
          5,
        )
        star(b, d * 0.211, 0.817, 0.25, 0.054, trim, 4)
        star(b, d * 0.143, 0.616, 0.268, 0.041, trim, 4)
      }
    } else if (kind === 'ranger') {
      // The baldric lies against the curved ribcage from hip to shoulder.
      b.flow(
        base,
        [
          [-0.306, 0.604, 0.074, 0.052, 0.031],
          [-0.183, 0.686, 0.203, 0.051, 0.031],
          [0, 0.806, 0.254, 0.052, 0.03],
          [0.178, 0.904, 0.229, 0.056, 0.031],
          [0.304, 1.02, 0.151, 0.054, 0.032],
        ],
        8,
      )
      for (const i of sides) {
        b.flow(
          trim,
          [
            [-0.23, 0.652 + i * 0.049, 0.181, 0.008],
            [-0.106, 0.735 + i * 0.049, 0.252, 0.009],
            [0.07, 0.846 + i * 0.048, 0.263, 0.008],
          ],
          5,
        )
        b.flow(
          trim,
          [
            [-0.017 + i * 0.063, 0.849 + i * 0.04, 0.273, 0.018],
            [0.029 + i * 0.063, 0.769 + i * 0.04, 0.277, 0.015],
          ],
          5,
        )
      }
      for (let i = 0; i < 3; i++) {
        const x = -0.266 + 0.059 * i
        b.flow(
          trim,
          [
            [x, 0.86 + 0.034 * i, 0.185 + 0.024 * i, 0.003],
            [x - 0.008, 0.892 + 0.035 * i, 0.189 + 0.024 * i, 0.024, 0.009],
            [x + 0.013, 0.946 + 0.03 * i, 0.183 + 0.024 * i, 0.001],
          ],
          5,
        )
      }
    } else {
      const bone = kind === 'reaver'
      for (const d of sides) {
        for (let j = 0; j < (bone ? 3 : 2); j++) {
          const y = 0.954 - j * (bone ? 0.086 : 0.115)
          // Jointed chevrons on the breastplate or slanting bone ribs.
          b.flow(
            j === 0 || bone ? trim : base,
            [
              [d * 0.352, y, 0.109, 0.017],
              [d * 0.231, y - 0.037, 0.202, 0.03, 0.015],
              [d * 0.112, y - 0.057 - 0.009 * v, 0.245, 0.026, 0.019],
              [d * (bone ? 0.043 : 0.002), y - 0.116, 0.254, 0.006],
            ],
            6,
          )
        }
      }
    }
    if (gear[1].relic === 'thorns' || ornate) {
      for (const d of sides)
        b.flow(
          gem,
          [
            [d * 0.256, 0.902, 0.171, 0.045],
            [d * 0.28, 0.961, 0.183, 0.036],
            [d * 0.338, 1.029, 0.215, 0.002],
          ],
          6,
        )
    }
    if (kind === 'vanguard') star(b, 0, 0.785, 0.272, 0.114, trim)
    jewel(b, 0, 0.783, 0.286, 0.051 * cut, gem, edge)
  }
  if (belt) {
    const { metal, base, trim, gem, edge, cut, variant: v } = belt
    b.loft(
      base,
      [
        [0.505, 0.331, 0.262],
        [0.527, 0.352, 0.272],
        [0.551, 0.358, 0.275, 0, 0, metal],
        [0.625, 0.35, 0.274, 0, 0, metal],
        [0.642, 0.347, 0.271, 0, 0, base],
        [0.663, 0.336, 0.26],
      ],
      14,
    )
    for (const s of sides)
      b.flow(
        trim,
        [
          [0.195 * s, 0.505, 0.227, 0.023],
          [0.204 * s, 0.666, 0.216, 0.022],
        ],
        6,
      )
    b(0, 0.583, 0.283, v === 1 ? 0.155 : 0.23 * cut, 0.139, 0.068, trim, 0, 0, v === 1 ? diamond : 0)
    jewel(b, 0, 0.584, 0.321, 0.05, gem, edge)
    if (v === 2 || kind === 'ranger') {
      b.loft(
        base,
        [
          [0.401, 0.051, 0.021, 0.292, 0.185],
          [0.453, 0.086, 0.076, 0.288, 0.19],
          [0.564, 0.092, 0.071, 0.286, 0.185],
          [0.619, 0.085, 0.062, 0.28, 0.18, metal],
        ],
        8,
      )
      jewel(b, 0.287, 0.542, 0.264, 0.026, trim, edge)
    }
  }
  if (neck) {
    const { trim, gem, metal, edge, cut, variant: v } = neck
    const bell = gear[9].relic === 'undertow'
    for (const s of sides)
      b.flow(
        trim,
        [
          [s * 0.289, 1.117, 0.21, 0.015],
          [s * 0.191, 1.043, 0.348, 0.016],
          [s * 0.081, 0.971, 0.381, 0.015],
          [0, 0.958, 0.382, 0.014],
        ],
        6,
      )
    if (bell) {
      b.loft(
        metal,
        [
          [0.816, 0.105, 0.076, 0, 0.379, trim],
          [0.851, 0.113, 0.081, 0, 0.379, trim],
          [0.893, 0.069, 0.059, 0, 0.379],
          [0.974, 0.058, 0.055, 0, 0.379],
          [0.996, 0.011, 0.01, 0, 0.379],
        ],
        10,
      )
      jewel(b, 0, 0.797, 0.379, 0.039, gem, edge)
    } else {
      b.flow(
        metal,
        [
          [0, 0.949, 0.345, 0.108 * cut],
          [0, 0.949, 0.409, 0.09 * cut],
        ],
        10,
      )
      star(b, 0, 0.949, 0.414, 0.114, trim, v === 1 ? 4 : 8)
    }
    jewel(b, 0, bell ? 0.917 : 0.949, bell ? 0.441 : 0.438, 0.053, gem, edge)
  }
  if (idol) {
    const { base, trim, metal, gem, cut, variant: v } = idol
    const x = quiver ? -0.192 : 0
    // The reliquary hangs outside the cloak. A clasp also reads in front view.
    b(x, 0.91, -0.459, 0.281, 0.451, 0.314, base)
    b(x, 0.84, -0.61, 0.365 * cut, 0.365, 0.12, metal, 0, 0, diamond)
    b(x, 0.84, -0.68, 0.256, 0.254, 0.067, trim, 0, 0, diamond)
    b(x, 0.84, -0.739, 0.169, 0.172, 0.092, gem, 0, 0, v % 2 ? diamond : 0)
    for (const s of sides)
      b(x + s * 0.131, 1.134, -0.57, 0.084, 0.209 + 0.042 * v, 0.111, trim, 0, 0, -s * 0.42)
    b(-0.286, 1.088, 0.361, 0.122, 0.119, 0.069, gem, 0, 0, diamond)
  }
  if (quiver) {
    const { base, trim, metal, gem, variant: v } = quiver
    b(0.195, 0.873, -0.516, 0.303, 0.776, 0.283, base, 0, 0, -0.29)
    for (const d of sides)
      b(0.195 + d * 0.093, 0.873 + d * 0.307, -0.515, 0.32, 0.089, 0.304, trim, 0, 0, -0.29)
    for (let j = -1; j <= 1; j++) {
      const x = 0.411 + j * 0.095
      const h = 1.61 - Math.abs(j) * 0.079 + v * 0.027
      b(x, (1.17 + h) / 2, -0.529, 0.047, h - 1.111, 0.051, metal, 0, 0, -0.33)
      b(x + 0.077, h, -0.529, 0.076, 0.176, 0.13, j ? trim : gem, 0, 0, -0.33)
    }
  }
}

function boot(b, side, { base, metal, trim, gem, edge, variant: v, cut, ornate }) {
  const toe = 0.218 * cut
  const leather = 0x241829
  b.loft(
    leather,
    [
      [-0.569, 0.134, toe * 0.94, 0, 0.074],
      [-0.55, 0.151, toe, 0, 0.077],
      [-0.509, 0.155, toe, 0, 0.077, base],
      [-0.472, 0.152, toe * 0.97, 0, 0.07, base],
      [-0.389, 0.138, 0.155, 0, 0.027, base],
      [-0.32, 0.139, 0.153, 0, 0.015, base],
    ],
    12,
  )
  // Rolled cuff, articulated sabaton and a single socket at the instep.
  b.loft(
    metal,
    [
      [-0.477, 0.106, 0.096, 0, 0.154, trim],
      [-0.377, 0.15, 0.163, 0, 0.023],
      [-0.317, 0.154, 0.161, 0, 0.014],
      [-0.286, 0.175, 0.189, 0, 0.014, trim],
      [-0.259, 0.166, 0.181, 0, 0.014, trim],
    ],
    10,
  )
  b.loft(
    metal,
    [
      [-0.518, 0.126, 0.093 * cut, 0, 0.197],
      [-0.476, 0.134, 0.106 * cut, 0, 0.199],
      [-0.427, 0.095, 0.079 * cut, 0, 0.175],
      [-0.414, 0.071, 0.056 * cut, 0, 0.164, edge],
    ],
    10,
  )
  jewel(b, 0, -0.362, 0.189, 0.042, gem, edge)
  if (ornate || v === 2)
    b.flow(
      trim,
      [
        [side * 0.119, -0.343, 0.01, 0.043],
        [side * 0.157, -0.317, -0.088, 0.047],
        [side * 0.191, -0.186, -0.196, 0.002],
      ],
      6,
    )
}

function offhand(b, kind, { metal, base, trim, gem, edge, variant: v, cut, ornate }) {
  if (kind === 'ranger') {
    b(0.152, -0.416, 0.194, 0.104, 0.199, 0.292, metal, 0, -0.22)
    b(0.152, -0.405, 0.339, 0.084, 0.11, 0.068, trim, 0, 0, diamond)
    return
  }
  if (kind === 'arcanist') {
    b(0.144, -0.385, 0.333, 0.401, 0.52, 0.123, edge)
    for (const s of sides) b(0.155, -0.385, 0.333 + s * 0.081, 0.45, 0.57, 0.056, base)
    b(0.357, -0.385, 0.338, 0.084, 0.572, 0.22, metal)
    for (const s of sides) b(0.155, -0.385 + s * 0.218, 0.452, 0.455, 0.052, 0.035, trim)
    b(0.132, -0.385, 0.461, 0.197 * cut, 0.197, 0.061, trim, 0, 0, diamond)
    b(0.132, -0.385, 0.509, 0.127, 0.13, 0.048, gem, 0, 0, diamond)
    b(0.247, -0.724, 0.307, 0.063, 0.186, 0.035, gem)
    return
  }
  const bone = kind === 'reaver'
  const x = 0.17
  const w = 0.291 * cut
  if (bone) {
    b.loft(
      base,
      [
        [-0.681, 0.106, 0.061, x, 0.317],
        [-0.574, w * 0.78, 0.082, x, 0.301],
        [-0.295, w, 0.108, x, 0.314],
        [-0.127, w, 0.074, x, 0.304],
        [-0.042, 0.123, 0.046, x, 0.293],
      ],
      10,
    )
    for (let j = -1; j <= 1; j++) {
      b.flow(
        metal,
        [
          [x + j * 0.131, -0.045 - Math.abs(j) * 0.126, 0.353, 0.055],
          [x + j * 0.17, -0.245, 0.388, 0.073],
          [x + j * 0.154, -0.538, 0.391, 0.061],
        ],
        7,
      )
      b.flow(
        edge,
        [
          [x + j * 0.154, -0.51, 0.391, 0.064],
          [x + j * 0.17, -0.616, 0.418, 0.047],
          [x + j * 0.208, -0.809 + Math.abs(j) * 0.077, 0.488, 0.001],
        ],
        6,
      )
    }
  } else {
    // Draw a heraldic kite with a crowned rim and continuous rolled edge.
    b.loft(
      metal,
      [
        [-0.756, 0.004, 0.004, x, 0.371],
        [-0.631, w * 0.56, 0.058, x, 0.358],
        [-0.401, w * 0.903, 0.094, x, 0.342],
        [-0.151, w, 0.087, x, 0.331],
        [-0.096, w * 0.92, 0.067, x, 0.324],
        [-0.065, w * 0.507, 0.064, x, 0.322],
        [-0.011, 0.013, 0.009, x, 0.315],
      ],
      12,
    )
    for (const s of sides) {
      b.flow(
        trim,
        [
          [x, -0.756, 0.371, 0.019],
          [x + s * 0.56 * w, -0.631, 0.358, 0.023],
          [x + s * 0.903 * w, -0.401, 0.342, 0.024],
          [x + s * w, -0.151, 0.331, 0.023],
          [x + s * 0.92 * w, -0.096, 0.324, 0.023],
          [x + s * 0.507 * w, -0.065, 0.322, 0.019],
          [x, -0.012, 0.315, 0.022],
        ],
        6,
      )
      if (ornate || v === 3)
        b.flow(
          base,
          [
            [x + s * 0.719 * w, -0.168, 0.391, 0.018],
            [x + s * 0.607 * w, -0.375, 0.408, 0.024],
            [x + s * 0.21 * w, -0.619, 0.411, 0.002],
          ],
          6,
        )
    }
  }
  const z = bone ? 0.475 : 0.438
  b.flow(
    trim,
    [
      [x, -0.354, z - 0.055, 0.13],
      [x, -0.354, z + 0.004, 0.144],
    ],
    12,
  )
  b.flow(
    base,
    [
      [x, -0.354, z, 0.124],
      [x, -0.354, z + 0.023, 0.122],
    ],
    12,
  )
  star(b, x, -0.354, z + 0.035, 0.163, trim)
  jewel(b, x, -0.354, z + 0.056, 0.057, gem, edge)
}

function arm(b, side, kind, gear) {
  const shoulder = gearStyle(gear[8], kind)
  const glove = gearStyle(gear[6], kind)
  const ring = gearStyle(gear[side < 0 ? 2 : 10], kind)
  const cuff=gearStyle(gear[13],kind)
  if(cuff) bracer(b,side,cuff)
  if (shoulder) {
    const { metal, base, trim, gem, edge, variant: v, ornate, cut } = shoulder
    const x = side * 0.057
    const w = 0.21 * cut
    // Curved plates are modeled in the arm's pivot space, including
    // the enamel emblem and any spikes or feathers projecting from it.
    b.loft(
      base,
      [
        [-0.14, w * 0.9, 0.176, x * 0.6],
        [-0.11, w, 0.213, x, 0, trim],
        [-0.058, w * 1.04, 0.219, x],
        [0.042, w * 1.06, 0.223, x],
        [0.119, w * 0.92, 0.197, x * 0.9],
        [0.155, w * 0.61, 0.124, x * 0.81],
      ],
      12,
    )
    b.loft(
      metal,
      [
        [-0.029, w * 1.19, 0.249, x, 0, trim],
        [0.01, w * 1.17, 0.25, x, 0, trim],
        [0.073, w * 1.11, 0.238, x],
        [0.136, w * 0.93, 0.196, x * 0.9],
        [0.179, w * 0.54, 0.114, x * 0.8],
        [0.189, w * 0.25, 0.061, x * 0.71, 0, edge],
      ],
      12,
    )
    star(b, x, 0.038, 0.251, 0.103, trim, kind === 'vanguard' ? 8 : 4)
    jewel(b, x, 0.038, 0.274, 0.039, gem, edge)
    if (kind === 'reaver' || v === 1 || ornate) {
      for (const j of sides)
        b.flow(
          j === 1 ? metal : trim,
          [
            [side * 0.166, 0.085, 0.085 * j, 0.062],
            [side * 0.227, 0.193, 0.114 * j, 0.047],
            [side * 0.305, 0.273, 0.184 * j, 0.001],
          ],
          6,
        )
    }
  }
  if (glove) {
    const { metal, base, trim, gem, edge, cut, ornate, variant: v } = glove
    b.loft(
      base,
      [
        [-0.577, 0.091, 0.113, 0, 0.101],
        [-0.546, 0.14, 0.149, 0, 0.09, trim],
        [-0.513, 0.161, 0.177, 0, 0.082],
        [-0.429, 0.162, 0.17, 0, 0.076],
        [-0.362, 0.134, 0.159, 0, 0.049, metal],
        [-0.316, 0.142, 0.146, 0, 0.026, metal],
      ],
      10,
    )
    b.loft(
      metal,
      [
        [-0.544, 0.072, 0.122, side * 0.062, 0.115],
        [-0.483, 0.13, 0.163, side * 0.061, 0.1],
        [-0.379, 0.104, 0.139, side * 0.048, 0.064],
      ],
      9,
    )
    jewel(b, side * 0.187, -0.444, 0.101, 0.045 * cut, gem, edge)
    if (v === 1 || v === 3)
      for (const j of sides)
        b.flow(
          trim,
          [
            [j * 0.074, -0.411, 0.231, 0.034],
            [j * 0.073, -0.493, 0.264, 0.027],
          ],
          6,
        )
    if (kind === 'reaver' || ornate)
      for (const j of sides)
        b.flow(
          trim,
          [
            [j * 0.061, -0.486, 0.23, 0.031],
            [j * 0.067, -0.565, 0.246, 0.026],
            [j * 0.073, -0.617, 0.272, 0.001],
          ],
          5,
        )
  }
  if (ring) {
    const { trim, metal, gem, edge, cut, variant: v } = ring
    b.loft(
      trim,
      [
        [-0.288 - 0.052 * cut, 0.152, 0.164, 0, 0.023],
        [-0.307, 0.164, 0.178, 0, 0.025, metal],
        [-0.265, 0.164, 0.178, 0, 0.025, metal],
        [-0.288 + 0.052 * cut, 0.153, 0.171, 0, 0.023],
      ],
      10,
    )
    jewel(b, side * 0.161, -0.288, 0.035, v === 1 ? 0.051 : 0.063, gem, edge)
    b(0, -0.288, 0.207, v === 2 ? 0.148 : 0.108, 0.104, 0.039, trim, 0, 0, v === 2 ? 0 : diamond)
    jewel(b, 0, -0.288, 0.231, 0.046, gem, edge)
  }
  const guard = side === 1 && gearStyle(gear[4], kind)
  if (guard) offhand(b, kind, guard)
}

export function wardrobe(b, part, side, look, gear) {
  const { kind } = look
  if (part === 'torso') torso(b, kind, gear)
  else if (part === 'arm') arm(b, side, kind, gear)
  else if (part === 'leg') {
    const boots = gearStyle(gear[3], kind)
    if (boots) boot(b, side, boots)
    const plates=gearStyle(gear[14],kind)
    if(plates) legPlates(b,side,plates)
  } else if (part === 'weapon' && gear[0] && !gear[0].empty) weapon(b, gear[0], kind)
}

// The collar sits outside the coat but leaves the central pendant exposed.
function cloakCollar(b,{base,metal,trim,gem,edge,variant,cut,ornate}) {
  for(const s of sides){
    const lapel = [[s*.34,1.08,-.22,.082],[s*.355,1.15,.005,.106],[s*.304,1.106,.208,.094],[s*.214,1.025,.327,.061],[s*.156,.963,.345,.006]]
    b.flow(base,lapel,9)
    b.flow(metal,lapel.map(([x,y,z,r])=>[x,y+.023,z+.025,r*.86*cut]),9)
    b.flow(trim,lapel.map(([x,y,z,r])=>[x+s*.021,y-.008,z+r*.92,.015]),6)
    const x=s*.255
    jewel(b,x,1.065,.352,variant===1?.081:.066,trim,edge)
    jewel(b,x,1.064,.386,.043*cut,gem,edge)
    if(ornate)b.flow(trim,[[x,1.035,.355,.015],[s*.299,.94,.325,.016],[s*.257,.854,.302,.004]],6)
  }
}
// Tapered guards occupy the gap between the glove and shoulder plate.
function bracer(b,s,{base,metal,trim,edge,gem,cut,variant,ornate}){
  const top=variant===1?-.089:-.127
  b.loft(base,[[-.267,.154,.164,0,.026],[-.242,.17,.179,0,.021,trim],[-.221,.169,.18,0,.021,metal],[top-.021,.183,.18,0,.009,metal],[top,.187,.18,0,.006,trim]],10)
  const tip=s*.153
  b.flow(metal,[[tip,-.261,.071,.032],[tip,-.203,.079,.08*cut,.038],[tip,-.159,.088,.059,.04],[s*.174,top+.012,.091,.004]],7)
  b.flow(trim,[[s*.146,-.229,.127,.005],[s*.108,-.193,.171,.016],[0,-.176,.203,.018],[-s*.114,-.142,.149,.005]],6)
  jewel(b,0,-.188,.211,.044*cut,gem,edge)
  if(ornate) jewel(b,s*.199,-.188,.082,.044,gem,edge)
}
// Each articulated leg has its own overlapping thigh and knee plates.
function legPlates(b,s,{base,metal,trim,edge,gem,cut,variant,ornate}){
  const x=.024*s
  b.loft(base,[[-.296,.139,.148,x,.018],[-.226,.153,.164,x,.012],[-.095,.158,.165,x,0,metal],[-.055,.164,.169,x,0,trim]],10)
  for(const j of [0,1]){
    const y=-.26+j*.103, w=(.132+.012*j)*cut
    b.loft(metal,[[y-.038,.025,.012,x,.206,trim],[y,w,.048,x,.18,trim],[y+.02,w,.05,x,.179,metal],[y+.094,w*.9,.038,x,.16],[y+.121,w*.57,.018,x,.15,edge]],8)
  }
  b.flow(trim,[[s*.184,-.084,.005,.016],[s*.192,-.18,.032,.022],[s*.158,-.273,.081,.005]],6)
  jewel(b,x,-.207,.238,(variant===2?.065:.05)*cut,ornate?gem:trim,edge)
}
