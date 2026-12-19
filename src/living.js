import { district } from './participation.js'
import { clear, gap, field, memory, nearest, pathfind, seeded } from './atlas.js'
import { along, route } from './road.js'
import { towns, found, gateAt } from './settlements.js'
import { factions, rank } from './factions.js'
import { tornOrder, reportFall } from './shore.js'

// Courier routes belong to their district. A visit to another map suspends the
// actors there, while open challenges keep their simulation-time deadlines.
export const onRoad = (g) =>
  Number.isInteger(g.worldSeed) && !g.deep && !g.town && !g.trip && !g.outing && !g.contract
const region = (g) => Math.floor(g.area / 3)
const merchantNames = ['Fen', 'Talla', 'Bren', 'Oona', 'Yara', 'Pell', 'Dara', 'Albin', 'Nia']
const warbands = ['Silt Knives', 'Glass Hounds', 'Ash Vultures']
const names = [
  'Vey',
  'Orra',
  'Garr',
  'Sable',
  'Moss',
  'Iven',
  'Thorn',
  'Kesh',
  'Dren',
  'Rook',
  'Silk',
  'Yur',
]
const epithets = [
  'Red Tooth',
  'the Knotted',
  'Ash Hand',
  'the Bell Thief',
  'Two Knives',
  'the Hollow',
  'Black Hood',
  'the Viper',
]
const purple = '#f3a8ff',
  gold = '#ffda82'
const point = (g, u) => {
  const x = along(g.area, u)
  return { x, z: route(x, g.area) }
}
const traveler = (g, u, kind, id, guild) => ({
  ...nearest(field(g), point(g, u)),
  kind,
  guild,
  id,
  size: 1.09,
  anim: 0,
  moving: false,
  flash: 0,
  facing: 1.6,
  traveler: true,
})
const sight = (g, u, d = 10) => gap(g.hero, u) < d && clear(field(g), g.hero, u)
function move(g, u, to, speed, dt) {
  if (!u.path?.length) u.path = pathfind(field(g), u, to)
  const p = u.path[0]
  if (!p) return
  const d = gap(u, p)
  const f = Math.min(1, (dt * speed) / (d || 0.01))
  if (d > 0.02) u.facing = Math.atan2(p.x - u.x, p.z - u.z)
  u.moving = true
  u.x += (p.x - u.x) * f
  u.z += (p.z - u.z) * f
  if (d < 0.01 || f === 1) u.path.shift()
}
function signal(g, u, text, color) {
  g.fx.push({
    type: 'text',
    x: u.x,
    z: u.z,
    h: 2.8,
    life: 1.36,
    max: 1.36,
    drift: 0,
    text,
    kind: 'notice',
    color,
  })
}
function shot(g, u, v, color) {
  g.fx.push({
    type: 'bolt',
    x: u.x,
    z: u.z,
    tx: v.x,
    tz: v.z,
    tint: color,
    weapon: 'dart',
    life: 0.26,
    max: 0.26,
  })
  u.facing = Math.atan2(v.x - u.x, v.z - u.z)
  u.anim = 0.37
  v.flash = 0.14
}
const leader = (g) => g.wild.find((e) => e.pack === 46 && e.champion && !e.pursuit)
export function prepareTraffic(g) {
  if (!onRoad(g)) return
  const b = memory(g)
  if (b.traffic) return b.traffic
  if(district(g)<2)return
  const guild = towns[region(g)].id,
    rival = factions[guild].rival
  const rand = seeded(b.seed ^ 0x1999c3)
  const match = 94 + Math.floor(rand() * 9)
  const cargo = merchantNames[(g.area + Math.floor(rand() * 9)) % 9]
  const merchant = traveler(g, 53, 'porter', -101, guild)
  Object.assign(merchant, { merchant: true, name: cargo, heading: 43 })
  const clans = [guild, rival].map((id, i) =>
    Object.assign(traveler(g, match + (i ? 9 : -9), 'ranger', -102 - i, id), {
      title: factions[id].short,
      grit: 8 + Math.floor(rand() * 6),
      hit: 2 + Math.floor(rand() * 2),
    }),
  )
  const pack = leader(g)
  // Never construct replacements for an already cleared pack.
  const trade = pack && (g.area % 3 === 0 || rand() < 0.43) ? 'journey' : 'absent'
  return (b.traffic = { guild, merchant, trade, clans, match, duel: 'march', turn: 0 })
}
export function seenTravelers(g) {
  if (!onRoad(g)) return []
  const c = memory(g)?.traffic
  if (!c) return []
  const list = []
  if (['journey', 'danger', 'saved', 'selling', 'leaving'].includes(c.trade)) list.push(c.merchant)
  for (const u of c.clans) if (u.grit > 0) list.push(u)
  return list.filter((u) => sight(g, u, 12))
}
export const besieged = (g, id) => g.rivals?.[id]?.state === 'raid'
export const control = (g, id) => g.influence?.[id]?.winner
// Factions contest the second half of a trade route. Reputation is a modest
// starting advantage, and a pledge can tip a close exchange.
function contest(g, c, dt, log) {
  const [a, b] = c.clans
  const meet = point(g, c.match)
  if (!c.started) {
    if (gap(g.hero, meet) > 21) return
    c.started = g.seconds
    for (const u of c.clans) u.grit += rank(g, u.guild) + (g.alliance === u.guild ? 5 : 0)
  }
  if (c.duel === 'march') {
    for (const u of c.clans) if (gap(u, meet) > 1.65) move(g, u, meet, 1.48, dt)
    if ((gap(a, b) <= 5.2 && clear(field(g), a, b)) || g.seconds - c.started > 14) {
      c.duel = 'clash'
      for (const u of c.clans) {
        delete u.path
        u.moving = false
      }
      c.next = g.seconds + 0.5
      c.end = g.seconds + 12
    }
  }
  if (c.duel === 'clash') {
    if (!c.seen && (sight(g, a) || sight(g, b))) {
      c.seen = true
      log(g, 'attack', a.title + ' and ' + b.title + ' contest the road', gold)
    }
    while (c.next <= g.seconds && a.grit > 0 && b.grit > 0) {
      const u = c.clans[c.turn++ % 2],
        v = u === a ? b : a
      if (g.seconds - c.next < 0.5 && clear(field(g), u, v)) shot(g, u, v, factions[u.guild].color)
      v.grit = Math.max(0, v.grit - u.hit)
      c.next += 0.81
    }
    if (a.grit <= 0 || b.grit <= 0) {
      const winner = a.grit > 0 ? a : b
      c.duel = 'won'
      c.winner = winner.guild
      c.resolved = g.seconds
      ;(g.influence ??= {})[c.guild] = { winner: c.winner, area: g.area }
      if (c.seen || sight(g, winner)) {
        c.seen = true
        log(
          g,
          'shield',
          winner.title + ' took the road · Patrol support and market prices changed',
          factions[c.winner].color,
        )
        signal(g, winner, 'Road secured', factions[c.winner].color)
      }
    }
  }
  if (c.duel === 'won') {
    const u = a.grit > 0 ? a : b
    if (sight(g, u)) c.seen = true
    const target = g.enemies.find((e) => !e.boss && gap(e, u) < 7 && clear(field(g), u, e))
    if (target && (g.alliance === u.guild || u.guild === c.guild)) {
      u.moving = false
      if (!(c.volley > g.seconds)) {
        c.volley = g.seconds + 2.35
        shot(g, u, target, factions[u.guild].color)
        target.hp = Math.max(1, target.hp - Math.ceil(target.max * 0.075))
        target.slow = Math.max(target.slow || 0, 0.85)
      }
    } else {
      const dest = point(g, u.patrol || 88)
      if (gap(u, dest) < 0.8) {
        u.patrol = u.patrol === 110 ? 88 : 110
        delete u.path
      } else move(g, u, dest, 1.3, dt)
    }
  }
}
function wagons(g, c, dt, log) {
  const m = c.merchant
  const pack = g.enemies.some((e) => e.pack === 46)
  if (sight(g, m, 12)) c.sighting = { x: m.x, z: m.z }
  if (c.trade === 'journey') {
    const chief = leader(g)
    if (!chief && !pack) {
      c.trade = 'absent'
      return
    }
    // A roving party closes on the wagon in actual world space.
    const target = point(g, 43)
    if (gap(m, target) > 0.62) move(g, m, target, 1.22, dt)
    else m.moving = false
    if (chief && !chief.returningHome && !g.explore.retreat) {
      const dest = point(g, c.hunt || 40)
      if (gap(chief, dest) < 0.8) {
        c.hunt = c.hunt === 51 ? 40 : 51
        for (const e of g.wild) if (e.pack === 46) delete e.path
      }
      for (const e of g.wild)
        if (e.pack === 46 && !e.escaped && !e.returningHome) {
          const next = e === chief ? dest : point(g, (c.hunt || 40) + (e.id % 2 ? 1.42 : -1.46))
          if (gap(e, next) > 0.5) move(g, e, next, 1.56, dt)
          e.originX = e.x
          e.originZ = e.z
          e.caravan = true
        }
    }
    if (!c.spotted && (sight(g, m, 12) || pack || (chief && sight(g, chief, 11)))) {
      c.spotted = true
      log(g, 'shop', m.name + '’s caravan · Raiders on the road', gold)
    }
    if (c.spotted && (pack || (chief && gap(m, chief) < 5.6 && clear(field(g), chief, m)))) {
      c.trade = 'danger'
      c.until = g.seconds + 18
      m.moving = false
      log(g, 'attack', 'Ambush · Drive off the raiders to save ' + m.name + '’s stock', '#ff9e85')
    }
  }
  if (c.trade === 'danger') {
    if (!pack && !g.wild.some((e) => e.pack === 46) && g.seconds <= c.until) {
      c.trade = 'saved'
      m.moving = false
      m.camp = { x: m.x, z: m.z }
      delete m.path
      log(g, 'shop', m.name + ' is safe · Caravan prices −25%', gold)
      signal(g, m, 'Caravan saved', gold)
    } else if (g.seconds >= c.until) {
      c.trade = 'lost'
      log(g, 'shop', m.name + ' fled · The cargo was lost', '#ff9f7c')
    } else if (!(c.bolt > g.seconds)) {
      const attacker = [...g.wild, ...g.enemies].find(
        (e) => e.pack === 46 && gap(m, e) < 6.4 && clear(field(g), e, m),
      )
      if (attacker) shot(g, attacker, m, '#ff9d61')
      c.bolt = g.seconds + 2
    }
  }
  if (c.trade === 'saved') {
    // The trader comes the last few metres to a rescuer. Never pull the
    // hero away from a pin or bypass a level, reward or quest prompt.
    if (
      !g.enemies.length &&
      !g.explore.pin &&
      gap(m, m.camp || m) < 4 &&
      sight(g, m, 12) &&
      gap(m, g.hero) > 2.4
    ) {
      if (m.path?.length && gap(m.path.at(-1), g.hero) > 2) delete m.path
      move(g, m, g.hero, 3.85, dt)
    } else m.moving = false
  }
  if (c.trade === 'leaving') {
    if (gap(m, point(g, 66)) < 1 || g.seconds > c.goneAt) c.trade = 'delivered'
    else move(g, m, point(g, 66), 1.72, dt)
  }
}
export function traffic(g, dt, log) {
  if (!onRoad(g) || !['fight', 'walk'].includes(g.phase)) return
  const c = prepareTraffic(g)
  if(!c)return
  for (const u of [c.merchant, ...c.clans]) {
    u.flash = Math.max(0, u.flash - dt)
    u.anim = Math.max(0, u.anim - dt)
  }
  if (!['absent', 'lost', 'selling', 'delivered'].includes(c.trade)) wagons(g, c, dt, log)
  contest(g, c, dt, log)
}
export function canTrade(g) {
  if (
    !onRoad(g) ||
    g.phase !== 'walk' ||
    g.enemies.length ||
    g.hero.motion ||
    g.explore.retreat ||
    g.pendingTown ||
    g.pendingLevel ||
    g.review
  )
    return false
  const c = memory(g)?.traffic
  return (
    c?.trade === 'saved' &&
    sight(g, c.merchant, 6.35) &&
    (!g.explore.pin || gap(g.explore.pin, c.merchant) < 3)
  )
}
export function leaveTrader(g) {
  const c = memory(g)?.traffic
  if (c?.trade === 'selling') {
    c.trade = 'leaving'
    c.goneAt = g.seconds + 18
    delete c.merchant.path
  }
  delete g.caravan
}

function captain(g, e, r) {
  const first = !r.encounters
  if (!e.namedLeader) {
    // Apply once to the physical actor. Fresh pursuit groups inherit the
    // same identity and scar, with bounded growth after each victory.
    e.namedLeader = r.guild
    e.title = r.name
    e.elite = true
    e.affix = ['rush', 'blink', 'pull', 'push'][(r.style + r.rank - 1) % 4]
    e.special = 1.05
    e.role = null
    e.size = 1.15
    const factor = first ? 1.45 : 1.22 + r.rank * 0.3
    e.hp = Math.ceil(e.hp * factor)
    e.max = Math.ceil(e.max * factor)
    e.dmg *= 1 + 0.09 * (r.rank - 1)
    e.adapted = r.scar
    e.renown = r.rank
  }
}
export function recognize(g, awake, log) {
  if (!onRoad(g)) return
  const c = memory(g)?.traffic
  if (!c) return
  const u = awake.find((e) => e.namedLeader || (e.champion && e.pack === 46 && !e.pursuit))
  if (!u) return
  const guild = c.guild
  let r = g.rivals?.[guild]
  if (!r) {
    if (district(g)<3 || !['journey', 'danger'].includes(c.trade)) return
    const random = seeded((g.worldSeed ^ Math.imul(region(g) + 21, 0x45d9f3b)) >>> 0)
    const name =
      names[Math.floor(random() * 4) + region(g) * 4] +
      ' ' +
      epithets[Math.floor(random() * epithets.length)]
    r = (g.rivals ??= {})[guild] = {
      guild,
      name,
      kind: u.kind,
      band: warbands[region(g)],
      style: Math.floor(random() * 4),
      rank: 1,
      encounters: 0,
      victories: 0,
      escapes: 0,
      state: 'fighting',
      area: g.area,
    }
  } else if (r.state === 'slain' || (!u.namedLeader && (r.area !== g.area || r.state !== 'fighting')))
    return
  captain(g, u, r)
  if (r.lastId !== u.id) {
    r.encounters++
    r.lastId = u.id
    r.area = g.area
    const line =
      r.encounters === 1
        ? 'Your packs belong to us.'
        : r.victories
          ? 'Still nursing those wounds?'
          : 'I remember your strikes.'
    log(g, 'attack', r.name + (r.scar ? ' · ' + r.scar + ' resistance' : '') + ' · “' + line + '”', purple)
  }
  r.state = 'fighting'
  r.last = { x: u.x, z: u.z }
}
export function rivalHit(g, e, element) {
  if (!e.namedLeader) return 1
  const type = element || 'physical'
  e.lastBlow = type
  return e.adapted === type ? 0.72 : 1
}
export function smoke(g, e, log) {
  if (!e.namedLeader || e.hp <= 0 || e.hp > e.max * 0.5 || e.smoke != null || e.renown !== 1) return
  e.smoke = 0.72
  e.wind = null
  log(g, 'attack', e.title + ' is fleeing · Stun, root or finish the captain!', purple)
}
function scatterRival(g, e, log, reason) {
  const r = g.rivals?.[e.namedLeader]
  if (!r || r.state !== 'fighting') return
  if (reason === 'fled') r.escapes++
  else r.victories++
  r.rank = Math.min(4, r.rank + 1)
  r.scar = e.lastBlow || r.scar || 'physical'
  r.state = 'marching'
  r.area = towns.find((t) => t.id === r.guild).area
  r.returns = g.seconds + (reason === 'fled' ? 34 : 48)
  r.last = { x: e.x, z: e.z }
  const title = reason === 'fled' ? 'escaped' : 'won the fight'
  log(g, 'attack', r.name + ' ' + title + ' · Rank ' + r.rank + ' · Guards against ' + r.scar, purple)
  g.fx.push({ type: 'burst', x: e.x, z: e.z, life: 0.7, max: 0.7, r: 2.1, color: purple })
  signal(g, e, reason === 'fled' ? 'Escaped' : 'Rank up', purple)
  if (reason === 'fled') tornOrder(g, r, log)
  if (memory(g).event?.host === e.id) memory(g).event.ended = 'escaped'
  const i = g.enemies.indexOf(e)
  if (i >= 0) g.enemies.splice(i, 1)
  if (g.targetId === e.id) {
    g.targetId = null
    g.cast = null
  }
}
export function lostFight(g, e, log) {
  if (e.namedLeader) scatterRival(g, e, log, 'victory')
}
export function pursuit(g, dt, spawn, log) {
  if (!onRoad(g) || !g.rivals) return
  for (const e of g.enemies) {
    if (!(e.smoke > 0)) continue
    if (e.rooted > 0 || e.stun > 0 || e.motion?.kind === 'pull') {
      e.smoke = 0
      signal(g, e, 'Escape stopped', '#a9efff')
    } else if ((e.smoke -= dt) <= 0) scatterRival(g, e, log, 'fled')
  }
  for (const r of Object.values(g.rivals)) {
    const t = towns.find((t) => t.id === r.guild)
    if (r.state === 'marching' && g.seconds >= r.returns) {
      r.state = 'raid'
      log(
        g,
        'attack',
        r.name + ' is raiding ' + (found(g, t) ? t.name : 'a settlement') + ' · Market shipments stopped',
        purple,
      )
    }
    if (r.state !== 'raid' || g.area !== r.area || g.phase !== 'walk') continue
    if (g.wild.some((e) => e.namedLeader === r.guild)) continue
    // Real approach outside the town wall, separate from story-quest raiders.
    const gate = gateAt(t.area, g.worldSeed)
    const at = nearest(field(g), { x: gate.x, z: gate.z + 4 })
    if (gap(g.hero, at) < 2 && g.explore.retreat) continue
    const group = 'nemesis-' + r.guild
    // A surviving escort belongs to the same band on later attempts.
    const survivors = g.wild.filter((e) => e.pack === group)
    const n = g.wild.length
    const escort = ['imp', 'wisp'].filter((k) => !survivors.some((e) => e.kind === k))
    spawn(g, at, [r.kind || 'bone', ...escort].slice(0, Math.max(1, 3 - survivors.length)), group, r.name)
    const u = g.wild[n]
    captain(g, u, r)
    r.last = { x: u.x, z: u.z }
  }
}
export function endRival(g, e, log) {
  const r = g.rivals?.[e.namedLeader]
  if (!r || r.state === 'slain' || r.lastId !== e.id) return
  r.state = 'slain'
  r.defeated = g.seconds
  r.area = g.area
  const gold = 25 + 15 * r.rank
  g.gold += gold
  log(g, 'gem', r.name + ' fell · +' + gold + ' gold · Shipments safe', purple)
  signal(g, e, 'Bounty +' + gold, '#ffe180')
  reportFall(g, r, log)
  return r
}
// A death, manual expedition restart or chapter transition must not create
// a second version of a captain who was already pursuing the hero.
export function releaseRivals(g, log) {
  if (!g.rivals) return
  for (const e of [...g.enemies]) if (e.namedLeader) lostFight(g, e, log)
  for (const r of Object.values(g.rivals))
    if (r.state === 'fighting') {
      r.state = 'marching'
      r.area = towns.find((t) => t.id === r.guild).area
      r.returns = g.seconds + 35
    }
}
export function commerce(g, id) {
  const guild = control(g, id)
  const r = g.rivals?.[id]
  if (r && (r.state === 'raid' || (r.state === 'fighting' && r.rank > 1))) return -1
  if (!guild) return 0
  return guild === g.alliance ? 15 : guild === id ? 10 : 0
}
// Recalculate the effective price from the original markdown each time the
// market is visited. Stash items and sold gear never inherit a town modifier.
export function townPrices(g, id, goods) {
  const discount = commerce(g, id)
  for (const it of goods) {
    if (!it) continue
    if (discount === 0 && it.retail == null) continue
    it.retail ??= it.discount || 0
    it.discount = discount < 0 ? 0 : Math.max(it.retail, discount)
  }
  return goods
}
export function paidItem(it) {
  if (it.retail == null) return
  it.discount = it.retail
  delete it.retail
}
