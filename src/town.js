import {idleDestination} from './campaign.js'
import { district as reached } from './participation.js'
import {walkDistance} from './travel.js'
import { packCapacity, packNearFull, nameBase } from './equipment.js'
import * as Couriers from './couriers.js'
import { onBank, welcomeBack, bankBenefit } from './far-bank.js'
import { autoEquip, autoTrade } from './participation.js'
import { rank } from './factions.js'
import { pauseOn } from './decisions.js'
import { idlePosting } from './contracts.js'
import { prepare } from './pressure.js'
import { pinReason } from './wishlist.js'
import { surplus, reserved, duplicates } from './loadouts.js'
import { canSpend, stamp, classPrize, gain, fits, passes, valueAt, improvesGear } from './loot.js'
import { towns, byId, found, gateAt, townAt, jobFor, watchProtects } from './settlements.js'
import * as G from './game.js'
import { district, streetRoute, residents } from './streets.js'
import { here, waypoints } from './road.js'
import { CLICK, travelStyle, hereNow, observe, anchor, placePin } from './scout.js'
import { gap, site, nameAt, memory, surface, setup } from './atlas.js'
import { waresByRoute } from './expeditions.js'
import { restored } from './marches.js'
import { story } from './quests.js'
import { guardFerryRoad } from './wilds.js'

export const settlements = byId
export const home = (g) => {
  const t = byId[g.town?.id || g.homeId] || towns[0]
  return district(t.area, g.worldSeed,g.cycle).town
}
export const place = (g, k) => home(g).places.find((p) => p.kind === k)
export const areaName = (g) =>
  g.outing
    ? jobFor(g).title
    : g.deep
      ? G.areaNames(g)[g.area]
      : g.trip
        ? story(g).place
        : G.areaNames(g)[g.area]
export const loadCount = (g) => g.bag.length + g.overflow.length
export function initialize(g) {
  g.settlements ??= {}
  for (const t of towns) {
    const v = (g.settlements[t.id] ??= { visits: 0, stock: [], tier: -1 })
    v.unlocked ??= !!(v.visits || g.town?.id === t.id)
    v.seen ??= {}
    v.roads ??= {}
    v.jobs ??= ['available', 'available']
    v.preference ??= 'later'
    v.choice ??= null
  }
  if (!found(g, byId[g.homeId])) g.homeId = towns.find((t) => found(g, t))?.id || null
  g.outing ??= null
  g.salts ??= false
  g.townSeconds ??= 0
  g.storage ??= []
  g.overflow ??= []
  g.town ??= null
  g.pendingTown ??= false
  g.tonic ??= false
  g.townAI ??= { next: 0, lastUpgrade: -100, threats: [], visits: 0 }
}
export const local = (g) => g.settlements[home(g).id]
export function unlock(g) {
  const t = onBank(g,townAt(g.area)),
    gate = gateAt(g.area, g.worldSeed)
  if (!gate || g.deep || g.trip || g.outing || g.town || gap(g.hero, gate) > 0.55) return false
  const v = g.settlements[t.id]
  if (v.unlocked) return false
  v.unlocked = true
  if (t.id === 'kilnreach' && !g.storehouse)
    G.log(g, 'map', 'Forged toll writ · Read the writ in Q', '#ffdc88')
  g.homeId = t.id
  g.townAI.lastUpgrade = g.kills
  G.log(g, 'gem', t.name + ' · Waypoint unlocked', t.accent)
  return true
}
function wares(g) {
  delete local(g).courierSlot
  delete local(g).guildSlot
  delete local(g).shipment
  delete local(g).writStock
  const t = home(g),
    stock = G.shopStock(g)
  const it = stock[t.slot]
  it.name = t.signature
  it.signature = true
  if(t.far)it.stats[t.stat]=(it.stats[t.stat]||0)+t.value
  if (restored(g, t.id)) it.stone = t.region
  if (t.region === 1) stamp(it, classPrize(g,'bell'))
  if (t.region === 2) stamp(it, 'dawn')
  it.stats[t.bonus] = (it.stats[t.bonus] || 0) + 2 + t.region
  return stock
}
export function arriveInTown(g, id, reason = null) {
  if (!found(g, byId[id])) return false
  if (!g.town) return requestTown(g, reason, id)
  if (id === g.town.id) return false
  if (g.idle) G.setIdle(g, false)
  g.town.destination = id
  return walkTown(g, 'waypoint')
}
function transport(g, id) {
  const t = g.town
  if (!t || !found(g, byId[id])) return false
  t.id = g.homeId = id
  local(g).visits++
  enter(g, false)
  t.reason = { what: 'manual', text: 'Town square' }
  G.log(g, 'gem', 'Waypoint · ' + home(g).name, home(g).accent)
  return true
}
function catalog(g) {
  const record = local(g)
  const tier = G.gearTier(g)
  if (record.tier !== tier) {
    record.stock = wares(g)
    record.tier = tier
  }
  if (
    record.choice === 'supply' &&
    !record.shipment &&
    !record.stock.some((it) => it?.name === 'Tideweave')
  ) {
    record.shipment = true
    const it = G.item(g, 7, 3, tier + 1)
    it.name = 'Tideweave'
    it.requires = null
    it.stats.speed = (it.stats.speed || 0) + 8
    it.stats.stormRes = (it.stats.stormRes || 0) + 15
    it.signature = true
    record.stock.push(it)
  }
  if (rank(g, home(g).id) >= 1 && record.guildSlot == null) {
    record.guildSlot = record.stock.length
    record.stock.push(G.factionItem(g, home(g).id, 0))
  }
  if (g.storehouse && home(g).id === 'kilnreach' && !record.writStock) {
    const [name, slot, key] = waresByRoute[g.storehouse.route]
    const it = G.item(g, slot, 3, tier + 1)
    Object.assign(it, { name, signature: true, requires: null, factionStats: { [key]: 10 } })
    record.stock.push(it)
    record.writStock = true
  }
  Couriers.importsFor(g,home(g),record,()=>G.item(g,7,3,tier+1))
  return record.stock
}
import { townPrices } from './living.js'
// Older campaigns can have stock generated for a different party leader.
export function stock(g) {
  const goods = g.town ? townPrices(g, home(g).id, catalog(g)) : g.shop
  for (const it of goods) {
    if (!it || fits(g,it)) continue
    if (it.relic === 'bell') stamp(it,classPrize(g,'bell'))
    else if (!it.relic) {
      it.requires = g.archetype
      if (!it.signature || it.slot === 0) it.name = nameBase(it,g.archetype)
    }
  }
  return goods
}
export function restock(g) {
  const cost=Couriers.restockCost(g)
  if (!here(g, 'shop') || g.gold < cost) return
  g.gold -= cost
  if (g.town) local(g).stock = wares(g)
  else if(g.marketVillage!=null)g.shop=memory(g).outpost.goods=G.villageGoods(g,memory(g).outpost)
  else g.shop = G.shopStock(g)
}
// Moving off-class loot is a player action at the vault. Include held
// drops, protect both heroes' saved builds, and refresh the pack only once.
export function forOtherClasses(g){
  const keep=reserved(g)
  return [...g.bag,...g.overflow].filter(it=>!keep.has(it.id)&&!fits(g,it))
}
function storeBatch(g, items) {
  const moved=new Set(items)
  if(!moved.size)return 0
  g.lastDeposit=items.map(it=>it.id)
  g.storage.unshift(...items)
  g.bag=g.bag.filter(it=>!moved.has(it))
  g.overflow=g.overflow.filter(it=>!moved.has(it))
  refillPack(g)
  return items.length
}
export function storeItems(g, how, index) {
  if (!here(g, 'stash')) return false
  let count = 0
  if (how === 'withdraw') {
    if (!g.storage[index] || g.bag.length >= packCapacity) return false
    const [it] = g.storage.splice(index, 1)
    g.bag.unshift(it)
    G.log(g, G.icons[it.slot], 'Withdrew ' + it.name)
    return true
  }
  if (how === 'deposit') {
    if (!g.bag[index]) return false
    const [it] = g.bag.splice(index, 1)
    g.storage.unshift(it)
    G.log(g, G.icons[it.slot], 'Stored ' + it.name)
    refillPack(g)
    return true
  }
  if(how==='depositOther'||how==='depositSpares'){
    const moved=storeBatch(g,how==='depositOther'?forOtherClasses(g):storageList(g,3))
    if(moved) G.log(g,'bag','Stored '+moved+' items in the shared chest')
    return moved>0
  }
  if (how !== 'depositAll') return false
  count = loadCount(g)
  if (!count) return false
  g.lastDeposit=[...g.overflow,...g.bag].map(it=>it.id)
  g.storage = [...g.overflow, ...g.bag, ...g.storage]
  g.bag = []
  g.overflow = []
  G.log(g, 'bag', 'Stored ' + count + ' spare item' + (count === 1 ? '' : 's'), '#a9f6c0')
  return true
}
export function refillPack(g) {
  while (g.overflow.length && g.bag.length < packCapacity) g.bag.unshift(g.overflow.shift())
}
export const remedies = [
  { name: 'Rest at the inn', text: 'Restore all health.', gold: 8, icon: 'leaf' },
  { name: 'Potion refill', text: 'Refill all three potion charges.', gold: 12, icon: 'potion' },
  { name: 'Oakskin tonic', text: 'Take 25% less damage in the next fight.', gold: 24, icon: 'defend' },
]
export function offers(g) {
  const t = home(g)
  return [
    ...remedies,
    {
      name: t.brew,
      icon: 'gem',
      text:
        bankBenefit(g,t.region) ? 'The people you saved cover the cost.' : t.region === 0 && restored(g, t.id, 1) ? 'Restore health and refill potions for 5 gold.' : t.brewText,
      gold: bankBenefit(g,t.region) ? 0 : t.region === 0 && restored(g, t.id, 1) ? 5 : t.cost,
    },
  ]
}
export const stocked = (g, i) =>
  i === 3
    ? [g.hero.hp >= g.hero.max && g.kit >= 3, g.salts, g.hero.hp >= g.hero.max && g.tonic][home(g).region]
    : [g.hero.hp >= g.hero.max, g.kit >= 3, g.tonic][i]
export function remedy(g, i) {
  const offer = offers(g)[i]
  if (!here(g, 'brew') || !offer || stocked(g, i) || !canSpend(g, offer.gold)) return false
  if (i === 0) g.hero.hp = g.hero.max
  if (i === 1) {
    g.kit = 3
    g.potCD = 0
  }
  if (i === 2) g.tonic = true
  if (i === 3) {
    if (home(g).region === 0) {
      g.hero.hp = g.hero.max
      g.kit = 3
      g.potCD = 0
    }
    if (home(g).region === 1) g.salts = true
    if (home(g).region === 2) {
      g.hero.hp = g.hero.max
      g.tonic = true
    }
  }
  g.gold -= offer.gold
  G.log(g, offer.icon, offer.name + ' · −' + offer.gold + ' gold', '#9befb0')
  return true
}

function improve(g) {
  return G.bestDeal(g, catalog(g))
}
export function forgePick(g, owner = g) {
  return owner.gear
    .filter((it) => {
      const [gold, gems] = G.upgradeCost(it, g)
      return !it.empty && !it.locked && it.rank < 5 && canSpend(g, gold) && gems <= g.gems
    })
    .map((it) => {
      const next = { ...it, stats: { ...it.stats } }
      G.strengthen(next)
      const [gold, gems] = G.upgradeCost(it, g)
      return { it, gain: valueAt(owner, next, it.slot) / (gold + gems * 5) }
    })
    .filter(v=>v.gain>0).sort((a, b) => b.gain - a.gain)[0]?.it
}
// Estimate exposure from nearby patrols, attack speed, armor, remaining health
// and healing supplies. Consider only the current layer of the world.
export function danger(g) {
  const h = g.hero,
    stats = g.stats
  const scout = g.wild
    .filter((e) => hereNow(g, e) && gap(e, h) < 12.5)
    .sort((a, b) => gap(a, h) - gap(b, h))[0]
  if (!scout) return
  const group = g.wild.filter((e) => e.pack === scout.pack && hereNow(g, e))
  for (const e of group) prepare(g, e)
  const leader = group.find((e) => e.boss || e.elite) || group[0]
  if (g.townAI.threats.includes(leader.id)) return
  const hp = group.reduce((n, e) => n + e.hp, 0)
  const dps = group.reduce(
    (n, e) => n + (e.dmg / e.interval) * (watchProtects(g, e) ? 0.8 : 1) * (e.boss || e.elite ? 1.55 : 1),
    0,
  )
  const offense =
    stats.atk *
    (1 + stats.crit / 100) *
    (1 / stats.interval + (g.build[1].known ? 0.24 : 0) + (g.build[2].known ? 0.2 : 0))
  const exposure =
    (hp / Math.max(1, offense)) *
    dps *
    (1 - stats.block) *
    [1.18, 0.88, 0.78][g.stance] *
    (g.tonic ? 0.75 : 1) *
    0.72
  const plan = g.plans?.[g.tactic]
  const held = group.some(e=>e.boss || e.unbound) ? 0 : plan?.sequence?.reserve || 0
  const usable = g.threshold ? Math.max(0,g.kit-held) : 0
  const reserve = h.hp + g.ward + Math.min(usable, 2) * h.max * 0.25
  // Do not spend the return journey chasing a fresh tonic after every
  // skirmish. Critical shortages and dangerous packs still take priority.
  if (g.idle && !leader.elite && !leader.boss && h.hp>=h.max*.7 && usable &&
      exposure<reserve && g.kills-g.townAI.lastUpgrade<5) return
  const heavyBoss = leader.kind === 'warden' && exposure > h.hp * 0.48
  if (
    heavyBoss ||
    exposure > reserve * 0.58 ||
    h.hp < h.max * 0.36 ||
    ((leader.elite || leader.boss) && (g.kit === 0 || h.hp < h.max * 0.62))
  )
    return leader
}
// A storage trip is reversible. The stash is only touched at the counter.
export function storageList(g,rule=g.bankRule){
  if(!rule)return []
  // This is a reversible chest move. Never use it as a sale/salvage list.
  if(rule===3){
    const keep=reserved(g),party=G.party(g)
    return [...g.bag,...g.overflow].filter(it=>
      !it.locked && !keep.has(it.id) && !pinReason(g,it) && it.id!==g.review?.item &&
      it.id!==g.keepsake?.id && !party.some(member=>improvesGear(member,it)))
  }
  return duplicates(g).map(x=>x.it).filter(it=>!it.legacy && (rule===2 || !passes(g,it)) &&
    !G.party(g).some(u=>improvesGear(u,it)))
}
export function idleReason(g) {
  // Contracts return through the waypoint. Hold excess loot until then.
  if (g.contract) return
  if (!found(g, byId[g.homeId]) || g.town || g.phase !== 'walk' || g.enemies.length) return
  if(!g.idle){
    if(g.bankRule && loadCount(g)>=packNearFull && !g.castle && !g.deep && !g.outing && !g.trip && !g.manual && g.policy!==CLICK &&
      !g.explore?.seek && !g.explore?.pin && !g.explore?.retreat && (g.bankAfter||0)<=g.seconds){
      g.bankAfter=g.seconds+12
      if(storageList(g).length>=(g.bankRule===3&&loadCount(g)<packCapacity?5:1))return {what:'bank',text:'Storing spare gear'}
    }
    return
  }
  const full = loadCount(g) >= packCapacity
  const ai = g.townAI
  if (!full && g.seconds < ai.next) return
  ai.next = g.seconds + 0.28
  if(!full && !g.keepLoot && loadCount(g)>=packCapacity-8 && !g.deep&&!g.trip&&!g.outing&&!g.castle &&
     !g.explore.pin&&!g.explore.retreat && (g.spareCheck||0)<=g.seconds){
    g.spareCheck=g.seconds+30
    if(storageList(g,3).length)return {what:'spares',text:'Making room for loot'}
  }
  const threat = danger(g)
  if (threat) {
    const treat = remedies.some((r, i) => !stocked(g, i) && canSpend(g, r.gold))
    if (treat || G.party(g).some((v) => forgePick(g, v)) || improve(g)) {
      ai.threats.push(threat.id)
      return { what: 'risk', text: 'Preparing for ' + G.enemyName(g, threat) }
    }
  }
  if (full) return { what: 'full', text: 'Backpack full' }
  // Avoid portal loops. An elective shopping trip must be worthwhile
  // and separated from the last visit by at least a few encounters.
  if (g.kills < 12 || g.kills - ai.lastUpgrade < 32 || g.seconds < 45) return
  const upgrade = improve(g)
  if (upgrade?.gain >= 3.5 || (G.party(g).some((v) => forgePick(g, v)) && g.gems >= 8 && g.gold >= 55))
    return { what: 'gear', text: upgrade?.gain >= 3.5 ? 'Better gear in stock' : 'Forge upgrade ready' }
}
// Idle can unload during a scheduled visit, without starting a new trip.
const idleBankAt = Math.floor(packCapacity * .75)
function planStops(g) {
  if(idleDestination(g))return ['waypoint',exitFor(g.town)]
  const steps = []
  const full = loadCount(g) >= packCapacity
  const sell = surplus(g).length > 0
  if ((full||loadCount(g)>=packCapacity-8) && sell) steps.push('shop')
  if (full || (loadCount(g)>=idleBankAt && storageList(g,3).length) || g.storage.some((it) => G.party(g).some((owner) => gain(owner, it) > 0.001))) steps.push('stash')
  if (idlePosting(g, home(g)) != null) steps.push('waypoint')
  if (g.town.reason.what === 'risk') steps.push('brew')
  if (!steps.includes('shop') && (sell || improve(g))) steps.push('shop')
  if (G.party(g).some((v) => forgePick(g, v)) || steps.includes('shop') || steps.includes('stash'))
    steps.push('forge')
  if (
    !g.outing &&
    g.idleQuests &&
    ['discovery', 'auto'].includes(g.town.reason.what) &&
    local(g).jobs.includes('available')
  )
    steps.push('localJob')
  steps.push(exitFor(g.town))
  return steps
}
// Keep the expedition in place during explicit magical travel. Walking in
// from the road uses the live surface, its fog, trail and the same hero.
export function streetView(g) {
  const t = g.town
  if (!t) return g
  const area = home(g).area
  if (g.area === area && !g.deep && !g.trip && !g.outing && t.foot) return g
  if (!t.survey || t.survey.area !== area) {
    const v = { ...g, area, stops: waypoints(area), deep: null, trip: null, outing: null }
    if (!memory(v)) setup(v)
    else {
      v.explore = { track: [], path: [], goal: null }
      v.stops.push(...surface(v).sites)
    }
    t.survey = { area, explore: v.explore, stops: v.stops }
  }
  return { ...g, ...t.survey, deep: null, trip: null, outing: null, fx: [], wild: [], enemies: [] }
}
const streets = (g) => district(home(g).area, g.worldSeed,g.cycle).nodes
const exitFor = (t) => (t.foot ? 'gate' : 'portal')
function enter(g, foot) {
  const t = g.town
  t.order = null
  t.between = null
  if(g.idle)Couriers.thank(g,Couriers.regionId(g,home(g)),(g.ore||0)<4?'ore':'gems',true)
  t.node = foot ? 'gate' : 'waypoint'
  t.foot = foot
  t.guided = !!(foot && !g.idle && G.adventuring(g) && g.baseQuests !== false)
  t.invite = null
  t.visited = { [t.node]: true }
  t.curious = ['eastEnd', 'westEnd'].filter(() => Math.random() < 0.56)
  t.wish = null
  t.scan = 0
  t.path = []
  t.target = t.at = t.open = t.depart = t.destination = null
  t.message = ''
  t.delay = 0
  const n = streets(g)[t.node]
  if (!foot) Object.assign(g.hero, { x: n.x, z: n.z, facing: 0 })
  g.hero.moving = false
  local(g).roads[t.node] = true
  t.exploring = foot || (!t.auto && home(g).places.some((p) => !local(g).seen[p.kind]))
  t.queue = t.auto ? planStops(g) : []
  survey(g)
}
export function requestTown(g, reason = null, id = g.homeId) {
  if ((g.hardcore && g.phase==='dead') || (g.cycle && g.phase==='win') || g.contract || g.town || !found(g, byId[id])) return false
  const counter = g.pendingTown === id && g.pendingCounter
  delete g.pendingCounter
  if (g.phase === 'dead') {
    G.retry(g)
    if (g.town) return true
  }
  if (!reason && g.idle) G.setIdle(g, false)
  if (g.phase === 'fight' || g.enemies.length || g.hero.motion) {
    g.pendingTown = g.pendingTown === id ? false : id
    G.log(
      g,
      'map',
      g.pendingTown
        ? g.phase === 'walk'
          ? 'Town portal after landing'
          : 'Town portal after combat'
        : 'Portal canceled',
    )
    return true
  }
  g.pendingTown = false
  const foot =
    reason?.what === 'discovery' &&
    g.area === byId[id].area &&
    !g.trip &&
    !g.deep &&
    gap(g.hero, gateAt(g.area, g.worldSeed)) < 0.56
  if (g.site === 'settlement') {
    g.phase = 'walk'
    g.site = null
    g.wait = 0
  }
  g.homeId = id
  // After victory there is no further chapter transition to reset the
  // Idle contract allowance. A real town visit starts the next outing.
  if(g.postgame){
    delete g.lastContract
    delete g.explore.trackedGate
  }
  const { x, z, moving, facing, side } = g.hero
  const t = (g.town = {
    id,
    anchor: { phase: g.phase, site: g.site, wait: g.wait },
    returnPoint: { x, z, moving, facing, side },
    auto: g.idle,
    reason: reason || { what: 'manual', text: 'Waypoint' },
    elapsed: 0,
  })
  g.phase = 'town'
  g.wait = 0
  g.site = null
  local(g).visits++
  enter(g, !!foot)
  if(g.cycle && local(g).visits===1)G.log(g,'leaf',welcomeBack(g,home(g)),home(g).accent)
  if(reason?.what==='bank'&&!t.auto){
    t.bankRun=true
    t.exploring=false
    walkToCounter(g,'stash')
  }else if (counter && !t.auto) walkToCounter(g, counter)
  if (t.auto) g.townAI.visits++
  G.log(g, 'map', home(g).name + ' · ' + (foot ? 'Through the gate' : t.reason.text), home(g).accent)
  return true
}

export function switchControl(g, auto) {
  const t = g.town
  if (!t) return
  delete t.bankRun
  t.auto = auto
  if (t.prologue) {
    if (auto && t.prologue === 'talk') return setOut(g)
    return
  }
  t.guided = false
  t.invite = null
  if (t.depart != null) return
  t.open = null
  t.wish = t.destination = null
  if (auto) delete t.waitForOrder
  if (auto) t.reason = { what: 'auto', text: 'Preparing to leave' }
  t.queue = auto ? planStops(g) : []
  if (auto) {
    t.order = null
    t.message = ''
    if (t.target && t.target !== 'browse') t.target = 'browse'
    t.exploring = t.foot && home(g).places.some((p) => !local(g).seen[p.kind])
  } else if (!t.foot) t.exploring = false
}

function routeTo(g, kind) {
  const t = g.town
  const goal = (n) => n.key === kind
  const via = (key) => streetRoute(home(g).area, key, goal, local(g).roads, g.worldSeed,g.cycle)
  const choices = [via(t.node)]
  if (t.path.length) choices.push(via(t.path[0].key))
  if (t.between) choices.push(via(t.between))
  const length = (path) => path.reduce((d, n, i) => d + gap(i ? path[i - 1] : g.hero, n), 0)
  return choices.filter((a) => a.length).sort((a, b) => length(a) - length(b))[0]
}
function follow(t, kind, path) {
  delete t.waitForOrder
  t.at = t.open = null
  t.target = kind
  t.message = ''
  t.delay = 0
  t.path = path.map(({ key, x, z }) => ({ key, x, z }))
}
// A new campaign may begin on the threshold. Only this district is known.
// Its roads and counters are surveyed on foot, just as on a later visit.
export function beginAtHearthmere(g, approach = false) {
  if (g.town || g.seconds || g.cycle || g.area || g.homeId) return false
  const gate = site(g, 'settlement')
  if (!gate) return false
  guardFerryRoad(g, gate)
  const book = memory(g)
  book.fog = []
  book.seen = { settlement: true }
  g.explore.track = []
  g.firstLight = { tips: {} }
  // Roll these only once, with the rest of the character. Even a backup
  // made at the ferry should yield the same signet and class weapon.
  if (!autoEquip(g) && g.bag.length === 2 && g.bag[0].slot === 0 && g.bag[1].origin === 'Starting pack')
    g.firstLight.trailLoot = g.bag.splice(0).reverse()
  if (approach && G.startApproach(g,gate)) return true
  return enterHearthmere(g)
}

// Complete the walk before revealing the waypoint or starting the town scene.
export function enterHearthmere(g) {
  const gate = site(g,'settlement')
  gate.visited = true
  g.trail = gate.x
  Object.assign(g.hero, { x: gate.x, z: gate.z, facing: Math.PI })
  if (g.policy === CLICK) anchor(g)
  if (!unlock(g) || !requestTown(g, { what: 'discovery', text: 'A call from the ferry' })) return false
  if(g.firstLight.entry){
    g.firstLight.introduced=true
    g.firstLight.entryKills=g.kills
  }
  delete g.firstLight.entry
  const t = g.town
  t.guided = false
  t.exploring = false
  t.prologue = 'gate'
  t.queue = ['gate']
  // Nell has sent a messenger with directions to the landing.
  follow(
    t,
    'localJob',
    streetRoute(0, 'gate', (n) => n.key === 'localJob', undefined, g.worldSeed,g.cycle),
  )
  G.log(g, 'leaf', 'The last beacon went dark. Nell is waiting by the ferry.', '#ffe1a0')
  return true
}
export function setOut(g, followLead = true) {
  const t = g.town
  if (!t || t.prologue !== 'talk' || !here(g, 'localJob')) return false
  t.prologue = 'road'
  t.guided = t.exploring = false
  // This is a direction from an NPC. The player can replace it with any order.
  t.leadToMira = followLead && g.policy !== CLICK && g.baseQuests !== false
  return walkTown(g, 'gate', false)
}

// The keeper gives directions to a counter on request. This is walking on
// district streets, not an unlock of the market from the player's inventory.
export function walkToCounter(g, kind) {
  const t = g.town
  if (!t || t.depart != null || !place(g, kind)) return false
  if (g.idle) G.setIdle(g, false)
  t.wish = t.invite = t.destination = t.order = null
  t.guided = t.exploring = false
  delete t.prologue
  if (t.path.length || t.between) return walkTown(g, kind)
  const path = streetRoute(home(g).area, t.node, (n) => n.key === kind, undefined, g.worldSeed,g.cycle)
  if (!path.length) return false
  follow(t, kind, path)
  return true
}
export function visitMarket(g) {
  if (g.contract || g.pendingTown || g.town?.depart != null) return false
  if (g.town) return walkToCounter(g, 'shop')
  if (!found(g, byId[g.homeId]) || !requestTown(g)) return false
  if (g.pendingTown) {
    g.pendingCounter = 'shop'
    return true
  }
  return walkToCounter(g, 'shop')
}
// Snap a streetside order to the closest walkable stretch. Include both
// ends of the current block in replanning so a reversal never cuts a wall.
export function orderStreet(g, point) {
  const t = g.town
  if (!t || t.depart != null || t.open) return false
  const area = home(g).area
  const candidates = district(area, g.worldSeed,g.cycle).edges.map(([a, b]) => {
    const dx = b.x - a.x,
      dz = b.z - a.z
    const u = Math.max(0, Math.min(1, ((point.x - a.x) * dx + (point.z - a.z) * dz) / (dx * dx + dz * dz)))
    const p = { x: a.x + u * dx, z: a.z + u * dz }
    return { a, b, p, d: gap(p, point) }
  })
  const { a, b, p } = candidates.sort((l, r) => l.d - r.d)[0]
  const current = t.path[0]?.key || t.between
  const from = [...new Set([t.node, current].filter(Boolean))]
  const routes = from.flatMap((start) =>
    [a, b].map((end) => {
      const path = streetRoute(area, start, (n) => n.key === end.key, undefined, g.worldSeed,g.cycle)
      const other = end === a ? b : a
      return [...path, { ...p, key: other.key }]
    }),
  )
  if (from.includes(a.key) && from.includes(b.key)) {
    const next = gap(p, streets(g)[t.node]) > gap(g.hero, streets(g)[t.node]) ? current : t.node
    if (next === t.node) t.node = current
    routes.push([{ ...p, key: next }])
  }
  const length = (path) => path.reduce((s, node, i) => s + gap(i ? path[i - 1] : g.hero, node), 0)
  if (g.idle) G.setIdle(g, false)
  delete t.prologue
  delete t.leadToMira
  travelStyle(g, CLICK)
  t.invite = null
  t.guided = false
  t.exploring = false
  t.wish = t.destination = null
  t.order = p
  follow(t, 'order', routes.sort((x, y) => length(x) - length(y))[0])
  return true
}
export function walkTown(g, kind, manual = true) {
  const t = g.town
  if (!t || t.depart != null) return false
  if (kind === 'return') kind = exitFor(t)
  if (kind === 'gate' && !t.foot && manual) return false
  if (kind !== 'gate' && !place(g, kind)) return false
  if (manual && g.idle) G.setIdle(g, false)
  if (manual) {
    delete t.waitForOrder
    delete t.bankRun
    delete t.prologue
    delete t.leadToMira
    t.invite = null
    t.guided = false
  }
  t.order = null
  t.open = null
  if (kind !== 'waypoint') t.destination = null
  const path = routeTo(g, kind)
  if (kind === 'gate' && !path) {
    follow(
      t,
      kind,
      streetRoute(home(g).area, t.node, (n) => n.key === 'gate', undefined, g.worldSeed,g.cycle),
    )
    return true
  }
  if (!path || (!local(g).seen[kind] && kind !== 'gate')) {
    t.wish = kind
    t.exploring = true
    if (t.target) t.target = 'browse'
    return true
  }
  t.wish = null
  follow(t, kind, path)
  return true
}

function survey(g) {
  const t = g.town,
    v = local(g)
  const view = streetView(g)
  observe(view)
  const book = memory(view)
  if (!book.rumor) {
    const map = surface(view)
    const neighbor = residents(map.city, t).find((r) => gap(r, g.hero) < 2.42)
    if (neighbor) {
      const i = map.localTurns.findIndex((turn, j) => turn.glint && !book['spur' + j])
      book.rumor = { index: i }
      const hint =
        i === 0
          ? 'Crystals by the fallen tree'
          : i === 1
            ? 'Crystals near the rockslide'
            : home(g).keeper + ' is near the bridge'
      G.log(g, 'leaf', 'Local tip · ' + hint, home(g).accent)
    }
  }
  for (const p of home(g).places) {
    // Both sides of the gate square are visible on reaching the crossing.
    const radius = ['waypoint', 'localJob'].includes(p.kind) ? 4.68 : 3.35
    if (v.seen[p.kind] || gap(g.hero, p) > radius) continue
    v.seen[p.kind] = true
    const label =
      p.kind === 'localJob'
        ? home(g).keeper + ' · ' + home(g).role
        : p.owner
          ? p.owner + ' · ' + p.title
          : p.title
    G.log(g, p.icon, 'Found ' + label, home(g).accent)
    if (p.kind === 'waypoint') G.log(g, 'map', 'New hunts on the contract board · Q', home(g).accent)
    t.message = label
  }
}

// At each junction try an unwalked side street. When it runs out, retrace
// known streets to the nearest junction with an unchecked turn.
function explore(g) {
  const t = g.town,
    nodes = streets(g),
    here = nodes[t.node]
  if (t.wish && local(g).seen[t.wish] && routeTo(g, t.wish)) {
    walkTown(g, t.wish, false)
    if (t.auto && !t.foot) t.exploring = false
    return
  }
  const curious = (k) =>
    !t.visited[k] &&
    k !== 'gate' &&
    (!nodes[k].end || g.policy === 2 || (g.policy === 1 && t.curious.includes(k)))
  const fresh = here.links.filter(curious)
  if (fresh.length) {
    // Direct travelers favor the open boulevard. A request or an idle
    // errand takes precedence when the relevant sign comes into view.
    const needed = t.wish || t.queue[0]
    const next =
      (fresh.includes(needed) && local(g).seen[needed] ? needed : null) ||
      (g.policy === 0 ? fresh[0] : fresh[Math.floor(Math.random() * fresh.length)])
    follow(t, 'browse', [nodes[next]])
    return
  }
  const path = streetRoute(home(g).area, t.node, (n) => n.links.some(curious), t.visited, g.worldSeed,g.cycle)
  if (path.length > 1) {
    follow(t, 'browse', path.slice(1))
    return
  }
  t.exploring = false
  if (t.wish) {
    const key = t.wish
    t.wish = null
    if (local(g).seen[key] || key === 'gate') walkTown(g, key, false)
  }
}
function perform(g, k) {
  if (!g.idle) return
  if (k === 'waypoint') {
    const next=idleDestination(g)
    if(next && G.crossChapter(g,next.cycle))return
    const id = idlePosting(g, home(g))
    if (id != null && G.startContract(g, id)) return
  }
  const t = g.town
  if (k === 'localJob' && !g.outing && g.idleQuests) {
    const jobs=local(g).jobs
    const i = jobs.includes('accepted') ? jobs.indexOf('accepted') : jobs.indexOf('available')
    if (i >= 0 && G.startJob(g, i)) return
  }
  if (k === 'stash') {
    const count = loadCount(g)
    // Use trips already in progress. Keep the full-pack safety valve when
    // everything is protected, but never sell, unlock or discard those items.
    if (count >= packCapacity || t.reason.what === 'full') {
      if (storeItems(g,'depositAll')) t.message = 'Stored ' + count + ' items'
    } else if (count >= idleBankAt && storeItems(g,'depositSpares')) {
      t.message = 'Stored ' + (count-loadCount(g)) + ' spares'
    }
    {
      const n = G.dressIdle(g, true)
      if (n) t.message = 'Equipped ' + n + ' upgrades from the chest'
    }
  }
  if (k === 'brew') {
    let n = 0
    for (const i of [0, 1, 2]) if (remedy(g, i)) n++
    t.message = n ? 'Prepared at the apothecary' : 'Supplies checked'
  }
  if (k === 'shop') {
    t.message = G.idleTrade(g)
    if (loadCount(g) >= idleBankAt && !t.queue.includes('stash') && (loadCount(g)>=packCapacity||storageList(g,3).length)) t.queue.unshift('stash')
  }
  if (k === 'forge') t.message = G.idleForge(g)
  if (t.message) t.delay = 0.91
}
function resume(g) {
  const t = g.town
  g.townAI.lastUpgrade = g.kills
  g.townAI.next = g.seconds + 1
  g.town = null
  Object.assign(g, t.anchor)
  if (!t.foot) Object.assign(g.hero, t.returnPoint)
  else g.hero.facing = 0
  if (t.foot && g.firstLight) g.firstLight.departed=true
  if (t.prologue && t.foot) {
    if (g.policy === CLICK) anchor(g)
    else if (t.leadToMira && placePin(g, site(g, 'quest'))) {
      g.explore.pin.label = 'Mira · Find Pip'
      G.log(g, 'leaf', 'Nell marked the road to Mira on your map.', '#ffda78')
    }
  }
  if (g.deep) G.returnToTrail(g)
  G.log(g, 'map', (t.foot ? 'Through the gate · ' : 'Returned to ') + areaName(g), '#92dffe')
}

export function townChoice(g, take) {
  const t = g.town
  if (!t?.invite || !here(g, 'localJob')) return false
  const { index } = t.invite
  t.invite = null
  if (take) return G.startJob(g, index)
  if (g.pauses?.singleJob && t.foot)t.guided=false
  G.abandon(g, home(g), index)
  t.message = 'Job declined'
  return true
}
// A manual detour can replace the initial walking route without consuming
// the conversation. Only the first visit with an unanswered invitation qualifies.
function pendingOpening(g) {
  return g.town?.id==='hearthmere' && !g.cycle && g.firstLight && !g.firstLight.departed &&
    !local(g).friends?.localJob?.replies?.length && local(g).visits===1
}
export function restoreOpening(g) {
  const t=g.town
  if(t?.at==='localJob' && !t.target && !t.prologue && !t.auto && pendingOpening(g)){
    t.open=t.invite=null
    t.prologue='talk'
    t.message='At the ferry desk'
  }
}
export function stepTown(g, dt) {
  const t = g.town,
    a = g.hero
  if (t.open) return
  if (t.invite) {
    if (!G.adventuring(g) || g.baseQuests === false) {
      t.invite = null
      t.guided = false
    } else {
      t.invite.wait -= dt / G.pace(g)
      if (t.invite.wait <= 0) townChoice(g, true)
      return
    }
  }
  g.townSeconds += dt
  t.elapsed += dt
  if (t.delay > 0) {
    t.delay -= dt
    return
  }
  if (!t.target) {
    if (t.waitForOrder && !t.auto) return
    if (t.order && g.policy === CLICK) return
    if (t.exploring) explore(g)
    else if (t.auto) walkTown(g, t.queue.shift() || exitFor(t), false)
    else if (
      t.foot &&
      t.guided &&
      G.adventuring(g) &&
      g.baseQuests !== false &&
      local(g).seen.localJob &&
      local(g).jobs.includes('available')
    )
      walkTown(g, 'localJob', false)
    else if (t.foot) walkTown(g, 'gate', false)
    return
  }
  t.scan -= dt
  advanceStreet(g,t,a,walkDistance(g,dt,3.47,t.path))
}
// Record each named junction even if this frame crosses it mid-stride.
function advanceStreet(g,t,a,budget) {
  const p = t.path[0], distance = gap(a,p)
  const amount = Math.min(distance,budget)
  if (distance > 0) {
    a.facing = Math.atan2(p.x - a.x, p.z - a.z)
    a.x += ((p.x - a.x) * amount) / distance
    a.z += ((p.z - a.z) * amount) / distance
    a.moving = true
  }
  if (t.scan <= 0) {
    t.scan = 0.13
    survey(g)
  }
  if (amount < distance) return
  a.x = p.x
  a.z = p.z
  if (gap(streets(g)[p.key], p) > 0.01) {
    t.between = p.key
    t.path.shift()
    t.target = null
    a.moving = false
    if (t.order) t.message = 'Holding position'
    survey(g)
    return
  }
  t.between = null
  t.node = p.key
  const first = !t.visited[p.key]
  const newCounter = !local(g).roads[p.key] && ['shop', 'forge'].includes(p.key)
  t.visited[p.key] = local(g).roads[p.key] = true
  t.path.shift()
  survey(g)
  if (t.path.length) {
    if (budget>amount)advanceStreet(g,t,a,budget-amount)
    return
  }
  a.moving = false
  const kind = t.target
  t.target = null
  if (kind === 'order') {
    t.message = 'Holding position'
    return
  }
  if (kind === 'browse') {
    const node = streets(g)[p.key]
    if (node.end) {
      t.message = node.end + ' · Turning back'
      t.delay = 1.15
      G.log(g, 'map', t.message)
    } else if (first && place(g, p.key)) {
      a.facing = Math.PI
      t.message = place(g, p.key).title
      t.delay = t.auto ? 0.44 : 1.24
      // Only stop on actually reaching a new counter on a self-guided tour.
      // Passing its sign or following a specific order never interrupts travel.
      if (newCounter && (p.key==='shop'||reached(g)>1) && !g.idle && !t.wish && !t.order && t.depart == null) {
        if (autoTrade(g)) {
          t.at = p.key
          t.message = p.key === 'shop' ? G.idleTrade(g) : G.idleForge(g)
        } else if (pauseOn(g, 'trades') && !(p.key==='shop' && g.pauses?.skipMerchants)) {
          // Town and roadside counters share the first-visit rule. A manual
          // visit still opens the full counter, including already seen stock.
          if (!g.pauses?.usefulTrades || G.roadsideReason(g,p.key,false,p.key==='shop'?stock(g):[]))
            t.trade = t.at = p.key
          ;(g.roadServices ??= {})[p.key]=true
        }
      }
      if (
        t.auto &&
        !t.wish &&
        t.queue.includes(p.key) &&
        p.key !== 'portal' &&
        (t.queue[0] !== 'stash' || p.key === 'stash')
      ) {
        t.queue = t.queue.filter((k) => k !== p.key)
        t.at = p.key
        perform(g, p.key)
      }
    }
    return
  }
  t.at = kind
  if (kind === 'localJob' && (t.prologue === 'gate' || pendingOpening(g))) {
    a.facing = Math.PI
    t.message = 'At the ferry desk'
    t.prologue = 'talk'
    if (g.idle) setOut(g)
    return
  }
  if (kind === 'waypoint' && t.destination && transport(g, t.destination)) return
  if (kind === 'gate') {
    if (t.depart === 'contract') return G.beginHunt(g)
    if (t.depart === 'leave') return G.beginDeparture(g)
    if (t.depart != null) return G.beginJob(g, t.depart)
    resume(g)
    return
  }
  if (kind === 'portal') {
    t.foot = false
    resume(g)
    return
  }
  a.facing = Math.PI
  if(t.bankRun && kind==='stash' && !t.auto){
    delete t.bankRun
    const moved=storeBatch(g,storageList(g))
    if(moved)G.log(g,'bag','Stored '+moved+' spares · Returning to the trail')
    walkTown(g,'return',false)
    return
  }
  if (t.auto) perform(g, kind)
  else if (kind === 'localJob' && t.guided) {
    const index = local(g).jobs.indexOf('available')
    if (index >= 0) t.invite = { index, wait: 8 }
  } else {
    t.open = kind
    t.delay = 0.75
  }
}
