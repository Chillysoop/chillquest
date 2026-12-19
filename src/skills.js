import {additions} from './extra-skills.js'
import { hasRunes } from './participation.js'
import { preferredRune } from './runes.js'
// A skill has a root, two mutually exclusive branches, then two leaves per branch.
import { discipline, ranged } from './callings.js'
export const trees = [
  {
    name: 'Basic attack',
    icon: 'blade',
    cd: 1.02,
    root: 'Strike a foe in reach. Your stance guides targeting.',
    branches: [
      [
        'Duelist',
        '+25% attack power.',
        ['Double cut', 'Every third strike deals an extra 85% damage.'],
        ['Keen edge', '+20% critical strike chance.'],
      ],
      [
        'Sentinel',
        '+36 health and +6 armor.',
        ['Siphon', 'Heal for 8% of damage dealt.'],
        ['Retaliate', 'Reflect damage equal to 45% of attack power on each hit taken.'],
      ],
    ],
  },
  {
    name: 'Ember Nova',
    icon: 'fire',
    cd: 6.4,
    root: 'Blast nearby enemies for 140% attack damage.',
    branches: [
      [
        'Wildfire',
        'Scorch targets for another 90% damage over 3s.',
        ['Deep burn', 'Scorch lasts 3s longer.'],
        ['Flashpoint', 'Nova deals double damage to enemies below half health.'],
      ],
      [
        'Shockwave',
        'Increase blast radius by 50%.',
        ['Concussion', 'Slow affected enemies by 55% for 3s.'],
        ['Aftershock', 'Release a second blast for 80% damage.'],
      ],
    ],
  },
  {
    name: 'Chain Spark',
    icon: 'bolt',
    cd: 8.6,
    root: 'Lightning jumps to three foes for 115% damage each.',
    branches: [
      [
        'Conduit',
        'Hit up to five enemies.',
        ['Overload', 'Each jump deals 35% more base damage than the last.'],
        ['Live wire', 'Recover 3% health per enemy struck.'],
      ],
      [
        'Thunderbolt',
        'Hit the first target again for 100% damage.',
        ['Quickening gale', 'Reduce the cooldown to 5s.'],
        ['Giant slayer', 'Deal double lightning damage to bosses and elites.'],
      ],
    ],
  },
  {
    name: 'Second Wind',
    icon: 'leaf',
    cd: 12,
    root: 'Heal 22% of maximum health at 72% HP by default.',
    branches: [
      [
        'Resurgence',
        'Increase healing to 36%.',
        ['Last stand', 'Also gain a shield worth 22% max health.'],
        ['Battle rush', 'Double strike speed for 4s after healing.'],
      ],
      [
        'Regrowth',
        'Reduce the cooldown to 8s.',
        ['Deep roots', 'Restore another 3% health per second for 4s.'],
        ['Briar skin', 'Pulses of thorns hit nearby enemies every second for 4s.'],
      ],
    ],
  },
  {
    name: 'Frost Ward',
    icon: 'defend',
    cd: 11,
    root: 'When enemies approach, gain a shield worth 18% max health for 6s.',
    branches: [
      [
        'Glacier',
        'Raise shield strength to 32%.',
        ['Permafrost', 'The shield lasts up to 10s.'],
        ['Crystal shell', 'Gain 8 armor even when the shield is down.'],
      ],
      [
        'Cold snap',
        'Chill nearby foes for 3s on cast.',
        ['Ice storm', 'Also deal 165% damage to every chilled foe on cast.'],
        ['Winter sun', 'Reduce the cooldown to 7s.'],
      ],
    ],
  },
]
export const emptyBuild = () => trees.map((_, i) => ({ known: i === 0, path: -1, leaf: -1, rank: 0 }))
export const known = (g, i) => g.build[i].known
export const path = (g, i, b) => g.build[i].path === b
export const perk = (g, i, b, l) => path(g, i, b) && g.build[i].leaf === l
export const cooldown = (g, i) =>
  i === 0
    ? g.stats.interval
    : (baseCooldown(g, i) + (i === 4 && g.gear?.[4]?.relic === 'anvil' ? 2 : 0)) /
      (1 + (g.stats.focus || 0) / 100)
const baseCooldown = (g, i) =>
  i === 0
    ? g.stats.interval
    : perk(g, 2, 1, 0) && i === 2
      ? ranged(g)
        ? 4.5
        : 5
      : path(g, 3, 1) && i === 3
        ? 8
        : perk(g, 4, 1, 1) && i === 4
          ? 7
          : schools(g)[i].cd
export function canLearn(g, i, node) {
  const b = g.build[i]
  if (!b || !g.points || !Number.isInteger(node) || node < 0) return false
  if (node === 8 || node === 9) return b.known && b.rune == null
  if (node === 0) return !b.known && g.slots.length < 4
  if (node <= 2) return b.known && b.path === -1
  if (node <= 6) return b.path === Math.floor((node - 3) / 2) && b.leaf === -1
  return node === 7 && b.leaf >= 0 && b.rank < 5
}
export function learn(g, i, node) {
  if (!canLearn(g, i, node)) return false
  const b = g.build[i]
  if (node === 0) {
    b.known = true
    g.slots.push(i)
  } else if (node <= 2) b.path = node - 1
  else if (node <= 6) b.leaf = (node - 3) % 2
  else if (node === 7) b.rank++
  else b.rune = node - 8
  g.points--
  return true
}
export function spent(g, i) {
  const b = g.build[i]
  return (
    Number(i !== 0 && b.known) +
    Number(b.path !== -1) +
    Number(b.leaf !== -1) +
    b.rank +
    Number(b.rune != null)
  )
}
export function removeRune(g, i) {
  if (g.build[i]?.rune == null) return false
  delete g.build[i].rune
  delete g.build[i].technique
  g.points++
  return true
}
export function refund(g, i) {
  g.points += spent(g, i)
  g.build[i] = emptyBuild()[i]
  if(i===7)delete g.hero.resonance
  if (i) g.slots = g.slots.filter((v) => v !== i)
  // Cooldowns are kept so refunding a tree cannot bypass recovery time.
}
export const autoPlan = [
  [1, 0],
  [3, 0],
  [0, 1],
  [2, 0],
  [1, 1],
  [1, 3],
  [0, 4],
  [3, 1],
  [2, 2],
  [2, 6],
  [3, 3],
]
export function autoPick(g) {
  for (const i of g.plans?.[g.tactic]?.wishes || []) if (canLearn(g, i, 0)) return [i, 0]
  // Fill the action bar before investing in complementary effects.
  if ((!g.idle||!g.manualRunes) && hasRunes(g) && g.slots.length === 4) {
    for (const id of [0, 1, 2, 4, 3, 5, 6, 7]) {
      if (!canLearn(g, id, 8)) continue
      if (id === 0 || g.build[id].path >= 0) return [id, 8 + preferredRune(g, id)]
    }
  }
  // A custom wish list takes precedence. New Idle runs without wishes
  // pair an enabler with a payoff and retain one recovery skill.
  if (g.idle && !g.plans?.[g.tactic]?.wishes?.length && g.slots.length<4) {
    const order={vanguard:[5,3,2],arcanist:[6,3,1],ranger:[5,3,1],reaver:[5,3,6]}[g.archetype]
    for(const i of order||[])if(canLearn(g,i,0))return [i,0]
  }
  const order = ranged(g)
    ? [
        [2, 0],
        [3, 0],
        [1, 0],
        [0, 1],
        [0, 4],
        [1, 2],
        [1, 6],
        [2, 1],
        [2, 4],
        [3, 1],
        [3, 4],
      ]
    : autoPlan
  for (const [i, node] of order) if (canLearn(g, i, node)) return [i, node]
  // Establish the full bar's interactions before spending repeat ranks.
  for(const id of g.slots)if(id>=5){
    const pair={vanguard:[0,1,0],arcanist:[0,0,1],ranger:[0,1,0],reaver:[0,1,0]}[g.archetype]
    const branch=pair[id-5]
    if(canLearn(g,id,branch+1))return [id,branch+1]
  }
  for(const id of g.slots)for(let node=1;node<=6;node++)if(canLearn(g,id,node))return [id,node]
  for(const id of g.slots)if(canLearn(g,id,7))return [id,7]
  return null
}

export const schools = (g) => newTrees[g.archetype] || trees
const arcana = [
  {
    name: 'Arc Dart',
    icon: 'bolt',
    cd: 1.12,
    root: 'Launch a magic dart within your weapon’s range. Every third dart bursts for 35% extra damage.',
    branches: [
      [
        'Astral focus',
        'Gain 18% attack power.',
        ['Twin stars', 'The third dart also strikes a second enemy.'],
        ['Far sight', 'Gain 18% critical chance.'],
      ],
      [
        'Starlight',
        'Gain 26 health and 5 armor.',
        ['Stardust', 'Heal 6% max health every third dart.'],
        ['Long arc', 'Extend dart range by 1.7 m.'],
      ],
    ],
  },
  {
    name: 'Starfall',
    icon: 'fire',
    cd: 7,
    root: 'Drop a star on the priority target. Deal 155% damage in a 2.7 m radius.',
    branches: [
      [
        'Meteor',
        'Burn the impact area for 2s.',
        ['Afterburn', 'Scorch victims for 3s.'],
        ['Supernova', 'Increase initial damage by 60%.'],
      ],
      [
        'Gravity well',
        'Expand the radius to 4.2 m.',
        ['Heavy air', 'Slow victims for 3s.'],
        ['Second sun', 'Repeat the blast for 80% damage.'],
      ],
    ],
  },
  {
    name: 'Storm Ray',
    icon: 'gem',
    cd: 6.8,
    root: 'Pierce enemies in a 9 m line for 145% damage. Electrify shallow water.',
    branches: [
      [
        'Broad current',
        'Double the width of the ray.',
        ['Static', 'Slow enemies for 2s.'],
        ['Refresh', 'Each enemy struck restores 3% health.'],
      ],
      [
        'Needle',
        'Deal 50% more damage to the first target.',
        ['Refract', 'Reduce cooldown to 4.5s.'],
        ['Overload', 'Storm Ray deals 75% extra damage to elites and bosses.'],
      ],
    ],
  },
  {
    name: 'Bloom',
    icon: 'leaf',
    cd: 11,
    root: 'Heal 12% now, then 4% each second for 4s.',
    branches: [
      [
        'Renewal',
        'Increase immediate healing to 26%.',
        ['Shelter', 'Gain a shield worth 16% max health.'],
        ['Quickening', 'Double attack speed for 4s.'],
      ],
      [
        'Wild magic',
        'Reduce cooldown to 8s.',
        ['Flourish', 'Regenerate 7% per second.'],
        ['Thorn storm', 'Growth pulses strike nearby enemies.'],
      ],
    ],
  },
  {
    name: 'Mirror Veil',
    icon: 'defend',
    cd: 12,
    root: 'Gain a 20% shield for 5s. While it holds, return 55% attack damage to attackers.',
    branches: [
      [
        'Prism',
        'Gain a 33% shield.',
        ['Reflected light', 'Reflection deals double damage.'],
        ['Mirror mail', 'Permanently gain 7 armor.'],
      ],
      [
        'Stasis',
        'Slow nearby enemies for 3s.',
        ['Flash freeze', 'Interrupt nearby heavy attacks.'],
        ['Echo', 'Reduce cooldown to 7s.'],
      ],
    ],
  },
]
const newTrees = {
  arcanist: arcana,
  ranger: discipline('ranger', arcana),
  reaver: discipline('reaver', trees),
}
for(const [kind,book] of Object.entries({vanguard:trees,...newTrees}))book.push(...additions[kind])
// Disciplines inherit combat mechanics, but have their own glyphs.
for (const [kind, book] of Object.entries({vanguard:trees,...newTrees}))
  book.forEach((skill,i)=>{ skill.icon=i===0 ? ({vanguard:'ink21',arcanist:'ink22',ranger:'ink23',reaver:'ink24'})[kind] : 'skill_'+kind+'_'+i })
