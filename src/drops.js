// Drop tables use integer basis points and stay out of the player UI.
// Combat and map RNG never consume rolls from this stream.
import { rand, rollItem, positions } from './equipment.js'
export const pick = (seed, salt, length) => Math.floor(rand(seed, salt) * length)
export function choose(roll, weights) {
  for (let i = 0; i < weights.length; i++) {
    if (roll < weights[i]) return i
    roll -= weights[i]
  }
  return -1
}
// Gear chance per kill, then conditional rarity. Mythic world items use a second roll.
export const drops = {
  foe: { label: 'Ordinary', chance: 190, grades: [250, 3550, 5150, 930, 120], world: 12 },
  elite: { label: 'Elite', chance: 1140, grades: [0, 1100, 5510, 3080, 310], world: 105 },
  boss: { label: 'Boss', chance: 10000, grades: [0, 0, 6200, 3450, 350], world: 300 },
}
export const favor = {
  slime: ['Slimes', [2, 7, 10]],
  imp: ['Imps', [0, 3, 6]],
  bone: ['Knights', [1, 4, 8]],
  stone: ['Golems', [1, 5, 8]],
  wisp: ['Wisps', [9, 11, 10]],
  warden: ['Wardens', [0, 4, 11]],
}
// The same power cannot proc twice in one pulse. Named mythics pulse faster.
export const infusions = [
  ['Ember', 'fire', '#ff956d', 'Burn nearby foes for 40% attack as fire. Leaves marks intact.', 'Kilnheart', 1, 'fire', 14],
  [
    'Rime',
    'frost',
    '#96eaff',
    'Chill nearby foes and gain a 4% life shield.',
    'Winter’s Lantern',
    11,
    'frost',
    14,
  ],
  [
    'Tempest',
    'storm',
    '#cdadff',
    'Arc 65% storm damage to two nearby enemies. Leaves marks intact.',
    'Skybreaker',
    6,
    'storm',
    16,
  ],
  ['Briar', 'venom', '#a5eb78', 'Poison nearby foes and heal 2% life.', 'Witchvine', 7, 'venom', 16],
  [
    'Eclipse',
    'void',
    '#e598ff',
    'Seal nearby foes and shorten movement cooldown by 1s.',
    'Night Passage',
    3,
    'void',
    18,
  ],
  ['Thorn', 'bleed', '#ff92a4', 'Bleed nearby foes and gain 1s of haste.', 'Ruby Fang', 9, 'bleed', 18],
].map(([title, element, color, effect, name, slot, stat, value], id) => ({
  title,
  element,
  color,
  effect,
  name,
  slot,
  stat,
  value,
  id,
}))
// Keep the preview and the attack pulse on the same list of mark sources.
export const infusionMark = (id) => [null, 'chill', null, 'venom', 'void', 'bleed'][id]
export const pulseText = (it) =>
  it.infusion == null
    ? ''
    : infusions[it.infusion].title +
      ' · Every ' +
      (it.resonant ? '3rd' : '5th') +
      ' basic attack · ' +
      infusions[it.infusion].effect
export function lootRun(g) {
  if (!g.lootRun) {
    const seed = (Math.imul(g.bag?.[1]?.luck ?? g.seq, 0x85ebca6b) ^ g.worldSeed) >>> 0
    g.lootRun = { seed, worldFound: 0, worldDrops: 0, gear: 0, counts: { foe: 0, elite: 0, boss: 0 } }
  }
  return g.lootRun
}
export function climate(g, area = g.area) {
  const seed = lootRun(g).seed ^ Math.imul(g.cycle + 1, 0xc2b2ae35)
  // A permutation keeps neighbouring opportunities distinct in each chapter.
  const offset = pick(seed, 21, 6),
    direction = rand(seed, 22) < 0.5 ? 1 : 5
  return (offset + direction * area) % 6
}
export function localPower(g, seed, guarantee = false) {
  const local = climate(g)
  if (guarantee || rand(seed, 61) < 0.7) return local
  return (local + 1 + pick(seed, 62, 5)) % 6
}
export function infuse(g, it, seed, rate) {
  if (rand(seed, 60) < rate) it.infusion = localPower(g, seed)
  return it
}
export function startLoot(g) {
  const it = g.bag[1]
  it.infusion = climate(g)
  it.name = infusions[it.infusion].title + ' Signet'
  it.origin = 'Starting pack'
}
export function fieldSource(e) {
  return e.boss || e.bossKey ? 'boss' : e.elite || e.captain || e.namedLeader ? 'elite' : 'foe'
}
export function fieldRoll(g, e) {
  const run = lootRun(g),
    source = fieldSource(e),
    table = drops[source]
  const index = ++run.counts[source]
  const seed =
    (run.seed ^
      Math.imul(index, 0x9e3779b1) ^
      Math.imul(source === 'boss' ? 3 : source === 'elite' ? 2 : 1, 0x27d4eb2d)) >>>
    0
  const grade = choose(pick(seed, 12, 10000), table.grades)
  const pool = favor[e.kind]?.[1]
  const slot =
    pool && rand(seed, 13) < 0.65 ? pool[pick(seed, 14, pool.length)] : pick(seed, 15, positions.length)
  // Heroes who left their spare gear on the trail earn it instead of
  // rolling a second guaranteed reward. Boss and world drops stay intact.
  const opening = source === 'foe' && g.firstLight?.trailLoot?.[0]
  const forced = !!opening || (g.kills === 2 && !g.firstLight?.trailLoot?.length)
  // One promising find on the first road, at a different kill each run.
  // Use the existing count so saving cannot reroll its timing or affixes.
  const find = source === 'foe' && index === 10 + pick(run.seed, 71, 21) && g.kills <= 60
  const chance = forced || find ? 10000 : table.chance
  const world = pick(seed, 16, 10000) < table.world ? pick(seed, 17, 6) : null
  const hit = pick(seed, 11, 10000) < chance
  if (hit) run.gear++
  return { source, seed, slot: find ? pick(seed, 73, positions.length) : slot, grade: find ? Math.max(2, grade) : grade, hit, world, chance, forced, opening, find }
}
export function worldItem(g, roll, tier) {
  const row = infusions[roll.world],
    run = lootRun(g)
  const it = rollItem(g, row.slot, 4, tier + 1, false, rand(roll.seed, 18))
  Object.assign(it, {
    name: row.name,
    requires: null,
    worldItem: row.id,
    infusion: row.id,
    resonant: true,
    bossStats: { [row.stat]: row.value },
    origin: 'World treasure · ' + drops[roll.source].label,
  })
  run.worldFound |= 1 << row.id
  run.worldDrops++
  return it
}
export function activePulses(g) {
  const ready = new Set()
  for (const it of g.gear)
    if (it?.infusion != null && g.swings % (it.resonant ? 3 : 5) === 0) ready.add(it.infusion)
  return [...ready].map((id) => infusions[id])
}
export function bossOdds(floor = 1, challenge = false) {
  const bonus = Math.min(4, Math.max(0, floor - 1) + (challenge ? 1 : 0))
  const weights = [3000 + 100 * bonus, 1200 + 200 * bonus, 100 + 50 * bonus]
  weights.push(10000 - weights.reduce((a, b) => a + b))
  return weights
}
