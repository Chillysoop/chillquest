import {aftershock} from './duels.js'
import { gap, field, clear } from './atlas.js'
import { inside } from './battle.js'
import { advanceMissile } from './skirmish.js'
import { EASY, HARD, ascentCount, tiers, playable } from './difficulty.js'
export { tiers } from './difficulty.js'
export function canTier(g, i) {
  return (
    !g.hardcore && !g.ascension && playable.includes(i) &&
    !g.enemies.length &&
    !g.deep &&
    !g.contract &&
    !g.trip &&
    !g.outing &&
    !g.hero.motion &&
    (g.town || g.phase === 'win' || g.phase === 'walk' || g.phase === 'dead')
  )
}
export function suggestedTier(g) {
  const next=playable[playable.indexOf(g.difficulty||0)+1]
  return !g.keepTier && g.kills>0 && g.safeCombat>=180 &&
    canTier(g,next) ? tiers[next][0] : ''
}
export function tune(g, e) {
  const i = g.difficulty || 0,
    prev = e.worldTier || 0
  const count=ascentCount(g)
  if(prev===i && (e.trialScale||0)===count && (i!==HARD||e.hard89))return
  const health=[1,1.16,1.46,1.89], damage=[1,1.12,1.35,1.62]
  const old=prev===HARD&&!e.hard89 ? [null,1.38,1.25] : tiers[prev]
  const hp = e.hp / e.max
  e.max = Math.round(e.max * tiers[i][1]*health[count]/(old[1]*health[e.trialScale||0]))
  e.hp = hp>0?Math.max(1,Math.round(hp*e.max)):0
  e.dmg *= tiers[i][2]*damage[count]/(old[2]*damage[e.trialScale||0])
  if(count)e.trialScale=count
  else delete e.trialScale
  if(i===HARD)e.hard89=1
  e.worldTier = i
}
export function division(g, e, pack) {
  tune(g, e)
  if (
    e.familyRole ||
    e.styleAI === 'brood' ||
    e.elite ||
    e.boss ||
    e.role ||
    e.side ||
    e.affix ||
    (!g.area && !g.cycle && g.difficulty!==HARD)
  )
    return
  const family = Math.floor(g.area / 3) % 3
  const allies = pack.filter((u) => u.pack === e.pack)
  if (allies.length < 2) return
  const pos = allies.indexOf(e)
  const job = [
    ['stalker', 'mender', 'stalker'],
    ['sapper', 'shield', 'sapper'],
    ['seer', 'mender', 'seer'],
  ][family][pos]
  if (!job) return
  e.familyRole = job
  e.badge = {
    mender: family === 2 ? 'Star cantor' : 'Sap singer',
    stalker: 'Briar wolf',
    shield: 'Iron shield',
    sapper: 'Kiln sapper',
    seer: 'Veil seer',
  }[job]
  e.trick = job === 'mender' ? 1.05 : 1.64 + pos * 0.32
  if (job === 'mender') {
    e.range = 4.6
    e.speed *= 0.9
  }
  if (job === 'stalker') e.speed *= 1.19
}
function circle(g, e, p, type, element, r, t, mult, inner = 0) {
  ;(g.fronts ??= []).push({
    owner: e.id,
    x: p.x,
    z: p.z,
    type,
    r,
    t,
    max: t,
    element,
    mult,
    inner,
    surface: true,
  })
}
// A completed signature can leave a second marked area. Interrupting the
// cast prevents it. Owner-bound zones disappear when the guardian falls.
export function expeditionFollowUp(team,e,h) {
  if(e.delve && team.difficulty===HARD && (team.cycle || team.area>=2) && !e.breach){
    return aftershock(team,e,h,circle)
  }
  const p=team.contract?.expedition
  if(e.volley==null || !p || p.depth<4 || e.breach>0)return
  e.sequence=(e.sequence||0)+1
  if(e.sequence%2===0 && p.depth<8)return
  const water=p.danger===0 || (p.danger===3 && e.sequence%2===1)
  if(water)circle(team,e,e,'Storm ring','storm',7,1.45,1.52,3.25)
  else if(p.danger===2)circle(team,e,e,'Frost burst','frost',3.5,1.18,1.34)
  else circle(team,e,h,'Flare','fire',2.45,1.13,1.6)
}
export function patterns(g, e, h, dt, log) {
  const team = g.root || g
  if (e.kind === 'warden' || e.unbound) {
    const next = e.hp / e.max <= 0.31 ? 3 : e.hp / e.max <= 0.69 ? 2 : 1
    const stage = e.stage || 1
    if (next <= stage) return
    e.stage = stage + 1
    const origin = { x: h.x, z: h.z }
    const type = e.unbound ? 2 : Math.floor(g.area / 3) % 3
    const name = e.march ? ['Thorn trail','Echo mark','Outer dark'][type] : ['Briar crown', 'Walking furnace', 'Falling stars'][type]
    log(
      team,
      'attack',
      'Phase ' +
        e.stage +
        ' · ' +
        name +
        ' · ' +
        (e.march ? ['Sidestep the trail','Leave both marks','Stay close, then move out'] : ['Stay close, then move out', 'Dodge across the line', 'Leave the marked ground'])[type],
      '#ffb299',
    )
    if(e.march){
      // The second set of guardians tests a side step, staggered area attacks and a swap from the center to the edge, respectively.
      if(e.march===1){
        const dx=h.x-e.x,dz=h.z-e.z,d=Math.hypot(dx,dz)||1
        for(const i of [-1,0,1])circle(team,e,{x:h.x+dx/d*i*2.1,z:h.z+dz/d*i*2.1},'Thorn trail','frost',1.32,1.55+i*.25,.6)
      }else if(e.march===2){
        circle(team,e,h,'Echo mark','fire',2.35,1.45,.81)
        circle(team,e,e,'Second mark','fire',2.65,2.28,.85)
      }else{
        circle(team,e,e,'Outer dark','storm',7.4,1.6,.79,3.45)
        circle(team,e,e,'Dark core','storm',3.15,2.88,.9)
      }
      return
    }
    if (!type) {
      circle(team, e, e, name, 'frost', 5, 1.45, 0.73, 2.25)
      circle(team, e, e, name, 'frost', 2.3, 2.65, 0.83)
    } else if (type === 1) {
      const dx = h.x - e.x,
        dz = h.z - e.z,
        d = Math.hypot(dx, dz) || 1
      for (let i = -2; i <= (e.stage === 3 ? 4 : 2); i++)
        circle(
          team,
          e,
          { x: h.x + ((i * dx) / d) * 1.9, z: h.z + ((i * dz) / d) * 1.9 },
          name,
          'fire',
          1.57,
          1.6 + i * 0.25,
          0.69,
        )
    } else {
      circle(team, e, origin, name, 'storm', 2.25, 1.27, 0.78)
      const n = e.stage === 3 ? 5 : 3
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + e.stage
        circle(
          team,
          e,
          { x: h.x + Math.cos(a) * 3.9, z: h.z + Math.sin(a) * 3.9 },
          name,
          'storm',
          1.58,
          1.9 + i * 0.18,
          0.75,
        )
      }
    }
    return
  }
  if (!e.familyRole) return
  e.trick -= dt
  if (e.trick > 0 || e.wind || gap(h, e) > 8 || !clear(field(g), e, h)) return
  const allies = g.enemies.filter((u) => u.pack === e.pack && u !== e && gap(u, e) < 7)
  if (e.familyRole === 'mender') {
    const u = allies.filter((u) => u.hp < u.max * 0.81).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]
    if (!u) return
    e.wind = { type: 'Mend', x: e.x, z: e.z, r: 0.8, t: 1.16, max: 1.16, mend: u.id }
  } else if (e.familyRole === 'shield') {
    for (const u of allies) u.bulwark = 2.7
  } else if (e.familyRole === 'stalker') {
    if (gap(h, e) < 2.3) return
    e.wind = { type: 'Snare', x: h.x, z: h.z, r: 1.6, t: 0.98, max: 0.98, snare: true }
  } else if (e.familyRole === 'seer') {
    circle(team, e, h, 'Astral ring', 'storm', 3.9, 1.28, 0.94, 1.52)
  } else circle(team, e, h, 'Firepot', 'fire', 2, 1.28, 1.12)
  e.trick = 6.6
}
export function resolveZones(g, dt, party, fx, hurt) {
  if (!g.fronts?.length) return
  g.fronts = g.fronts.filter((p) => {
    const e = g.enemies.find((u) => u.id === p.owner)
    if (!e) return false
    p.t -= dt
    if (p.missile) return advanceMissile(g, p, e, dt, party, fx, hurt)
    if (p.t > 0) return true
    fx(g, p, 'burst', 0.47, { r: p.r, color: zoneColor[p.element] })
    for (const member of party(g))
      if (member.hero.hp > 0 && inside(member.hero, p) && clear(field(g), e, member.hero))
        hurt(member, e, e.dmg * p.mult, p.element)
    return false
  })
}
export const zoneColor = { fire: '#ff9a5c', storm: '#cb9eff', frost: '#7ceaff' }
export const season = (g) => Math.floor(g.seconds / 75)
export const sky = (g) => season(g) % 4
export const turns = ['Dawn', 'Sunhigh', 'Dusk', 'Moonrise']
export const sales = ['Weapons', 'Armor', 'Jewelry', 'Boots']
export const watchLeft = (g) => Math.ceil(75 - (g.seconds % 75))
export function clearMark(e) {
  delete e.bounty
  delete e.destination
}
export function circuit(g, log) {
  if (g.deep || g.outing || g.trip || g.contract) return
  const epoch = season(g)
  if (g.area === 0 && !g.cycle) return
  // Only numeric marks belong to the watch. Contract targets have their
  // own proof flag and must survive as long as the contract is open.
  if (g.calendar?.epoch === epoch && g.calendar.area === g.area) return
  for (const u of g.wild) if (typeof u.bounty === 'number') clearMark(u)
  if (g.calendar?.epoch === epoch) return
  const packs = g.wild.filter(
    (u) =>
      typeof u.pack === 'number' &&
      !(Number.isInteger(g.worldSeed) && u.pack === 46) &&
      !u.boss &&
      !u.elite &&
      !u.below &&
      !u.side &&
      !u.pursuit &&
      !u.returningHome &&
      gap(g.hero, u) > 10 &&
      field(g).free(u.x, u.z),
  )
  const leader = packs[(epoch * 5 + g.area) % packs.length]
  const state = (g.calendar = { epoch, area: g.area })
  if (leader) {
    state.pack = leader.pack
    state.name = ['Dawn poachers', 'Coin runners', 'Dusk raiders', 'Moon cult'][sky(g)]
    for (const u of packs.filter((u) => u.pack === leader.pack)) {
      u.bounty = epoch
      u.destination = { x: u.originX, z: u.originZ, phase: epoch }
    }
    log(g, 'map', state.name + ' sighted · Hunt for ore and trade credit', '#ffdc89')
  }
}
export function migrate(g, e) {
  const d = e.destination
  if (d && e.bounty !== season(g)) return clearMark(e)
  if (!d || g.deep || g.trip || g.outing || g.contract || g.explore.retreat || e.escaped) return
  const angle = g.seconds * 0.104 + d.phase,
    x = d.x + Math.cos(angle) * 5,
    z = d.z + Math.sin(angle) * 3.6
  if (clear(field(g), e, { x, z }) && field(g).free(x, z)) {
    e.originX += Math.max(-0.055, Math.min(0.055, x - e.originX))
    e.originZ += Math.max(-0.055, Math.min(0.055, z - e.originZ))
    e.x = e.originX
    e.z = e.originZ
  }
}
export function materials(g, e, log) {
  if (e.bounty === season(g) && g.calendar?.epoch === e.bounty && !g.calendar.paid) {
    g.calendar.paid = true
    const watch = e.bounty
    for (const u of [...g.enemies, ...g.wild]) if (u.bounty === watch) clearMark(u)
    g.ore = (g.ore || 0) + 2
    g.credit = (g.credit || 0) + 1
    log(g, 'gem', g.calendar.name + ' · +2 star ore · +1 trade writ', '#ffdd87')
  }
  if (e.boss || e.elite) {
    g.ore = (g.ore || 0) + 1 + (e.worldTier===EASY ? 0 : (e.worldTier || 0))
    if (e.boss) g.credit = (g.credit || 0) + 1
  }
}
