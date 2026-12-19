import {prepareDelve} from './delve-balance.js'
import {inside, impactTime, warning} from './battle.js'
import {permits} from './tactics.js'
import {potionsAllowed} from './sequences.js'
import { EASY, HARD } from './difficulty.js'
import { tuneGate, supportOf } from './gates.js'
import { tune } from './frontier.js'
import { shieldBonus } from './factions.js'
import { watchProtects } from './settlements.js'
import { gap, field, pathfind, memory, under, cache } from './atlas.js'
import { style } from './participation.js'

// Give each road a fixed budget beyond the first settlement. Ordinary
// foes need time to use their abilities between a hero's opening attacks.
// Store both multipliers so a saved patrol can switch presets exactly once.
function tuneRoad(g, e) {
  if (e.side || e.below || g.outing || g.trip || g.deep ||
      (typeof e.pack !== 'number' && !e.solitary) || (e.boss && g.area < 2)) return
  // Concentrate late-campaign pressure around the defended crossings.
  // Leave ambient encounters, the final sequence and postgame untouched.
  const defended = g.difficulty===HARD && g.cycle===1 && !g.postgame && g.area<8 &&
    (e.pack===84 || e.pack===120)
  const hard = g.difficulty === HARD
  const chill = !g.difficulty && !g.idle && style(g)==='chill'
  const later = !g.cycle && !g.postgame && g.difficulty!==EASY && g.area>=3
  const area = defended ? 9+g.area : (hard || chill || later) && !g.cycle ? g.area : 0
  const ramp = later ? (g.area-2)/6 : 0
  // Keep fixed district budgets. Rebase from the multipliers on a saved
  // enemy, including when changing difficulty within the same district.
  const baseHp = defended ? (e.kind==='warden'?1.24:e.boss?2.25:1.85) :
    !(hard || chill) || !area ? 1 : e.boss ? (area < 5 ? 1.28 : 1.1) : 1.26 + 0.075 * area
  const baseDamage = defended ? (e.kind==='warden'?1.08:e.boss?1.52:1.39) :
    !(hard || chill) || !area ? 1 : e.boss ? (area < 5 ? 1.14 : 1.04) : 1.23 + 0.05 * area
  const hp = baseHp * (1 + ramp * (hard ? (e.boss ? .65 : .95) : chill ? .25 : .8))
  const damage = baseDamage * (1 + ramp * (hard ? .22 : 0))
  if ((e.roadBudget?.area || 0) === area && (e.roadBudget?.hp ?? 1) === hp &&
      (e.roadBudget?.damage ?? 1) === damage) return
  const fraction = e.hp / e.max
  e.max = Math.round(e.max * hp / (e.roadBudget?.hp || 1))
  e.hp = Math.max(1, Math.round(e.max * fraction))
  e.dmg *= damage / (e.roadBudget?.damage || 1)
  if(!defended && e.roadBudget?.area>=9)delete e.openingGuard
  if (area) e.roadBudget = { area, hp, damage }
  else delete e.roadBudget
}

// Apply the same encounter stats for the scout, the town planner and combat.
export function prepare(g, e) {
  if (e.below)prepareDelve(g,e)
  if (e.prepared || e.side || e.below || g.outing) {
    tuneGate(g, e)
    tuneRoad(g, e)
    return tune(g, e)
  }
  e.prepared = true
  const guard = e.kind === 'warden'
  const march = !!g.cycle
  const late = g.area / 8
  let hp = 1,
    damage = 1
  if (guard) {
    if (march && !e.march) {
      e.march = 1 + Math.floor(g.area / 3)
      hp = 6.7
    } else if (!march && !e.mobilized) {
      e.mobilized = true
      hp = 2.6
    }
    hp *= 1.22 + late * 0.22
    damage = (march ? 3.45 : 2.05) + late * 1.05
    e.special = march ? 0.28 : 0.34
    e.interval *= 0.66
  } else if ((typeof e.pack === 'number' || e.solitary) && (g.area > 0 || march || e.pack >= 84)) {
    // Roadblocks outgrow the easier enemies on side trails.
    const fortified = e.pack === 84 || e.pack === 120
    hp = (march ? 2.15 : 1) + late * 1.16
    damage = (march ? 1.45 : 1) + late * 0.48
    if (fortified) {
      hp *= 1.28
      damage *= 1.24
    }
    if (e.boss) {
      hp *= 1.18
      damage *= 1.22
      // The captains on the first two roads test the build before Bramblecrown.
      if (!march && g.area < 2 && e.pack === 120) {
        e.captain = true
        e.interval *= 0.6
        // The optional belfry brings extra drops and XP before the first gate.
        hp *= g.area === 0 ? 1.45 : 1.65
        damage *= g.area === 0 ? 1.44 : 1.5
      }
    }
  }
  const fraction = e.hp / e.max
  e.max = Math.round(e.max * hp)
  e.hp = Math.ceil(fraction * e.max)
  e.dmg *= damage
  tuneGate(g, e)
  tuneRoad(g, e)
  tune(g, e)
}

export function strength(g) {
  const s = g.stats
  const attack = s.atk * (1 + s.crit / 100) * (1 / s.interval + 0.2 * (g.slots.length - 1))
  const power = ((attack * s.hp) / (1 - s.block)) * (1 + s.leech / 100)
  return power
}
export const plansFor = (g, e) =>
  !(e.side || e.below || g.outing || g.deep || g.trip) && g.atlas[g.area]?.plans?.[e.pack] === true

export function risk(g, group) {
  const guard = group.find((e) => e.kind === 'warden')
  const health = group.reduce(
    (v, e) => v + e.hp * (e.boss && !e.affix && !guard ? (g.cycle ? 2.15 : 1.55) : 1),
    0,
  )
  const dps = group.reduce(
    (v, e) =>
      v + (e.dmg / e.interval) * shieldBonus(g, e) * (watchProtects(g, e) ? 0.8 : 1) * (e.boss ? 1.37 : 1),
    0,
  )
  const pressure = health * dps * 0.58 * [1.18, 1, 0.91][g.stance]
  const h = g.hero
  const reserve = Math.max(0.68, h.hp / h.max) + (g.kit && g.threshold ? 0.28 : 0) + (g.tonic ? 0.24 : 0)
  const ratio = pressure / (strength(g) * reserve)
  // Long fights against road captains give healing and wards time to recharge.
  if (!guard) {
    if (!group.some((e) => e.chillGate)) return ratio
    const rules = g.plans?.[g.tactic]?.rules
    const heal = g.build[3].known && rules?.[3] !== 'off' ? 0.85 : 0
    const ward = g.build[4].known && rules?.[4] !== 'off' ? 0.5 : 0
    return ratio / (1 + Math.min(1.9, heal + ward + g.stats.leech * 0.065))
  }
  // Guardians can land a heavy blow even with no visible escorts.
  const region = 3 * Math.floor(g.area / 3)
  const seals = g.cycle
    ? [region, region + 1, region + 2].filter((a) => g.atlas[a]?.claimed?.cache4).length
    : 0
  const protection = (1 - 0.05 * seals) / (1 + 0.07 * seals)
  return (
    protection *
    Math.max(
      ratio * 0.51,
      (guard.hp * guard.dmg * shieldBonus(g, guard) * (watchProtects(g, guard) ? 0.8 : 1) * 0.83) /
        (strength(g) * reserve),
    )
  )
}

// An actual member of an overmatched patrol pursues the party down the
// escape route. Splitting that escort off weakens the return encounter.
export function sendScout(g, patrol, hazard, safe) {
  const e =
    patrol.find((e) => !e.boss && !e.role && !e.elite && e.kind !== 'warden') ||
    patrol.find((e) => !e.boss && !e.elite && e.kind !== 'warden')
  if (patrol.length < 2 || !e) return
  const path = pathfind(field(g), e, safe)
  if (!path.length) return
  hazard.scout = e.id
  e.title = 'Outrider'
  // Pursuit replaces a watch patrol. Its old orbit must not tow the
  // outrider back to the original group after it reaches the retreat.
  delete e.destination
  if (typeof e.bounty === 'number') delete e.bounty
  e.pursuit = { pack: e.pack, path }
  e.pack = 'scout' + e.id
  e.champion = false
}
export function followTrail(e, dt) {
  const path = e.pursuit.path
  const next = path[0]
  if (!next) {
    e.moving = false
    return
  }
  const d = gap(e, next),
    f = Math.min(1, (dt * 3.3) / (d || 1))
  e.facing = Math.atan2(next.x - e.x, next.z - e.z)
  e.x += f * (next.x - e.x)
  e.z += f * (next.z - e.z)
  e.originX = e.x
  e.originZ = e.z
  e.moving = true
  if (d <= dt * 3.3) path.shift()
}
// Earn an advantage on this one encounter. A route change, waiting, swapping
// stances, or opening the inventory alone never grants the bonus.
export function reassess(g, log) {
  const n = g.explore
  if (!n.hazards?.length || n.retreat || g.deep || g.outing || g.trip) return
  const power = strength(g)
  n.hazards = n.hazards.filter((p) => {
    const b = g.atlas[p.area]
    if (!b) return false
    const better = power >= p.power
    if (!p.challenge) return !better
    // A guardian seen alone around a bend can raise the alarm later. Send
    // one actual escort to investigate the last retreat, never a free bonus.
    if (
      !p.scout &&
      p.area === g.area &&
      g.seconds >= p.alertAt &&
      !n.pin &&
      !g.manual &&
      g.policy !== 3 &&
      !g.contract &&
      gap(g.hero, p) < 48
    ) {
      const party = g.wild.filter((e) => e.pack === p.pack && !e.side && !e.below && gap(e, p) < 7)
      p.alertAt = g.seconds + 35
      if (party.length > 1 && party.some((e) => e.boss)) {
        sendScout(g, party, p, p.rally || g.hero)
        if (p.scout) {
          const rally = p.rally || g.hero
          if (!n.goal?.regroup && !n.seek && !n.safeRoute)
            n.safeRoute = {
              x: rally.x,
              z: rally.z,
              kind: 'safe',
              label: 'Intercepting outrider',
              scout: p.scout,
            }
          log(g, 'attack', 'The guardian sent an outrider · Take its battle plans', '#fbc986')
        }
      }
    }
    const gained =
      g.level > p.level ||
      g.kills >= p.kills + 5 ||
      p.beaten ||
      (better && g.kills > p.kills) ||
      (better && p.build !== equipmentKey(g))
    if (!gained) return true
    ;(b.plans ??= {})[p.pack] = true
    if (n.safeRoute?.scout === p.scout && p.scout) n.safeRoute = null
    log(
      g,
      'defend',
      (p.beaten ? 'Battle plans seized' : 'Ready to return') + ' · +30% damage against ' + p.name,
      '#a6ffd5',
    )
    if (
      g.area === p.area &&
      !n.pin &&
      !n.seek &&
      !g.manual &&
      g.policy !== 3 &&
      !n.help &&
      !n.safeRoute &&
      gap(g.hero, p) < 60
    ) {
      n.goal = { kind: 'safe', x: p.x, z: p.z, label: 'Returning stronger' }
      n.path = []
    }
    return false
  })
}
export function equipmentKey(g) {
  return [g]
    .filter(Boolean)
    .map((u) =>
      [
        u.archetype,
        u.points,
        u.traits?.join(','),
        u.gear.map((it) => [it.id, it.rank, it.stone, it.reforged?.key].join('.') + (it.fittedWeight ? 'w' + it.fittedWeight : '')).join('/'),
      ].join(':'),
    )
    .join('|')
}

// Only pick side work the hero has actually spotted, on the safe side of the patrol.
export function saferWork(g, scout, danger = null) {
  const n = g.explore
  const p = danger || n.hazards?.find((v) => v.scout === scout)
  if (!p || p.area !== g.area) return
  const jobs = g.idle ? g.idleQuests : g.baseQuests !== false
  const label = {
    quest: 'Seeking safer work',
    cave: 'Exploring a cave',
    dungeon: 'Searching the ruins',
    shrine: 'Seeking a wildspring',
  }
  const viable = g.stops.filter(
    (s) =>
      memory(g).seen[s.kind] &&
      !s.visited &&
      !n.skipped.includes(s.kind) &&
      ((s.kind === 'quest' && jobs && g.quests[g.area] === 'unseen') ||
        under(s.kind) ||
        cache(s.kind) ||
        s.kind === 'shrine') &&
      gap(s, g.hero) < 55 &&
      gap(p, s) > 18,
  )
  const score = (s) => gap(s, g.hero) - (under(s.kind) || s.kind === 'quest' ? 24 : 0)
  for (const s of viable.sort((a, b) => score(a) - score(b))) {
    const path = pathfind(field(g), g.hero, s)
    if (path.length && path.every((q) => gap(q, p) > 12))
      return { kind: s.kind, x: s.x, z: s.z, label: label[s.kind] || 'Hunting for treasure', regroup: true }
  }
}

// Only visible, imminent attacks count. This is an estimate, not a roll
// of future damage. Respect a player's explicit retreat point.
function idleHold(g, limit, custom, dt) {
  const h=g.hero, health=h.hp+g.ward
  if (health > h.max * (custom ? limit : Math.max(limit,.48))) return true
  let next=.6, incoming=0
  for (const e of g.enemies) {
    const w=e.wind
    const heavy=e.kind==='warden'||e.captain||e.chillGate
    if (w ? w.mend!=null || w.hatch || w.element || !inside(h,w) :
        gap(h,e)>e.range || e.styleAI==='quill') continue
    const t=Math.max(e.stun||0,w?impactTime(h,w):e.cd/(e.slow||e.chill>0 ? .45 : 1))
    if (!(t<=.45) || g.immunity>t) continue
    next=Math.min(next,t)
    const power=w?w.power??1:heavy?(e.kind==='warden'?2.6:2.1):1
    const damage=e.dmg*power*(g.tonic ? .75 : 1)*(1-g.stats.block)*[1.18,.88,1][g.stance]
    incoming+=Math.min(damage,h.max*(g.difficulty===EASY ? .12 : heavy&&!w ? .48 : 1))
  }
  if(health>h.max*limit && (custom || incoming<health))return true
  const ready=Math.max(dt,next)
  if(g.threshold && h.hp<=h.max*g.threshold/100 && g.kit && g.potCD<=ready && potionsAllowed(g))return true
  if(g.build[3].known && g.cds[3]<=ready && permits(g,3,h.hp<h.max*.72,warning(g)))return true
  if(!g.ward && g.build[4].known && g.cds[4]<=dt &&
      permits(g,4,g.enemies.some(e=>gap(h,e)<3.4),warning(g)))return true
  return false
}

// Give an exhausted party one chance per patrol to break contact.
// Keep all remaining enemy health and record no kills for the escape.
export function fallback(g, dt=.025) {
  if(g.castle)return false
  const underground=g.deep && !g.deep.slain && !g.deep.withdrew && g.difficulty===HARD &&
    !g.postgame && g.deep.run && g.deep.rooms?.length && g.enemies.some(e=>e.delve)
  const h = g.hero,
    n = g.explore
  const preset = g.plans?.[g.combatPlan ?? g.tactic]
  const rule = preset?.sequence
  const gate = g.enemies.find((e) => e.chillGate)
  const limit = rule?.retreat
    ? rule.retreat / 100
    : (underground ? [0.20,0.34,0.43] : gate ? [0.17, 0.29, 0.38] : [0.14, 0.23, 0.32])[g.stance]
  if (
    g.manual ||
    g.policy === 3 ||
    (g.deep && !underground) ||
    g.outing ||
    g.trip ||
    g.contract ||
    n.retreat ||
    g.phase !== 'fight' ||
    h.hp <= 0 ||
    (!g.idle && h.hp + g.ward > h.max * limit) ||
    h.motion ||
    (!g.idle && g.threshold &&
      ((!gate && !underground) || h.hp <= (h.max * g.threshold) / 100) &&
      g.kit > (g.enemies.some((u) => u.boss || u.unbound) ? 0 : rule?.reserve || 0) &&
      g.potCD < 1) ||
    (!g.idle && g.build[3].known && g.cds[3] < 0.6 && ((!gate && !underground) || preset?.rules?.[3] !== 'off')) ||
    !g.enemies.length ||
    g.enemies.some((e) => e.escaped || e.pursuit || e.motion)
  )
    return false
  if (g.idle && idleHold(g,limit,rule?.retreat,dt)) return false
  const target = g.enemies.reduce((a, b) => (a.hp > b.hp ? a : b))
  if (target.hp < 2.2 * g.stats.atk && (!g.idle || g.enemies.reduce((sum,e)=>sum+e.hp,0)<2.2*g.stats.atk)) return false
  if(underground)return true
  const m = field(g)
  const safe = n.track
    .slice(-45)
    .reverse()
    .find(
      (p) =>
        gap(h, p) > 13 &&
        g.enemies.every((e) => gap(p, e) > 17) &&
        m.free(p.x, p.z) &&
        pathfind(m, h, p).length,
    )
  if (!safe) return false
  n.retreat = { x: safe.x, z: safe.z, kind: 'withdraw', label: 'Breaking contact', emergency: true }
  if (gate)
    n.retreat.gate = {
      area: gate.chillGate,
      x: gate.originX,
      z: gate.originZ,
      escort: supportOf(g.enemies),
    }
  n.pin = n.goal = n.ramble = n.safeRoute = null
  n.seek = false
  n.path = []
  n.escapes = (n.escapes || 0) + 1
  n.bailouts = (n.bailouts || 0) + 1
  return true
}
