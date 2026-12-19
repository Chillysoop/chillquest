import assert from 'node:assert/strict'
import './src/game.js'
import { callings, forms } from './src/callings.js'
import { blank, positions, rollItem, dress, suits } from './src/equipment.js'
import { relics, stamp } from './src/loot.js'
import { bosses } from './src/bosses.js'
import { gearStyle, wardrobe } from './src/avatar-gear.js'
import { avatarHead } from './src/avatar-head.js'
import { baseBody, mantle } from './src/avatar-body.js'
import { identities, indices, lookOf, options, styles } from './src/appearance.js'
import { sculpt } from './src/figure-mesh.js'
import { createHash } from 'node:crypto'

const bones = [
  ['torso', 0],
  ['arm', -1],
  ['arm', 1],
  ['leg', -1],
  ['leg', 1],
  ['weapon', 0],
]
const empty = () => positions.map((_, i) => blank(i))
const look = {
  skin: 0xffc878,
  eyes: 0x80f8f4,
  hairColor: 0x984533,
  head: 0,
  markings: 0,
  hair: 0,
  accessory: 0,
  accent: 0xffd465,
  cloth: 0x4490dc,
  body: 0,
  legs: 0,
  identity: 0,
}
function render(gear, kind, includeHead = false) {
  const batches = {}
  const appearance = { ...look, kind }
  const record = (bone, paint) => {
    const b = sculpt()
    paint(b)
    const { xyz, rgb, faces } = b.data
    if (!xyz.length) return
    assert(
      xyz.every((v) => Number.isFinite(v) && Math.abs(v) < 3),
      'Out of bounds ' + kind + ' ' + bone,
    )
    assert.equal(xyz.length, rgb.length)
    assert(rgb.every((v) => v >= 0 && v <= 1))
    assert(faces.every((i) => Number.isInteger(i) && i >= 0 && i < xyz.length / 3))
    const digest = (a) =>
      createHash('sha256')
        .update(Buffer.from(Float32Array.from(a).buffer))
        .digest('hex')
    batches[bone] = { shape: digest(xyz), paint: digest(rgb), triangles: faces.length / 3 }
  }
  for (const [part, side] of bones) record(part + side, (b) => wardrobe(b, part, side, appearance, gear))
  if (includeHead) record('head', (b) => avatarHead(b, appearance, gearStyle(gear[5], kind)))
  return batches
}

let items = 0,
  weapons = 0,
  named = 0,
  sets = 0,
  signatures = 0
for (const kind of callings) {
  const campaign = { archetype: kind, seq: 0, area: 4 }
  const roll = (slot, q = 3) => rollItem(campaign, slot, q, q * 3 + 1, false, 0.45321)
  assert.deepEqual(render(empty(), kind), {})
  const silhouettes = new Set()
  for (const weapon of forms[kind]) {
    const gear = empty()
    gear[0] = { ...roll(0), weapon }
    const mesh = render(gear, kind).weapon0
    assert(mesh.triangles >= 50)
    silhouettes.add(mesh.shape)
    weapons++
  }
  assert.equal(silhouettes.size, forms[kind].length)
  for (const quality of [0, 1, 2, 3, 4]) {
    const gear = empty().map((_, i) => roll(i, quality))
    const snapshot = JSON.stringify(gear)
    const full = render(gear, kind, true)
    assert.deepEqual(full, render(JSON.parse(snapshot), kind, true))
    assert.equal(JSON.stringify(gear), snapshot)
    for (const [i, it] of gear.entries()) {
      const style = gearStyle(it, kind)
      assert([0, 1, 2, 3].includes(style.variant))
      const removed = gear.with(i, blank(i))
      assert.notDeepEqual(full, render(removed, kind, true), kind + ' missing slot ' + i)
      assert.notDeepEqual(style, gearStyle(roll(i, quality), kind))
      if (i === 2 || i === 10) {
        const isolated = empty()
        isolated[i] = it
        assert.deepEqual(Object.keys(render(isolated, kind)), [i === 2 ? 'arm-1' : 'arm1'])
      }
      items++
    }
  }
  for (const [key, [, slot, , , requires]] of Object.entries(relics)) {
    if (requires && requires !== kind) continue
    const gear = empty()
    gear[slot] = roll(slot)
    const before = render(gear, kind, true)
    stamp(gear[slot], key)
    assert.notDeepEqual(render(gear, kind, true), before, key)
    named++
  }
  for (const [key, suit] of Object.entries(suits)) {
    const gear = empty()
    for (const slot of suit.slots) gear[slot] = dress(roll(slot), key)
    const palettes = suit.slots.map((slot) => gearStyle(gear[slot], kind).base)
    assert.equal(new Set(palettes).size, 1)
    render(gear, kind, true)
    sets++
  }
  for (const [bossKey, { pool }] of Object.entries(bosses)) {
    for (const { name, slot, trait } of pool) {
      const gear = empty()
      gear[slot] = Object.assign(roll(slot), { name, bossKey, bossTrait: trait })
      assert(gearStyle(gear[slot], kind).ornate)
      render(gear, kind, true)
      signatures++
    }
  }
}
console.log('PASS wardrobe', { items, weapons, named, sets, signatures })

// Check the final buffers sent to Three.js, including normals computed
// after indexing. Compare positions alone so dye changes cannot pass as
// different hairstyles, accessories or garment cuts.
function geometryKey(batch, label, head = false) {
  const mesh = batch.geometry()
  const { position, normal } = mesh.attributes
  assert(position.count > 0 && position.count === normal.count, label)
  assert(position.array.every(Number.isFinite), label + ' invalid vertices')
  assert(normal.array.every(Number.isFinite), label + ' invalid normals')
  mesh.computeBoundingBox()
  const { min, max } = mesh.boundingBox
  assert(min.x > -1.4 && max.x < 1.4 && min.z > -1.4 && max.z < 1.4, label + ' width or depth')
  assert(head ? min.y > 0.6 && max.y < 3 : min.y > -0.7 && max.y < 1.4, label + ' height')
  assert(
    mesh.index.array.every((i) => i < position.count),
    label + ' invalid index',
  )
  const hash = createHash('sha256').update(position.array).digest('hex')
  mesh.dispose()
  return hash
}

let heads = 0,
  outfits = 0,
  helms = 0
const portraits = new Set()
const emblems = new Set()
for (const kind of callings) {
  for (const identity of identities.keys()) {
    const owner = { archetype: kind, appearance: { identity } }
    const preset = indices(kind, owner)
    const look = lookOf(owner)
    const label = kind + ' ' + identities[identity]
    for (let strip = 0; strip < 4; strip++) {
      const cloth = sculpt()
      mantle(cloth, strip, look)
      const mesh = geometryKey(cloth, label + ' cloak panel ' + strip)
      if (strip === 1) emblems.add(mesh)
    }
    for (const [key, i] of Object.entries(preset)) assert(options[key][i] !== undefined, label + ' ' + key)
    const haircuts = new Set(),
      accessories = new Set(),
      clothing = new Set()
    for (const hair of styles.hair.keys())
      for (const accessory of styles.accessory.keys()) {
        const b = sculpt()
        // Keep the two axes through the portrait preset unhelmeted and
        // otherwise identical, then exercise mixed choices and helmets.
        const axis = hair === preset.hair || accessory === preset.accessory
        const overrides = axis
          ? {}
          : {
              head: (hair + accessory) % styles.head.length,
              markings: (hair + 2 * accessory) % styles.markings.length,
            }
        const helmet =
          !axis && (hair + accessory) % 4 === 0
            ? gearStyle({ id: heads + 1, slot: 5, quality: 3 }, kind)
            : null
        if (helmet) helms++
        avatarHead(b, { ...look, ...overrides, hair, accessory }, helmet)
        const shape = geometryKey(b, label + ' hair ' + hair + ' accessory ' + accessory, true)
        if (hair === preset.hair) accessories.add(shape)
        if (accessory === preset.accessory) haircuts.add(shape)
        if (hair === preset.hair && accessory === preset.accessory) portraits.add(shape)
        heads++
      }
    assert.equal(haircuts.size, styles.hair.length, label + ' hairstyles')
    assert.equal(accessories.size, styles.accessory.length, label + ' accessories')
    for (const body of styles.body.keys())
      for (const legs of styles.legs.keys()) {
        const b = sculpt()
        const outfit = { ...look, body, legs }
        for (const [part, side] of bones) if (part !== 'weapon') baseBody(b, part, side, outfit)
        clothing.add(geometryKey(b, label + ' body ' + body + ' legs ' + legs))
        outfits++
      }
    assert.equal(clothing.size, styles.body.length * styles.legs.length, label + ' outfits')
  }
}
assert.equal(portraits.size, 12)
assert.equal(emblems.size, callings.length)
assert.equal(heads, 504)
assert.equal(outfits, 192)
assert(helms > 0)
console.log('PASS sculpted heroes', { portraits: portraits.size, heads, helms, outfits })
