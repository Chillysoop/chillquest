import { branchFor, burnsChill } from './specialties.js'
// Shared by Auto and the build inspector. A timing rule tests the priority
// target, even when the cast itself can hit several enemies.
export function tacticMarks(g, id, condition) {
  if (Object.hasOwn(marks, condition)) return [condition]
  if (condition !== 'combo' && condition !== 'specialized') return null
  const classic = condition === 'combo'
  const list = []
  if (id === 1) {
    if (classic || branchFor(g, 'flash')) list.push('venom')
    if (burnsChill(g) && (classic || branchFor(g, 'shatter'))) list.push('chill')
  } else if (id === 2 && (classic || branchFor(g, 'red'))) list.push('bleed')
  else if (classic && id !== 2) return id === 0 ? ['chill'] : Object.keys(marks)
  if (classic || branchFor(g, 'rift')) list.push('void')
  return list
}
// Runes are independent of the two existing branches. Store only a choice
// index with the skill, so a saved loadout never points into another class.
export const marks = {
  bleed: {
    name: 'Bleed',
    color: '#ff879c',
    shape: 'cut',
    desc: '12% attack each second for 3s. Up to three cuts per hero.',
  },
  venom: {
    name: 'Venom',
    color: '#b0ef72',
    shape: 'vial',
    desc: '10% attack each second for 4s. Up to three doses per hero.',
  },
  void: {
    name: 'Void',
    color: '#d9a2ff',
    shape: 'moon',
    desc: 'A seal bursts after 3s for 55% attack. Reapplying it keeps the original timer.',
  },
  chill: {
    name: 'Chilled',
    color: '#80ecff',
    shape: 'snow',
    desc: 'Slow attacks and movement by 55% for 3s. Shattering ends the chill.',
  },
}
export const reactions = [
  {
    id: 'flash',
    name: 'Flashover',
    mark: 'venom',
    trigger: 'Fire',
    color: '#ffad72',
    desc: 'Fire consumes venom. Each dose deals 45% attack in a 2.8 m blast. Scales with fire and venom.',
  },
  {
    id: 'red',
    name: 'Red lightning',
    mark: 'bleed',
    trigger: 'Storm',
    color: '#ff809f',
    desc: 'Storm consumes all cuts. Each deals 38% attack to the victim and one neighbor within 5 m. Scales with storm and bleed.',
  },
  {
    id: 'shatter',
    name: 'Shatter',
    mark: 'chill',
    trigger: 'Fire or crit',
    color: '#80ecff',
    desc: 'A direct critical hit or fire spell breaks chill for 65% attack as frost damage.',
  },
  {
    id: 'rift',
    name: 'Collapse',
    mark: 'void',
    trigger: 'Fire or storm',
    color: '#d9a2ff',
    desc: 'Detonate a seal early for 55% attack as void damage, plus 25% per other mark type before consumption.',
  },
  {
    id: 'fever',
    name: 'Fever',
    mark: 'venom',
    trigger: 'Bleed',
    color: '#b0ef72',
    desc: 'While venom and bleed overlap, both deal 50% more damage over time. Neither mark is consumed.',
  },
]
const make = (name, mark, desc, extra = {}) => ({ name, mark, desc, ...extra })
import { runeNames, ranged } from './callings.js'
export const runeTrees = {
  vanguard: [
    [
      make('Sawtooth', 'bleed', 'Cut on every strike. Critical hits inflict two cuts.', { double: true }),
      make('Adder fang', 'venom', 'Inject one dose per strike, or two on a critical hit.', {
        double: true,
      }),
    ],
    [
      make('Iron rain', 'bleed', 'Nova scatters hot shrapnel. Survivors take two cuts.', { count: 2 }),
      make('Black sun', 'void', 'Seal every survivor. Each new seal restores 2% health, up to 6% per cast.', {
        drain: true,
      }),
    ],
    [
      make('Plague wire', 'venom', 'Each jump injects two doses. Ignite them with Ember Nova.', {
        count: 2,
      }),
      make('Cold current', 'chill', 'Chill each target and deal an extra 25% attack as frost.', {
        frost: 0.25,
      }),
    ],
    [
      make('Venom flask', 'venom', 'Healing splashes three doses onto foes within 4 m.', {
        count: 3,
        radius: 4,
      }),
      make(
        'Blood price',
        'bleed',
        'Cut foes within 4 m twice. Gain 4% max health as a shield per foe, up to 12%.',
        { count: 2, radius: 4, guard: true },
      ),
    ],
    [
      make('Icebound', 'chill', 'Chill foes within 4 m and hit them for 40% attack as frost.', {
        radius: 4,
        frost: 0.4,
      }),
      make('Hollow shield', 'void', 'Seal foes within 4 m. Each new seal restores 2% health, up to 6%.', {
        radius: 4,
        drain: true,
      }),
    ],
  ],
  arcanist: [
    [
      make('Night ink', 'void', 'Inscribe a void seal on each dart target. Detonate it with fire or storm.'),
      make('Winter quill', 'chill', 'Darts chill and add 15% attack as frost.', { frost: 0.15 }),
    ],
    [
      make('Falling glass', 'bleed', 'Star shards cut survivors twice. Feed those cuts to Storm Ray.', {
        count: 2,
      }),
      make('Witchfire', 'venom', 'Scatter three doses on each survivor. Save them for the next fire hit.', {
        count: 3,
      }),
    ],
    [
      make(
        'Event horizon',
        'void',
        'Seal targets along the ray. Each new seal returns 2% health, up to 6%.',
        { drain: true },
      ),
      make('Prism frost', 'chill', 'Chill the entire line and deal 30% attack as frost.', { frost: 0.3 }),
    ],
    [
      make('Nightshade', 'venom', 'Bloom releases two doses on foes within 7 m.', { count: 2, radius: 7 }),
      make(
        'Harvest moon',
        'void',
        'Seal foes within 7 m and raise a 4% max health shield per foe, up to 12%.',
        { guard: true, radius: 7 },
      ),
    ],
    [
      make(
        'Razor mirrors',
        'bleed',
        'Cut enemies within 5 m once and cut attackers again when the veil absorbs damage.',
        { radius: 5, mirror: true },
      ),
      make(
        'Cold reflection',
        'chill',
        'Chill foes within 5 m. While the veil absorbs hits it chills attackers again.',
        { radius: 5, mirror: true },
      ),
    ],
  ],
}
for (const [k, src] of [
  ['ranger', 'arcanist'],
  ['reaver', 'vanguard'],
]) {
  runeTrees[k] = runeTrees[src].map((pair, i) =>
    pair.map((r, j) => ({
      ...r,
      name: runeNames[k][2 * i + j],
      desc: r.desc
        .replace(/Darts|darts/g, 'Arrows')
        .replace(/dart/g, 'arrow')
        .replace(/Storm Ray/g, 'Thunderbolt')
        .replace(/Nova/g, 'Grave pyre'),
    })),
  )
}
runeTrees.ranger[0][0] = make('Thorn tip', 'venom', 'Poison each target. Critical hits add two doses.', {
  double: true,
})
runeTrees.reaver[0][1] = make('Rot tooth', 'void', 'Mark survivors with a void seal for your next spell.')
const extraRunes={
  vanguard:[['chill','void'],['bleed','venom'],['bleed','void']],
  arcanist:[['venom','void'],['chill','bleed'],['venom','bleed']],
  ranger:[['bleed','void'],['venom','void'],['chill','venom']],
  reaver:[['venom','chill'],['bleed','chill'],['bleed','venom']]
}
const inscriptions={
  bleed:['Sawtooth','Cut each survivor. Storm consumes cuts.'],
  chill:['Rime','Chill each survivor for 3s.'],
  void:['Hollow','Seal each survivor for a fire or storm hit.'],
  venom:['Nightshade','Poison each survivor for 4s.']
}
for(const [kind,pairs] of Object.entries(extraRunes))
  for(const pair of pairs)runeTrees[kind].push(pair.map(mark=>make(inscriptions[mark][0],mark,inscriptions[mark][1])))
export const choices = (g, i) => runeTrees[g.archetype || 'vanguard'][i]
// The learned rune stays underneath a technique. Loadouts keep only the
// equipped choice. Knowledge of the first study belongs to this adventurer.
export const rangerTechniques = [
  null,
  make(
    'Spore volley',
    'venom',
    'At 80% enemy life or higher, poison the target and send 50% attack arrows to two neighbors within 4 m. Poison survivors.',
    {
      technique: 1,
      when: 'target at 80%+ life',
    },
  ),
  make(
    'Last fang',
    'bleed',
    'Below 40% enemy life, deal 45% more direct damage to the target and cut it twice.',
    {
      technique: 2,
      when: 'target below 40% life',
    },
  ),
]
export const rune = (g, i) => {
  const skill = g.build[i]
  const base = choices(g, i)?.[skill?.rune]
  if (base && i === 0 && g.archetype === 'ranger' && skill.technique)
    return rangerTechniques[skill.technique] || base
  return base
}
export const glowmawKills = (g) => g.bossHistory?.glow?.kills || 0
export function study(g, choice) {
  const skill = g.build[0]
  const n = glowmawKills(g)
  if (
    g.archetype !== 'ranger' ||
    ![0, 1, 2].includes(choice) ||
    !n ||
    skill.rune == null ||
    (g.enemies.length && g.phase !== 'dead') ||
    (choice && g.rangerStudy && g.rangerStudy !== choice && n < 2)
  )
    return false
  if (choice) g.rangerStudy ||= choice
  skill.technique = choice
  return true
}
export function autoStudy(g) {
  const skill = g.build[0]
  if (skill.technique != null || !glowmawKills(g) || g.archetype !== 'ranger') return
  const pref = g.plans[g.tactic]
  const finisher = pref.tag === 'boss' || ['weak', 'elite'].includes(pref.priority)
  study(g, g.rangerStudy || (finisher ? 2 : 1))
}
export const selected = (g) => g.slots.map((i) => rune(g, i)).filter(Boolean)
export function preferredRune(g, i) {
  const mage = ranged(g),
    tag = g.plans?.[g.tactic]?.tag
  const hasFire = g.build[1].known,
    hasStorm = g.build[2].known
  const active = selected(g).map((r) => r.mark)
  if (i === 0) {
    if (mage) return tag === 'defense' || g.stats.frost > g.stats.void + 12 ? 1 : 0
    if (!hasFire) return 0
    if (!hasStorm || tag === 'crowd' || g.gear.some((it) => it.relic === 'bloodthorn')) return 1
    return tag === 'boss' || g.stats.storm + g.stats.bleed > g.stats.fire + g.stats.venom ? 0 : 1
  }
  const weights = {
    bleed: (hasStorm ? 6 : 2) + g.stats.bleed / 10 + (active.includes('venom') ? 1 : 0),
    venom: (hasFire ? 5 : 2) + g.stats.venom / 10 + (active.includes('bleed') ? 1 : 0),
    void: (hasFire || hasStorm ? 4 : 2) + g.stats.void / 10,
    chill: (tag === 'defense' ? 8 : 3) + g.stats.frost / 10,
  }
  const score = ({ mark }) => weights[mark] - (active.includes(mark) ? 5 : 0)
  const [a, b] = choices(g, i)
  return score(b) > score(a) ? 1 : 0
}
export function stacks(e, mark) {
  if (mark === 'chill') return Number(e.chill > 0)
  if (mark === 'void') return Number(e.seal?.time > 0)
  const owners = mark === 'bleed' ? e.bleeds : e.venoms
  return owners ? Object.values(owners).reduce((n, a) => n + a.length, 0) : 0
}
export const activeMarks = (e) => Object.keys(marks).filter((k) => stacks(e, k) > 0)
export const fever = (e) => !!(stacks(e, 'bleed') && stacks(e, 'venom'))
// User-entered names can collide with object properties. Keep the original
// save keys for the two built-in heroes and namespace custom names.
export const markOwner = ({heroName}) => heroName === 'Ash' || heroName === 'Rowan' ? heroName : '$' + heroName
export function applyMark(g, e, mark, count = 1) {
  if (e.hp <= 0) return false
  if (mark === 'void') {
    if (e.seal) return false
    e.seal = { time: 3, owner: g.heroName }
  } else if (mark === 'chill') e.chill = 3
  else {
    const pool = mark === 'bleed' ? (e.bleeds ??= {}) : (e.venoms ??= {})
    const a = (pool[markOwner(g)] ??= [])
    for (let j = 0; j < count; j++) {
      // Preserve progress to the next pulse on a refresh. Fast attacks
      // could otherwise replace every stack before its first tick.
      const old = a.length === 3 ? a.shift() : 0
      a.push((mark === 'bleed' ? 3 : 4) - (Math.ceil(old) - old))
    }
  }
  return true
}
// Read all marks before consuming any. Hits from the same cast can never
// set up and detonate their own marks on a single target.
export function consume(e, element, crit, g) {
  const fire = element === 'fire',
    storm = element === 'storm'
  const result = []
  if (e.seal && (fire || storm)) {
    result.push(['rift', 0.55 + 0.25 * (activeMarks(e).length - 1)])
    delete e.seal
  }
  if (fire && stacks(e, 'venom')) {
    const mode = branchFor(g, 'flash')
    if (mode === 1) {
      // Spend the dose closest to expiring, including an ally's dose.
      let pool,
        index,
        remaining = Infinity
      for (const doses of Object.values(e.venoms))
        doses.forEach((v, i) => {
          if (v < remaining) {
            pool = doses
            index = i
            remaining = v
          }
        })
      pool.splice(index, 1)
      result.push(['flash', 0.9])
    } else {
      result.push(['flash', (mode === 2 ? 0.3 : 0.45) * stacks(e, 'venom')])
      delete e.venoms
    }
  }
  if (storm && stacks(e, 'bleed')) {
    result.push(['red', (branchFor(g, 'red') === 2 ? 0.25 : 0.38) * stacks(e, 'bleed')])
    delete e.bleeds
  }
  if (
    (branchFor(g, 'shatter') === 1
      ? !element
      : crit || fire || (!element && branchFor(g, 'shatter') === 2)) &&
    e.chill > 0
  ) {
    result.push(['shatter', [0.65, 1.25, 0.4][branchFor(g, 'shatter')]])
    e.chill = 0
  }
  return result
}
export function pulses(list, dt) {
  let n = 0
  for (let i = list.length - 1; i >= 0; i--) {
    const next = Math.max(0, list[i] - dt)
    if (Math.ceil(next) < Math.ceil(list[i])) n++
    if (next <= 0) list.splice(i, 1)
    else list[i] = next
  }
  return n
}
