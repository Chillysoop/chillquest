import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { packCampaign, unpackCampaign, loadBackup } from './src/backup.js'
import { callings, portrait } from './src/callings.js'
import { seeded } from './src/atlas.js'
import { noise, landscape, music, cue } from './src/sound.js'
import { modes } from './src/participation.js'
import { options, indices, lookOf, saveLook } from './src/appearance.js'
import { applyMark, stacks } from './src/runes.js'

Math.random = seeded(633)
const portraits = new Set()
for (const kind of callings) {
  for (let identity = 0; identity < 3; identity++) portraits.add(portrait(kind, { appearance: { identity } }))
  for (const heroName of ['Rowan', 'Ash']) {
    for (const [key, n] of Object.entries(indices(kind, { heroName })))
      assert.notEqual(options[key][n], undefined)
  }
  for (const mode of ['active', 'idle', 'chill']) {
    const g = G.fresh(kind, 36)
    assert(G.participate(g, mode, modes[mode].settings))
    g.campaignName = 'My <trail> & camp'
    g.gear[0].locked = true
    g.plans[0].name = 'Two <three>'
    for (let i = 0; i < 350; i++) G.playStep(g, 0.025)
    const raw = packCampaign(g)
    const restored = unpackCampaign(raw)
    assert(restored && restored.gear[0].locked)
    assert.deepEqual(restored.gear, JSON.parse(JSON.stringify(g.gear)))
    assert.deepEqual(restored.plans, JSON.parse(JSON.stringify(g.plans)))
    assert.equal(restored.mode, mode)
    assert.equal(restored.phase, g.phase)
    assert.equal(restored.campaignName, g.campaignName)
    assert.equal(unpackCampaign(raw.slice(0, -1)), null)
    assert.equal(unpackCampaign(raw.replace('trail', 'hill')), null)
    assert.equal(unpackCampaign(packCampaign({ ...g, gear: [] })), null)
    assert.equal(unpackCampaign(packCampaign({ ...g, heroName: '<i>unknown</i>' })), null)
  }
}
assert.equal(portraits.size, 12)
for (const heroName of ['toString', 'prototype', 'constructor', 'Céleste', 'Ashley']) {
  const a = G.fresh('reaver', 219)
  a.heroName = heroName
  const target = { hp: 10 }
  applyMark(a, target, 'bleed')
  applyMark(a, target, 'venom', 2)
  assert.equal(stacks(target, 'venom'), 2)
  a.testTarget = target
  assert.equal(unpackCampaign(packCampaign(a)).heroName, heroName)
}
assert.equal(await loadBackup({ size: 18 * 1024 * 1024 }), null)
const team = G.fresh('ranger', 372)
team.appearance = saveLook(team, 'ranger', 2, { ...indices('ranger', team), hair: 5, skin: 10 })
const fox = lookOf(team)
team.plans[0].name = 'Chill <test>'
assert.equal(G.changeClass,undefined)
const lockedClass=unpackCampaign(packCampaign(team))
assert.equal(lockedClass.archetype,'ranger')
assert.equal(lockedClass.plans[0].name,'Chill <test>')
assert.deepEqual(lookOf(lockedClass),fox)
team.level = 17
team.points = 16
team.phase = 'win'
G.advance(team)
assert.equal(G.party(team).length,1)
assert.equal(G.swapLead,undefined)
for (let i = 0; i < 215; i++) G.stash(team, G.item(team, i % 12, 2, 5))
const saved = unpackCampaign(packCampaign(team))
assert.equal(saved.heroName, team.heroName)
assert.deepEqual(lookOf(saved),fox)
assert.equal(saved.partner,undefined)
assert.equal(saved.overflow.length, team.overflow.length)
assert.deepEqual(saved.gear, JSON.parse(JSON.stringify(team.gear)))
console.log(
  'PASS 12 starting combinations, 12 portraits, named heroes, fixed class, damaged data, Chapter II, identity, 215 extra items and reload',
)
const original = Math.random
Math.random = () => {
  throw Error('Game RNG used by audio')
}
for (const kind of ['wind', 'hearth', 'cavern']) {
  const data = landscape(kind, 24000)
  assert.equal(data.length, 7 * 24000)
  assert(Math.abs(data[0]) < 0.001 && Math.abs(data.at(-1)) < 0.001)
  assert(data.every((v) => Number.isFinite(v) && Math.abs(v) < 1) && data.some((v) => Math.abs(v) > 0.01))
}
for (const k of ['pin', 'page', 'ferry', 'shift']) assert(noise(k, 44100).some((v) => Math.abs(v) > 0.01))
assert.equal(cue({ type: 'text', moored: true }), 'ferry')
const nodes = []
const audio = {
  state: 'running',
  sampleRate: 16000,
  currentTime: 10,
  createGain() {
    const gain = {
      value: 0,
      cancelScheduledValues() {},
      setValueAtTime() {},
      linearRampToValueAtTime(v) {
        this.value = v
      },
    }
    nodes.push(gain)
    return { gain, connect() {} }
  },
  createBuffer: () => ({ copyToChannel() {} }),
  createBufferSource: () => ({ connect() {}, start() {} }),
}
globalThis.document = { hidden: false }
const g = { sound: true, musicLevel: 1, enemies: [] }
music(audio, g)
assert.equal(nodes[0].value, 0.105)
assert(nodes[1].value > 0)
g.enemies = [{ namedLeader: true }]
music(audio, g)
assert.equal(nodes[0].value, 0)
assert.equal(nodes[2].value, 0.105)
g.enemies = []
audio.currentTime++
music(audio, g)
assert(nodes[2].value > 0)
audio.currentTime++
music(audio, g)
assert(nodes[2].value > 0)
audio.currentTime++
music(audio, g)
assert.equal(nodes[2].value, 0)
assert(nodes[0].value > 0)
g.ambience = false
music(audio, g, false, true)
assert.equal(nodes[1].value, 0)
assert(nodes[0].value < 0.105 && nodes[0].value > 0)
g.enemies = [{}]
music(audio,g)
assert(nodes[0].value>0 && !nodes[3])
audio.currentTime+=1
music(audio,g)
assert(nodes[3].value > 0 && nodes[0].value === 0)
g.enemies = []
g.sound = false
g.deep = {}
audio.currentTime += 2
music(audio,g)
assert(nodes[4].value > 0 && nodes[3].value === 0)
g.ambience = true
document.hidden = true
music(audio, g)
assert(nodes.every((n) => n.value === 0))
document.hidden = false
music(audio, g, true)
assert(nodes.every((n) => n.value === 0))
Math.random = original
console.log(
  'PASS scene ambience, independent FX, warning and travel levels, encounter release, quiet menus and hidden tabs',
)
