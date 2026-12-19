// Passive choices and legendary inscriptions are independent of skill refunds.
export const branches = [
  [
    'Hunt',
    'attack',
    '#ffac85',
    ['Honed steel', '+2 attack', { atk: 2 }],
    ['Ambush', '+4% critical chance', { crit: 4 }],
    ['Quickdraw', '+9% speed', { speed: 9 }],
    ['Cull', 'Direct hits deal 32% more below 30% enemy life.'],
    ['First blood', 'Direct hits at full enemy life always crit.'],
  ],
  [
    'Stormcaller',
    'bolt',
    '#bcabff',
    ['Flare', '+10% fire', { fire: 10 }],
    ['Squall', '+12% storm', { storm: 12 }],
    ['Spellcraft', '+12% spell power', { mastery: 12 }],
    ['Conduct', 'Every basic crit shaves 1s off both attack spells.'],
    ['Whiteout', 'Every storm hit chills and deals 40% extra frost damage.'],
  ],
  [
    'Refuge',
    'shield',
    '#82e0ff',
    ['Stone', '+3 armor', { def: 3 }],
    ['Sleet', '+14% shield strength', { warding: 14 }],
    ['Anchor', '+24 max health', { hp: 24 }],
    ['Breakwater', 'Every fourth basic attack grants a 10% shield.'],
    ['Riposte', 'Reflected frost deals 80% attack on a blocked hit, once per second.'],
  ],
  [
    'Blight',
    'cut',
    '#a6eba4',
    ['Thistle', '+10% venom', { venom: 10 }],
    ['Briar', '+12% bleed', { bleed: 12 }],
    ['Eclipse', '+15% void', { void: 15 }],
    ['Black sap', 'Third basic hits apply two venom and a void seal.'],
    ['Siphoning strikes', 'Direct hits on marked targets leech 3% max HP. Once per second.'],
  ],
]
export const learned = (g, id) => !!g.passives?.includes(id)
export const balance = (g) => Math.min(16, Math.floor(g.level / 2)) - (g.passives?.length || 0)
export function eligible(g, id) {
  const r = id % 5
  return (
    Number.isInteger(id) &&
    id >= 0 &&
    id < 20 &&
    !learned(g, id) &&
    balance(g) > 0 &&
    (!r || learned(g, id - (r === 4 ? 2 : 1))) &&
    (r < 3 || !learned(g, id + (r === 3 ? 1 : -1)))
  )
}
export function pick(g, id) {
  if (g.idle || (g.enemies.length && g.phase !== 'dead')) return false
  if (id === 20) g.passives = []
  else if (eligible(g, id)) (g.passives ??= []).push(id)
  else return false
  return true
}
export function grow(g, defense, ranged) {
  const list = defense ? [2, 0, 3, 1] : ranged ? [1, 0, 3, 2] : [0, 3, 2, 1]
  for (const k of list)
    for (const i of [0, 1, 2, ...(ranged ? [4, 3] : [3, 4])])
      if (eligible(g, k * 5 + i)) (g.passives ??= []).push(k * 5 + i)
}
export function applyGrowth(g, s) {
  for (const n of g.passives || []) {
    const spec = branches[Math.floor(n / 5)][3 + (n % 5)][2]
    for (const [k, v] of Object.entries(spec || {})) s[k] += v
  }
}
export const aspects = [
  ['Forked sun', 'Flame hits arc for 70% storm damage to a nearby foe.'],
  ['Winter hive', 'Casting a ward poisons and chills foes within 5 m.'],
  ['Storm orchard', 'Lightning marks victims with two venom. Every bolt sets up a fire burst.'],
  ['Falling moon', 'Every fourth basic attack drops a frost nova for 95% attack around its target.'],
  ['Scorched earth', 'Healing skill ignites the ground at your feet and grants 2s haste.'],
  ['Red ledger', 'Basic hits against bleeding foes build a shield, up to 22% max HP.'],
]
export const etched = (g, id) => g.gear.some((it) => it.aspect === id)
export const crafts = [
  ['Keen', 'crit', 3],
  ['Furious', 'ferocity', 11],
  ['Glacial', 'frost', 12],
  ['Sanguine', 'leech', 2],
  ['Fortified', 'def', 4],
  ['Rapid', 'speed', 6],
]
export const rank = (g, k) => 1 + Number((g[k] || 0) >= 3) + Number((g[k] || 0) >= 8)
export function quote(g, it, id) {
  if (!it || it.empty || it.locked || !Number.isInteger(id) || id < 0 || id >= 12) return
  const lv = rank(g, 'enchanting')
  if (id >= 6) {
    if (it.aspect != null || it.quality < 3 || lv < 2) return
    return { ore: lv === 3 ? 3 : 4, gems: 9, gold: 85, aspect: id - 6 }
  }
  if (it.enchant && it.enchant.id !== id) return
  const n = 1 + (it.enchant?.n || 0)
  if (n > lv) return
  const [, key, v] = crafts[id]
  return { ore: n, gold: 15 * n, gems: n + 1, enchant: { id, n, key, value: v * n } }
}
export const offers = [
  ['Smelter’s parcel', 1],
  ['Gem shipment', 1],
  ['Guild commission', 2],
]
export function bargain(g, id) {
  if (!offers[id] || !(g.credit >= offers[id][1])) return false
  const lv = rank(g, 'trading')
  g.credit -= offers[id][1]
  if (id === 0) g.ore = (g.ore || 0) + lv + 1
  if (id === 1) g.gems += 3 + lv * 2
  if (id === 2) g.gold += 75 + lv * 30
  g.trading = (g.trading || 0) + 1
  return true
}
