import { district } from './participation.js'
// A town keeps its own record. Standing belongs to the campaign, not a hero.
export const ranks = ['Stranger', 'Friendly', 'Honored', 'Revered']
export const thresholds = [0, 20, 50, 100]
export const commission = 4
export const factions = {
  hearthmere: {
    name: 'Hearthmere Trading Guild',
    short: 'Trading Guild',
    color: '#79e7bc',
    ink: 0x159979,
    icon: 'coin',
    rival: 'kilnreach',
    patrol: 'Guild outrider',
    benefit: 'Earn 30 extra gold on each field contract signed after joining.',
    story:
      'The millers send grain upriver on credit. They need someone who can get a caravan past the toll gangs.',
    enemy: 'The Silt Knives',
    hunter: 'Mara Halfpenny',
    kind: 'bone',
    affix: 'rush',
    goods: [
      ['Wharfwalker Boots', 3, { speed: 7, hp: 14 }],
      ['Coinspinner Ring', 2, { crit: 7, speed: 6 }],
      ['The Last Dividend', 9, { leech: 4, crit: 8, speed: 6 }],
    ],
    mission: {
      name: 'The missing witness',
      rule: 'Smugglers wrecked Lio’s wagon after he caught them collecting tolls twice. Find him at the wreck and recover the ledger that proves it.',
      steps: [
        ['cart', 'Find Lio at the wreck'],
        ['ledger', 'Recover the toll ledger'],
        ['duel', 'Defeat the lockmaster at the toll house'],
        ['gate', 'Bring Lio home'],
      ],
      clues: [
        'Lio travels with you. His ledger is with the toll collectors.',
        'The ledger bears the lockmaster’s seal. Confront her at the toll house.',
        'The road is safe. Escort Lio back to Hearthmere.',
      ],
      leader: 'Senn, the Lockmaster',
      pack: ['bone', 'wisp', 'imp'],
      title: 'Witness rescued',
    },
  },
  kilnreach: {
    name: 'Kilnreach Ironbound',
    short: 'Ironbound',
    color: '#ffaf79',
    ink: 0xdf5d32,
    icon: 'forge',
    rival: 'starwatch',
    patrol: 'Ironbound scout',
    benefit: 'Spend one fewer crystal per gear upgrade at every forge, down to one.',
    story:
      'The smiths chained the old furnaces shut. They need a steady hand to fetch the heat still beating below the slag.',
    enemy: 'The Brass Maw',
    hunter: 'Torv Blacktongue',
    kind: 'stone',
    affix: 'pull',
    goods: [
      ['Rivetguard Gloves', 6, { atk: 5, def: 4 }],
      ['Crucible Harness', 1, { def: 7, fire: 18 }],
      ['Heart of the Kiln', 7, { atk: 9, bleed: 20, fire: 20 }],
    ],
    mission: {
      name: 'Heat of the first forge',
      rule: 'A slag giant has taken over the kiln. Steal its furnace heart and cool it in the spring. The hardened shell will protect you when you fight the giant.',
      steps: [
        ['core', 'Seize the furnace heart'],
        ['spring', 'Quench the heart'],
        ['duel', 'Defeat the slag giant'],
        ['gate', 'Deliver the tempered heart'],
      ],
      clues: [
        'The heart spits sparks. Find the cooling spring.',
        'The tempered shell shields you for 30% of maximum health.',
        'Carry the tempered heart back to the kiln.',
      ],
      leader: 'Bront the Unfired',
      pack: ['stone', 'imp', 'bone'],
      title: 'Heart recovered',
    },
  },
  starwatch: {
    name: 'Starwatch Sentinels',
    short: 'Sentinels',
    color: '#a5c6ff',
    ink: 0x557dda,
    icon: 'bolt',
    rival: 'hearthmere',
    patrol: 'Sentinel ranger',
    benefit: 'You take 10% less damage from elites and bosses everywhere.',
    story:
      'The watch keeps the beacons lit above the pass. Tonight a false signal is drawing travelers into the mist.',
    enemy: 'The Pale Choir',
    hunter: 'Nix of the Hollow Moon',
    kind: 'wisp',
    affix: 'blink',
    goods: [
      ['Nightglass Hood', 5, { storm: 14, frost: 14 }],
      ['Beacon Mantle', 8, { stormRes: 14, frostRes: 14, def: 5 }],
      ['Moonlit Orrery', 11, { storm: 25, frost: 25, crit: 7 }],
    ],
    mission: {
      name: 'A sky without stars',
      rule: 'Oriel is luring travelers off the road with a false beacon. Light both watchfires to summon a ranger, then defeat Oriel and take the lens.',
      steps: [
        ['beacon', 'Light the north watchfire'],
        ['signal', 'Relight the second beacon'],
        ['duel', 'Defeat Oriel at the false beacon'],
        ['gate', 'Return the moon lens'],
      ],
      clues: [
        'The first flame catches. A second tower lies beyond the pass.',
        'A Sentinel ranger has answered the signal and will cover you.',
        'Return to Starwatch with the moon lens.',
      ],
      leader: 'Oriel, the False Light',
      pack: ['wisp', 'bone', 'wisp'],
      title: 'Watchfire lit',
    },
  },
}
export const standing = (g, id) => g.settlements[id].standing || 0
export const rank = (g, id) => thresholds.filter((n) => standing(g, id) >= n).length - 1
export const eligible = (g, id) => !g.alliance && !!g.settlements[id]?.unlocked && rank(g, id) >= 2
export const contractFavor = [5, 5, 15, 20, 25]
export function contractStanding(g, id, index) {
  const v = g.settlements[id]
  return v.favors?.['contract' + index] === g.cycle
    ? 0
    : Math.min(100 - standing(g, id), contractFavor[index])
}
const awards = { rescue: 5, rival: 10, trail: 5, job: 15, choice: 5, raid: 10, hunter: 10 }
// Keep receipts for the current journey only. The one-time decisions and
// raids already have permanent, mutually exclusive states on the settlement.
export function credit(g, id, source, index = 0) {
  const v = g.settlements[id]
  if (!v || !factions[id] || standing(g, id) >= 100) return
  const points = source === 'contract' ? contractFavor[index] : awards[source]
  if (!points) return
  const key = source + index
  const book = (v.favors ??= {})
  const cycle = ['choice', 'raid'].includes(source) ? -1 : g.cycle
  if (book[key] === cycle || book[cycle+'.'+key]) return
  // Visiting earlier chapters must never make a previously paid award available.
  if(book[key]!=null)book[book[key]+'.'+key]=true
  book[key] = cycle
  const old = standing(g, id),
    from = rank(g, id)
  // Routine work slows at Honored. Contracts and explicit commitments keep full weight.
  const routine=['trail','rescue','job','rival'].includes(source)
  const gain=old>=50 && routine ? Math.ceil(points/3) : points
  v.standing = Math.min(100, old + gain)
  const to = rank(g, id)
  if (district(g)>=2 && from < 2 && eligible(g, id) && !g.idle) g.invitation = id
  return { id, points: v.standing - old, rank: to, promoted: from < to }
}
// Only count completed work with an actual record. Loading is never an
// opportunity to earn a second payout or silently take a pledge.
export function reconcile(g, towns) {
  for (const t of towns) {
    const v = g.settlements[t.id]
    if (v.favors) continue
    v.favors = {}
    for (let i = t.area; i < t.area + 3; i++) if (g.quests[i] === 'done') credit(g, t.id, 'trail', i)
    v.jobs.forEach((state, i) => {
      if (state === 'done') credit(g, t.id, 'job', i)
    })
    if (v.choice) credit(g, t.id, 'choice')
    if (v.raid === 'cleared') credit(g, t.id, 'raid')
    for (const c of Object.values(v.contracts || {}))
      if (c.paid && c.cycle === g.cycle) credit(g, t.id, 'contract', c.id)
  }
}
export function relation(g, id) {
  if (g.alliance === id) return 'Ally'
  return factions[g.alliance]?.rival === id ? 'Rival' : 'Independent'
}
export function recipeCost(g, id, index) {
  const shift = { Ally: -20, Rival: 20, Independent: 0 }[relation(g, id)]
  return [(index === 1 ? 65 : 100) + shift, index === 1 ? 8 : 14]
}
export const fieldBonus = (g) => (g.alliance === 'hearthmere' ? 30 : 0)
export const shieldBonus = (g, e) => (g.alliance === 'starwatch' && (e.elite || e.boss) ? 0.9 : 1)
export function patrolFor(g) {
  if (g.town || g.trip || g.outing || g.deep || g.phase === 'dead' || g.phase === 'win') return
  if (g.contract)
    return g.contract.id === commission && g.contract.townId === 'starwatch' && g.contract.stage >= 2
      ? 'starwatch'
      : null
  return g.alliance
}

export const activeRanger = (g) =>
  g.ranger && g.ranger.area === g.area && g.ranger.guild === patrolFor(g) ? g.ranger : null
export const escorting = (g) =>
  g.contract?.route === 0 ||
  (g.contract?.id === commission && g.contract.townId === 'hearthmere' && g.contract.stage >= 1)
