// Every keeper has a pair of signature powers. Keep stable bounty IDs even when only one power fits.
export const trophies = {
  undertow: [
    'Undertow Bell',
    9,
    'crowd',
    'Ember Nova and Starfall pull ordinary foes into a fixed ring. The blast lands 0.8s later. Bosses can escape.',
  ],
  bloodletter: [
    'Bloodletter',
    6,
    'crowd',
    'On kill, spread the victim’s cuts to enemies within 4 m. Critical hits deal 25 percentage points less damage.',
  ],
  pilgrim: [
    'Pilgrim’s Wake',
    3,
    'movement',
    'Dash leaves a shade that repeats your last damaging cast at half power. One echo per cast.',
  ],
  thorns: [
    'Thornhide',
    1,
    'defense',
    'While your ward holds, each blocked hit poisons its attacker. Lose 15% of ward strength.',
  ],
  pact: [
    'Grave Pact',
    11,
    'boss',
    'Cast fire or storm up to 2s early for 8% max health. Requires over 45% health. One payment every 6s.',
  ],
  furnace: [
    'Furnace Crown',
    5,
    'sustain',
    'Flashover heals 3% maximum health per dose it burns, up to 9% per victim.',
  ],
  anvil: [
    'Anvil of Dawn',
    4,
    'defense',
    'Frost Ward hits nearby enemies with frost and interrupts ordinary casts. Ward cooldown is 2s longer.',
    'vanguard',
  ],
  venomheart: [
    'Addercoil',
    7,
    'crowd',
    'Every third basic hit poisons nearby enemies. Your basic attacks are 10% slower.',
  ],
  winterdebt: [
    'Winter’s Debt',
    2,
    'boss',
    'Chill banks 40% of each nonlethal hit. On thaw or Shatter the stored damage returns with 50% interest.',
  ],
  hoarfrost: [
    'Hoarfrost Prism',
    4,
    'defense',
    'Mirror Veil chills attackers. When the shield breaks, send out a frost pulse.',
    'arcanist',
  ],
  stormheart: [
    'Stormheart',
    9,
    'crowd',
    'Lightning keeps arcing to unstruck enemies within 5 m, losing 20% power per jump. Direct lightning hits deal 15% less.',
  ],
  eclipse: [
    'Eclipse Lens',
    11,
    'boss',
    'Detonating a void seal early sends a second, half-strength Collapse to each nearby enemy.',
  ],
}
export const keepers = [
  [
    'Bell Keeper',
    'dungeon',
    ['undertow', 'bloodletter'],
    'A ferryman saw the Bell Keeper drag the Undertow Bell into Thornwatch Crypt. He could hear it ringing all the way down the stairs.',
  ],
  [
    'Glowmaw',
    'cave',
    ['pilgrim', 'thorns'],
    'A scout saw Glowmaw guarding a pair of boots in the grotto. When she tried them on, a shadow copied her every move.',
  ],
  [
    'The Brass Castellan',
    'dungeon',
    ['pact', 'furnace'],
    'A mage made a deal with the Brass Castellan. She can cast spells faster now, but each one costs her blood.',
  ],
  [
    'The Ash Burrower',
    'cave',
    ['anvil', 'venomheart'],
    'The Ash Burrower swallowed a hunter whole. His green belt is still caught on one of its teeth. The buckle drips venom.',
  ],
  [
    'Keeper of Echoes',
    'dungeon',
    ['winterdebt', 'hoarfrost'],
    'The Keeper of Echoes wears a ring that freezes wounds shut. When the ice melts, the wounds tear open again.',
  ],
  [
    'Shardtooth',
    'cave',
    ['stormheart', 'eclipse'],
    'Shardtooth wears a pendant that shoots lightning. One bolt jumped between three hunters and knocked them all flat.',
  ],
].map(([name, kind, items, rumor], i) => ({
  name,
  kind,
  items,
  rumor,
  region: Math.floor(i / 2),
  index: i,
}))
export const firstHunt = 5
export const treasureKeys = Object.keys(trophies)
export const keeperFor = (k) => keepers.find((q) => q.items.includes(k))
export const keeperPool = (g,index) => keepers[index].items.filter(key =>
  !trophies[key][4] || trophies[key][4] === (g.archetype || 'vanguard'))
export function bountyRule(g,key) {
  const pool=keeperPool(g,keeperFor(key).index)
  const other=pool.find(k=>k!==key)
  return 'Return to the lair to hunt '+trophies[key][0]+'.'+(other?' The keeper may carry '+trophies[other][0]+' instead.':'')
}
export const hunts = treasureKeys.map((key) => {
  const q = keeperFor(key)
  return {
    name: q.name + ' · ' + trophies[key][0],
    type: 'Relic bounty',
    icon: 'pendant',
    risk: 2,
    kind: q.kind,
    key,
    keeper: q.index,
    rule: 'Return to the lair to hunt ' + trophies[key][0] + '.',
    steps: [
      ['hall', 'Search the hall'],
      [q.index === 0 ? 'belfry' : 'den', q.index === 0 ? 'Silence the Bell Keeper' : 'Trace the spoor'],
      ['sanctum', q.index === 0 ? 'Break the inner guard' : 'Slay ' + q.name],
      ['vault', 'Recover the relic'],
    ],
  }
})
export function findSite(g, index) {
  const q = keepers[index]
  if (!q) return
  const a = g.keeperSites?.[index]
  if (Number.isInteger(a) && g.atlas[a]) return a
  const seen = Object.keys(g.atlas).find(
    (a) => Math.floor(Number(a) / 3) === q.region && Number(a) % 3 === 0 && g.atlas[a].claimed[q.kind],
  )
  return seen === undefined ? undefined : Number(seen)
}
export function recordFind(g, it) {
  if (!it.relic || it.catalogued) return
  it.catalogued = true
  const book = (g.collection ??= {})
  const v = (book[it.relic] ??= { count: 0, best: 0 })
  v.count++
  v.best = Math.max(v.best, it.tier)
}
export const rumorFor = (g) => keepers[Math.floor(g.area / 3) * 2 + (g.area % 3 === 1 ? 1 : 0)]
export function canAdvance(g, id) {
  return (
    (id === 1 || id === 2) &&
    g.gear[11]?.relic === 'pact' &&
    g.cds[id] > 0 &&
    g.cds[id] <= 2 &&
    !g.pactCD &&
    g.hero.hp > g.hero.max * 0.45
  )
}
