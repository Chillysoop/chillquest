import { clear, gap, surface } from './atlas.js'
import { towns, landing, berth } from './settlements.js'
import { here } from './road.js'
import { unsafe } from './wilds.js'
import { CLICK, canPin, placePin } from './scout.js'
import { decision } from './decisions.js'
import { remember, landingLead } from './homecoming.js'

// Story records belong to the campaign. Only a fresh sighting can put the
// wharf on this journey's map. The quest survives a complete change of atlas.
export const sighted = (g) => g.shore?.sawCycle != null && g.shore.sawCycle === g.cycle
const bellWorn = (g) =>
  g.gear[9]?.relic === 'undertow'
const tone = '#97eddf'
function announce(g, log, kind, key, text, icon = 'leaf') {
  log(g, icon, text, tone)
  // Retire this story's own task once it has become a permanent change.
  const completed = {
    'bell-answer': ['second-rope', 'bell-match', 'bell-loan'],
    'fen-lamp': ['bell-tally'],
    'torn-end': ['torn-victory'],
    'smith-display': ['smith-witness'],
  }[key]
  if (completed?.includes(g.homecoming?.lead?.key)) delete g.homecoming.lead
  remember(g, kind, key, text, 'shore')
}
export function findPossession(g, match) {
  for (const [list, where] of [
    [g.gear, 'equipped'],
    [g.bag, 'in your pack'],
    [g.overflow, 'in held loot'],
    [g.storage, 'in the town chest'],
  ]) {
    const it = list?.find(match)
    if (it) return { it, where }
  }
  const drop = g.drops?.find((p) => match(p.it))
  if (drop) return { it: drop.it, where: 'on the ground' }
}
export const locateBell = (g) => findPossession(g, (it) => it.relic === 'undertow')
export const canBorrow = (g) =>
  g.shore?.sawCycle != null &&
  !g.shore.answered &&
  !g.shore.loan &&
  !!g.keeperKills?.[0] &&
  !locateBell(g)
export function borrowClapper(g, log) {
  if (g.town?.id !== 'hearthmere' || !here(g, 'localJob') || !canBorrow(g)) return false
  g.shore.loan = true
  announce(g, log, 'lead', 'bell-loan', 'Nell lent you a bell clapper. Take it to the old ferry landing.')
  return true
}
export function linkBell(g, log) {
  const s = g.shore
  if (s?.sawCycle == null || s.linked || s.answered || !g.collection?.undertow) return
  s.linked = true
  announce(
    g,
    log,
    'lead',
    'bell-match',
    'Equip the Undertow Bell and return to the old ferry landing.',
    'pendant',
  )
}
export const fenHome = (g) =>
  !!(g.shore?.fenHome || (!g.cycle && g.settlements.hearthmere.jobs[1] === 'done'))
// Her rescue is seasonal. In the Marches a visiting Fen can still read the
// tally, without crediting the player for a rescue they never undertook.
export const fenVisiting = (g) => fenHome(g) || !!(g.cycle && g.shore?.tally)
export function identifyTally(g, log) {
  const s = g.shore
  if (!s?.tally || s.lit || g.town?.id !== 'hearthmere' || !here(g, 'localJob') || !fenVisiting(g))
    return false
  s.lit = true
  announce(
    g,
    log,
    'place',
    'fen-lamp',
    'Fen lit a second lantern at the old dock in memory of her father.',
  )
  return true
}
export const canMarkWharf = (g) =>
  sighted(g) && canPin(g) && !decision(g) && !g.contract && !g.pendingTown && g.phase === 'walk'
export function markWharf(g) {
  if (!canMarkWharf(g)) return false
  return placePin(g, g.shore.answered && !g.shore.tally ? berth : landing)
}
function flare(g, point, title) {
  g.fx = g.fx.filter((f) => !f.moored)
  g.fx.push({ type: 'burst', x: point.x, z: point.z, r: 1.8, life: 0.9, max: 0.9, color: tone })
  g.fx.push({
    type: 'text',
    moored: true,
    x: point.x,
    z: point.z,
    h: 2.1,
    life: 1.6,
    max: 1.6,
    drift: 0,
    text: title,
    kind: 'notice',
    color: tone,
  })
}

// Perception here is independent of the list of stops. A journal clue must
// never make an undiscovered town, keeper or underground room a travel goal.
export function shoreStep(g, dt, log, approach) {
  if (g.area || g.town || g.deep || g.trip || g.contract || g.outing || g.phase !== 'walk') return false
  const h = g.hero
  if (gap(h, landing) > 4.7 || (sighted(g) && g.shore.tally) || !clear(surface(g), h, landing))
    return false
  const s = (g.shore ??= {})
  if (!sighted(g)) {
    const first = s.sawCycle == null
    s.sawCycle = g.cycle
    if (first) {
      announce(
        g,
        log,
        'lead',
        'second-rope',
        landingLead,
      )
      flare(g, landing, 'Missing ferry bell')
    }
    linkBell(g, log)
  }
  const n = g.explore
  if (s.tally || n.retreat || n.safeRoute || g.pendingTown || h.motion || g.enemies.length) return false
  if (!s.answered && gap(h, landing) <= 1.85 && (s.loan || bellWorn(g))) {
    s.answered = true
    delete s.loan
    flare(g, landing, 'The ferryman rises')
    announce(
      g,
      log,
      'place',
      'bell-answer',
      'The ferryman raised the dock. Pick up his wooden ticket at the far end.',
      'map',
    )
  }
  if (!s.answered) return false
  if (gap(h, berth) < 1.05) {
    s.tally = true
    flare(g, berth, 'Ferry ticket')
    announce(
      g,
      log,
      'lead',
      'bell-tally',
      'The ferryman’s ticket is tied with a red ribbon. Take it to Nell in Hearthmere.',
    )
    return false
  }
  // A short look inside on a free wander. The player may always point
  // elsewhere. A previously issued order, detour, or retreat takes priority.
  if (
    g.manual ||
    !g.policy ||
    g.policy === CLICK ||
    n.pin ||
    n.order ||
    n.seek ||
    n.goal?.kind === 'detour' ||
    gap(h, landing) > 3.5 ||
    unsafe(n, berth) ||
    !clear(surface(g), h, berth)
  )
    return false
  approach(g, h, berth, 3.47 * dt)
  n.path = []
  return true
}

// One torn order for the whole campaign. The actual identity, scars, rank
// and bounty live exclusively in the rival record.
export function tornOrder(g, r, log) {
  if (g.tornOrder) return
  g.tornOrder = { guild: r.guild }
  announce(
    g,
    log,
    'lead',
    'torn-order',
    r.name + ' dropped an order to rob passing wagons. Show it at a town apothecary.',
    'attack',
  )
}
export const rivalOf = (g) => g.rivals?.[g.tornOrder?.guild]
export function reportFall(g, r, log) {
  if (g.tornOrder?.guild !== r.guild) return
  announce(g, log, 'lead', 'torn-victory', r.name + ' is dead. Show the torn order at the apothecary.')
}
export const knowsInn = (g, t) => g.settlements[t.id].unlocked && g.settlements[t.id].seen.brew
export const innContact = (g) =>
  towns.find((t) => t.id === g.tornOrder?.contact && knowsInn(g, t)) ||
  towns.find((t) => t.id === g.tornOrder?.guild && knowsInn(g, t)) ||
  towns.find((t) => knowsInn(g, t))
// Record only what the smith could have seen at the quarry. During the
// escort the player might change gear or move the original into storage.
export function rescueSnapshot(g) {
  const it = g.gear.find((item) => !item.empty)
  return it ? { id: it.id, name: it.name, form: it.weapon || 'badge' } : null
}
export function witnessRescue(g, log, memory = rescueSnapshot(g)) {
  if (
    !memory ||
    g.keepsake ||
    g.settlements.kilnreach.choice !== 'smith' ||
    !g.settlements.kilnreach.smith
  )
    return
  g.keepsake = memory
  announce(
    g,
    log,
    'lead',
    'smith-witness',
    'Runa wants a bronze copy of ' + memory.name + '. Visit her at the Kilnreach forge.',
    'forge',
  )
}
export function displayReplica(g, log) {
  const m = g.keepsake
  if (
    !m?.met ||
    m.display ||
    !g.settlements.kilnreach.smith ||
    g.town?.id !== 'kilnreach' ||
    !here(g, 'forge')
  )
    return false
  m.display = true
  announce(
    g,
    log,
    'place',
    'smith-display',
    'Runa hung a bronze copy of ' + m.name + ' above her anvil.',
    'forge',
  )
  return true
}
export function meetWitnesses(g, log) {
  const t = g.town
  if (!t || t.target || t.between) return
  if (t.node === 'forge' && t.id === 'kilnreach' && g.keepsake && !g.keepsake.met) {
    g.keepsake.met = true
    log(g, 'forge', g.keepsake.name + ' · Runa · “I remember this one. May I hang a copy here?”', tone)
  }
  if (t.node !== 'brew') return
  const order = g.tornOrder,
    rival = rivalOf(g)
  const host = towns.find((v) => v.id === t.id)
  if (!rival || !knowsInn(g, host) || order.closed) return
  if (rival.state === 'slain') {
    if (order.contact && order.contact !== t.id) return
    order.closed = true
    order.contact = t.id
    announce(
      g,
      log,
      'place',
      'torn-end',
      host.owners[1] + ' pinned the torn order from ' + rival.name + ' above the hearth. “No more tolls.”',
    )
  } else if (!order.contact) {
    order.contact = t.id
    announce(
      g,
      log,
      'lead',
      'torn-read',
      host.owners[1] + ' recognized the seal. Select Nemesis first in Tactics to target ' + rival.name + '.',
      'attack',
    )
  }
}
