import assert from 'node:assert/strict'
import * as T from 'three'
import { wardrobe, gearStyle } from './src/avatar-gear.js'
import { forms } from './src/callings.js'
import { sculpt } from './src/figure-mesh.js'
import { timing, tension, brace } from './src/weapon-motion.js'
import { strikePose } from './src/combat-art.js'
import { blockCue } from './src/combat-feedback.js'
import { weaponBadge } from './src/weapon-badges.js'
import { gesture } from './src/gestures.js'
import { crownClimate, grovePlan } from './src/backcountry.js'
import { crownGrove } from './src/sculpted.js'
import { seeded, surface } from './src/atlas.js'
import * as G from './src/game.js'

const pair = () => [new T.Group(), new T.Group()]
const poses = new Set(),
  inks = new Set()
for (const [kind, list] of Object.entries(forms))
  for (const form of list) {
    const it = { slot: 0, id: 1, quality: 3, weapon: form, requires: kind }
    const b = sculpt()
    wardrobe(b, 'weapon', 0, { kind }, [it])
    const blade = new T.Mesh(b.geometry())
    const idle = blade.geometry.attributes.position.array.slice()
    const svg = decodeURIComponent(weaponBadge(it))
    const style = gearStyle(it, kind)
    for (const color of ['base', 'metal', 'edge', 'trim', 'gem'])
      assert(svg.includes('#' + style[color].toString(16).padStart(6, '0')))
    inks.add(svg)
    const sample = []
    for (const v of [0.37, 0.33, 0.29, 0.22, 0.14, 0.07, 0.01, 0]) {
      const o = {
        head: new T.Group(),
        body: new T.Group(),
        legs: pair(),
        arms: pair(),
        blade,
        form,
        cloth: pair(),
      }
      blade.rotation.set(0, 0, 0)
      blade.position.set(0, -0.46, 0.28)
      const u = {
        kind: 'hero',
        id: 1,
        x: 0,
        z: 0,
        hp: 15,
        max: 55,
        archetype: kind,
        stroke: 1,
        anim: v,
        facing: 0.7,
      }
      const before = JSON.stringify(u)
      strikePose(o, u, 1.7, 0)
      const t = timing(form, v, 0)
      assert(t.cut >= 0 && t.cut <= 1)
      const captured = blade.geometry.attributes.position.array.slice()
      tension(blade, t.load, t.cut)
      assert.deepEqual(blade.geometry.attributes.position.array, captured)
      if (v === 0.37 && kind === 'ranger') assert.notDeepEqual(idle, captured)
      const g = { seconds: 1.7, hero: u, enemies: [{ id: 3, x: -1, z: 1 }], gear: [it], ward: 0 }
      gesture(o, u, g, 0.02, 0.2, false, { id: 4, x: 1, z: 1 })
      assert(o.gaze > 0)
      blockCue(g, { x: 1, z: 1 })
      brace(o, u, g, false)
      assert.equal(JSON.stringify(u), before)
      for (const joint of [o.body, o.head, ...o.arms, ...o.legs, blade]) {
        joint.updateMatrix()
        assert(joint.matrix.elements.every(Number.isFinite))
        sample.push(...joint.matrix.elements)
      }
    }
    assert.deepEqual(idle, blade.geometry.attributes.position.array)
    poses.add(JSON.stringify(sample))
  }
assert.equal(poses.size, Object.values(forms).flat().length)
assert.equal(inks.size, poses.size)
for (let i = 0; i < 6; i++)
  for (const v of [0.22, 0.5, 0.89])
    for (const temp of [0, 1, 2]) {
      const scene = new T.Group(),
        moves = []
      crownGrove(scene, 1, 2, 1.72, i, v, temp, moves)
      const branch = scene.children[0].children.at(-1)
      const before = branch.rotation.z
      moves[0](1.7)
      assert.notEqual(branch.rotation.z, before)
      moves[0](0)
      assert.equal(branch.rotation.z, before)
      assert(branch.geometry.attributes.position.array.every(Number.isFinite))
      assert.equal(scene.children[0].children.length, 2)
    }
Math.random = seeded(731)
for (const k of [71, 441, 1934, 455, 744]) {
  const atlas = surface(G.fresh('vanguard', k))
  const crowns = grovePlan(atlas, (x, z) => {
    const n = Math.sin(x * 17.7 + z * 31.221) * 613.377
    return n - Math.floor(n)
  })
  assert(crowns.size > 0)
  for (const [t, kind] of crowns)
    for (const [neighbor, other] of crowns) {
      if (t !== neighbor && Math.hypot(t.x - neighbor.x, t.z - neighbor.z) < 17) assert.notEqual(kind, other)
    }
  const trees = atlas.groves.filter((t) => t.kind === 'trees')
  const check = () => trees.filter((t) => crownClimate(t.x, t.z, atlas.parts[0].seed, 0.35))
  assert.deepEqual(
    check().reverse(),
    trees
      .slice()
      .reverse()
      .filter((t) => crownClimate(t.x, t.z, atlas.parts[0].seed, 0.35)),
  )
  assert(check().length > 0 && check().length < trees.length)
}
console.log(
  'PASS',
  poses.size,
  'distinct weapon poses and illustrations, nock reset, defensive reactions, target gaze, seeded vegetation and reduced motion',
)

import { strokes } from './src/strike-ink.js'
const scene = new T.Scene(),
  ink = strokes(scene)
const cloth = scene.children[0]
for (const style of ['reap', 'chop', 'crush', 'cut', 'thrust']) {
  const stroke = { x: 0, z: 1, angle: 1, reach: 2, style }
  for (const t of [0.01, 0.26, 0.65, 0.91]) {
    const saved = JSON.stringify(stroke)
    ink.add(stroke, t, false)
    ink.flush()
    assert(cloth.visible && cloth.geometry.drawRange.count > 0)
    assert(cloth.geometry.attributes.position.array.every(Number.isFinite))
    assert.equal(JSON.stringify(stroke), saved)
  }
}
ink.flush()
assert(!cloth.visible && cloth.geometry.drawRange.count === 0)
assert.equal(scene.children.length, 1)
console.log('PASS finite strike geometry, stable reuse, empty frames and simulation isolation')

import { wayside, spring } from './src/sculpted.js'
for (let i = 0; i < 6; i++)
  for (const spent of [false, true]) {
    const root = new T.Group()
    wayside(root, 0, 0, i, 'wild' + i, spent, 0.51)
    spring(root, 0, 0, i, spent ? 1 : -1, 0.5)
    root.traverse((obj) => {
      if (obj.geometry) {
        assert(obj.geometry.attributes.position.array.every(Number.isFinite))
        assert(obj.geometry.attributes.normal.array.every(Number.isFinite))
      }
    })
  }
console.log('PASS regional props and spent states')
