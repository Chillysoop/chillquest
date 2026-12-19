export const callings = ['vanguard', 'arcanist', 'ranger', 'reaver']
export const displayName = (k) => k[0].toUpperCase() + k.slice(1)
export const ranged = (g) => g.archetype === 'arcanist' || g.archetype === 'ranger'
export const forms = {
  vanguard: ['blade', 'gale', 'maul', 'axe'],
  arcanist: ['focus', 'wand', 'orb'],
  ranger: ['longbow', 'shortbow', 'arbalest'],
  reaver: ['sickle', 'hook', 'reaper'],
}
export const talents = {
  ranger: [
    [
      'Briar shot',
      'Pierce a second foe in line for 55%. Every third shot hits 35% harder.',
      ['Fletching', 'Twin fangs', 'Long sight'],
      ['Pathfinder', 'Herbalist', 'High ground'],
    ],
    [
      'Cinder trap',
      'Deal 155% fire damage within 2.7 m. Trap ordinary enemies in place for 1.6s.',
      ['Wild pitch', 'Scorch', 'Blast powder'],
      ['Snare line', 'Barbs', 'Tripwire'],
    ],
    [
      'Thunderbolt',
      'Fire a bolt through enemies for 145% storm damage. Survivors bleed.',
      ['Fan shot', 'Static', 'Field dressing'],
      ['Hawkeye', 'Quick nock', 'Giant hunter'],
    ],
    [
      'Trail balm',
      'Recover 12% HP and heal over 4s. Reset Dash or Blink.',
      ['Medic', 'Oak bark', 'Draw speed'],
      ['Second breath', 'Wild herbs', 'Thorn burst'],
    ],
    [
      'Bramble cloak',
      'Gain a 20% shield and reflect 55% for 5s. Poison nearby foes twice.',
      ['Heartwood', 'Quills', 'Hide'],
      ['Cold iron', 'Stopper', 'Tumble'],
    ],
  ],
  reaver: [
    [
      'Reap',
      'Every third swing cleaves others within 3 m for 45% and heals 3%.',
      ['Headsman', 'Split bone', 'Sharp hook'],
      ['Bone mail', 'Bloodmeal', 'Iron spines'],
    ],
    [
      'Grave pyre',
      'Burn nearby enemies for 140% and seal survivors for your next spell.',
      ['Kindling', 'Slow burn', 'Gallows'],
      ['Ash circle', 'Iron grip', 'Rekindle'],
    ],
    [
      'Blood chain',
      'Deal 115% storm damage. Gain a 3% shield per enemy hit, up to 18%.',
      ['Body snare', 'High voltage', 'Blood tithe'],
      ['Doom brand', 'Black current', 'Kingslayer'],
    ],
    [
      'Feast',
      'Heal 22% plus 4% for each bleeding foe nearby, capped at 16% extra.',
      ['Gluttony', 'Clot', 'Blood frenzy'],
      ['Reckoning', 'Harvest', 'Razor wind'],
    ],
    [
      'Bone cage',
      'Shield 18% for 6s and inflict two cuts within 4 m.',
      ['Iron grave', 'Crypt', 'Ossuary'],
      ['Bone prison', 'Stagger', 'Recall'],
    ],
  ],
}
export function discipline(kind, base) {
  const list = JSON.parse(JSON.stringify(base))
  list.forEach((t, i) => {
    const [name, root, ...path] = talents[kind][i]
    Object.assign(t, { name, root })
    t.branches.forEach((b, j) => {
      b[0] = path[j][0]
      for (const k of [2, 3]) {
        b[k][0] = path[j][k - 1]
        b[k][1] = b[k][1].replace(/Arc Dart|dart|Starfall|Storm Ray|Nova|Spark/g, name)
      }
    })
  })
  const main = list[0].branches,
    spell = list[1].branches
  if (kind === 'ranger') {
    main[0][2][1] = 'Piercing shots hit up to three secondary targets at 70% power.'
    main[1][2][1] = 'Every third shot restores 8% health and removes slows.'
    spell[1][2][1] = 'Pin ordinary survivors for 3s and slow elites for 3s.'
  } else {
    main[0][2][1] = 'Third strikes deal 85% more damage and inflict two cuts.'
    main[1][3][1] = 'Retaliate for 45% damage. Every third swing grants a 7% shield.'
    spell[0][2][1] = 'Scorch for 6s and apply two venom doses.'
  }
  return list
}
export const runeNames = {
  ranger: [
    'Thorn tip',
    'Winter barb',
    'Shard trap',
    'Serpent oil',
    'Hollow shafts',
    'Wyrmwood',
    'Night pollen',
    'Hemlock',
    'Silk snare',
    'Frostleaf',
  ],
  reaver: [
    'Serration',
    'Rot tooth',
    'Blood mist',
    'Grave sign',
    'Gallows hook',
    'Carrion',
    'Dead harvest',
    'Dark meal',
    'Blade fence',
    'Soul bell',
  ],
}
export function portrait(kind, owner, chosen) {
  const index = Math.max(0, callings.indexOf(kind))
  const identity = chosen ?? owner?.appearance?.identity ?? ((owner?.heroName || owner) === 'Ash' ? 1 : 0)
  return '<i class="ico classFace face' + index + (identity === 1 ? ' ashFace' : identity === 2 ? ' neutralFace' : '') + '" aria-hidden="true"></i>'
}
