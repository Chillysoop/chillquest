import { bossOdds, lootRun, pick, choose, infuse } from './drops.js'
import { rand, rollItem } from './equipment.js'
import { stacks } from './runes.js'
import { gap } from './atlas.js'

// Combat and the field guide read the same score. A move stores its shape,
// damage school, tell, power, recovery and optional effect on impact.
const moves = {}
function move(id, name, shape, school, radius, time, power, rest, effect) {
  moves[id] = { name, shape, school, radius, time, power, rest, effect }
}
move('spore', 'Spore bloom', 'target', 'storm', 2.6, 1.32, 1.6, 1.4, 'drain')
move('bite', 'Hollow bite', 'blink', 'storm', 1.9, 1.03, 1.85, 2.2, 'drain')
move('vine', 'Vine snare', 'pull', 'frost', 2.6, 1.26, 1.15, 0.31, 'slow')
move('stump', 'Heartwood crush', 'self', 'frost', 3.4, 1.4, 2.22, 2.3)
move('regrow', 'Regrowth', 'channel', 'frost', 3.3, 1.86, 1.2, 2.3, 'heal')
move('fox', 'Foxfire leap', 'blink', 'fire', 2.24, 1.06, 1.63, 0.37, 'ignite')
move('ash', 'Ash imprint', 'echo', 'fire', 2.78, 1.08, 2.06, 1.95, 'ignite')
move('choir', 'Ivory hymn', 'channel', 'storm', 5.3, 1.92, 1.25, 1.9, 'heal')
move('halo', 'Broken halo', 'ring', 'storm', 6.85, 1.47, 1.94, 1.2, 'shock')
move('maul', 'Bramble run', 'rush', 'frost', 1.27, 1.24, 1.83, 0.27, 'slow')
move('jaws', 'Mossjaw clamp', 'target', 'frost', 2.32, 1.04, 1.95, 2.45, 'drain')
move('coin', 'Crown levy', 'pull', 'fire', 3.1, 1.36, 1.6, 0.31, 'strip')
move('crown', 'Gilded hammer', 'push', 'fire', 3.8, 1.42, 2.28, 2.02, 'ignite')
move('burrow', 'Cinder breach', 'blink', 'fire', 2.76, 1.32, 2.15, 0.48, 'ignite')
move('tunnel', 'Scalding tunnel', 'rush', 'fire', 1.24, 1.03, 1.86, 1.82, 'ignite')
move('forge', 'Forge bellows', 'push', 'fire', 4.25, 1.54, 1.75, 0.24, 'strip')
move('kiln', 'Molten shell', 'ring', 'fire', 7.65, 1.55, 2.58, 1.8, 'ignite')
move('magnet', 'Lodestone', 'pull', 'storm', 3.25, 1.12, 1.42, 0.4, 'shock')
move('bolt', 'Arc lance', 'rush', 'storm', 1.06, 0.96, 1.91, 1.64, 'shock')
move('toll', 'First toll', 'self', 'storm', 3.65, 1.52, 1.94, 0.28, 'strip')
move('peal', 'Countertone', 'ring', 'storm', 7.1, 1.4, 2.05, 0.48, 'shock')
move('knell', 'Death knell', 'target', 'storm', 2.45, 1.08, 2.27, 2.18, 'shock')
move('drown', 'Undertow', 'pull', 'frost', 3.38, 1.22, 1.62, 0.42, 'slow')
move('wave', 'High tide', 'ring', 'frost', 7.2, 1.33, 2.11, 1.16, 'drain')
move('ink', 'Scalding ink', 'target', 'fire', 2.66, 1.18, 1.73, 0.4, 'ignite')
move('page', 'Turn the page', 'echo', 'frost', 3.25, 0.96, 2.22, 1.74, 'slow')
move('prism', 'Prism cut', 'rush', 'storm', 1.38, 1.12, 1.96, 0.44, 'shock')
move('fang', 'Splinter bite', 'blink', 'storm', 2.15, 0.93, 2.24, 1.84, 'strip')
move('note', 'Frozen verse', 'target', 'frost', 2.32, 1.17, 1.81, 0.34, 'slow')
move('echo', 'Second voice', 'echo', 'frost', 3.18, 0.92, 2.5, 1.74, 'slow')
move('well', 'Gravity well', 'pull', 'storm', 3.42, 1.3, 1.65, 0.22, 'strip')
move('nova', 'Blue giant', 'self', 'storm', 4.2, 1.46, 2.72, 1.96, 'shock')
move('night', 'Nightfall', 'ring', 'fire', 8, 1.54, 2.36, 0.28, 'ignite')
move('dawn', 'False dawn', 'push', 'fire', 3.68, 1.24, 2.22, 1.3, 'strip')
move('hush', 'White silence', 'channel', 'frost', 5.1, 1.62, 1.9, 1.34, 'heal')
move('ice', 'Rime fork', 'rush', 'frost', 1.53, 1.1, 2.11, 1.12, 'slow')
move('star', 'Falling star', 'target', 'storm', 2.94, 1.27, 2.38, 0.38, 'shock')
move('orbit', 'Red orbit', 'ring', 'fire', 7.5, 1.38, 2.63, 1.58, 'ignite')
move('seal', 'Wax seal', 'blink', 'fire', 2.4, 1.17, 1.82, 0.61, 'strip')
move('tax', 'Tithe blade', 'rush', 'fire', 1.38, 1.23, 2, 1.07, 'drain')
move('rift', 'World split', 'blink', 'storm', 3.04, 1.12, 2.24, 0.37, 'shock')
move('bell', 'Sunken bell', 'pull', 'frost', 2.8, 1.4, 1.44, 1.38, 'slow')
move('sun', 'Solar flare', 'target', 'fire', 3, 1.17, 2, 0.9, 'ignite')
move('garnish', 'Collect debt', 'pull', 'fire', 2.77, 1.24, 1.57, 0.32, 'tax')
move('tribute', 'Pay in blood', 'rush', 'fire', 1.29, 1.17, 2.44, 1.74, 'drain')
move('glaze', 'Binding script', 'pull', 'frost', 2.72, 1.25, 1.74, 0.61, 'slow')
move('requiem', 'Hollow refrain', 'channel', 'frost', 4.54, 1.59, 2.1, 0.52, 'heal')
move('equinox', 'Event horizon', 'ring', 'storm', 8.2, 1.33, 2.25, 0.74, 'lock')
move('fracture', 'Break reality', 'blink', 'storm', 3.16, 1.13, 2.54, 0.49, 'lock')
move('eclipse', 'Black sun', 'pull', 'storm', 3.34, 1.34, 1.81, 0.48, 'strip')
export { moves }
export const bosses = {}
const siteOrder = []
function define(key, name, school, guard, tip, threshold, phase, patterns, pool, final) {
  const stages = patterns.map((seq, i) => ({
    at: [100, threshold, 27][i],
    name: [guard, phase, final][i],
    seq: seq.split(' '),
  }))
  bosses[key] = {
    key,
    name,
    school,
    guard,
    tip,
    stages,
    pool: pool.map(([name, slot, stat, value, trait]) => ({ name, slot, stat, value, trait })),
  }
  siteOrder.push(key)
}
// The first six in each region alternate cave and dungeon. The front door
// has a fixed resident. A deeper descent draws distinct guests from the region.
define(
  'glow',
  'Glowmaw',
  'storm',
  'Hunger',
  'Step clear of Spore bloom. Bleed or venom shuts off healing from bites.',
  58,
  'Feeding frenzy',
  ['spore bite', 'bite spore bite'],
  [
    ['Glowcap Band', 2, 'venom', 10, 'poison'],
    ['Lanternhide', 1, 'stormRes', 8, 'ward'],
  ],
)
define(
  'root',
  'The Rootbound',
  'frost',
  'Living bark',
  'Fire and storm cut through bark. Interrupt Regrowth with Push or Pull.',
  55,
  'Second spring',
  ['vine stump', 'regrow vine stump'],
  [
    ['Crown of Twigs', 5, 'hp', 16, 'near'],
    ['Heartwood Clasp', 9, 'warding', 11, 'ward'],
  ],
)
define(
  'fox',
  'Vesper the Red',
  'fire',
  'Fire trails',
  'Foxfire leaves a delayed blast at the same spot. Chill Vesper to soften every leap.',
  62,
  'Nine embers',
  ['fox ash', 'fox ash tunnel'],
  [
    ['Vesper’s Tracks', 3, 'fire', 11, 'step'],
    ['Sootglass', 11, 'crit', 3, 'far'],
  ],
)
define(
  'choir',
  'Cantor Ysra',
  'storm',
  'Choir shield',
  'Living escorts absorb most hits. Target the weakest first and interrupt Ivory hymn.',
  60,
  'Last chorus',
  ['choir halo', 'halo knell choir'],
  [
    ['Cantor’s Cord', 7, 'focus', 6, 'crowd'],
    ['Ivory Psalter', 11, 'storm', 13, 'cast'],
  ],
)
define(
  'jaw',
  'Old Sawtooth',
  'frost',
  'Knotted hide',
  'Bleed or a critical hit opens the hide. Sidestep the run before the bite.',
  51,
  'Ravenous',
  ['maul jaws', 'maul maul jaws'],
  [
    ['Sawtooth Grips', 6, 'bleed', 12, 'cut'],
    ['Mossjaw Torque', 9, 'leech', 2, 'weak'],
  ],
)
define(
  'king',
  'The Copper King',
  'fire',
  'Crown levy',
  'A ward blunts his attacks. Keep a shield for the hammer or dodge the pull.',
  65,
  'Foreclosure',
  ['coin crown', 'coin tax crown'],
  [
    ['Royal Signet', 2, 'ferocity', 10, 'weak'],
    ['Titheplate', 1, 'def', 5, 'ward'],
  ],
)
define(
  'ash',
  'The Ash Burrower',
  'fire',
  'Molten veins',
  'Frost or chill opens the shell. Step off the burning impact point before it erupts again.',
  60,
  'Afterburn',
  ['burrow tunnel', 'burrow ash tunnel'],
  [
    ['Molten Sash', 7, 'fireRes', 12, 'step'],
    ['Cinder Husk', 8, 'frost', 12, 'chill'],
  ],
)
define(
  'brass',
  'The Brass Castellan',
  'fire',
  'Tempered armor',
  'Frost, chill or an interrupt breaks the armor. After the push, rush inside the ring.',
  65,
  'Overheat',
  ['forge kiln', 'forge kiln forge', 'tunnel kiln crown'],
  [
    ['Castellan’s Guard', 8, 'def', 7, 'near'],
    ['Flue Key', 11, 'fire', 14, 'break'],
  ],
  'Meltdown',
)
define(
  'coil',
  'Orrin Coilhand',
  'storm',
  'Grounding',
  'A void seal or venom bypasses his grounding. Pull him out of Arc lance.',
  57,
  'Reversed poles',
  ['magnet bolt', 'bolt magnet nova'],
  [
    ['Copper Coil', 2, 'void', 12, 'seal'],
    ['Storm Treads', 3, 'stormRes', 12, 'step'],
  ],
)
define(
  'chime',
  'The Cracked Bell',
  'storm',
  'Resonance',
  'Repeating one damage type builds resistance. Weave basic hits with spells. Move out, then in.',
  54,
  'Triple toll',
  ['toll peal', 'toll peal knell'],
  [
    ['Clapper Chain', 9, 'storm', 14, 'break'],
    ['Tuning Fork', 11, 'speed', 6, 'cast'],
  ],
)
define(
  'tide',
  'The Drowned Bride',
  'frost',
  'Tidal veil',
  'Distant attacks fade against her veil. Close to three metres or mark her with venom.',
  62,
  'Flood tide',
  ['drown wave', 'wave drown note'],
  [
    ['Bridal Veil', 5, 'frostRes', 13, 'chill'],
    ['Saltwater Knot', 7, 'leech', 3, 'poison'],
  ],
)
define(
  'ink',
  'Archivist Vael',
  'fire',
  'Living ink',
  'Fire spells fade in the opening. After the page turns, frost spells fade instead. Bleed ignores both.',
  58,
  'Winter script',
  ['ink ash', 'note page glaze'],
  [
    ['Red Marginalia', 11, 'mastery', 12, 'far'],
    ['Scrivener’s Gloves', 6, 'bleed', 14, 'cast'],
  ],
)

define(
  'glass',
  'Shardtooth',
  'storm',
  'Glass scales',
  'Direct blows glance off. Bleed, venom and other damage over time crack the scales. Dodge the return dash.',
  54,
  'Broken prism',
  ['prism fang', 'fang prism prism'],
  [
    ['Splinter Mantle', 8, 'ferocity', 15, 'cut'],
    ['Fang Loop', 2, 'crit', 4, 'far'],
  ],
)
define(
  'echo',
  'Keeper of Echoes',
  'frost',
  'Refrain',
  'Leave the marked spot twice. A void seal weakens Second voice and shuts down healing in the last phase.',
  63,
  'Duet',
  ['note echo', 'note echo wave', 'requiem note echo'],
  [
    ['Refrain', 9, 'frost', 16, 'seal'],
    ['Silent Soles', 3, 'focus', 7, 'step'],
  ],
  'Final verse',
)
define(
  'well',
  'The Lodestar',
  'storm',
  'Gravity',
  'Stay beyond three metres or apply chill to weaken the nova. Pull the caster during the windup.',
  55,
  'Collapse',
  ['well nova', 'star well nova'],
  [
    ['Graviton', 11, 'storm', 16, 'near'],
    ['Comet Band', 2, 'speed', 8, 'step'],
  ],
)
define(
  'court',
  'Solenne the Eclipsed',
  'fire',
  'Changing court',
  'The first phase resists ranged hits. After the eclipse, keep your distance. Void breaks either defense.',
  60,
  'Eclipse',
  ['night dawn', 'dawn night sun'],
  [
    ['Midnight Diadem', 5, 'void', 16, 'far'],
    ['Eclipsed Sun', 9, 'fire', 16, 'near'],
  ],
)
define(
  'silence',
  'The White Siren',
  'frost',
  'Endless winter',
  'Her chant heals her. Reserve Pull for interrupts or apply venom to silence healing. Stack frost resistance.',
  64,
  'Avalanche',
  ['hush ice', 'ice hush note', 'ice wave hush'],
  [
    ['Winter Choir', 1, 'frostRes', 16, 'ward'],
    ['Glacier Wraps', 6, 'venom', 15, 'chill'],
  ],
  'Last breath',
)
define(
  'stars',
  'Asterion',
  'storm',
  'Star mantle',
  'Kill the escorts first. Below 60%, mix damage types or interrupt to expose the core. Save Blink for the last orbit.',
  60,
  'Red shift',
  ['star orbit', 'eclipse nova orbit', 'rift star orbit'],
  [
    ['Astral Compass', 11, 'focus', 8, 'break'],
    ['Crown of Aphelion', 5, 'mastery', 15, 'weak'],
  ],
  'Supernova',
)
define(
  'sentinel',
  'Gilded Sentinel',
  'fire',
  'Wax armor',
  'Storm or a void seal cracks the armor. Lio weakens the Sentinel before the fight.',
  55,
  'Unsealed',
  ['seal crown', 'seal tax ash'],
  [
    ['Waxen Seal', 2, 'void', 11, 'cast'],
    ['Gilt Gauntlets', 6, 'fireRes', 12, 'break'],
  ],
)
define(
  'toll',
  'Keeper of the Toll',
  'fire',
  'Blood debt',
  'Bleed prevents the keeper from healing on a charge. Dodge the pull or wait longer for your next interrupt.',
  66,
  'Debt due',
  ['garnish tribute', 'tribute garnish tribute'],
  [
    ['Collector’s Chain', 9, 'leech', 2, 'cut'],
    ['Taxman’s Boots', 3, 'speed', 6, 'weak'],
  ],
)
define(
  'unbound',
  'The Unbound',
  'storm',
  'Unstable heart',
  'A seal or a well-timed interrupt defeats the heart’s resistance. The last blink delays your next movement skill.',
  69,
  'Rampage',
  ['fracture bolt', 'eclipse prism nova', 'fracture equinox echo'],
  [
    ['Unbound Heart', 11, 'ferocity', 18, 'seal'],
    ['Voidwalkers', 3, 'void', 19, 'step'],
  ],
  'Rupture',
)
define(
  'bell',
  'Bell Keeper',
  'frost',
  'Still water',
  'Keep a ward against the bell. The pull leads into a second strike below half health.',
  50,
  'Undertow',
  ['bell', 'bell jaws'],
  [
    ['Bellfounder’s Cowl', 5, 'warding', 10, 'crowd'],
    ['Sunken Chime', 9, 'frost', 9, 'cast'],
  ],
)
// The Bell Keeper occupies the hidden belfry. The Rootbound still guards
// the vault on a Bell Keeper hunt.
const keeperHomes = ['root', 'glow', 'brass', 'ash', 'echo', 'glass']
export function resident(area, kind, floor = 1, c = null) {
  if (c?.route != null) return c.route === 2 ? 'toll' : 'sentinel'
  if (c?.expedition?.danger === 3) return 'unbound'
  if (c?.key) return keeperHomes[c.keeper]
  const start = Math.floor(area / 3) * 6
  return siteOrder[start + (((area % 3) * 2 + Number(kind !== 'cave') + (floor - 1) * 5) % 6)]
}
export function embody(e, key, depth = 1, area = 0) {
  const info = bosses[key]
  e.title = info.name
  e.bossKey = key
  e.native = info.school
  e.stage = 1
  e.beat = 0
  e.special = 0.65
  e.dmg *= key === 'bell' ? 1 : 1.06
  const wall = ['brass', 'stars', 'silence', 'court', 'unbound', 'chime'].includes(key)
  const start = key === 'glow' ? 3.15 : 1.85
  const vitality = key === 'bell' ? 1.65 : area === 0 ? start : (wall ? 5.2 : 4.35) * (1 + area * 0.45)
  e.hp = e.max = Math.round(e.max * vitality * (1 + 0.04 * (depth - 1)))
  delete e.affix
  delete e.spark
}
export const stageOf = (e) => bosses[e.bossKey].stages[e.stage - 1]
export function shiftPhase(e) {
  const list = bosses[e.bossKey].stages
  const next = list[e.stage]
  if (!next || e.hp <= 0 || e.hp * 100 > next.at * e.max) return
  e.stage++
  e.beat = 0
  e.special = Math.min(0.25, e.special)
  if (e.bossKey === 'ink') e.native = 'frost'
  if (e.unbound) e.speed *= 1.25
  return next
}
const point = (p) => ({ x: p.x, z: p.z })
export function bossCast(g, e, h, sweep) {
  const seq = stageOf(e).seq
  const id = seq[e.beat++ % seq.length]
  const m = moves[id],
    shape = m.shape
  const center = ['self', 'push', 'ring', 'channel'].includes(shape)
  let aim = point(center ? e : shape === 'echo' && e.lastAim ? e.lastAim : h)
  if (shape === 'rush' || shape === 'blink') {
    const d = gap(e, h) || 1
    aim = sweep(g, e, { x: h.x + (h.x - e.x) / d, z: h.z + (h.z - e.z) / d })
  }
  const time = m.time * (e.stage === 3 ? 0.92 : 1)
  if(e.bossKey==='ink'||e.bossKey==='sentinel')e.oldAim=e.lastAim
  e.lastAim = point(aim)
  return {
    ...point(aim),
    r: m.radius,
    t: time,
    max: time,
    type: m.name,
    signature: id,
    school: m.school,
    effect: m.effect,
    power: m.power * (1 + 0.08 * (e.stage - 1)),
    rest: m.rest * (1 - 0.1 * (e.stage - 1)),
    inner: shape === 'ring' ? 2.45 : 0,
    from: shape === 'rush' ? point(e) : null,
    move: ['pull', 'push', 'blink', 'rush'].includes(shape) ? shape : null,
  }
}
const marked = (e, k) => !!stacks(e, k)
export function canFeed(e) {
  if (e.bossKey === 'glow' && (marked(e, 'venom') || marked(e, 'bleed'))) return false
  if (e.bossKey === 'silence' && marked(e, 'venom')) return false
  if (e.bossKey === 'echo' && marked(e, 'void')) return false
  if (e.bossKey === 'toll' && marked(e, 'bleed')) return false
  return true
}
function escorts(g, e) {
  return g.enemies.some((u) => u !== e && u.pack === e.pack && u.hp > 0)
}
// Defenses always have a fallback. Interrupting a windup creates a short
// common opening, including for heroes without the matching damage type.
export function bossHit(g, e, element, crit, tick) {
  const typed = element || 'physical'
  const weak = marked(e, 'void')
  let factor = 1
  switch (e.bossKey) {
    case 'glow':
      if (!canFeed(e)) factor = 1.24
      break
    case 'root':
      factor = ['storm', 'fire'].includes(element) ? 1.35 : 0.72
      break
    case 'fox':
      if (marked(e, 'chill')) factor = 1.28
      break
    case 'choir':
      if (escorts(g, e)) factor = 0.24
      break
    case 'jaw':
      factor = crit || marked(e, 'bleed') ? 1.28 : 0.57
      break
    case 'ash':
      factor = element === 'frost' || marked(e, 'chill') ? 1.55 : 0.72
      break
    case 'brass':
      factor = element === 'frost' || marked(e, 'chill') ? 1.65 : e.stage > 1 ? 0.28 : 0.47
      break
    case 'coil':
      factor = weak || marked(e, 'venom') ? 1.46 : 0.55
      break
    case 'tide':
      if (gap(g.hero, e) > 3 && !marked(e, 'venom')) factor = 0.36
      break
    case 'ink':
      if (e.native === element) factor = 0.39
      break
    case 'glass':
      factor = tick || marked(e, 'venom') || marked(e, 'bleed') ? 1.35 : 0.4
      break
    case 'echo':
      factor = weak || e.wind ? 1.36 : 0.68
      break
    case 'court':
      if (!weak && gap(g.hero, e) > 3 === (e.stage === 1)) factor = 0.28
      break
    case 'silence':
      if (!canFeed(e)) factor = 1.55
      break
    case 'stars':
      if (e.stage === 1) {
        if (escorts(g, e)) factor = 0.18
        break
      }
    // The final mantle uses the same repeating-hit defense as the bell.
    case 'chime':
      if(e.wind?.inner && e.previous && e.previous!==typed)e.wind.switched=true
      e.repeats = e.previous === typed ? Math.min(3, (e.repeats || 0) + 1) : 0
      e.previous = typed
      factor = [1.23, 0.82, 0.5, 0.24][e.repeats]
      break
    case 'sentinel':
      factor = element === 'storm' || weak ? 1.4 : 0.62
      break
    case 'toll':
      if (!canFeed(e)) factor = 1.38
      break
    case 'unbound':
      factor = weak ? 1.52 : 0.42
      break
  }
  return e.breach > 0 ? Math.max(factor, 1.35) : factor
}
export function bossImpact(g, e, w) {
  if (e.verses && escorts(g,e)) return 1 + e.verses * 0.2
  if ((e.bossKey === 'king' || e.bossKey === 'bell') && g.ward > 0) return 0.48
  if (e.bossKey === 'fox' && marked(e, 'chill')) return 0.52
  if (e.bossKey === 'well' && (gap(g.hero, e) > 3 || marked(e, 'chill'))) return 0.4
  if (e.bossKey === 'echo' && w.signature === 'echo' && !canFeed(e)) return 0.48
  return 1
}

// Signature pieces keep the normal random stat rolls, parts and on-hit
// triggers. Their innate bonus and conditional power survive reforging.
export const traits = {
  poison: ['against poisoned enemies', 15, (g, e) => marked(e, 'venom')],
  ward: ['while shielded', 10, (g) => g.ward > 0],
  near: ['within 3 m', 8, (g, e) => gap(g.hero, e) <= 3],
  far: ['beyond 3 m', 8, (g, e) => gap(g.hero, e) > 3],
  step: ['while Dash or Blink recharges', 9, (g) => g.hero.stepCD > 0],
  crowd: ['against groups of 3+', 12, (g) => g.enemies.length >= 3],
  cast: ['during an enemy windup', 18, (g, e) => !!e.wind],
  cut: ['against bleeding enemies', 14, (g, e) => marked(e, 'bleed')],
  weak: ['against foes below 35% life', 15, (g, e) => e.hp < 0.35 * e.max],
  chill: ['against chilled enemies', 14, (g, e) => marked(e, 'chill')],
  break: ['against exposed enemies', 17, (g, e) => e.breach > 0],
  seal: ['against void-sealed enemies', 15, (g, e) => marked(e, 'void')],
}
export function traitText(k) {
  const [name, power] = traits[k]
  return '+' + power + '% damage ' + name
}
export function trophyPower(g, e) {
  let bonus = 0
  for (const it of g.gear)
    if (it?.bossTrait) {
      const [, power, test] = traits[it.bossTrait]
      if (test(g, e)) bonus += power
    }
  return 1 + bonus / 100
}
export function encounterRecord(g, key) {
  const history = (g.bossHistory ??= {})
  return (history[key] ??= { kills: 0, found: 0 })
}
const mythics = {
  glow: ['Maw of the Deep', 5, 'venom', 21, 'poison', 3],
  root: ['Crown of Thaw', 5, 'frost', 21, 'chill', 1],
  fox: ['Foxfire Heart', 9, 'fire', 22, 'step', 0],
  choir: ['Ivory Tempest', 11, 'storm', 21, 'crowd', 2],
  jaw: ['Bramble Hide', 1, 'bleed', 22, 'cut', 5],
  king: ['Coin of the Realm', 2, 'leech', 4, 'ward', 4],
  ash: ['Heart of the Caldera', 11, 'fire', 24, 'near', 0],
  brass: ['Furnace of Kings', 1, 'ferocity', 25, 'break', 0],
  coil: ['Copper Conductor', 6, 'storm', 25, 'cast', 2],
  chime: ['Thirteenth Toll', 9, 'mastery', 22, 'cast', 4],
  tide: ['Veil of the Deep', 8, 'frost', 22, 'ward', 1],
  ink: ['The Unwritten', 7, 'void', 24, 'seal', 4],
  glass: ['Mirrorfang', 6, 'bleed', 24, 'cut', 5],
  echo: ['Voice of Midnight', 9, 'void', 27, 'seal', 4],
  well: ['Orrery of Dusk', 2, 'speed', 10, 'far', 2],
  court: ['Last Sun', 5, 'fire', 28, 'near', 0],
  silence: ['Frostgrave', 8, 'frost', 29, 'chill', 1],
  stars: ['Axis of Heaven', 11, 'storm', 30, 'break', 2],
  sentinel: ['Waxwing', 3, 'focus', 12, 'step', 3],
  toll: ['Red Ledger', 7, 'bleed', 25, 'weak', 5],
  unbound: ['Edge of the Void', 11, 'void', 32, 'seal', 4],
  bell: ['Funeral Chime', 11, 'venom', 18, 'ward', 3],
}
for (const [key, [name, slot, stat, value, trait, infusion]] of Object.entries(mythics))
  bosses[key].pool.push({ name, slot, stat, value, trait, infusion })

export function bossDrop(g, key, tier) {
  const data = bosses[key]
  const seed = (g.deep.seed ^ lootRun(g).seed ^ Math.imul(siteOrder.indexOf(key) + 1, 0x7221a9)) >>> 0
  const weights = bossOdds(g.deep.run.floor, !!g.contract)
  const index = choose(pick(seed, 80, 10000), weights)
  const row = data.pool[index],
    entry = encounterRecord(g, key)
  const slot = row?.slot ?? 1 + pick(seed, 81, 11)
  const it = rollItem(g, slot, [2, 3, 4, 2][index], tier, false, rand(seed, 82))
  Object.assign(it, {
    requires: null,
    trophy: data.name,
    bossKey: key,
    origin: row ? 'Signature treasure' : 'Vault gear',
  })
  entry.kills++
  if (row) {
    entry.found |= 1 << index
    Object.assign(it, { name: row.name, bossTrait: row.trait, bossStats: { [row.stat]: row.value } })
    if (index === 2) Object.assign(it, { resonant: true, infusion: row.infusion })
  } else infuse(g, it, seed, 0.4)
  return it
}
