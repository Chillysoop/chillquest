import { trialPlan, selections, eligibleTrial, canFocus, beginTrial } from './trials.js'
import { hunts, firstHunt } from './treasures.js'
export const expeditionId = firstHunt + hunts.length,
  writId = expeditionId + 1
export const dangers = [
  ['High water', 'The hall floods. Storm wardens can electrify the water.', 1],
  ['Furnace run', 'A furnace sweeps the den. Burning oil threatens both sides.', 1],
  ['Drought', 'No potions. Enemy weapons are 25% stronger.', 2],
  [
    'The Unbound',
    'Survive three phases of the Unbound without potions. Crown treasures are more common.',
    2,
  ],
]
export const families = [
  ['Thunderhead', 'Storm damage and a Sky Choir piece.'],
  ['Bulwark', 'Armor and a Wintertide piece.'],
  ['Kindling', 'Fire damage and a Cinder Court piece.'],
  ['Guardian', 'One of the district guardian’s two trophies. Look for a hidden crown treasure.'],
]
export const routes = [
  [
    'Call Lio',
    'His testimony opens a side door past the watch. Guild scouts protect the trail.',
    'Seal of Witness',
    'Guild patrol',
  ],
  [
    'Steal the seal',
    'Slip through the tunnels and lift the seal. An angry toll collector will hunt the road.',
    'Counterfeit Mark',
    'Toll collectors',
  ],
  [
    'Challenge the keeper',
    'Fight through the main storehouse. The rescued watch clears the road.',
    'Watch Captain’s Chain',
    'Iron patrol',
  ],
]
export const extraContracts = [
  {
    name: 'Expedition',
    type: 'Expedition',
    icon: 'map',
    risk: 1,
    kind: 'dungeon',
    steps: [
      ['hall', 'Enter the hall'],
      ['den', 'Cross the den'],
      ['sanctum', 'Defeat the guardian'],
      ['vault', 'Claim the prize'],
    ],
  },
  ...routes.map(([name, rule, reward], i) => ({
    name,
    type: 'The forged writ',
    icon: 'map',
    risk: i === 2 ? 2 : 1,
    kind: 'dungeon',
    rule,
    reward,
    mage: reward,
    steps: [
      ...(i === 0
        ? [
            ['passage', 'Follow Lio'],
            ['den', 'Collect the records'],
            ['hall', 'Expose the forgery'],
            ['sanctum', 'Break the seal guardian'],
          ]
        : i === 1
          ? [
              ['hall', 'Find the tunnel'],
              ['passage', 'Evade the watch'],
              ['den', 'Steal the seal'],
              ['sanctum', 'Break the seal guardian'],
            ]
          : [
              ['hall', 'Enter the storehouse'],
              ['den', 'Take the key'],
              ['sanctum', 'Defeat the keeper'],
            ]),
      ['vault', 'Recover the writ'],
    ],
  })),
]
export const destinations = (g) =>
  Object.entries(g.atlas).flatMap(([area, m]) =>
    ['dungeon', 'cave'].filter((k) => m.seen[k] || m.claimed[k]).map((kind) => ({ area: +area, kind })),
  )
export const unlocked = (g) => [0, 1, 2].every((i) => g.expeditionWins?.[i])
export function itineraryFor(g) {
  const sites = destinations(g),
    p = g.expeditionPlan || {}
  const atDoor = !g.town && !g.deep && g.phase === 'door' && ['dungeon', 'cave'].includes(g.site)
  const site = atDoor
    ? sites.find((s) => s.area === g.area && s.kind === g.site)
    : sites.find((s) => s.area === p.area && s.kind === p.kind) || sites[0]
  if (!site) return
  const danger = dangers[p.danger] && (p.danger !== 3 || unlocked(g)) ? p.danger : 0
  const family = danger === 3 ? 3 : families[p.family] ? p.family : 0
  const depth = Math.max(1, Math.min(p.depth || 1, (g.bestDepth || 0) + 1, 10))
  const opts = trialPlan(g, p, depth)
  const risk = dangers[danger][2] + Math.floor(depth / 2) + selections(opts.trial).length
  return { ...site, danger, family, depth, risk, ...opts }
}
export function planTrip(g, what, v) {
  const p = itineraryFor(g)
  if (!p) return false
  if (!Number.isInteger(v) || g.contract) return false
  if (what === 'trial' && !g.ascension && (v === 0 || eligibleTrial(g, v))) {
    p.trial = v
    if (!canFocus(g, v, p.focus)) p.focus = -1
  } else if (what === 'trialFocus' && p.trial && p.depth >= 2 && (v === -1 || canFocus(g, p.trial, v))) p.focus = v
  else if (what === 'danger' && dangers[v] && (v !== 3 || unlocked(g))) p.danger = v
  else if (what === 'depth' && v > 0 && v <= Math.min(10, (g.bestDepth || 0) + 1)) p.depth = v
  else if (what === 'family' && families[v] && p.danger !== 3) p.family = v
  else return false
  g.expeditionPlan = p
  return true
}
export function newPosting(g, t, id) {
  if (id === expeditionId) {
    const p = itineraryFor(g)
    return !!(p && g.contractsOpen && (!g.idle || p.risk <= g.contractRisk))
  }
  if (id >= writId && id < writId + 3)
    return !g.storehouse && t.id === 'kilnreach' && (id !== writId || g.lioSafe) && !g.idle
  return false
}
// A cleared campaign keeps the local roster and rewards, but uses the
// final district's enemy budget. Freeze the rules when the party enters.
export function dangerRule(g,i){
  return g.postgame && i===2
    ? 'No potions. Enemy attacks deal 25% more damage. Healing in combat is halved.'
    : dangers[i][1]
}
export function depthBudget(g,p) {
  const steps=p.depth-1
  if(!g.postgame)return {life:1.27**steps,damage:1.135**steps,bonus:0}
  return {
    life:1.17**steps,damage:1.13**steps,bonus:Math.floor(p.depth/3),
    groupLife:5+.55*p.depth,groupDamage:1+.04*p.depth,
    guardianDamage:p.danger===3 ? 1.28+.046*p.depth : 1,
    party:1
  }
}
export function configureDepth(g) {
  const c = g.contract,
    d = g.deep
  if (c.route != null) {
    const quiet = c.route === 0
    c.clue = routes[c.route][1]
    if (c.route < 2) {
      // Lio and the stolen seal bypass human guards, but the vault is
      // protected by a construct on every route.
      g.wild = g.wild.filter((e) => e.boss || (!quiet && ['under-den', 'under-hall'].includes(e.pack)))
      const guardian = g.wild.find((e) => e.id === d.bossId)
      if (quiet) guardian.hp = guardian.max = Math.round(guardian.max * 0.7)
      if (quiet) Object.assign(g.hero, { x: d.rooms[3].x, z: d.rooms[3].z })
    }
  }
  const p = c.expedition
  if (!p) return
  beginTrial(c)
  c.name = 'Depth ' + (p.depth || 1) + ' · ' + dangers[p.danger][0] + ' · ' + families[p.family][0]
  c.clue = dangerRule(g,p.danger)
  const budget=depthBudget(g,p)
  if(g.postgame){
    p.bonus=budget.bonus
    if(p.danger===2)p.drought=true
  }
  for (const e of g.wild) {
    if (g.postgame) {
      // Smaller packs must survive the opening volley long enough to move.
      const health=e.boss?1:budget.groupLife
      e.hp=e.max=Math.round(e.max*health*budget.party)
      if(!e.boss)e.dmg*=budget.groupDamage
      if(e.boss){
        e.volley=1.6
        e.speed*=1.32
        e.interval=1.38
      }
    }
    if(p.depth>1){
      e.max=e.hp=Math.round(e.hp*budget.life)
      e.dmg*=budget.damage
    }
    if (p.danger === 0 && e.pack === 'under-hall') {
      e.spark = 'water'
      e.kind = 'wisp'
      e.range = 4.5
    }
    if (p.danger === 2) e.dmg *= 1.25
    if (p.danger === 3 && e.elite && e.pack === 'under-guard') {
      Object.assign(e, {
        unbound: true,
        size: 1.6,
        keeper: undefined,
      })
      e.hp = e.max = Math.round(e.max * (g.postgame?1.38:1.9))
      e.dmg *= g.postgame ? budget.guardianDamage : 1.28
    }
  }
}

export const waresByRoute = [
  ['Witness Mantle', 8, 'focus'],
  ['Smuggler’s Clasp', 7, 'crit'],
  ['Watch Plate', 1, 'def'],
]
