// The class sets the lineage. Each adventurer keeps their own cosmetic history.
export const lineages = { vanguard: 'Lion', arcanist: 'Owl', ranger: 'Fox', reaver: 'Wolf' }
export const identities = ['Male', 'Female', 'Nonbinary']
export const styles = {
  head: ['Classic', 'Broad', 'Tapered', 'Round'],
  hair: ['Natural', 'Side sweep', 'Crest', 'Braids', 'Mane', 'Topknot', 'Star hat'],
  markings: ['None', 'Freckles', 'Stripes', 'Scar'],
  accessory: ['None', 'Gold hoops', 'Goggles', 'Eye patch', 'Circlet', 'Spectacles'],
  body: ['Crosswrap', 'High collar', 'Fur mantle', 'Longcoat'],
  legs: ['Trail pants', 'Laced wraps', 'Split kilt', 'Hakama'],
}
export const palettes = {
  skin: [
    0xf6d2ad, 0xeaa769, 0xc77444, 0x8e492e, 0x59312d, 0xf3edda, 0xbcb2a4, 0x697488, 0x394359, 0xa85b66,
    0x7eaeab, 0x9981b6,
  ],
  hairColor: [
    0xf9e9c8, 0xeab253, 0xca5b32, 0x854336, 0x522e29, 0x282035, 0xf6faf9, 0x91abbc, 0x435882, 0xa2325e,
    0x198c89, 0x8362bf,
  ],
  eyes: [0x40283b, 0xb84221, 0xffb720, 0x78ce51, 0x12c3ac, 0x41a0f5, 0xb45cf7, 0xf7889f],
  cloth: [
    0x353344, 0x5a362e, 0x7f2743, 0x9d5537, 0xb38649, 0x34573e, 0x186861, 0x365275, 0x4f3e87, 0x733e68,
    0x736558, 0xe7d8b2,
  ],
  accent: [
    0xe33837, 0xea7830, 0xf6c350, 0xe1e5a1, 0x7abf47, 0x18bea3, 0x55ceff, 0x4473ef, 0xb070fa, 0xf571ac,
    0xf5e5c2, 0x34303f,
  ],
}
export const paintNames = {
  skin: [
    'Peach',
    'Honey',
    'Copper',
    'Russet',
    'Umber',
    'Ivory',
    'Ash',
    'Slate',
    'Midnight',
    'Rose',
    'Sea mist',
    'Lilac',
  ],
  hairColor: [
    'Flax',
    'Amber',
    'Ginger',
    'Auburn',
    'Chestnut',
    'Ink',
    'Snow',
    'Silver',
    'Indigo',
    'Berry',
    'Teal',
    'Iris',
  ],
  eyes: ['Sable', 'Ember', 'Gold', 'Leaf', 'Jade', 'Sky', 'Amethyst', 'Rose'],
  cloth: [
    'Coal',
    'Bark',
    'Wine',
    'Clay',
    'Bronze',
    'Forest',
    'Lagoon',
    'Denim',
    'Dusk',
    'Plum',
    'Taupe',
    'Flax',
  ],
  accent: [
    'Scarlet',
    'Orange',
    'Sun',
    'Lime',
    'Briar',
    'Jade',
    'Ice',
    'Azure',
    'Lilac',
    'Blossom',
    'Bone',
    'Onyx',
  ],
}
const defaults = {
  vanguard: [0, 4, 0, 0, 0, 0, 1, 2, 2, 7, 0],
  arcanist: [3, 6, 0, 5, 3, 3, 5, 6, 2, 8, 7],
  ranger: [2, 1, 1, 0, 1, 1, 2, 2, 3, 5, 4],
  reaver: [1, 2, 3, 0, 2, 2, 7, 5, 2, 2, 0],
}
const portraits = [
  defaults,
  {
    vanguard: [2, 3, 1, 1, 0, 0, 1, 3, 2, 7, 0],
    arcanist: [2, 6, 1, 1, 3, 3, 5, 0, 4, 8, 7],
    ranger: [2, 3, 1, 0, 1, 1, 2, 1, 4, 5, 4],
    reaver: [0, 4, 3, 1, 2, 2, 6, 6, 2, 2, 0],
  },
  {
    vanguard: [1, 4, 2, 1, 0, 0, 3, 8, 2, 7, 0],
    arcanist: [3, 0, 2, 4, 3, 3, 1, 2, 4, 8, 7],
    ranger: [2, 3, 1, 2, 1, 1, 6, 0, 3, 5, 4],
    reaver: [0, 2, 2, 1, 2, 2, 8, 10, 2, 2, 0],
  },
]
export const options = { ...styles, ...palettes }
export const identityOf = (owner) =>
  identities[owner?.appearance?.identity] ? owner.appearance.identity : owner?.heroName === 'Ash' ? 1 : 0
export function indices(kind, owner) {
  const src = owner?.appearance?.looks?.[kind]
  const vals = portraits[identityOf(owner)][kind]
  return Object.fromEntries(
    Object.entries(options).map(([key, list], i) => {
      const n = src?.[key]
      return [key, Number.isInteger(n) && n >= 0 && n < list.length ? n : vals[i]]
    }),
  )
}
export function lookOf(owner) {
  const kind = owner.archetype
  const data = indices(kind, owner)
  for (const k in palettes) data[k] = palettes[k][data[k]]
  return { ...data, kind, identity: identityOf(owner) }
}
export function avatarKey(owner) {
  const kind = owner.archetype
  return (
    kind +
    owner.heroName +
    identityOf(owner) +
    JSON.stringify(owner.appearance?.looks?.[kind] || {}) +
    owner.gear
      .map((it) =>
        it.empty
          ? '_'
          : [
              it.id,
              it.quality,
              it.weapon,
              it.relic,
              it.suit,
              it.rank,
              it.infusion,
              it.bossTrait,
              it.luck,
              it.stone,
              it.gift?.key,
              it.bossKey,
            ].join(':'),
      )
      .join(',')
  )
}
export function saveLook(owner, kind, identity, choices) {
  return { identity, looks: { ...owner.appearance?.looks, [kind]: { ...choices } } }
}
