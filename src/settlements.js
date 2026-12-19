import { marchJobs } from './marches.js'
import { along, base } from './road.js'

// Each settlement has a gate on a real survey grid. The two excursions use
// side roads leading out of that gate and share the region's terrain.
export const towns = [
  {
    id: 'hearthmere',
    name: 'Hearthmere',
    area: 0,
    region: 0,
    accent: '#8ce2a0',
    gate: [23, -30],
    banner: 0x26866e,
    roof: 0xc4452e,
    sky: 0xffdf8c,
    motto: 'A mill town among the willows',
    owners: ['Tess', 'Rue', 'Bram'],
    keeper: 'Nell',
    role: 'Ferrymaster',
    market: 'Willow Market',
    specialty: 'Fleetfoot boots',
    slot: 3,
    bonus: 'speed',
    signature: 'Willowstride',
    brew: 'River mint',
    brewText: 'Restore health and refill potions for 14 gold.',
    cost: 14,
    jobs: [
      {
        title: 'The Silent Ferry',
        line: 'The market ferry ran aground in the dark. Its bell broke loose and rolled into the mud. Light both river lamps and bring me the bell so I can get the boat running again.',
        stages: [
          ['lamp', 'Light the first river lamp'],
          ['lamp', 'Light the far river lamp'],
          ['chest', 'Recover the ferry bell'],
        ],
        foe: 'Mudcap',
        pack: ['slime', 'imp'],
        ending: 'Hear that bell? The market ferry just brought in our first load of flour in three days.',
        gift: 'Ferryman’s Treads',
        slot: 3,
      },
      {
        title: 'One Last Passenger',
        line: 'Fen went looking for her missing father. He ran the old ferry. I found her red ribbon caught on the briars by the landing. Please bring her home.',
        stages: [
          ['cloth', 'Find Fen’s ribbon'],
          ['rescue', 'Rescue Fen'],
        ],
        foe: 'Briarjaw',
        pack: ['imp', 'slime'],
        ending: 'Fen’s safe. She says she heard her father knocking under the old dock. We searched the river for him for weeks.',
        gift: 'Ribbon of the Reed',
        slot: 2,
      },
    ],
  },
  {
    id: 'kilnreach',
    name: 'Kilnreach',
    area: 3,
    region: 1,
    accent: '#ffb764',
    gate: [24, -30],
    banner: 0xb23e21,
    roof: 0x305c70,
    sky: 0xffb247,
    motto: 'Brass kilns above the amber ford',
    owners: ['Holt', 'Pella', 'Varr'],
    keeper: 'Orsa',
    role: 'Kiln tender',
    market: 'Coppersmith Row',
    specialty: 'Tempered blades',
    slot: 0,
    bonus: 'atk',
    signature: 'Bellows Edge',
    brew: 'Ember salts',
    brewText: 'Gain a 30% health shield when the next fight begins.',
    cost: 21,
    jobs: [
      {
        title: 'Thieves of the First Flame',
        line: 'The Slag Keeper stole the coal we use to light every furnace in town. Follow the trail of hot cinders, kill the thief and bring back that coal.',
        stages: [
          ['crystal', 'Read the cinder tracks'],
          ['hunt', 'Defeat the slag keeper'],
          ['chest', 'Take back the first coal'],
        ],
        foe: 'The Slag Keeper',
        pack: ['stone', 'imp'],
        ending: 'I split the coal between the furnaces. There’s a fire going in every house in Kilnreach tonight.',
        gift: 'Firstfire Edge',
        slot: 0,
      },
      {
        title: 'The Long Night Shift',
        line: 'Ashwing put out both kilns while the night crew slept. The workers woke up with frost on their blankets. Relight the copper and brass kilns.',
        stages: [
          ['kiln', 'Fire the copper kiln'],
          ['kiln', 'Fire the brass kiln'],
        ],
        foe: 'Ashwing',
        pack: ['wisp', 'stone'],
        ending: 'The pipes are hot again. The night crew hung their wet blankets over them to dry.',
        gift: 'Mantle of the Kiln',
        slot: 1,
      },
    ],
  },
  {
    id: 'starwatch',
    name: 'Starwatch',
    area: 6,
    region: 2,
    accent: '#a6d6ff',
    gate: [22, -30],
    banner: 0x7142bc,
    roof: 0x5742a3,
    sky: 0x91edff,
    motto: 'An observatory carved into the ice',
    owners: ['Jori', 'Lyra', 'Senn'],
    keeper: 'Vela',
    role: 'Astronomer',
    market: 'Moonstone Exchange',
    specialty: 'Star-cut rings',
    slot: 2,
    bonus: 'crit',
    signature: 'Starfall Signet',
    brew: 'Moonwater',
    brewText: 'Restore health and gain Oakskin for the next fight.',
    cost: 26,
    jobs: [
      {
        title: 'The Missing Constellation',
        line: 'Three crystals fell out of our star chart in the storm. They’re glowing in the snow by the river. Tune all three so I can guide our scouts home.',
        stages: [
          ['crystal', 'Tune the first fallen star'],
          ['crystal', 'Tune the blue star'],
          ['crystal', 'Tune the last fallen star'],
        ],
        foe: 'Frostglass',
        pack: ['wisp', 'bone'],
        ending: 'The constellation is whole again. I can plot a way home.',
        gift: 'Orbit of Winter',
        slot: 2,
      },
      {
        title: 'The Keeper Beyond the Veil',
        line: 'Tor followed a blue light onto the ice. It moves farther out every time he gets close. Put it out and bring him back to the observatory.',
        stages: [
          ['lamp', 'Extinguish the false star'],
          ['rescue', 'Rescue Tor'],
        ],
        foe: 'The Pale Echo',
        pack: ['bone', 'wisp'],
        ending: 'Tor’s hands were so cold I had to cut his gloves off. He’s sitting by the fire now, showing the scouts which stretch of ice to avoid.',
        gift: 'Steps of the Navigator',
        slot: 3,
      },
    ],
  },
]
for (const town of towns)
  town.jobs.forEach((job, i) => {
    job.xp = 32 + town.area * 6 + 12 * i
    job.gold = 24 + town.area * 4 + 10 * i
    job.quality = Math.min(4, 2 + town.region + i)
    job.tier = 2 + town.area + i
  })
export const byId = Object.fromEntries(towns.map((t) => [t.id, t]))
export const townAt = (area) => towns.find((t) => t.area === area)
export const found = (g, t) => !!(t && g.settlements?.[t.id]?.unlocked)
export const anyFound = (g) => towns.some((t) => found(g, t))
// The story belongs to the settlement. Road jobs reset on the next journey,
// but the decision and the rescue it can unlock follow the campaign save.
export const decisions = {
  hearthmere: {
    title: 'One boat, two shores',
    line: '“The market ferry is ready. Should I take travelers across to the crypt steps or haul supplies for Tess?”',
    passage: 'Floodgate Steps',
    raid: 'Mudbank Reavers',
    options: [
      [
        'crossing',
        'map',
        'Restore the crossing',
        'Open the west crossing and the Floodgate Steps into Thornwatch Crypt.',
      ],
      [
        'supply',
        'belt',
        'Supply the market',
        'Tess stocks the Tideweave belt and sells Reed for 14 gold at Willow Market.',
      ],
    ],
  },
  kilnreach: {
    title: 'The last lift',
    line: '“Runa’s trapped in the quarry. I heard her hammer this morning. Our last cable can reach her or fix the lift into the tunnels. Which do we do?”',
    passage: 'Cinder Lift',
    raid: 'Cinderbreakers',
    options: [
      ['lift', 'map', 'Open the lift', 'Open the Cinder Lift into the Sepulcher of Ash.'],
      [
        'smith',
        'forge',
        'Reach the smith',
        'Open a rescue trail for Runa. Bring her home to learn two new component recipes at every forge.',
      ],
    ],
  },
  starwatch: {
    title: 'A light in the pass',
    line: '“We have one searchlight. Should I use it to find the prison stairs under the ice or help our guards spot ambushes in the pass?”',
    passage: 'Moon Stair',
    raid: 'The Pale Watch',
    options: [
      ['stair', 'map', 'Turn the lens', 'Reveal the Moon Stair into Rimewatch Prison.'],
      [
        'watch',
        'shield',
        'Guard the pass',
        'Station sentries at Starwatch. Take 20% less damage from elites and bosses across Starfall.',
      ],
    ],
  },
}
export const townDecision = (g, t) => g.settlements[t.id].choice
export const canDecide = (g, t) => {
  const v = g.settlements[t.id]
  return !v.choice && !!(v.earned || v.jobs[0] === 'done')
}
export const hasPassage = (g, t) => !!t && townDecision(g, t) === decisions[t.id].options[0][0]
export const watchProtects = (g, e) =>
  g.area >= 6 && g.settlements?.starwatch?.choice === 'watch' && !!(e.boss || e.elite)
export const passagePoint = (t) => ({ kind: 'postern', x: along(t.area, 20), z: base(t.area) - 18 })
export const raidPoint = (t) => ({ x: along(t.area, 25), z: base(t.area) - 23 })
// The old wharf ends in the east bank. Its hidden berth never reaches
// the west bank, even when Nell has chosen to supply the market.
export const landing = { x: 18, z: -8 }
export const berth = { x: 15, z: -8 }
export const smithJob = {
  title: 'A Hammer in the Dark',
  line: 'Runa’s hammering on her chains to tell us where she is. Look for her leather apron on the quarry road. Kill the Chain Warden and bring her home.',
  stages: [
    ['cloth', 'Find Runa’s apron'],
    ['hunt', 'Defeat the Chain Warden'],
    ['rescue', 'Free Runa'],
  ],
  foe: 'Chain Warden',
  pack: ['stone', 'bone', 'wisp'],
  ending:
    'Runa has set up her anvil beside Varr. Ask for her Sunsteel and Witchglass recipes at any forge.',
  gift: 'Hammerhand',
  slot: 6,
  quality: 3,
  tier: 7,
  gold: 62,
  xp: 100,
  favor: 'Sunsteel adds attack and bleed. Witchglass adds haste and void damage.',
}
export const localStories = (g, t) => {
  const jobs = g.cycle ? marchJobs[t.region] : t.jobs
  return t.id === 'kilnreach' && townDecision(g, t) === 'smith' ? [...jobs, smithJob] : jobs
}
export const jobFor = (g) => g.outing && localStories(g, byId[g.outing.townId])[g.outing.index]
// One settlement per valley. The town and the roads leading to its gate
// share the same survey, even before its district enters the active scene.
export function gateAt(a, seed) {
  const t = townAt(a)
  if (!t) return null
  let u = t.gate[0],
    v = t.gate[1]
  if (Number.isInteger(seed)) {
    let k = Math.imul((seed + 1) ^ Math.imul(a + 3, 0x9e3779b1), 0x85ebca6b) >>> 0
    k = Math.imul(k ^ (k >>> 16), 0xc2b2ae35) >>> 0
    u = 20 + (k % 16)
    v = -28 - ((k >>> 9) % 6)
  }
  return { kind: 'settlement', x: along(a, u), z: base(a) + v }
}
export const backroads = (a, index) =>
  (index === 2
    ? [
        [27, -21],
        [31, -7],
        [41, -11],
      ]
    : index
      ? [
          [31, -7],
          [27, -26],
        ]
      : [
          [23, 9],
          [24, 18],
          [27, 26],
        ]
  ).map(([x, z], i) => ({ kind: 'errand' + i, x: along(a, x), z: base(a) + z }))
export function jobState(g, t, i) {
  if (!found(g, t)) return 'locked'
  if (g.outing?.townId === t.id && g.outing.index === i) return 'active'
  return g.settlements[t.id].jobs[i]
}
export const objectiveText = (g) =>
  jobFor(g)?.stages[g.outing.step]?.[1] || 'Return to ' + byId[g.outing.townId].keeper
