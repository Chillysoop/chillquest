import { hasContracts } from './participation.js'
import { expeditionId, writId, newPosting, extraContracts } from './expeditions.js'
import { findSite, hunts, keeperPool } from './treasures.js'
import { commission, factions, rank, fieldBonus } from './factions.js'
import { along, base } from './road.js'
import { gateAt, hasPassage, townDecision } from './settlements.js'
import { field, nearest, seeded, pathfind, gap, memory } from './atlas.js'
import { huntTarget } from './crafting.js'

// Risk is independent of the posting's position on the board.
export const contracts = [
  {
    name: 'Lantern patrol',
    type: 'Vault',
    risk: 1,
    icon: 'fire',
    kind: 'cave',
    rule: 'The patrol stole the wick from the spring lantern. Its bearers shield the other guards. Take it back and light the spring lantern to reach the vault.',
    reward: 'Cinderwake',
    mage: 'Cometglass',
    steps: [
      ['hall', 'Recover the stolen wick'],
      ['passage', 'Light the spring lantern'],
      ['sanctum', 'Defeat the keeper'],
      ['vault', 'Open the lantern vault'],
    ],
  },
  {
    name: 'The dry vault',
    type: 'Vault',
    risk: 2,
    icon: 'gem',
    kind: 'dungeon',
    rule: 'No potions. Match the two halves of the seal before opening the vault.',
    reward: 'Glasswing Loop',
    mage: 'Prism of Dusk',
    steps: [
      ['den', 'Take a seal impression'],
      ['passage', 'Align the second seal'],
      ['sanctum', 'Defeat the keeper'],
      ['vault', 'Break the vault seal'],
    ],
  },
  { type: 'Treasure hunt', risk: 1, icon: 'map', field: true },
  { type: 'Bounty', risk: 2, icon: 'attack', field: true },
  { type: 'Commission', risk: 2, icon: 'shield', field: true },
  ...hunts,
  ...extraContracts,
]
const postings = [
  {
    treasure: 'The drowned payroll',
    lost: 'The flood washed a payroll ledger up at the ford. A month’s wages are missing. Read the ledger to learn where the millers buried the money.',
    trace: 'Read the wet ledger',
    sign: 'Find the millstone',
    hint: 'A muddy sketch on the last page shows a broken millstone. Find it at the bend in the river.',
    foe: 'Gristle Jack',
    affix: 'rush',
    kind: 'bone',
    tip: 'Gristle Jack robbed a wagon on the mill road. Inspect the broken cart for tracks. Dodge his charge and use bleed to break his guard.',
    evidence: 'Inspect the broken cart',
    guard: 'Defeat the toll thieves',
    gear: 'Turnpike Grips',
    slot: 6,
  },
  {
    treasure: 'The glassmaker’s hoard',
    lost: 'A sandstorm buried the glassworks with the owner’s gold inside. Find the clay tablet the last caravan left behind. It shows the way in.',
    trace: 'Find the clay tablet',
    sign: 'Read the kiln marks',
    hint: 'The tablet shows a kiln with a split chimney. Find the kiln and read the marks on its bricks.',
    foe: 'Vessa Coalhand',
    affix: 'pull',
    kind: 'wisp',
    tip: 'Vessa Coalhand seized the quarry and stopped the ash carts. Search the last cart for clues. Escape her pull and use venom to break her guard.',
    evidence: 'Search the ash cart',
    guard: 'Clear the furnace crew',
    gear: 'Cinderchain',
    slot: 9,
  },
  {
    treasure: 'Find the missing navigator’s instruments',
    lost: 'A navigator hid her instruments before she froze to death in the pass. Find the chart she left behind.',
    trace: 'Recover the star chart',
    sign: 'Align the star dial',
    hint: 'The chart shows a brass dial marked with a blue star. Turn it to find the buried instruments.',
    foe: 'Hollow Finch',
    affix: 'blink',
    kind: 'imp',
    tip: 'Hollow Finch ambushed a patrol on the observatory road. Look for their torn flags. Dodge his teleport attack and use void to break his guard.',
    evidence: 'Study the torn flags',
    guard: 'Defeat the outriders',
    gear: 'Nightfall Mantle',
    slot: 8,
  },
]
// Save the accepted case with the posting. A refresh only rotates after
// a payout. No case ID means the old, already accepted named hunt.
const cases=[
  [
    ['The empty flour carts','Flour carts arrive empty with their seals intact. Drive off the raiders at the last wagon.',
     'The cart has a trapdoor. A trail of flour leads to the thieves’ camp.',
     'A miller’s receipt bears the name Gristle Jack.','Gristle Jack','bone','rush'],
    ['The false ferry','Someone is selling passage on a ferry that never comes. Catch the ticket sellers by their cart.',
     'The tickets are still wet. The printing press must be close.',
     'The printing plate carries the seal of Rusk.','Rusk','imp','blink'],
    ['Salt in the wells','The wells taste of seawater. Stop the crew unloading barrels at the wellhead.',
     'Salt brine leaks from the barrels. Wheel tracks lead back to camp.',
     'A bill for the poisoned water names Old Brack.','Old Brack','slime','pull']
  ],[
    ['Cold kilns','The kilns went cold overnight. Break through the guards at the coal wagon.',
     'The coal sacks are full of sand. Follow the spilled coal to camp.',
     'Vessa Coalhand signed the order to divert the fuel.','Vessa Coalhand','wisp','pull'],
    ['The cracked bells','New bells crack on their first ring. Catch the crew switching metal at the ore cart.',
     'The bronze is coated clay. Follow the fresh clay prints.',
     'A mold at the camp bears Flintjaw’s mark.','Flintjaw','stone','push'],
    ['The ash tax','A patrol seized a shipment of medicine for unpaid taxes. Break their roadblock.',
     'The tax stamp is a potato cut in half. Their cart tracks lead to camp.',
     'The stolen medicine is packed for Red Noll.','Red Noll','bone','rush']
  ],[
    ['The missing patrol','A patrol vanished on a clear morning. Defeat the lookouts at their supply wagon.',
     'The patrol flags were cut into blindfolds. Follow the boot prints.',
     'The camp roster lists Hollow Finch as the jailer.','Hollow Finch','imp','blink'],
    ['The star thieves','The observatory has lost sight of the stars. Stop the crew hauling glass down the pass.',
     'The wagon carries a telescope lens. Its case points to a nearby camp.',
     'A buyer’s note names the thief as Pale Orr.','Pale Orr','wisp','pull'],
    ['The silent pass','The avalanche bells failed. Clear the raiders from the repair wagon.',
     'Someone cut every bell rope. Follow the loose strands to camp.',
     'A map marks the next rope that Crag intends to cut.','Crag','stone','rush']
  ]
]
export function caseNumber(g,t){
  const prior=g.settlements[t.id].contracts?.[3]
  if(prior?.cycle===g.cycle && !(prior.paid&&g.postgame&&!g.contract))return prior.caseId
  if(prior?.cycle===g.cycle&&prior.paid)return ((prior.caseId??0)+1)%3
  return ((g.worldSeed>>>0)+g.cycle+t.region)%3
}
export function posting(id, t, caseId) {
  const base = contracts[id]
  if (!base?.field) return base
  if (id === commission) {
    const f = factions[t.id]
    return { ...base, ...f.mission, icon: f.icon, gear: f.goods[2][0], affix: f.affix }
  }
  const p = postings[t.region]
  if(id===3&&cases[t.region]?.[caseId]){
    const [name,rule,track,reveal,foe,kind,affix]=cases[t.region][caseId]
    const formation=(caseId+t.region)%3
    const camp=['Break the camp shield','Stop the charging patrol','Clear the sharpshooters'][formation]
    return {...base,...p,foe,kind,affix,name,rule,track,reveal,formation,
      steps:[['cart','Defeat the wagon crew'],['camp',camp],['mark','Defeat '+foe],['gate','Deliver the proof']]}
  }
  return id === 2
    ? {
        ...base,
        ...p,
        name: p.treasure,
        rule: p.lost,
        steps: [
          ['chart', p.trace],
          ['dial', p.sign],
          ['dig', 'Dig for the buried cache'],
          ['gate', 'Return with the cache'],
        ],
      }
    : {
        ...base,
        ...p,
        name: p.foe,
        rule: p.tip,
        steps: [
          ['cart', p.evidence],
          ['camp', p.guard],
          ['mark', 'Slay ' + p.foe],
          ['gate', 'Deliver the proof'],
        ],
      }
}
export const recordFor = (g, t, id) => {
  const record = g.settlements[t.id].contracts?.[id]
  return record?.cycle === g.cycle && !(g.postgame && record.paid && !g.contract) ? record : null
}
export const boardVisible = (g, t) => hasContracts(g) && !!(g.contractsOpen || g.settlements[t.id].seen.waypoint)
export function available(g, t, id) {
  if(!hasContracts(g))return false
  const p = contracts[id]
  if (id >= expeditionId) return newPosting(g, t, id)
  if (p?.key) return keeperPool(g,p.keeper).includes(p.key) && !!g.settlements[t.id].unlocked && findSite(g, p.keeper) != null
  if (id === commission && rank(g, t.id) < 1) return false
  return !!p && (p.field ? !!g.settlements[t.id].unlocked && !recordFor(g, t, id)?.paid : !!g.contractsOpen)
}
export function matchesEntrance(g, id) {
  const p = contracts[id]
  if (!p || p.field || g.town || g.deep || g.phase !== 'door' || !['cave', 'dungeon'].includes(g.site))
    return false
  if (id === expeditionId) return true
  if (p.kind !== g.site) return false
  if (id >= writId) return g.area === 3 && g.settlements.kilnreach.unlocked
  if (p.key) return findSite(g, p.keeper) === g.area
  return true
}
export function idlePosting(g, t) {
  if (!hasContracts(g) || !g.contractRisk || g.lastContract === g.cycle || g.deep || g.trip || g.outing || g.contract) return
  const ids = {
    expedition: [expeditionId],
    relic: g.wantedRelic != null ? [g.wantedRelic] : [],
    treasure: [2],
    bounty: [3],
    vault: [1, 0],
    commission: [4],
    any: [3, 2, 4, 1, 0],
  }[g.contractMode || 'any']
  return ids.find(
    (id) =>
      contracts[id].risk <= g.contractRisk &&
      (contracts[id].field ? !!g.town : matchesEntrance(g, id)) &&
      available(g, t, id),
  )
}
export const stageText = (c) =>
  c.paid
    ? 'Contract complete'
    : c.stage === 2 && c.id === 2
      ? c.survey
        ? 'Dig at the survey mark'
        : 'Search dig site ' + (c.checked + 1) + ' of 3'
      : c.steps[c.stage]?.[1] || 'Returning to town'
export const stageKey = (c) => c.steps[c.stage]?.[0]
export const objective = (g) => {
  const c = g.contract
  if (!c || c.paid) return
  return c.field ? c.point : g.deep?.rooms.find((p) => p.kind === stageKey(c))
}
export function terms(g, t, id) {
  const current = recordFor(g, t, id)
  if (current) return current
  const region = t.region,
    caseId=id===3?caseNumber(g,t):undefined,
    p = posting(id, t, caseId)
  const target = id === 2 ? huntTarget(g) || { slot: [2, 5, 11][region], kind: g.archetype } : null
  const favor = townDecision(g, t)
  const survey = id === 2 && hasPassage(g, t)
  const bonus = id === 3 && !!favor && !hasPassage(g, t)
  return {
    id,
    townId: t.id,
    cycle: g.cycle,
    stage: 0,
    checked: 0,
    caseId,
    paid: false,
    target,
    survey,
    bonus,
    guildGold: fieldBonus(g),
    gold: (id === 2 ? 34 : id === commission ? 85 : 72) + region * 25 + (bonus ? 40 : 0) + fieldBonus(g),
    gems: id === 2 ? 6 + region : 4 + region,
    xp: 45 + region * 24 + (id === 3 ? 35 : id === commission ? 50 : 0),
    name: p.name,
  }
}
// The world seed fixes the search sites. Only the current clue is visible.
// Validate paths against the same terrain and ford that the player can see.
export function trail(g, t, c) {
  const a = t.area,
    gate = gateAt(a, g.worldSeed),
    m = field(g)
  const rand = seeded((memory(g).seed ^ ((g.cycle + 1) * 12791) ^ ((c.id + 1) * 17077) ^ ((c.caseId==null?0:c.caseId+1)*9473)) >>> 0)
  let prev = gate
  const spot = (u, v) => {
    // Prefer clearings wide enough for a camp, with a walkable fallback.
    let fallback
    for (let i = 0; i < 16; i++) {
      const x = along(a, u + Math.round((rand() - 0.5) * 8)),
        z = base(a) + v + Math.round((rand() - 0.5) * 8)
      const p = nearest(m, { x, z })
      if (gap(p, prev) < 6) continue
      const open = [
        [-3, 0],
        [3, 0],
        [0, -3],
        [-2, -2],
        [2, -2],
        [0, 2],
      ].every(([dx, dz]) => m.free(p.x + dx, p.z + dz))
      if (!open && fallback) continue
      if (!pathfind(m, prev, p).length) continue
      fallback = { x: p.x, z: p.z, kind: 'contract' }
      if (open) break
    }
    if (!fallback) {
      const road = pathfind(m, prev, gate)
      const pt = road.find((p) => gap(p, prev) > 5) || gate
      fallback = { x: pt.x, z: pt.z, kind: 'contract' }
    }
    prev = fallback
    return fallback
  }
  const side = rand() < 0.5 ? -1 : 1
  const points =
    c.id === 2
      ? [spot(24, -15), spot(34, side * 9), spot(43, side * 22), spot(53, side * 17), spot(57, side * 28)]
      : c.id === commission
        ? [spot(14, -15), spot(31, side * 15), spot(49, side * 25)]
        : [spot(29, -17), spot(39, side * 8), spot(55, side * 22)]
  return { points, gate: { ...gate, kind: 'contract' }, buried: Math.floor(rand() * 3) }
}
export function currentPoint(c) {
  if (c.stage === 3) return c.gate
  if (c.stage === 2 && c.id === 2) return c.points[2 + (c.survey ? c.buried : c.checked)]
  return c.points[c.stage]
}
