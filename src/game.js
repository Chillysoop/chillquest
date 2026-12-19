import {markMeeting,meetRival,answerRival,countRival,endRoad} from './road-rivals.js'
import {aspects as runeAspects,crafts as runeCrafts} from './paths.js'
import {sweep as safeSweep, dangerAt as unsafeLanding} from './mobility.js'
import {releaseTarget,castExtra,instinct,aimList,castError,followThrough} from './extra-combat.js'
import {costOf} from './extra-skills.js'
import {sequenceAction} from './sequences.js'
import {beginTimer,shorten,debugging,trace,proc,barrier} from './combat-trace.js'
import { EASY, HARD, MEDIUM, playable, ended, hardRun } from './difficulty.js'
import {holdSpare, noteRetreat} from './away.js'
import {compareBuild, estimate} from './build-fit.js'
import {isRing} from './equipment.js'
import { unpack } from './save-size.js'
import { district } from './participation.js'
import {walkDistance,steerPath} from './travel.js'
import { packCapacity } from './equipment.js'
import { hasClassPower as powerOn } from './class-relics.js'
import { book, struck, startBook, recordChapter, victory, complete as campaignComplete, register } from './chronicle.js'
import {halls,aisle,counters,gateIndex,hallAt,hallLine,inKeep,keepHint} from './keep.js'
import {markThreat,resolveCounter,captainStyle,captainCast} from './duels.js'
import { companies, onRoad, stageRoad, roadTarget, roadCast,keepDoor } from './final-road.js'
import { tickTrial, trialPower, settleTrial } from './trials.js'
import {mainArt,supportArt,burstRange,stormScale,recover as artRecovery} from './techniques.js'
import {stormTargets} from './assessment.js'
import { aimCue, blockCue } from './combat-feedback.js'
import {counterSong} from './crown.js'
import { crossBank, onBank } from './far-bank.js'
import { noteEncounter } from './crossing.js'
import { enemyMass, fitsWeight, naturalWeight, itemWeight } from './weight.js'
import { findCargo, recoverCargo, formation, guarded, counterHint } from './wayside.js'
import { activePulses, fieldRoll, worldItem, startLoot, infuse } from './drops.js'
import {
  autoTrain,
  autoEquip,
  autoTrade,
  autoRetry,
  valid,
  choices,
  modes,
  style,
  handsFree,
} from './participation.js'
import {
  credit,
  rank,
  standing,
  ranks,
  factions,
  recipeCost,
  eligible,
  commission,
  shieldBonus,
  reconcile,
  patrolFor,
} from './factions.js'
import { firstHunt, treasureKeys, keeperPool, keepers, recordFind, findSite, canAdvance, trophies, rumorFor } from './treasures.js'
import {
  bosses,
  resident,
  embody,
  shiftPhase,
  bossCast,
  bossHit,
  bossImpact,
  canFeed,
  bossDrop,
  encounterRecord,
  trophyPower,
} from './bosses.js'
import { decision, clearReview, reviewReward, pauseOn } from './decisions.js'
import { remember, recordFindNote } from './homecoming.js'
import { pinReason as wantedEffect } from './wishlist.js'
import {
  contracts,
  matchesEntrance,
  idlePosting,
  posting,
  terms,
  available,
  trail,
  currentPoint,
  stageKey,
  stageText,
  objective as contractObjective,
} from './contracts.js'
import {
  advanceMotion,
  interruptCast,
  escapeLane,
  thinkMovement,
  startMove,
  startForce,
  strafe,
  skirt,
  kit,
  actions,
  affixes,
  promote,
  defense,
  eliteWind,
  releaseMove,
  shove,
  displaceHero,
  canHit,
  weakness,
  sweep,
} from './mobility.js'
import {
  role,
  telegraph,
  marchMove,
  guardianHints,
  tether,
  inside,
  closest,
  warning,
  atFord,
  inPool,
  pool,
  fireZone,
  fightClock,
} from './battle.js'
import {
  initGear, classPrize, vaultPower, fitsPower,
  relics,
  has,
  stamp,
  rollDrop,
  passes,
  destination,
  rating,
  gain,
  socket,
  knows,
  canSpend,
  reclaim,
  fits,
} from './loot.js'
import { alignHunt, progressHunt, reforge as replaceStat, bestReplacement } from './crafting.js'
import {survey} from './lookouts.js'
import * as Couriers from './couriers.js'
import {villages,jobOf,jobLabel,stepOf,discover as discoverHamlet} from './outposts.js'
import { bindFind,grow as growGear,matchHit,counter } from './heirlooms.js'
import { entranceRank } from './field-ui.js'
import { surplus } from './loadouts.js'
import {
  positions,
  symbols,
  blank,
  rollItem,
  nameBase,
  accepts,
  enemyElement,
  matchup,
  giftMarks,
  gifts,
  makers,
  triggerFits,
  gearIcon,
  setsAt,
  dress,
  rand,
} from './equipment.js'
import { queueAction } from './combat-audio.js'
import { callings } from './callings.js'
import { tales, availableTale, setTale, finishTale } from './tales.js'
import { passageOpened } from './atlas.js'
import { themes, undergroundPower, floorPower, stake, fitSurvey, ruinChoices } from './labyrinth.js'
import { openEcho, turnValve } from './atlas.js'
import { learned, grow, etched, quote, bargain, rank as craftRank } from './paths.js'
import {
  patterns,
  expeditionFollowUp,
  division,
  resolveZones,
  circuit,
  migrate,
  materials,
  tiers, canTier,
  sky,
  season,
  clearMark,
} from './frontier.js'
import {
  nextRow,
  advanceRow,
  allowStep,
  routeFight,
  resetPlan,
  spacing,
  potionsAllowed,
  reserveMotion,
  maneuverStep,
} from './sequences.js'
import { reposition, enemyFootwork } from './mobility.js'
import { assignStyle, hatch, shoot, skirmish } from './skirmish.js'
import { breachGuard, raiseGuard } from './gates.js'
import { scatter, smash, contact, finishFx, readyPose, recoil, impactStyle } from './impact.js'
import { aimGroup, coverage, blastRadius, boltWidth, inLane } from './assessment.js'
import { initPlans, plan, applyPlan, focus, permits, isMage } from './tactics.js'
import { gateEscort, bosses as gateBosses } from './gates.js'
import { prepare, plansFor, followTrail, reassess, saferWork, fallback } from './pressure.js'
import { threat, bearings, spreadPatrols } from './wilds.js'
import {
  entry,
  route,
  labels,
  waystone,
  waypoints,
  here,
  isTown,
  section,
  base,
  along,
  offset,
  direction,
  span,
} from './road.js'
import {
  memory,
  site,
  field,
  clear,
  nearest,
  pathfind,
  setup,
  under,
  secret,
  cache,
  nameAt,
  untamed,
  surface,
  underground,
} from './atlas.js'
import {
  CLICK,
  guardRadius,
  anchor,
  placePin,
  travelStyle,
  nav,
  hereNow,
  observe,
  reactToSight,
  endApproach,
  itinerary,
  walkingPath,
  clearPath,
  reachedTrail,
} from './scout.js'
import {
  towns,
  byId,
  townAt,
  found,
  gateAt,
  backroads,
  jobFor,
  objectiveText,
  decisions,
  canDecide,
  hasPassage,
  watchProtects,
  passagePoint,
  raidPoint,
} from './settlements.js'
import {
  initialize,
  requestTown,
  stepTown,
  enterHearthmere,
  streetView,
  idleReason,
  forgePick,
  switchControl,
  stock,
  unlock,
  home,
  local,
  walkTown,refillPack,
} from './town.js'
import { expeditionId, writId, configureDepth, itineraryFor, routes, dangers } from './expeditions.js'
import {
  capstone,
  idleSchool,
  complete,
  rollTrove,
  carries,
  enhanceElite,
  temperTypes,
  temperInfo,
} from './legacies.js'
import { unlockGate } from './atlas.js'
import { ground, placeTerrain, prime, primeEnemy, tickTerrain, avoidCast, covers } from './terrain.js'
import { branchFor, specName, pulsePower } from './specialties.js'
import { infusionMark } from './drops.js'
import { plantSpores, tickSpores } from './terrain.js'
import { stacks, applyMark, markOwner, consume, fever, marks, pulses, reactions, rune, selected, autoStudy, glowmawKills } from './runes.js'
import { schools, autoPick, emptyBuild, path, perk, known, learn, cooldown } from './skills.js'
import { restored, pipSaved } from './marches.js'
import { localStories } from './settlements.js'
import { shoreStep, meetWitnesses, rescueSnapshot, witnessRescue, linkBell, fenHome } from './shore.js'
import { carryVoyage } from './voyage.js'
import {pendingPages,storePage} from './bank-story.js'
import { story, questInit, branch, fork, depth, trailPlan, signals, inSignal } from './quests.js'
import { chapters, currentChapter, visiting, nextChapter, tierBase, roadBase, questBase, parkChapter, changeWorld, connections, idleDestination } from './campaign.js'
export const areas = chapters[0].areas
export const regions = chapters[0].regions
export const areaNames = g => currentChapter(g).areas
export const regionNames = g => currentChapter(g).regions
export const seals = (g) => Object.values(g.atlas).filter((b) => b.claimed.cache4).length
export function districtSeals(g, region = Math.floor(g.area / 3)) {
  return [0, 1, 2].filter((n) => g.atlas[region * 3 + n]?.claimed?.cache4).length
}
export const stories = [
  'Find the missing north ferry. Follow the river to the Old Gate.',
  'Track the false beacon to the Gilded King and break its lens.',
  'Relight the Last Beacon to guide the ferry home.',
]
export { bosses }
export const stances = [
  [
    'Aggressive',
    'attack',
    'Hunt wounded foes. Strike 30% faster and take 18% more damage. Rely on mobility skills to dodge.',
  ],
  ['Balanced', 'defend', 'Engage the nearest foe. Take 12% less damage and step clear of heavy attacks.'],
  [
    'Evasive',
    'run',
    'Retreat quickly between strikes and dodge heavy attacks. Move 55% faster, with 18% slower strikes.',
  ],
]
export const slots = positions,
  icons = symbols,
  rarity = ['Common', 'Fine', 'Rare', 'Epic', 'Mythic']
export const colors = ['#e2e3f3', '#83ee9b', '#73c4ff', '#d197ff', '#ffc159']
export const statNames = {
  ferocity: 'Crit damage',
  mastery: 'Fire & storm skill damage',
  focus: 'Cooldown recovery',
  warding: 'Ward strength',
  atk: 'Attack',
  hp: 'Health',
  def: 'Armor',
  crit: 'Crit chance',
  speed: 'Haste',
  leech: 'Life steal',
  fire: 'Fire damage',
  frost: 'Frost damage',
  storm: 'Storm damage',
  bleed: 'Bleed damage',
  venom: 'Venom damage',
  void: 'Void damage',
  fireRes: 'Fire resist',
  frostRes: 'Frost resist',
  stormRes: 'Storm resist',
}
export function stat(k, v) {
  return '+' + v + (['atk', 'hp', 'def'].includes(k) ? '' : '%') + ' ' + statNames[k]
}
const kinds = ['slime', 'imp', 'bone', 'stone', 'warden', 'wisp'],
  names = ['Sprout slime', 'Briar imp', 'Hollow knight', 'Rune golem', 'Gate warden', 'Sentry wisp']
export const enemyName = (g, e) =>
  e.title ||
  (captainStyle(g,e) ? captainStyle(g,e)[0]+' Captain' : e.elite
    ? story(g).foe
    : e.kind === 'warden'
      ? (g.cycle ? ['The Mire Lord', 'Keeper of Echoes', 'Queen of Silence'] : gateBosses)[
          Math.floor(g.area / 3)
        ]
      : names[kinds.indexOf(e.kind)])
const r = () => Math.random(),
  choose = (a) => a[Math.floor(r() * a.length)],
  floor = Math.floor,
  round = Math.round,
  min = Math.min,
  max = Math.max,
  dist = (u, v) => Math.hypot(u.x - v.x, u.z - v.z),
  clamp = (v, a, b) => max(a, min(v, b))
export const need = (lv) => (lv === 1 ? 21 : 64 + lv * 24)

export const adventuring = (g) =>
  g.phase === 'dead' ? autoRetry(g) : g.idle || (!g.manual && g.policy !== CLICK)
export const speeds = [0.5, 1, 2, 3]
export const pace = (g) => g.speed
export function setSpeed(g, speed) {
  if (!speeds.includes(speed)) return false
  g.speed = speed
  return true
}
export function item(g, slot, quality = 0, tier = 1, starter = false) {
  return rollItem(g, slot, quality, tier, starter, r())
}
// Each chapter spans nine districts. Treasure, shops and crafting all use the same scale.
export const gearTier = (g, area = g.high, bonus = 0) => tierBase(g) + area + bonus
// Rewards for difficult fights gain a tier in each later region of the
// opening chapter. Do not change expedition scaling or existing items.
export const victoryTier = (g, area, bonus=0) =>
  gearTier(g,area,bonus + (g.cycle || g.postgame || g.contract?.expedition ? 0 : Math.floor(area/3)))
export const trailTier = (g, area = g.area) => gearTier(g, area, 1)
export const jobTier = (g, job) => gearTier(g, job.tier - 1)
function reputation(g, id, source, index) {
  const award = credit(g, id, source, index)
  if (award) {
    const f = factions[id]
    log(
      g,
      f.icon,
      f.short +
        ' +' +
        award.points +
        ' · ' +
        (award.promoted ? ranks[award.rank] : standing(g, id) + '/100'),
      f.color,
    )
    if (award.promoted && award.rank === 2 && !g.alliance)
      log(g, 'leaf', 'Alliance offered · ' + f.short + ' · L', f.color)
  }
  return award
}

// Only the explicit player confirmation can call this action. Idle may
// qualify an entire party while leaving its choice open.
export function pledge(g, id) {
  if (!eligible(g, id) || g.phase === 'dead' || g.phase === 'fight' || g.enemies.length) return false
  g.alliance = id
  delete g.invitation
  const f = factions[id]
  log(g, f.icon, 'Allied with the ' + f.short, f.color)
  log(g, 'attack', f.hunter + ' is hunting you', '#ff9577')
  return true
}
export function factionItem(g, id, index) {
  const [name, slot, extra] = factions[id].goods[index]
  const it = item(g, slot, index === 2 ? 4 : 3, gearTier(g, g.high, index === 2 ? 2 : 1))
  it.name = name
  it.faction = id
  it.requires = null
  // The faction bonus survives replacing a random affix of the same kind.
  it.factionStats = { ...extra }
  return it
}
export function forgeFaction(g, index) {
  const id = g.town?.id
  if (!id || !here(g, 'forge') || ![1, 2].includes(index) || rank(g, id) < index + 1 || g.bag.length >= packCapacity)
    return
  const [gold, gems] = recipeCost(g, id, index)
  if (!canSpend(g, gold) || g.gems < gems) return
  const it = factionItem(g, id, index)
  g.gold -= gold
  g.gems -= gems
  stash(g, it)
  log(g, 'forge', factions[id].short + ' · Forged ' + it.name, factions[id].color)
  return it
}

export function shopStock(g) {
  return slots.map((_, i) => {
    // Keep Mythic gear out of routine first-chapter shop restocks.
    const it = item(g, i, min(g.cycle ? 4 : 3, (r() < 0.62 ? 1 : 2) + floor(g.high / 4)), gearTier(g))
    if (i >= 4 && setsAt(i).length && rand(it.id, 61) < 0.28) dress(it, setsAt(i)[0])
    if (g.caravan) it.discount = 25
    else if (i === sky(g)) it.discount = 20
    return it
  })
}
export function price(it) {
  return Math.ceil(
    (24 + it.tier * 7 + it.quality ** 2 * 14 + it.rank * 12) * (1 - (it.discount || 0) / 100),
  )
}
export const salvage = (it) => 1 + it.quality * 2 + it.rank
export const sell = (it) => floor(price(it) * 0.28)
// Fitting alters the physical item. Its stats, rolled properties, value
// and any free first upgrade stay intact. Restoring the original fit is free.
export function fitArmor(g, slot, fit) {
  if (!here(g, 'forge') || ![1, 3].includes(slot) || ![1, 2, 3].includes(fit)) return false
  const it = g.gear[slot]
  if (!fitsWeight(it) || it.slot !== slot || it.locked || itemWeight(it) === fit) return false
  if (naturalWeight(it) === fit) delete it.fittedWeight
  else it.fittedWeight = fit
  return true
}
export function upgradeCost(it, g) {
  if (g?.firstLight?.bram === 'ready' && g.town?.id === 'hearthmere' && here(g, 'forge') && it.rank === 0)
    return [0, 0]
  const restoredForge = g?.town?.id === 'kilnreach' && restored(g, 'kilnreach', 1)
  const gems = 2 + it.rank * 2 + it.quality - (restoredForge ? 2 : 0)
  return [14 + it.rank * 15 + it.tier * 3, gems - (g?.alliance === 'kilnreach' && gems > 1 ? 1 : 0)]
}
export function forge(g, it, owner = g) {
  if (!here(g, 'forge') || !party(g).includes(owner) || !owner.gear.includes(it) || it.empty || it.locked)
    return false
  const [coins, gems] = upgradeCost(it, g)
  if (it.rank >= 5 || (coins && !canSpend(g, coins)) || gems > g.gems) return false
  if (!coins && !gems) g.firstLight.bram = 'used'
  g.gold -= coins
  g.gems -= gems
  strengthen(it)
  recalc(owner)
  return true
}
export function reforge(g, id, field, key, owner = g) {
  if (!party(g).includes(owner)) return false
  const recipient = g
  if (!replaceStat(g, recipient, id, field, key)) return false
  recalc(owner)
  log(g, 'forge', owner.heroName + ' · Reforged ' + owner.gear.find((it) => it.id === id).name, '#9ef6df')
  return true
}
export function strengthen(it) {
  it.rank++
  const key = Object.keys(it.stats)[0]
  it.stats[key] += key === 'hp' ? 5 : key === 'def' ? 1 : 2
  if (it.rank % 2 === 0 && it.quality && Object.keys(it.stats).length > 1) {
    const k = Object.keys(it.stats)[1]
    it.stats[k] += k === 'hp' ? 6 : 1
  }
}
export function stash(g, it, newlyFound = true) {
  if (it.empty) return
  recordFind(g.root || g, it)
  if (it.relic === 'undertow') linkBell(g.root || g, log)
  if (newlyFound) {
    const root = g.root || g
    const ledger=book(root)
    ledger.finds++
    if(it.quality===4) {
      ledger.mythic++
      ledger.firstMythic ??= it.name
    }
    let owner, upgrade=false
    for (const member of party(root)) {
      const benefit=gain(member,it)
      if (benefit>.001) upgrade=true
      if (benefit>=1.5) { owner=member; break }
    }
    if(!upgrade)holdSpare(root,it)
    recordFindNote(root, it, wantedEffect(root, it), owner)
  }
  if (g.bag.length >= packCapacity) {
    g.overflow.push(it)
    log(g, 'bag', 'Pack full · Holding ' + it.name + ' for storage', '#ffcf75')
    return
  }
  g.bag.unshift(it)
}
import { traits, evaluate } from './hero-stats.js'
export { traits, evaluate }
export const canChooseTrait = (g) =>
  g.phase === 'dead' ||
  canChange(g) ||
  (!g.enemies.length && (decision(g) === 'level' || decision(g) === 'reward'))
export function setTrait(g, id) {
  const i = Math.floor(id / 2),
    k = id % 2
  if (!canChooseTrait(g) || !traits(g)[i] || g.level < traits(g)[i][0]) return false
  g.traits ??= []
  g.traits[i] = g.traits[i] === k ? -1 : k
  recalc(g)
  return true
}
export function changeDifficulty(g, id) {
  if(!canTier(g,id))return false
  if((g.difficulty||MEDIUM)===id)return true
  g.hardEligible=false
  g.difficulty=id
  g.lastHealthLoss=g.seconds;g.safeCombat=0
  delete g.keepTier
  for(const u of party(g)){
    // Preserve the health fraction, including a fallen party member. Avoid
    // giving free healing when the level bonuses change.
    const h=u.hero, fraction=h.hp/h.max
    u.stats=evaluate(u)
    h.max=u.stats.hp
    h.hp=fraction>0?clamp(round(fraction*h.max),1,h.max):0
    u.ward=Math.min(u.ward||0,h.max)
  }
  return true
}
export function recalc(g) {
  g.hero.mage = isMage(g)
  g.hero.archetype = g.archetype
  const s = evaluate(g)
  const h = g.hero
  h.hp = g.phase === 'dead' ? 0 : clamp(h.hp + s.hp - h.max, 1, s.hp)
  h.max = s.hp
  g.stats = s
}
export function log(g, icon, msg, color = '#fbf4dd') {
  if (g.root) {
    msg = g.heroName + ' · ' + msg
    g = g.root
  }
  g.log.unshift({ icon, msg, color })
  g.log.length = Math.min(80, g.log.length)
  g.logId++
}
import {
  traffic,
  canTrade,
  leaveTrader,
  recognize,
  smoke,
  pursuit,
  rivalHit,
  lostFight,
  endRival,
  releaseRivals,
  paidItem,
} from './living.js'
import { initiative } from './initiative.js'
export function fresh(archetype = 'vanguard', worldSeed = 'random') {
  const g = {
    worldSeed,
    terrainEdition:1,
    version: 3,
    archetype,
    sleeping: {},
    seq: 0,
    level: 1,
    xp: 0,
    points: 0,
    build: emptyBuild(),
    slots: [0],
    gear: [],
    bag: [],
    gold: 120,
    gems: 12,
    shop: [],
    chronicle: startBook(),
    kills: 0,
    downs: 0,
    seconds: 0,
    area: 0,
    high: 0,
    cleared: 0,
    cycle: 0,
    idle: false,
    manual: false,
    targetId: null,
    cast: null,
    auto: true,
    stance: 1,
    threshold: 40,
    speed: 1,
    sound: false,
    hero: { kind: 'hero', size: 1.09, hp: 1, max: 1, id: 0 },
    enemies: [],
    fx: [],
    log: [],
    logId: 0,
  }
  initPlans(g)
  initGear(g)
  g.gear = slots.map((_, i) => (i < 4 ? item(g, i, 0, 1, true) : blank(i)))
  g.bag = [item(g, 0, 1), item(g, 2, 1)]
  log(g, 'defend', 'Balanced stance')
  start(g, 0)
  startLoot(g)
  return g
}
// Pre-place wandering enemies on the route. Only enemies in pursuit enter the combat list.
function populate(g) {
  const difficulty = g.area + roadBase(g)
  const region = floor(g.area / 3)
  const clusters = [
    [8, 3],
    [32, 2],
    [46, 3],
    [58, 2],
    [84, 4],
    [102, 3],
    [120, g.area % 3 === 2 ? 3 : 4],
  ]
  if (g.area >= 3) clusters.splice(3, 0, [52, 1])
  if (g.area >= 5) clusters.splice(-1, 0, [110, 2])
  for (const [offset, count] of clusters) {
    for (let i = 0; i < count; i++) {
      const captain = offset === 120 && i === 0,
        boss = captain && g.area % 3 === 2
      let ix = captain
        ? boss
          ? 4
          : 3
        : choose(g.area === 0 ? [0, 0, 1, 2] : g.area < 3 ? [0, 1, 1, 2, 2] : [1, 2, 2, 3, 0])
      if (offset === 8 && g.area === 0) ix = [0, 1, 0][i]
      if (i === 1 && (offset === 46 || offset === 84 || offset === 120 || (g.area >= 3 && offset === 32)))
        ix = 5
      if (boss) ix = 4
      const x = along(g.area, offset) + (captain ? 0 : [-1.25, 1.75, 0.56, 2.32][i] + r() * 0.85 - 0.4)
      const z = route(x, g.area) + (captain ? 0 : [0.92, -1.18, -2.29, 1.87][i] + r() * 0.36)
      const max = round(
        [41, 50, 56, 92, 350, 37][ix] *
          (1 + difficulty * 0.215 + difficulty ** 2 * 0.025) *
          (1 + offset * 0.001) *
          (captain && !boss ? 1.6 : 1),
      )
      g.wild.push({
        id: ++g.seq,
        kind: kinds[ix],
        size: [1.12, 0.8, 0.86, 1.04, 1.34, 0.86][ix],
        hp: max,
        max,
        x,
        z,
        originX: x,
        originZ: z,
        pack: offset,
        champion: i === 0,
        cd: 0.55 + r() * 0.75,
        flash: 0,
        anim: 0,
        moving: false,
        facing: -1.1,
        boss: captain,
        speed: [1.04, 1.48, 1.29, 0.87, 1.21, 1.38][ix],
        range: [1.42, 1.68, 1.72, 1.79, 2.13, 5.65][ix],
        dmg: [5, 6, 7, 10, 16, 7][ix] * (1 + difficulty * 0.179 + difficulty ** 2 * 0.024),
        interval: [1.82, 1.47, 1.73, 2, 1.71, 2.3][ix],
        special: ix === 3 || ix === 4 ? 1.4 : 999,
        wind: null,
        slow: 0,
      })
      const u = g.wild.at(-1)
      if (offset === 84 && i === 1) role(u, 'lantern')
      if ((offset === 46 || offset === 84) && i === 0) role(u, 'burrow')
      if (g.cycle && offset === 32) role(u, i === 0 ? 'lantern' : 'burrow')
      if (g.area === 0 && offset === 84) {
        u.x = u.originX = pool.x + [0.5, 2, -0.3, 1][i]
        u.z = u.originZ = pool.z + [0.6, -0.8, 1.45, -1.7][i]
      }
    }
  }
}
export function start(g, area) {
  delete g.castle
  if (g.enemies?.length) releaseRivals(g, log)
  if (g.caravan) leaveTrader(g)
  delete g.marketVillage
  delete g.parley
  clearReview(g)
  delete g.ranger
  g.fronts = []
  g.cast = g.targetId = null
  initialize(g)
  g.burning = null
  g.emberTrail = null
  g.poolTime = g.hero.slow = g.strides = g.combo = g.bootsCD = g.bellCD = 0
  g.outing = null
  if (g.sleeping) delete g.sleeping[area]
  if (g.approaching) delete g.approaching[area]
  g.townAI.threats = []
  g.town = null
  g.pendingTown = false
  if (g.quests && ['active', 'offered'].includes(g.quests[g.area])) g.quests[g.area] = 'unseen'
  g.area = area
  g.phase = 'walk'
  g.fx = []
  g.wait = 0
  g.kit = 3
  g.potCD = 0
  g.trail = entry(area)
  g.stops = waypoints(area)
  questInit(g)
  g.hero.side = false
  for (const member of party(g)) {
    syncTactics(member, true)
    delete member.hero.motion
    delete member.hero.drain
    member.hero.stepCD = member.hero.forceCD = member.hero.braced = 0
  }
  g.echo = 0
  g.site = null
  g.enemies = []
  g.wild = []
  g.shop = []
  recalc(g)
  Object.assign(g.hero, {
    hp: g.hero.max,
    x: g.trail,
    z: route(g.trail, area),
    facing: 1.02,
    flash: 0,
    anim: 0,
    moving: true,
  })
  g.cds = Array(8).fill(0)
  delete g.hero.resonance
  delete g.hero.rampartArmed
  delete g.hero.rampartCharge
  g.ward = g.wardTime = g.wardCast = g.haste = g.regen = 0
  g.ruptures = g.undertow = g.imprint = null
  g.swings = 0
  populate(g)
  wilderness(g)
  log(g, 'map', 'Exploring ' + areaNames(g)[area], '#ffdf85')
}
// Only complete campaigns written by this build are playable.
export function resumeCampaign(data) {
  if (
    data?.version !== 3 ||
    !data.hero ||
    !data.atlas?.[data.area] ||
    ![data,data.partner].filter(Boolean).every(u=>Array.isArray(u.gear) && [12,slots.length].includes(u.gear.length)) ||
    !Array.isArray(data.enemies)
  )
    return null
  if (!towns.every((t) => Array.isArray(data.settlements?.[t.id]?.jobs))) return null
  unpack(data)
  // v3 saves store the controlled hero at the top level, even after swapping.
  // The chest is campaign-wide and uncapped. Never run a pickup or roll here.
  if(data.partner){
    const owned=new Set([...data.gear,...data.bag,...data.storage,...data.overflow].map(it=>it.id))
    const returned=[]
    for(const it of data.partner.gear){
      if(it.empty||owned.has(it.id))continue
      owned.add(it.id)
      returned.push(it)
    }
    data.storage.unshift(...returned)
    if(returned.length)log(data,'bag','Solo run · Previous companion equipment moved to the town chest.')
    delete data.partner
  }
  delete data.squad
  delete data.link
  delete data.linkReady
  delete data.replyWait
  alignHunt(data)
  // Keep active and paused contracts on their original route. Redirect only
  // unclaimed rewards, never inventory, buybacks or items already on the ground.
  const redirect = id => {
    const p = contracts[id]
    if (!p?.key || fitsPower(data,p.key)) return id
    return firstHunt + treasureKeys.indexOf(keeperPool(data,p.keeper)[0])
  }
  if (data.wantedRelic != null) data.wantedRelic = redirect(data.wantedRelic)
  const contract = data.contract
  if (contract && !contract.paid) {
    if (contract.target) contract.target.kind = data.archetype
    if (contract.key && !fitsPower(data,contract.key)) {
      contract.id = redirect(contract.id)
      contract.key = contracts[contract.id].key
      contract.name = contracts[contract.id].name
    }
  }
  for (const town of Object.values(data.settlements)) {
    for (const job of Object.values(town.contracts || {}))
      if (job?.target && !job.paid) job.target.kind = data.archetype
  }
  if(data.hardcore)data.difficulty=HARD
  // Older saves retained the tier but did not record difficulty history.
  if(data.difficulty===2)data.difficulty=HARD
  if(data.difficulty!=null && !playable.includes(data.difficulty))data.difficulty=MEDIUM
  if(data.postgame && data.postgame.hardClear==null)data.postgame.hardClear=hardRun(data)
  data.lastHealthLoss??=data.seconds
  if(data.gear.length===12 && data.bag.length<packCapacity) data.bag.push(...data.overflow.splice(0,packCapacity-data.bag.length))
  // Gear is append-only. Existing items, their IDs and the campaign RNG never change.
  for (const owner of [data]) {
    // Append unknown skills to old builds, including inactive saved loadouts.
    const extend=build=>{if(build?.length===5)build.push(...emptyBuild().slice(5))}
    extend(owner.build)
    if(owner.cds?.length===5)owner.cds.push(0,0,0)
    initPlans(owner)
    for(const list of Object.values(owner.loadouts||{}))for(const set of list){
      extend(set?.build)
      if(set?.preset?.rules?.length===5)set.preset.rules.push('normal','normal','normal')
    }
    while(owner.gear.length < slots.length) owner.gear.push(blank(owner.gear.length))
  }
  // Older saves could override the campaign clock in the Idle preset.
  if (data.idle && speeds.includes(data.idlePace)) data.speed = data.idlePace
  if (!speeds.includes(data.speed)) data.speed = 1
  delete data.idlePace
  for (const preset of Object.values(data.styles || {})) if (preset) delete preset.pace
  reconcile(data, towns)
  if(data.difficulty===EASY||data.stats?.crit===95||data.stats?.ferocity==null){
    const h=data.hero, fraction=h.hp/h.max
    data.stats=evaluate(data);h.max=data.stats.hp
    h.hp=fraction>0?clamp(round(fraction*h.max),1,h.max):0
  }
  for (const it of [
    ...data.gear,
    ...data.bag,
    ...data.storage,
    ...data.overflow,
  ])
    recordFind(data, it)
  return data
}

function train(g) {
  g.traits ??= []
  const defense = ['defense', 'sustain', 'recovery'].includes(plan(g).tag) || g.stance === 2
  idleSchool(g, defense)
  grow(g, defense, isMage(g))
  traits(g).forEach(([level], i) => {
    if (level <= g.level && (g.traits[i] == null || g.traits[i] === -1)) g.traits[i] = defense ? 1 : 0
  })
  recalc(g)
  let choice
  while (g.points > 0 && (choice = autoPick(g))) {
    const [i, node] = choice
    learn(g, i, node)
    recalc(g)
    const b = g.build[i],
      tree = schools(g)[i]
    const name =
      node === 0
        ? tree.name
        : node <= 2
          ? tree.branches[b.path][0]
          : node <= 6
            ? tree.branches[b.path][2 + b.leaf][0]
            : node === 7
              ? tree.name + ' +' + b.rank
              : rune(g, i).name
    log(g, tree.icon, (g.idle&&node>=8?'Idle spent a point on '+tree.name+' · ':'Learned ') + name, '#d3b4ff')
  }
  autoStudy(g)
}
export const score = rating
// Idle assigns shared finds by the change to the whole build. Each baseline
// lives for one pass only. A swap can change another piece's value or free a ring.
function reportEquip(owner,it,old,vault=false){
  log(owner,icons[it.slot],'Auto-equipped '+it.name+' ('+(old.empty?'empty slot':'replaced '+old.name)+')'+(vault?' · From chest':''),colors[it.quality])
}
export function dressIdle(g, vault = false) {
  if (!g.idle || (vault && !here(g, 'stash'))) return 0
  const lists = vault ? [g.storage] : [g.bag, g.overflow]
  const members = party(g).filter(u => u.hero.hp > 0)
  let count = 0
  // Bound work even for old saves with large vaults and interacting bonuses.
  const budget = members.length * g.gear.length * 2
  while (count < budget) {
    let best
    for (const owner of members) {
      let base
      for (const list of lists) for (const it of list) {
        if (!it || it.empty || it.locked || !fits(owner,it)) continue
        for (const slot of isRing(it.slot) ? [2,10] : [it.slot]) {
          const old = owner.gear[slot]
          if (!old || old.locked) continue
          base ??= estimate(owner,owner.gear)
          const fit = compareBuild(owner,it,slot,base)
          if (!(fit.delta > .001)) continue
          // Recalculation preserves missing HP. Never shed health mid-fight.
          if (g.phase === 'fight' && fit.b.stats.hp < base.stats.hp) {
            g.recheckGear = true
            continue
          }
          if (!best || fit.delta > best.delta ||
              (fit.delta === best.delta && it.id < best.it.id))
            best = {owner, list, it, slot, old, delta:fit.delta}
        }
      }
    }
    if (!best) break
    const {owner,list,it,slot,old} = best
    const i = list.indexOf(it)
    if (old.empty) list.splice(i,1)
    else list[i] = old
    it.slot = slot
    owner.gear[slot] = it
    recalc(owner)
    reportEquip(owner,it,old,vault)
    count++
  }
  if (!vault) refillPack(g)
  return count
}
function autoDress(g) {
  const root = g.root || g
  if (root.idle) return dressIdle(root)
  if (autoEquip(root)) for (const owner of party(root)) wearBest(owner)
}
function wearBest(g) {
  if(!autoEquip(g.root || g))return
  for (const spare of [g.bag, g.overflow])
    for (let i = 0; i < spare.length; i++) {
      const it = spare[i]
      if (gain(g, it) <= 0.001) continue
      it.slot = destination(g, it)
      const old = g.gear[it.slot]
      g.gear[it.slot] = it
      if (old.empty) spare.splice(i--, 1)
      else spare[i] = old
      recalc(g)
      reportEquip(g,it,old)
    }
  refillPack(g)
}
export function buy(g, i, equip = false, owner = g) {
  if (!here(g, 'shop') || !party(g).includes(owner)) return false
  const goods = stock(g)
  const it = goods[i]
  if (
    !it ||
    !canSpend(g, price(it)) ||
    (equip && (!fits(owner, it) || it.locked || owner.gear[destination(owner, it)].locked)) ||
    (!equip && g.bag.length >= packCapacity)
  )
    return false
  const cost = price(it)
  g.gold -= cost
  paidItem(it)
  goods[i] = null
  if (equip) {
    it.slot = destination(owner, it)
    const old = owner.gear[it.slot]
    recordFind(g, it)
    owner.gear[it.slot] = it
    stash(g, old, false)
    recalc(owner)
    reportEquip(owner,it,old)
  } else stash(g, it)
  log(g, icons[it.slot], 'Bought ' + it.name + ' · −' + cost + ' gold', colors[it.quality])
  return true
}
export const party = (g) => [g]
export function bestDeal(g, goods, served) {
  return party(g)
    .filter((owner) => !served?.has(owner))
    .flatMap((owner) =>
      goods.map((it, i) => (it && canSpend(g, price(it)) ? { i, owner, gain: gain(owner, it) } : null)),
    )
    .filter((x) => x && x.gain >= 1.5)
    .sort((a, b) => b.gain - a.gain)[0]
}
export function idleTrade(g) {
  if (!autoTrade(g) || !here(g, 'shop')) return ''
  if (g.credit) exchange(g, g.gems < 8 ? 1 : 0)
  const sellIds = new Set(surplus(g).map((it) => it.id))
  const tasks = []
  let earned = 0
  for (const loose of [g.bag, g.overflow])
    for (let i = loose.length - 1; i >= 0; i--) {
      const it = loose[i]
      if (it.locked || !sellIds.has(it.id)) continue
      earned += sell(it)
      loose.splice(i, 1)
    }
  if (earned) {
    g.gold += earned
    while (g.overflow.length && g.bag.length < packCapacity) g.bag.unshift(g.overflow.shift())
    const message = 'Sold ' + sellIds.size + ' spares · +' + earned + ' gold'
    tasks.push(message)
    log(g, 'coin', message, '#ffdb88')
  }
  const goods = stock(g)
  // Allocate the largest improvement first, then evaluate the remaining stock again.
  const served = new Set()
  const buyers = party(g).length
  while (served.size < buyers) {
    const deal = bestDeal(g, goods, served)
    if (!deal) break
    const bought = goods[deal.i]
    if (!buy(g, deal.i, autoEquip(g), deal.owner)) break
    served.add(deal.owner)
    tasks.push(deal.owner.heroName + ' · ' + bought.name)
  }
  return tasks.join(' · ') || 'No affordable upgrades'
}
export function enchant(g, slot, id, owner = g) {
  if (!here(g, 'forge')) return false
  const it = owner.gear[slot],
    p = quote(g, it, id)
  if (!p || !(g.ore >= p.ore) || !canSpend(g, p.gold) || g.gems < p.gems) return false
  g.gold -= p.gold
  g.ore -= p.ore
  g.gems -= p.gems
  if (p.enchant) it.enchant = p.enchant
  else it.aspect = p.aspect
  g.enchanting = (g.enchanting || 0) + 1
  recalc(owner)
  log(g, 'forge', (g.idle?'Idle enchanted ':'Runesmith · ') + it.name+' · '+(p.enchant?runeCrafts[id][0]:runeAspects[p.aspect][0])+' · Spent '+p.ore+' ore, '+p.gems+' crystals, '+p.gold+' gold', '#c59cff')
  return true
}
export function exchange(g, id) {
  if (!here(g, 'shop') || !bargain(g, id)) return false
  log(g, 'coin', 'Writ redeemed · Merchant rank ' + craftRank(g, 'trading'), '#ffe29d')
  return true
}
export function idleForge(g) {
  if (!autoTrade(g) || !here(g, 'forge')) return ''
  let message = ''
  for (const owner of party(g)) {
    const it = forgePick(g, owner)
    if (it && forge(g, it, owner)) {
      message = owner.heroName + ' · ' + it.name + ' +' + it.rank
      log(g, 'forge', message, '#ffdb88')
    }
    const slot = owner.gear.findIndex((it) => !it.empty && !it.locked && it.stone == null)
    const order = isMage(owner) ? [7, 2, 1, 0] : [6, 1, 0, 2]
    const priorities = { bleed: 4, venom: 3, void: 5 }
    const wanted = selected(owner)
      .map((r) => priorities[r.mark])
      .filter((i) => i != null && !owner.gear.some((it) => it.stone === i))
    if (has(owner, 'bloodthorn') && !owner.gear.some((it) => it.stone === 4)) wanted.unshift(4)
    order.unshift(...wanted)
    let index = order.find((i) => g.stones[i] > 0)
    if (index == null && canSpend(g, 24) && g.gems >= 5) index = order.find((i) => knows(g, i))
    if (slot >= 0 && index != null && socket(g, slot, index, owner)) {
      recalc(owner)
      message = owner.heroName + ' · Socketed ' + owner.gear[slot].name
      log(g, 'gem', message, '#adddff')
    }
    if (g.ore && !g.manualRunes) {
      const slot = owner.gear.findIndex(
        (it) => !it.empty && !it.locked && it.quality >= 3 && it.aspect == null,
      )
      if (slot < 0 || !enchant(g, slot, owner.build[2].known ? 8 : 9, owner)) {
        const index = owner.gear.findIndex(
          (it) => !it.empty && !it.locked && (it.enchant?.n || 0) < craftRank(g, 'enchanting'),
        )
        if (index >= 0)
          enchant(g, index, owner.gear[index].enchant?.id ?? (owner.stance === 2 ? 4 : 0), owner)
      }
    }
    const swap = bestReplacement(g, owner)
    if (swap && reforge(g, swap.id, swap.field, swap.key, owner))
      message = owner.heroName + ' · Reforged for ' + statNames[swap.key]
  }
  return message || 'Crystals saved'
}
function idleVisit(g) {
  if (g.handled || !autoTrade(g)) return
  g.handled = true
  if (here(g, 'shop')) idleTrade(g)
  else idleForge(g)
  g.wait = 1.5
}
export function setIdle(g, on) {
  if (on && g.deep?.portal) g.deep.portal.ask = false
  delete g.beforeIdle
  if (on && !g.idle) {
    ;(g.styles ??= {})[style(g)] = choices(g)
    delete g.assistance
    g.mode = 'idle'
  } else if (!on && g.idle) {
    ;(g.styles ??= {})[style(g)] = choices(g)
    g.mode = 'chill'
  }
  if (on && g.idlePlan >= 0) {
    applyPlan(g, g.idlePlan)
    recalc(g)
  }
  if (on) {
    clearReview(g)
    setManual(g, false)
    if (g.policy === CLICK) travelStyle(g, 1)
  }
  g.idle = on
  if (!on) delete g.recheckGear
  if (on) applyTownPlans(g)
  if (!on && g.town) switchControl(g, false)
  log(g, 'leaf', on ? 'Full automation on' : 'Full automation off', '#c6f6bc')
  if (on) {
    g.pendingTown = false
    train(g)
    dressIdle(g)
    if (g.town) switchControl(g, true)
    if (g.phase === 'stop') idleVisit(g)
    if (g.phase === 'offer') g.wait = 2
    if (g.phase === 'dead') g.wait = 2.5
  }
}
// Returning from the quick switch restores the previous participation controls.
// Keep progress and any items obtained while it was running.
export function quickIdle(g) {
  if (g.idle) {
    const key = g.beforeIdle
    const p = g.styles?.[key]
    if (key && valid(p) && !handsFree(p)) return participate(g, key, p)
    setIdle(g, false)
  } else {
    const key = style(g)
    setIdle(g, true)
    g.beforeIdle = key
  }
}
// Apply changes only after the player commits the setup screen.
export function participate(g, mode, p) {
  if(ended(g))return false
  if (!modes[mode] || !valid(p)) return false
  delete g.beforeIdle
  const previous = style(g),
    settings = choices(g)
  if (!g.styles && !g.seconds && mode==='chill' && g.bankRule==null) g.bankRule=3
  g.styles ??= {}
  const full = !!handsFree(p)
  if (g.idle && !full) setIdle(g, false)
  travelStyle(g, p.travel)
  if (g.manual !== !!p.combat) setManual(g, !!p.combat)
  if (full) {
    g.idleQuests = p.quests === 1
    if (!g.idle) setIdle(g, true)
  } else {
    g.assistance = { skills: !!p.skills, gear: !!p.gear, trade: p.trade === 1, retry: !!p.retry }
    g.pauses = {
      ...g.pauses,
      levels: p.levels !== 1,
      keyLevels: p.levels === 2,
      milestones: p.levels === 3,
      selectDoors: p.doors === 2,
      rewards: !p.rewards,
      doors: p.doors !== 1,
      trades: p.trade === 0 || p.trade === 3 || p.trade === 4,
      skipMerchants: p.trade === 4,
      usefulTrades: p.trade === 3,
      offers: p.quests === 0 || p.quests===3,
      singleJob: p.quests===3,
    }
    g.baseQuests = p.quests !== 2
    if (p.retry || mode !== 'chill' || g.manual || g.policy === CLICK) returnToGate(g)
    if (p.levels===1) delete g.pendingLevel
    if (p.rewards && !g.review?.council) delete g.review
    if (g.phase === 'dead') g.wait = p.retry ? 3 : 0
    for (const who of party(g)) {
      if (p.skills) train(who)
      if (p.gear) wearBest(who)
    }
    if (g.phase === 'stop' && autoTrade(g)) idleVisit(g)
    if (g.phase === 'stop' && g.site==='shop' && p.trade===4) leave(g)
    if (g.town?.trade && (p.trade === 1 || p.trade === 2 || (p.trade===4 && g.town.trade==='shop'))) {
      if (autoTrade(g)) g.town.message = g.town.trade === 'shop' ? idleTrade(g) : idleForge(g)
      delete g.town.trade
    }
  }
  g.styles[previous] = settings
  g.mode = mode
  g.styles[mode] = { ...p }
  return true
}
export function leave(g) {
  if (g.phase !== 'stop') return
  delete g.tradeReason
  if(inKeep(g)) {
    const road=memory(g).ascent
    if(g.site==='shop')road.stock=g.shop
    g.castle.visits++
    if(g.castle.visits===2)placeFinal(g)
  }
  if(g.marketVillage!=null){memory(g).outpost.goods=g.shop;delete g.marketVillage}
  if (g.caravan) leaveTrader(g)
  g.phase = 'walk'
  g.site = null
  g.wait = 0
  g.shop = []
  log(g, 'map', inKeep(g)?keepHint(g):'Back on the trail')
}

// An accepted job opens a traversable northern path. The main road stays intact.
export function decide(g, take, path) {
  if (g.phase !== 'offer') return
  if(g.site==='rival')return answerRival(g,take,path,log)
  if(g.site==='village')return answerVillage(g,take,path)
  if (g.deep?.tale && g.site === 'guide') {
    const d = g.deep, t = tales[d.tale]
    d.answer = take ? 1 : 0
    g.phase = 'walk'
    g.site = null
    g.wait = 0
    d.rooms[2].title = t.acts[d.answer]
    log(g,'map', t.title + ' · ' + t.choices[d.answer], '#ffda86')
    return
  }
  const q = story(g)
  g.site = null
  g.phase = 'walk'
  g.wait = 0
  if (!take) {
    g.quests[g.area] = 'declined'
    log(g, 'map', 'Declined · ' + q.title)
    return
  }
  g.quests[g.area] = 'active'
  g.trip = { depth: 0, lit: 0, returning: false, slain: false, plan:trailPlan(g) }
  g.explore.order = g.explore.pin = null
  clearPath(g)
  g.hero.side = true
  log(g, 'map', 'Accepted · ' + q.title, '#ffd765')
  // Keep the same enemy budget. Commit reinforcements only at the event
  // that releases them, so ranged skills cannot pull a future encounter.
  if(g.trip.plan==='escort'){
    trailPack(g,'Scout',[9])
    trailPack(g,'Jailer',[26,27],true)
  }else if(g.trip.plan==='defend'){
    trailPack(g,'Scout',[7])
  }else if(g.trip.plan==='chase'){
    trailPack(g,'Scout',[7,8])
    const runner=trailPack(g,'Runner',[14],true)
    runner.runner=14
    runner.speed=1.8
  }else{
    trailPack(g,'Scout',[9,11])
    trailPack(g,'Ward',[25,24,26],true)
    for(const e of g.wild.slice(-2))role(e,'lantern')
  }
}
function trailPack(g,key,positions,leader=false){
  const diff=g.area+questBase(g)
  const first=g.wild.length
  positions.forEach((at,j)=>{
    const elite=leader&&j===0
    const kind=elite?['stone','imp','bone'][g.area%3]:['imp','slime','bone','wisp'][(g.area+Math.floor(at)+j)%4]
    const pos=branch(g.area,at),x=pos.x+(j?j===1?1.08:-1.08:0),z=pos.z
    const hp=round((elite?118:41)*(1+diff*.23+diff**2*.025))
    const unit={anim:0,flash:0,moving:false,cd:.8,wind:null,facing:0,slow:0,id:++g.seq,
      kind,side:true,elite,boss:false,size:elite?1.16:kind==='slime'?1.12:.84,
      hp,max:hp,originX:x,originZ:z,x,z,special:elite?1.8:999,range:kind==='wisp'?4.8:1.57,
      dmg:(elite?9:5)*(1+diff*.17+diff**2*.02),interval:1.78,speed:1.31,pack:'branch'+key}
    if(elite)unit.title=story(g).foe
    if((key==='Back'||key==='Help')&&j===0&&g.area+g.cycle>0)role(unit,'burrow')
    g.wild.push(unit)
  })
  return g.wild[first]
}
// The pursuit uses the same bend as the hero. A successful early intercept
// avoids the flankers. Slower builds can still win the reinforced fight.
function runForHelp(g,e,dt){
  const t=g.trip
  if(!t || !e.runner || t.caught || t.rallied)return
  if(t.depth<2 || g.wild.some(u=>u.pack==='branchScout'))return
  const p=branch(g.area,min(24,e.runner+.6))
  face(e,p)
  move(g,e,p.x-e.x,p.z-e.z,min(dt*1.32,dist(e,p)))
  e.originX=e.x
  e.originZ=e.z
  e.runner=fork(g.area).z-e.z
  if(e.runner<23.95)return
  t.rallied=true
  trailPack(g,'Help',[25,26])
  log(g,'attack','The thief reached the guards.','#ffbc85')
  fx(g,e,'burst',.64,{r:2,color:'#ff9f62'})
}
function sideStep(g, dt) {
  const q = story(g),
    h = g.hero,
    t = g.trip
  const dir = t.returning ? -1 : 1
  const dest = clamp(t.depth + dir * 1.1, 0, depth)
  const target = branch(g.area, dest),
    d = dist(target, h)
  if (g.policy === CLICK && nav(g).order) {
    if (nav(g).pin || dist(h, nav(g).order) > 0.001) march(g, dt)
  } else if (d > 0.002) {
    face(h, target)
    move(g, h, target.x - h.x, target.z - h.z, min(d, walkDistance(g,dt,t.returning?4.25:3.14,[target],dest===0||dest===depth)))
  }
  const reached = fork(g.area).z - h.z
  t.depth =
    g.policy === CLICK && nav(g).order
      ? clamp(reached, 0, depth)
      : t.returning
        ? clamp(reached, 0, t.depth)
        : clamp(reached, t.depth, depth)
  if (!t.returning) {
    if (q.type === 'lights' && t.lit < 2 && t.depth >= signals[t.lit]-.01) {
      t.lit++
      log(g, 'fire', q.target + ' lit · ' + t.lit + ' / 2', '#ffdf8e')
      fx(g, h, 'burst', 0.64, { r: 1.8, color: '#ffae1c' })
      if(t.plan==='defend'){
        t.defending=true
        const v=signals[t.lit-1]
        trailPack(g,'Signal'+t.lit,[v+5.4,v-5.4],t.lit===2)
        if(t.lit===1)role(g.wild.at(-1),'burrow')
        return
      }
    }
    if (t.depth >= depth - 0.02 && t.slain && !g.wild.some(e=>e.side)) {
      if(t.plan==='escort'){
        trailPack(g,'Back',[12,14])
        log(g,'shield','Escort '+q.target+' back through the pass.','#ffd56a')
      }
      t.returning = true
      g.explore.order = g.explore.pin = null
      clearPath(g)
      log(
        g,
        'leaf',
        q.type === 'rescue'
          ? 'Found ' + q.target
          : q.type === 'recover'
            ? q.target + ' recovered'
            : 'Both signals restored',
        '#9df79a',
      )
      g.phase = 'discover'
      g.wait = 1.4
      g.site = 'return'
      fx(g, h, 'heal', 0.8, { r: 2, color: '#e8c354' })
    }
  } else if (t.depth < 0.04 && dist(h, fork(g.area)) < 0.1 && !g.wild.some(e=>e.side)) {
    reclaim(g)
    h.side = false
    g.trip = null
    if (g.policy === CLICK) anchor(g)
    g.quests[g.area] = 'done'
    if (!g.area && !g.cycle && g.firstLight && !g.firstLight.bram) {
      g.firstLight.bram = 'ready'
      log(g, 'forge', 'Bram offers one free rank 1 upgrade in Hearthmere.', '#ffd475')
    }
    if (g.area === 0 && g.settlements.hearthmere.choice && pipSaved(g) && !g.pipLetter) letter(g)
    g.explore.campReached = true
    g.phase = 'discover'
    g.site = 'reward'
    g.wait = pauseOn(g, 'rewards') ? 4.4 : 2.6
    h.facing = 2.4
    const it = item(g, q.slot, q.quality, trailTier(g))
    it.name = q.reward
    g.gold += q.gold
    xp(g, q.xp)
    heal(g, h.max * 0.3, true, "Resupply")
    stash(g, it)
    autoDress(g)
    const favor = reputation(g, towns[Math.floor(g.area / 3)].id, 'trail', g.area)
    reviewReward(g, it, q, { favor, ending: q.npc + ' · “' + q.ending + '”' })
    log(g, 'map', q.title + ' complete', '#b1f58b')
    log(g, icons[it.slot], it.name + ' · +' + q.xp + ' XP', colors[it.quality])
    lootFlash(g, h, it)
  }
}
export function retry(g) {
  if(g.hardcore)return false
  if(inKeep(g)) {
    start(g,8)
    enterKeep(g,true)
    return
  }
  if (g.contract) return finishContract(g)
  if (g.deep || g.trip) reclaim(g)
  if (g.outing) {
    finishJob(g, false)
    return
  }
  const checkpoint =
    g.quests[g.area] === 'done' &&
    (offset(g.area, g.trail) >= offset(g.area, fork(g.area).x) ||
      g.explore.fromCamp ||
      g.explore.campReached)
  start(g, g.area)
  if (!checkpoint) return
  const pos = fork(g.area)
  Object.assign(g.hero, pos)
  g.trail = pos.x
  g.explore.fromCamp = true
  if (offset(g.area, pos.x) > 79) g.explore.crossed = true
  g.wild = g.wild.filter((e) => offset(g.area, e.originX) > offset(g.area, pos.x))
  for (const s of g.stops)
    if (offset(g.area, s.x) <= offset(g.area, pos.x) && !secret(s.kind)) s.visited = true
  log(g, 'map', 'Resumed at ' + story(g).npc + '’s camp')
}
function fx(g, u, type, life, extra = {}) {
  g.fx.push({ x: u.x, z: u.z, type, life, max: life, ...extra })
}
function floatNumber(g, u, msg, kind) {
  // Capture the impact point even if the hit defeats its target.
  fx(g, u, 'text', kind === 'crit' ? 1.22 : 1.02, {
    text: String(msg),
    kind,
    h: (u.kind === 'slime' ? 1.47 : ['stone', 'warden'].includes(u.kind) ? 2.88 : 2.57) * u.size,
    drift: r() - 0.5,
  })
}
function heal(g, n, share = true, source='Recovery', gear=false) {
  // The former shared-healing ring now boosts the wearer's own healing.
  if(share && has(g,'shepherd'))n*=1.2
  if(share && g.contract?.expedition?.drought && g.enemies.length)n*=.5
  const h = g.hero,
    amount = min(round(n), h.max - h.hp)
  if(debugging){
    trace(g,'heal',source,max(0,amount),'HP',{requested:round(n)})
    if(gear)proc(g,source,max(0,amount),'HP')
  }
  if (amount < 1) return
  book(g).healing+=amount
  h.hp += amount
  floatNumber(g, h, '+' + amount, 'heal')
  fx(g, h, 'heal', 0.69, { color: '#68eb72', r: 1.28 })
}
function xp(g, v) {
  g.xp += v
  while (g.xp >= need(g.level)) {
    g.xp -= need(g.level)
    g.level++
    if (g.level === 2) log(g, 'run', 'Mobility unlocked · K for tactics', '#8de6ff')
    g.points++
    recalc(g)
    heal(g, g.hero.max * 0.33, true, "Level up")
    const upgrades=['Skill point']
    if(g.level<=32 && g.level%2===0)upgrades.push('Passive point')
    if(traits(g).some(([level])=>level===g.level))upgrades.push('Trait choice')
    log(g, 'bolt', 'Level '+g.level+' · '+upgrades.join(' · '), '#ffe096')
    if (autoTrain(g)) train(g)
    if (g.idle) {
      if (g.phase === 'fight') g.recheckGear = true
      else dressIdle(g)
    }
    fx(g, g.hero, 'heal', 1.22, { color: '#ffdf56' })
  }
}
export function keeperPrize(g, index, target = null, first = false) {
  const pool = keeperPool(g,index)
  // Roll within the source's eligible rewards, without consuming combat RNG.
  const seed = (memory(g).seed ^ Math.imul(g.seq + 1, 2654435761) ^ Math.imul(index + 1, 367)) >>> 0
  const key = pool.length === 1 ? pool[0]
    : target && pool.includes(target) ? (rand(seed,110) < 2/3 ? target : pool.find(k => k !== target))
    : first && index === 0 ? 'undertow' : pool[rand(seed,111) < 0.5 ? 0 : 1]
  const it = stamp(
    rollItem(
      g,
      trophies[key][1],
      rand(seed, 112) < 0.2 ? 4 : 3,
      victoryTier(g, target ? g.high : g.area, 1),
      false,
      rand(seed, 113),
    ),
    key,
  )
  it.sourceKeeper = index
  return it
}
export function guardianDrop(g, area, ascended = false) {
  const seed = (memory(g).seed ^ Math.imul(g.seq + 1, 240713)) >>> 0
  const q = rollTrove(area, seed, ascended)
  const it = rollItem(
    g,
    q.slot,
    ascended ? 4 : q.quality,
    victoryTier(g, g.high, (ascended ? 4 : 1)+(g.contract?.expedition?.bonus||0)),
    false,
    rand(seed, 812),
  )
  Object.assign(it, {
    name: q.name,
    birthright: q.birthright,
    guardian: area,
    requires: q.slot === 0 ? g.archetype : null,
  })
  return it
}
export function temper(g, slot, type) {
  const it = g.gear[slot]
  if (g.idle || !here(g, 'forge') || !it || it.empty || it.locked || it.quality < 2 || !temperTypes[type])
    return
  const { n, cost, gold, risk } = temperInfo(it)
  if (n >= 3 || g.gold < gold || g.gems < cost || (n && type !== it.temper.type)) return
  g.gold -= gold
  g.gems -= cost
  const seed = (it.luck ?? it.id) ^ g.atlas[0].seed
  const fail = rand(seed, 900 + (it.attempts || 0)) < risk
  it.attempts = (it.attempts || 0) + 1
  const rank = fail ? max(0, n - 1) : n + 1
  const [, key, base] = temperTypes[type]
  it.temper = rank ? { rank, type, key, value: rank * base } : null
  recalc(g)
  return fail
    ? 'Failed · ' + (n ? 'Lost one temper rank' : 'Materials spent')
    : 'Success · Temper rank ' + rank
}
function loot(g, e) {
  if (g.root) g = g.root
  noteEncounter(g,e)
  g.kills++
  if(g.roadRivals)countRival(g,'kill',log)
  if (e.boss)book(g).bosses++
  else if (e.elite)book(g).elites++
  if (e.namedLeader) {
    const r = endRival(g, e, log)
    if (r) {
      reputation(g, r.guild, 'rival')
      const prize = rollDrop(
        g,
        item(g, floor(rand(g.worldSeed, e.id) * slots.length), 3, gearTier(g, g.area, Math.min(3, r.rank))),
      )
      prize.trophy = r.name
      stash(g, prize)
      lootFlash(g, e, prize)
      log(g, icons[prize.slot], r.name + ' · ' + prize.name, colors[prize.quality])
      autoDress(g)
    }
  }
  if (memory(g)?.event?.host === e.id) memory(g).event.slain = true
  if (e.hunter && g.reprisal && !g.reprisal.defeated) {
    g.reprisal.defeated = true
    g.gold += 60
    g.gems += 5
    reputation(g, e.hunter, 'hunter')
    log(g, 'attack', e.title + ' slain · +60 gold · +5 crystals', '#f6d788')
  }
  if (e.bounty === true && g.contract?.field) {
    g.contract.proof = true
    saveHunt(g)
    log(g, 'attack', e.title + ' defeated · Collect proof at the mark', '#ffb37e')
  }
  if (e.pack === 'raiders' && e.elite && g.settlements[townAt(g.area).id].raid === 'active') {
    g.settlements[townAt(g.area).id].raid = 'cleared'
    reputation(g, townAt(g.area).id, 'raid')
    g.gold += 40
    g.gems += 4
    log(g, 'gem', 'Raid leader slain · +40 gold · +4 crystals', '#ffe58e')
  }
  if (e.pursuit) {
    const p = g.explore.hazards?.find((p) => p.scout === e.id)
    if (p) p.beaten = true
  }
  const repeatGuardian = e.boss && !e.below && !g.trip && !g.outing && memory(g).guardian
  if (e.boss && !g.deep && !g.trip && !g.outing) {
    if (g.area === 8) {
      if (!g.contractsOpen) {
        remember(g, 'lead', 'survey', 'A folded survey was tucked inside the last guardian’s writ.', 'plans')
        log(g, 'map', 'Recovered a survey · Check Quests for the seal', '#8ee4e6')
      }
      g.contractsOpen = true
    }
    if (!memory(g).guardian) {
      const it = guardianDrop(g, g.area)
      stash(g, it)
      log(g, icons[it.slot], it.name + ' · Guardian trophy', '#ffd379')
      lootFlash(g, e, it)
    }
    memory(g).guardian = true
    g.cleared = Object.values(g.atlas).filter((b) => b.guardian).length
    if(!repeatGuardian)markMeeting(g)
    g.kit = 3
    heal(g, g.hero.max * 0.32, true, "Victory")
    log(g, 'potion', 'Guardian defeated · Potions refilled', '#a6f398')
  }
  if (e.below && e.boss && g.deep?.bossId === e.id && !g.deep.slain) {
    const d = g.deep
    d.slain = true
    book(g).vaults++
    // Leave enough space around the arch to see it after a melee kill.
    const dir = e.x < g.hero.x ? -1 : 1
    const nearby = [dir, -dir].map((i) => ({ x: g.hero.x + i * 2.64, z: g.hero.z - 1.1 }))
    const point =
      dist(g.hero, e) < 2.4 && nearby.find((p) => field(g).free(p.x, p.z) && clear(field(g), g.hero, p))
    const { x, z } = point || e
    d.portal = { x, z, name: enemyName(g, e) }
    fx(g, e, 'burst', 1.45, { r: 3.2, color: '#64f7ef' })
    log(g, 'map', d.portal.name + ' defeated · Return portal open', '#7cfff0')
  }
  if (e.bossKey && g.deep) {
    const drop = bossDrop(g, e.bossKey, victoryTier(g, g.area, Math.floor((g.deep.run.floor - 1) / 2)))
    if (e.bossKey === 'glow' && glowmawKills(g) <= 2 && party(g).some(u => u.archetype === 'ranger'))
      log(g, 'leaf', (glowmawKills(g) === 1 ? 'Study Glowmaw' : 'Both Glowmaw techniques unlocked') + ' · Skills → Briar shot', '#bdf595')
    if (e.boss) g.deep.bossPrize = drop.name
    stash(g, drop)
    log(g, icons[drop.slot], e.title + ' · ' + drop.name, colors[drop.quality])
    lootFlash(g, e, drop)
    autoDress(g)
  }
  if (e.keeper != null && !g.contract) {
    const index = e.keeper
    ;(g.keeperSites ??= {})[index] = g.area
    const first = !g.keeperKills?.[index]
    ;(g.keeperKills ??= {})[index] = (g.keeperKills[index] || 0) + 1
    const treasure = keeperPrize(g, index, null, first)
    stash(g, treasure)
    log(g, 'pendant', e.title + ' · ' + treasure.name, '#ffbd66')
    if (first) {
      log(g, 'map', 'Relic bounty unlocked · Return to the lair', '#87eabb')
      remember(g, 'lead', 'bounty-' + index, 'Return to ' + e.title + ' for a relic bounty', 'relicBook')
    }
    lootFlash(g, e, treasure)
    autoDress(g)
    if (!g.idle && first) g.keeperReward = { item: treasure.id, title: e.title + ' · Relic recovered' }
  }
  if (e.elite && g.trip) g.trip.slain = true
  // Dungeon bosses already have keeper and vault rewards. Only the
  // overland guardians also pay the district boss bonus.
  const guardianBonus = e.boss && !e.below
  const coins = Math.round(
      (2 + floor(r() * 4) + floor(g.area * 0.65)) * (guardianBonus ? 5 : 1) * tiers[e.worldTier || 0][3],
    ),
    value = guardianBonus ? 27 : 7 + floor(g.area * 0.68)
  book(g).gold+=coins
  g.gold += coins
  xp(g, value)
  fx(g, e, 'drop', 1.06, { icon: 'coin', tx: g.hero.x, tz: g.hero.z })
  log(g, 'coin', '+' + coins + ' gold   ·   +' + value + ' XP', '#ffe28b')
  if (r() < 0.13 || guardianBonus) {
    let n = guardianBonus ? 4 : 1
    g.gems += n
    log(g, 'gem', '+' + n + ' crystal' + (n > 1 ? 's' : ''), '#eabaff')
  }
  const roll = fieldRoll(g, e)
  // Named enemies already pay their own prize. Keep the Glass milestone,
  // repeat guardian hunts and the independent world treasure roll.
  if (roll.hit && !e.bossKey && !e.namedLeader &&
      (!guardianBonus || (e.kind === 'warden' && g.area === 2 && !g.cycle) || repeatGuardian)) {
    const q = guardianBonus ? min(4, (g.area % 3 === 2 ? 3 : 2) + floor(g.area / 6)) : roll.grade
    const glass = e.kind === 'warden' && g.area === 2 && !g.cycle
    let it = roll.opening
    if (it) {
      g.firstLight.trailLoot.shift()
      if (!g.firstLight.trailLoot.length) delete g.firstLight.trailLoot
      it.id = ++g.seq
      it.origin = it.slot === 2 ? 'First find' : 'First hunt'
      if (!fits(g,it) || (it.slot === 0 && !it.requires)) {
        it.requires = g.archetype
        it.name = nameBase(it, g.archetype)
      }
    } else {
      const raw = rollItem(
        g,
        glass ? 2 : roll.slot,
        g.cycle ? min(4, q + 1) : q,
        gearTier(g, g.area, g.cycle && guardianBonus ? 2 : 0),
        false,
        rand(roll.seed, 19),
      )
      it = glass ? stamp(raw, classPrize(g,'glass')) : rollDrop(g, raw)
      infuse(g, it, roll.seed, roll.find ? 1 : guardianBonus ? 0.45 : 0.22)
      it.origin = roll.forced ? 'Second kill reward' : enemyName(g, e) + ' · Field gear'
    }
    if(!roll.opening&&!roll.forced&&!guardianBonus && bindFind(it,e,(g.root||g).familyFound?rand(roll.seed,431):0))(g.root||g).familyFound=true
    const show = passes(g, it)
    if (show) log(g, gearIcon(it), it.name, colors[it.quality])
    stash(g, it)
    autoDress(g)
    if (show) lootFlash(g, e, it)
  }
  if (roll.world != null) {
    const it = worldItem(g, roll, gearTier(g, g.area))
    stash(g, it)
    lootFlash(g, e, it)
    log(g, gearIcon(it), 'World treasure · ' + it.name, colors[4])
    autoDress(g)
  }
  const prize = progressHunt(g, e, gearTier(g, g.area, 1))
  if (prize) {
    stash(g, prize)
    autoDress(g)
    log(g, gearIcon(prize), 'Hunt complete · ' + prize.name, colors[prize.quality])
    lootFlash(g, e, prize)
  }
}
function lootFlash(g, pos, it) {
  fx(g, pos, 'drop', 1.65, {
    icon: gearIcon(it),
    rarity: it.quality,
    jackpot: it.resonant,
    infused: it.infusion != null,
    color: it.suit ? '#67ffba' : it.relic ? '#ffbb50' : colors[it.quality],
    title:
      (it.hunted ? 'Hunt · ' : '') +
      (Object.values(it.rolls || {}).some((r) => r.greater) ? '✦ ' : '') +
      it.name + ' · ' + sell(it) + 'g',
    maker: it.gift ? makers[it.gift.maker].name : null,
  })
}
// Resolve only direct skill hits. A burst or a damage tick cannot
// recursively detonate marks, crit or apply an on-hit rune.
function announceReaction(g, e, id, expired = false) {
  const { name, color } = reactions.find((r) => r.id === id)
  const repeat = g.fx.some((f) => f.type === 'text' && f.kind === id && f.life > 0.92 && dist(f, e) < 5)
  if (!repeat)
    fx(g, e, 'text', 1.3, {
      text: (!expired && specName(g, id)) || name,
      kind: id,
      h: (e.boss ? 3.6 : 2.95) * e.size,
      drift: 0.15,
      color,
    })
  fx(g, e, 'burst', 0.42, {
    color,
    r: id === 'flash' ? 2.8 : 1.15,
    element: id === 'flash' ? 'fire' : id === 'shatter' ? 'frost' : id === 'red' ? 'storm' : 'void',
  })
}
function trigger(g, e, id, mult, expired = false) {
  const { color } = reactions.find((r) => r.id === id)
  const mode = expired ? 0 : branchFor(g, id)
  announceReaction(g, e, id, expired)
  const targets = [e]
  let type = 'void'
  const nearby = (range) =>
    g.enemies
      .filter((u) => u !== e && u.hp > 0 && dist(e, u) <= range && clear(field(g), e, u))
      .sort((a, b) => dist(e, a) - dist(e, b))
  if (id === 'flash') {
    type = 'fire'
    const doses = mode === 1 ? 1 : round(mult / (mode === 2 ? 0.3 : 0.45))
    if (has(g, 'furnace')) heal(g, g.hero.max * 0.03 * min(3, doses), true, "Furnace Crown", true)
    mult *= 1 + g.stats.venom / 100
    if (mode !== 1) targets.push(...nearby(2.8))
  } else if (id === 'red') {
    type = 'storm'
    if (mode === 1) {
      const healed = min(3 - (g.currentHeals || 0), round(mult / 0.38))
      g.currentHeals = (g.currentHeals || 0) + healed
      if (healed > 0) heal(g, g.hero.max * 0.03 * healed, true, "Blood Current")
    } else targets.push(...nearby(5).slice(0, mode === 2 ? 3 : 1))
    mult *= 1 + g.stats.bleed / 100
  } else if (id === 'shatter') {
    type = 'frost'
    if (mode === 2) targets.push(...nearby(4).slice(0, 4))
  } else if (id === 'rift' && mode === 1) {
    mult *= 0.65
    fx(g, e, 'burst', 0.45, { r: 4, color })
    for (const u of nearby(4)) if (!u.boss && !u.elite && dist(u, e) > 1.4) shove(g, u, e, true, 4)
  } else if (id === 'rift' && mode === 2) {
    ;(g.ruptures ??= []).push({
      x: e.x,
      z: e.z,
      r: 2.6,
      t: 1.1,
      mult: mult * 1.6,
      eclipse: has(g, 'eclipse'),
      id: e.id,
    })
    return
  }
  if (id === 'flash' && mode !== 1) smash(g, e, 2.8)
  for (const u of targets) {
    if (u !== e && id !== 'flash') fx(g, e, 'bolt', 0.41, { tx: u.x, tz: u.z, tint: color })
    if (u.hp > 0) strike(g, u, mult, color, type, true, null, id)
    if (u !== e && u.hp > 0 && mode === 2 && (id === 'flash' || id === 'red')) {
      ;(g.transfers ??= {})[u.id] = id === 'flash' ? 'venom' : 'bleed'
    }
  }
  if (id === 'rift' && has(g, 'eclipse') && !expired) secondCollapse(g, e, mult)
}
function secondCollapse(g, p, mult) {
  fx(g, p, 'burst', 0.5, { r: 3.6, color: '#e2a2ff' })
  for (const u of [...g.enemies])
    if (u.id !== p.id && dist(u, p) < 3.6 && clear(field(g), p, u))
      strike(g, u, mult * 0.5, '#e2a2ff', 'void', true, null, relics.eclipse[0],true)
}
// Apply spread only when every target of this spell has been resolved.
function finishSpell(g) {
  if (g.transfers) {
    for (const e of g.enemies) if (g.transfers[e.id]) applyMark(g, e, g.transfers[e.id])
    g.transfers = null
  }
  g.currentHeals = 0
}
function stepRuptures(g, dt) {
  if (!g.ruptures?.length) return
  for (const p of g.ruptures)
    if ((p.t -= dt) <= 0.00001) {
      fx(g, p, 'burst', 0.6, { r: p.r, color: '#e49aff' })
      for (const u of [...g.enemies])
        if (dist(u, p) <= p.r && clear(field(g), p, u)) strike(g, u, p.mult, '#d9a2ff', 'void', true, null, "Rupture")
      if (p.eclipse) secondCollapse(g, p, p.mult)
    }
  g.ruptures = g.ruptures.filter((p) => p.t > 0.00001)
}
function placeRune(g, e, r, crit = false) {
  if (!r || r.technique || e.hp <= 0) return false
  const was = fever(e)
  if (!applyMark(g, e, r.mark, r.double && crit ? 2 : r.count)) return false
  if (!was && fever(e)) announceReaction(g, e, 'fever')
  if (r.frost) strike(g, e, r.frost, marks.chill.color, 'frost', true, null, r.name)
  return true
}
function supportRune(g, id) {
  const r = rune(g, id)
  if (!r) return
  let count = 0
  fx(g, g.hero, 'burst', 0.6, { r: r.radius, color: marks[r.mark].color })
  for (const e of [...g.enemies]) if (dist(e, g.hero) <= r.radius && placeRune(g, e, r)) count++
  if (r.guard && count) {
    barrier(g,r.name,g.ward + round(g.hero.max * 0.04 * min(count, 3)))
    g.wardTime = max(g.wardTime, 5)
  }
  if (r.drain && count) heal(g, g.hero.max * 0.02 * min(count, 3), true, r.name)
}
// One successful bonus per direct hit. Duplicate effects share a timer.
function gearMark(g,e,mark,name,n=1) {
  const applied=applyMark(g,e,mark,n)
  if(applied&&debugging)proc(g,name,stacks(e,mark),mark+' stacks',{target:e.id})
  return applied
}
function onHit(g, e, skill, marked) {
  const h = g.hero
  if (!h.hp) return
  const rolls = (h.rolls ??= { hit: 0, ready: {} })
  rolls.hit++
  for (const it of g.gear) {
    if (!it.gift) continue
    const { key, chance, part, maker, period } = it.gift
    if (rolls.ready[key] > g.seconds || !triggerFits(part, skill, e, marked)) continue
    if (maker === 0) {
      it.charges = Math.min(period, (it.charges || 0) + 1)
      if (it.charges < period) continue
    } else if (rand(it.luck, 1000 + rolls.hit) * 100 >= chance) continue
    const mark = giftMarks[key]
    if (mark && !applyMark(g, e, mark)) continue
    if (key === 'bloom') {
      if (h.hp >= h.max) continue
      heal(g, h.max * 0.03, true, it.name)
    }
    if (key === 'pulse') {
      if (!g.cds[1] && !g.cds[2]) continue
      for (const id of [1, 2]) shorten(g,id,1,'Quickening')
    }
    if(debugging)proc(g,gifts[key][0],mark?stacks(e,mark):1,mark?mark+' stacks':'trigger',{item:it.name,target:e.id,skill:schools(g)[skill]?.name})
    if (maker === 0) it.charges = 0
    rolls.ready[key] = g.seconds + makers[maker].cd
    if (maker === 1 && e.hp > 0) strike(g, e, 0.35, '#ff9859', 'fire', true, null, it.name)
    const [text, , color] = gifts[key]
    const u = mark ? e : h
    fx(g, u, 'text', 1.12, { text, kind: 'gift', color, h: 3.3, drift: 0.14 })
    fx(g, u, 'burst', 0.36, { r: 1.32, color })
    break
  }
}
// Pulse only once per basic attack, even if the attack cleaves or chains.
function pulseGear(g, foe) {
  const h = g.hero
  for (const a of activePulses(g)) {
    if(debugging)proc(g,a.title,1,'pulse',{item:g.gear.find(x=>x.infusion===a.id)?.name})
    const targets = g.enemies
      .filter((u) => u.hp > 0 && dist(foe, u) < 3.5 && clear(field(g), foe, u))
      .sort((a, b) => dist(a, foe) - dist(b, foe))
    fx(g, foe, 'burst', 0.42, { color: a.color, r: 3.5, element: a.element })
    if (a.id === 1) {
      barrier(g,a.title,max(g.ward, round(0.04 * h.max)))
      g.wardTime = max(g.wardTime, 3)
    }
    if (a.id === 3) heal(g, 0.02 * h.max, true, a.title)
    if (a.id === 4) h.stepCD = max(0, (h.stepCD || 0) - 1)
    if (a.id === 5) g.haste = max(g.haste, 1.15)
    for (const u of a.id === 2 ? targets.slice(0, 2) : targets) {
      if (a.id === 0 || a.id === 2) strike(g, u, a.id === 0 ? 0.4 : 0.65, a.color, a.element, true, null, a.title)
      else applyMark(g, u, infusionMark(a.id))
    }
  }
}
function skillHit(g, e, mult, col, element = null) {
  if (e.hp <= 0) return
  const id = element === 'storm' ? 2 : element === 'fire' ? 1 : 0
  const r = rune(g, id)
  const art=mainArt(g)
  if (id===1 && art==='scatter') mult*=.85
  if (id===0 && art==='relay') mult*=.9
  if (id > 0) mult *= 1 + g.stats.mastery / 100
  if (id === 2 && has(g, 'stormheart')) mult *= 0.85
  if (id && g.imprint?.id === id) g.imprint.hits.push({ id: e.id, mult })
  if(id===1&&powerOn(g,'tripwire'))mult*=.85
  if(id===1&&powerOn(g,'tinder')&&e.chill>0)mult*=1.4
  if(id===2&&powerOn(g,'refraction'))mult*=.85
  if(id===2&&powerOn(g,'funeral')&&e.seal)mult*=1.3
  const marked = !!(e.chill || e.seal || stacks(e, 'bleed') || stacks(e, 'venom'))
  const volley = r?.technique === 1 && e.hp >= 0.8 * e.max
  const fang = r?.technique === 2 && e.hp < 0.4 * e.max
  if (fang) mult *= 1.45
  const placed = strike(g, e, mult, col, element, false, id)
  if(id===1&&powerOn(g,'tripwire'))gearMark(g,e,'bleed','Copper Snare',2)
  if(id===1&&powerOn(g,'tinder'))gearMark(g,e,'void','Tinder')
  if(id===2&&powerOn(g,'refraction'))gearMark(g,e,'chill','Prism Cuffs')
  if (id===1 && art==='scatter') applyMark(g,e,'bleed')
  if (id===2 && art==='lance') applyMark(g,e,'venom')
  if (volley) {
    applyMark(g, e, 'venom')
    const nearby = g.enemies.filter(u => u !== e && u.hp > 0 && dist(e, u) <= 4 && clear(field(g), e, u))
      .sort((a, b) => dist(a, e) - dist(b, e)).slice(0, 2)
    for (const u of nearby) {
      fx(g, e, 'arrow', 0.24, { tx: u.x, tz: u.z })
      strike(g, u, 0.5, '#bdf595', null, true, null, "Volley")
      applyMark(g, u, 'venom')
    }
  } else if (fang) {
    applyMark(g, e, 'bleed', 2)
    fx(g, e, 'burst', 0.38, { color: '#ff869f', r: 1.2 })
  }
  onHit(g, e, id, marked)
  const h = g.hero
  if (g.archetype === 'ranger') {
    if (id === 1 && !e.boss) {
      if (!e.elite) e.rooted = perk(g, 1, 1, 0) ? 3 : 1.6
    }
    if (id === 2) applyMark(g, e, 'bleed')
  }
  if (g.archetype === 'reaver') {
    if(!id && powerOn(g,'razors'))gearMark(g,e,'bleed','Razor Wraps')
    if (!id && g.swings % (powerOn(g,'harrow') ? 2 : 3) === 0) {
      if (perk(g, 0, 0, 0)) applyMark(g, e, 'bleed', 2)
      if (perk(g, 0, 1, 1)) {
        barrier(g,"Reap",max(g.ward, round(h.max * 0.07)))
        g.wardTime = max(3, g.wardTime)
      }
      if(powerOn(g,'due')){
        const cuts=min(3,stacks(e,'bleed'))
        if(cuts && e.hp>0){
          fx(g,e,'burst',.44,{r:1.6,color:'#da97ff'})
          strike(g,e,.45*cuts,'#da97ff','void',true, null, relics.due[0], true)
        }
      }else{
      heal(g, h.max * 0.03, true, "Reap")
      fx(g, h, 'burst', 0.42, { r: 3, color: '#ea6796' })
      // A cleave catches the near edge of a body in the second rank.
      for (const u of [...g.enemies])
        if (e !== u && dist(h, u) <= 3 + u.size * 0.5) {
          strike(g, u, 0.45, '#ffaac0', null, true, null, "Reap")
          if(powerOn(g,'razors'))gearMark(g,u,'bleed','Razor Wraps')
        }
      }
    } else if (id === 1) {
      applyMark(g, e, 'void')
      if (perk(g, 1, 0, 0)) applyMark(g, e, 'venom', 2)
    } else if (id === 2) {
      const pull=powerOn(g,'gaff')
      if(pull&&e.hp>0&&!e.boss&&!e.elite&&dist(h,e)>1.6&&clear(field(g),h,e))shove(g,e,h,true,3.5)
      barrier(g,"Blood chain",max(g.ward, min(round(h.max * 0.18), g.ward + round(h.max * (pull?.015:.03)))))
      g.wardTime = max(4, g.wardTime)
    }
  }
  if (learned(g, 19) && marked && !(h.sapAt > g.seconds)) {
    h.sapAt = g.seconds + 1
    heal(g, h.max * 0.03, true, "Siphoning strikes")
  }
  if (!id) {
    if (learned(g, 18) && g.swings % 3 === 0) {
      applyMark(g, e, 'venom', 2)
      applyMark(g, e, 'void')
    }
    if (learned(g, 13) && g.swings % 4 === 0) {
      barrier(g,"Breakwater",max(g.ward, round(h.max * 0.1)))
      g.wardTime = max(3, g.wardTime)
    }
    if (etched(g, 5) && stacks(e, 'bleed')) {
      barrier(g,"Red ledger",max(g.ward, min(round(h.max * 0.22), g.ward + round(h.max * 0.055))),true)
      g.wardTime = max(4, g.wardTime)
    }
    if (etched(g, 3) && g.swings % 4 === 0) {
      fx(g, e, 'burst', 0.62, { r: 3.75, color: '#a4fbff' })
      for (const u of [...g.enemies]) if (dist(e, u) < 3.75) strike(g, u, 0.95, '#9efeff', 'frost', true, null, "Falling moon", true)
    }
  } else if (id === 1 && etched(g, 0)) {
    const other = g.enemies.find((u) => u !== e && dist(e, u) < 5 && clear(field(g), u, e))
    if (other) {
      fx(g, e, 'bolt', 0.4, { tx: other.x, tz: other.z, tint: '#ffdc89' })
      strike(g, other, 0.7, '#ffdd91', 'storm', true, null, "Forked sun", true)
    }
  } else if (id === 2) {
    if (etched(g, 2)) applyMark(g, e, 'venom', 2)
    if (learned(g, 9)) {
      applyMark(g, e, 'chill')
      strike(g, e, 0.4, '#a8e5ff', 'frost', true, null, "Whiteout")
    }
  }
  const node = capstone(g)
  if (!id) {
    if (node === 'wounds') applyMark(g,e,'bleed')
    else if(carries(g,6)) gearMark(g,e,'bleed','Crown of the First Tree')
    if ((node === 'icebreaker' && g.swings % 3 === 0) || (node === 'rime' && g.ward))
      applyMark(g, e, 'chill')
    if (carries(g, 6)) heal(g, g.hero.max * 0.02, true, "Crown of the First Tree", true)
    if (g.swings % 4 === 0) {
      if (carries(g, 0)) heal(g, g.hero.max * 0.04, true, "Spring", true)
      if (carries(g, 4)) gearMark(g,e,'void','Moon')
      if (complete(g, 'sky'))
        for (const u of g.enemies.filter((u) => dist(u, e) < 5).slice(0, 3)) {
          fx(g, g.hero, 'bolt', 0.46, { tx: u.x, tz: u.z, tint: '#cf9dff' })
          strike(g, u, 0.6, '#d7acff', 'storm', true, null, "Sky set", true)
        }
    }
    if (g.swings % 5 === 0 && complete(g, 'tide')) {
      barrier(g,"Tide set",max(g.ward, round(g.hero.max * 0.12)),true)
      g.wardTime = max(4, g.wardTime)
      fx(g, g.hero, 'burst', 0.51, { r: 4, color: '#60efff' })
      for (const u of g.enemies) if (dist(u, g.hero) < 4) applyMark(g, u, 'chill')
    }
  } else if (id === 1) {
    if(carries(g,7))gearMark(g,e,'venom','Ashes of Noon',3)
    else if(complete(g,'cinder'))gearMark(g,e,'venom','Cinder set')
  } else {
    if(node==='polarity')applyMark(g,e,'void')
    else if(carries(g,8))gearMark(g,e,'void','Midnight Atlas')
    if (carries(g, 5) || carries(g, 8)) gearMark(g,e,'chill',carries(g,5)?'Star':'Midnight Atlas')
  }
  if (placed && r?.drain && (g.runeHeals || 0) < 3) {
    g.runeHeals = (g.runeHeals || 0) + 1
    heal(g, g.hero.max * 0.02, true, r.name)
  }
}
function strike(g, e, mult, col = '#ffc84f', element = null, tick = false, source = null, effect=null, gear=false) {
  if (e.hp <= 0) return
  // Fire can spend the final dose. Remember whether this victim was
  // poisoned before the hit, never after secondary damage or a new rune.
  const crown = source != null && has(g, 'spore')
  const seed = crown && stacks(e, 'venom') > 0
  if (crown) mult *= 0.9
  const s = g.stats,
    crit = !tick && !(g.level>=11&&g.traits?.[3]===1) && (r() < s.crit / 100 || (learned(g, 4) && e.hp >= e.max))
  if(g.level>=11&&g.traits?.[3]===0&&g.hero.hp*2<g.hero.max)mult*=1.36
  const native = enemyElement(g, e)
  if (e.bossKey) mult *= bossHit(g, e, element, crit, tick)
  else if ((e.marshal || e.boss) && e.breach>0) mult*=1.18
  mult *= trophyPower(g, e)
  if (e.namedLeader) mult *= rivalHit(g, e, element)
  if (e.chillGate) mult *= breachGuard(g, e, source, element, crit)
  mult*=counter(g,e,source,element,tick)
  if (e.guardStyle) mult *= guarded(g.root || g,e,element,tick)
  if (e.mods && e.mods.resist === element && !(e.breach > 0)) mult *= 0.68
  if (!tick && learned(g, 3) && e.hp < e.max * 0.3) mult *= 1.32
  if (!tick && capstone(g) === 'execute' && e.hp < e.max * 0.35) mult *= 1.45
  if (element) mult *= matchup(native, element)
  else if (!tick) {
    // Elemental affixes add three independent riders to a basic hit.
    mult *= 1 + ['fire', 'frost', 'storm'].reduce((n, k) => n + s[k] * matchup(native, k), 0) / 100
  }
  if (element) mult *= 1 + s[element] / 100
  if (has(g, 'laststand')) mult *= 1 + 0.4 * (1 - g.hero.hp / g.hero.max)
  mult *= defense(e)
  if (plansFor(g, e)) mult *= 1.3
  if (crit && source === 0) {
    if (learned(g, 8)) for (const i of [1, 2]) shorten(g,i,1,'Conduct')
    if (carries(g, 1)) gearMark(g,e,'venom','Thorn',2)
    if (carries(g, 3)) shorten(g,2,1,'Spark',true)
  }
  const combo = source == null ? [] : consume(e, element, crit, g)
  if (crit && has(g, 'bloodthorn')) {
    const was = fever(e)
    gearMark(g,e,'bleed','Bloodthorn')
    if (!was && fever(e)) announceReaction(g, e, 'fever')
  }
  if(g.difficulty===HARD && (e.elite || e.boss || e.marshal) && (g.cycle || g.area>=2)){
    if(combo.length || e.breach>0 || e.openUntil>g.seconds) mult*=1.35
    else if(!tick && g.cycle)mult*=.70
  }
  const partyRoot=g.root||g
  const trial = partyRoot.contract?.trial || partyRoot.ascensionFight
  if (trial && !trial.result)
    mult *= trialPower(trial, source, combo.length > 0, g.ward, name => {
      floatNumber(g, e, name + ' open', 'linked')
      fx(g, e, 'burst', 0.38, { r: 1.35, color: '#85f2cf' })
    })
  // Opening armor tempers burst damage without making a champion invulnerable.
  const countered=(e.marshal||e.delve||e.roadBudget?.area>=9||e.march)&&(combo.length || e.breach>0 || e.stun>0 || e.openUntil>g.seconds)
  if (e.openingGuard>0&&!countered) mult*=.38
  if (e.march) mult *= 1 + 0.07 * districtSeals(g)
  if (e.bulwark > 0) mult *= 0.65
  if (e.protectedBy && g.enemies.some((u) => u.id === e.protectedBy && !u.stun)) mult *= 0.35
  let n = round(s.atk * mult * (0.92 + r() * 0.16) * (crit ? 2 + s.ferocity / 100 : 1))
  if (e.chill > 0 && has(g, 'winterdebt') && n < e.hp) {
    const saved = floor(n * 0.4)
    e.debt = (e.debt || 0) + saved
    n -= saved
  }
  if(e.openingGuard>0&&!countered) n=Math.min(n,Math.max(1,Math.round(e.hp*.14)))
  if(debugging){
    const label=effect ?? (source!=null?schools(g)[source].name:(element||'physical')+' terrain')
    trace(g,'hit',label,n,'damage',{target:e.id,element,crit,applied:min(n,e.hp)})
    if(gear)proc(g,label,n,'damage')
  }
  struck(g,e,n,source,crit,combo.length)
  e.hp -= n
  if (e.namedLeader) smoke(g.root || g, e, log)
  e.flash = 0.14
  floatNumber(
    g,
    e,
    n,
    crit ? 'crit' : tick && ['venom', 'bleed', 'void'].includes(element) ? element : 'hit',
  )
  const damageType = contact(g, e, source, element, crit, n, col, combo)
  // A burst against several enemies shares one recovery budget per hero.
  const h = g.hero
  if (s.leech > 0 && h.hp > 0 && h.hp < h.max) {
    if (!h.drain || g.seconds >= h.drain.until) h.drain = { until: g.seconds + 1, used: 0 }
    const recovery = min(
      Math.floor(h.max * 0.1) - h.drain.used,
      round(max(0, min(n, e.hp + n)) * s.leech * 0.01),
      h.max - h.hp,
    )
    if (recovery > 0) {
      h.drain.used += recovery
      heal(g, recovery, true, "Life steal")
    }
  }
  if (e.debt && !e.chill && e.hp > 0) thaw(g, e)
  if (e.hp <= 0) slain(g, e, damageType, seed)
  for (const [id, power] of combo) trigger(g, e, id, power)
  if(combo.length) artRecovery(g,source,combo,fx)
  if(source!=null)matchHit(g,e,source,crit,combo,heal,fx)
  if(source!=null){
    const placed=placeRune(g,e,rune(g,source),crit)
    if(source<5&&g.hero.resonance)followThrough(g,e,false,extraHooks)
    return placed
  }
}
// Ordinary guardian strikes can punish poor positioning, but only the
// attacks with a visible warning should take over half a health bar.
function hurt(g, e, n, element = enemyElement(g, e), cap = Infinity) {
  const h = g.hero
  if (g.immunity > 0 || h.hp <= 0) return
  // Keep untelegraphed hits survivable. Elemental resistance, position
  // and ward timing still decide how much of a warning gets through.
  if(e.delve)cap=min(cap,round(h.max*(n>1.35*e.dmg ? .58 : e.bossKey ? .37 : .23)))
  if(e.below && g.contract?.expedition?.bonus!=null)cap=min(cap,round(h.max*.58))
  // Ascension scales enemies once in frontier.tune.
  if(g.manual && !g.cycle && !g.area && !g.high && !g.ascension && g.difficulty!==HARD)n*=.83
  if (e.side && inSignal(g)) n*=.75
  if (g.difficulty===EASY) cap=min(cap,Math.ceil(h.max*.12))
  // Warnings hit harder than ordinary strikes on Hard. Apply before
  // armor, elemental resistances, wards and the existing spike caps.
  if(g.difficulty===HARD && n>1.35*e.dmg && (g.cycle || g.area>=2))n*=1.35
  if(g.level>=11&&g.traits?.[3]===1)n*=.82
  if (e.kind === 'terrain' && g.ward && capstone(g) === 'still') return
  if (
    e.bossKey &&
    element === e.native &&
    (e.bossKey === 'king' || e.bossKey === 'bell') &&
    g.ward > 0 &&
    !e.wind &&
    !e.motion
  )
    n *= 0.48
  if(e.elite&&g.gear.some(it=>it.legacy?.family==='stone'&&it.legacy.count>=18))n*=.92
  if (e.mods?.style === 'Frenzied' && e.hp < e.max / 2) n *= 1.45
  if (plansFor(g, e)) n *= 0.75
  if (e.march) n *= 1 - 0.05 * districtSeals(g)
  if (e.chillGate && e.kind === 'warden') cap = min(cap, round(h.max * 0.6))
  if (element) n *= 1 - g.stats[element + 'Res'] / 100
  const incoming = min(
    cap,
    max(
      1,
      round(
        n * (g.tonic ? 0.75 : 1) * (1 - g.stats.block) * [1.18, 0.88, 1][g.stance] * (0.88 + r() * 0.24),
      ),
    ),
  )
  const v = max(1, round(incoming * (watchProtects(g, e) ? 0.8 : 1) * shieldBonus(g, e)))
  const absorb = min(v, g.ward)
  book(g).blocked+=absorb
  g.ward -= absorb
  if(debugging){
    const source=e.wind?.signature||e.title||e.kind||'Enemy'
    trace(g,'hit',source,v-absorb,'damage',{actor:'enemy',enemy:e.id,element,absorbed:absorb,applied:min(h.hp,v-absorb)})
    if(absorb)trace(g,'shield','Absorbed',absorb,'blocked',{remaining:g.ward})
  }
  if (absorb) blockCue(g,e)
  if(absorb&&g.wardCast&&h.rampartArmed&&powerOn(g,'rampart')){
    h.rampartArmed=false
    h.rampartCharge=g.gear[1].id
    proc(g,'Rampart',1,'charge')
    fx(g,h,'burst',.33,{r:1.3,color:'#9cdfff'})
  }
  if (absorb && has(g, 'thorns') && e.kind !== 'terrain') gearMark(g,e,'venom','Thornhide')
  if (absorb && has(g, 'hoarfrost')) {
    gearMark(g,e,'chill','Hoarfrost')
    if (!g.ward) {
      fx(g, h, 'burst', 0.6, { r: 4, color: '#96eaff' })
      for (const u of [...g.enemies]) if (dist(u, h) < 4) strike(g, u, 1.2, '#96eaff', 'frost', true, null, "Hoarfrost", true)
    }
  }
  if (absorb && !g.ward && has(g, 'thaw') && g.wardCast) {
    for (const u of g.enemies) if (dist(h, u) < 3.8) u.slow = 2
    fx(g, h, 'burst', 0.52, { r: 3.8, color: '#9bffff' })
  }
  if (absorb && capstone(g) === 'bastion' && !(h.bastionAt > g.seconds)) {
    heal(g, h.max * 0.02, true, "Bastion")
    h.bastionAt = g.seconds + 1
  }
  if (absorb && e.kind !== 'terrain' && learned(g, 14) && !(h.repelAt > g.seconds)) {
    e.reflect = (e.reflect || 0) + 0.8
    h.repelAt = g.seconds + 1
  }
  if (absorb) floatNumber(g, h, 'Blocked ' + absorb, 'block')
  if (isMage(g) && absorb && g.wardCast && rune(g, 4)?.mirror) placeRune(g, e, rune(g, 4))
  if (isMage(g) && absorb && g.wardCast) e.reflect = (e.reflect || 0) + (perk(g, 4, 0, 0) ? 1.1 : 0.55)
  if (!g.ward) g.wardCast = 0
  if (!isMage(g) && perk(g, 0, 1, 1)) e.reflect = (e.reflect || 0) + 0.45
  if(absorb&&h.resonance)followThrough(g,e,true,extraHooks)
  if (v === absorb) return
  if (e.mods?.style === 'Leeching' && e.hp > 0) {
    const old=e.hp
    e.hp = min(e.max, e.hp + Math.ceil((v - absorb) * 0.45))
    if(debugging)trace(g,'heal','Leeching',e.hp-old,'HP',{actor:'enemy',enemy:e.id})
  }
  if (e.mods?.style === 'Glacial') h.slow = max(h.slow || 0, 1.2)
  g.lastHealthLoss=g.seconds;g.safeCombat=0
  h.hp = max(0, h.hp - v + absorb)
  if(g.roadRivals && g.phase==='fight')countRival(g,h.hp<=0?'fall':'hit',log)
  if(h.hp>0 && h.hp<=h.max*.12 && h.hp<(book(g).near?.hp??Infinity))
    book(g).near={hp:Math.ceil(h.hp),name:g.heroName,area:areaNames(g)[g.area]}
  h.flash = 0.14
  recoil(h, e, Math.min(1.3, 0.36 + ((v - absorb) * 2) / h.max))
  floatNumber(g, h, '−' + (v - absorb), 'hurt')
}
function move(g, u, dx, dz, n) {
  if (u === g.hero && u.slow > 0) n *= 0.55
  const d = Math.hypot(dx, dz) || 1
  const x = u.x + (dx / d) * n,
    z = u.z + (dz / d) * n
  u.moving = true
  if (u.side) {
    u.x = x
    u.z = z
    return
  }
  const m = field(g)
  if (m.free(x, z) || !m.free(u.x, u.z)) {
    u.x = x
    u.z = z
  } else if (m.free(x, u.z)) u.x = x
  else if (m.free(u.x, z)) u.z = z
}
function approach(g, u, v, n) {
  let p = v
  if (!u.side) {
    const m = field(g)
    if (!clear(m, u, v)) {
      const route = pathfind(m, u, v)
      p = route.find((pt) => dist(u, pt) > 0.12) || v
    }
  }
  move(g, u, p.x - u.x, p.z - u.z, min(n, dist(p, u)))
}
function face(u, e) {
  const a = Math.atan2(e.x - u.x, e.z - u.z)
  u.facing = a
}
// The skill bar follows learning order. Store a skill id, never a slot
// number, so a refund or reordered bar cannot cast another skill.
export function setManual(g, on) {
  if (on) endApproach(g)
  if (on && g.idle) setIdle(g, false)
  g.manual = !!on
  syncTactics(g, true)
  g.targetId = g.cast = null
}
export function target(g) {
  if (g.targetId == null || g.town) return null
  const unit =
    g.enemies.find((e) => e.id === g.targetId) || g.wild.find((e) => e.id === g.targetId && hereNow(g, e))
  return unit && unit.hp > 0 && dist(unit, g.hero) <= 12 ? unit : null
}
export function selectTarget(g, id) {
  g.targetId = id
  const enemy = target(g)
  g.targetId = enemy?.id ?? null
  if (g.cast?.targetId !== g.targetId) g.cast = null
  return enemy
}
// Selecting an enemy authorizes basic attacks only. Never follow it, interrupt
// a movement order, spend a skill or override an explicit target.
function basicInRange(g, enemy) {
  if (!enemy || !g.manual || g.targetId!==enemy.id || g.hero.motion ||
      (g.policy===CLICK && nav(g).pin) || enemy.hp<=0) return false
  const reach=g.stats.reach + (isMage(g)?0:((enemy.size||1)-1)*.67)
  return dist(g.hero,enemy)<=reach+.11 && (enemy.side || clear(field(g),g.hero,enemy))
}
export const forceTarget=g=>target(g)??focus(g,g.enemies)
export function sidestep(g){
  if(g.firstLight?.entry)return roadStep(g)?'':'Wait for a warning'
  const h=g.hero,e=forceTarget(g)
  const facing=e?Math.atan2(e.z-h.z,e.x-h.x):0
  let fallback
  for(const side of [1,-1,2,.5,-.5,1.5,-1.5,0]){
    const a=facing+side*Math.PI/2,range=actions[kit(g).step].range
    const p=safeSweep(g,h,{x:h.x+Math.cos(a)*range,z:h.z+Math.sin(a)*range})
    if(dist(h,p)<.8)continue
    if(!unsafeLanding(g,p))return maneuver(g,'step',p)
    fallback??=p
  }
  return fallback?maneuver(g,'step',fallback):'No space to sidestep'
}
export function maneuver(g, slot, point) {
  if (!g.manual || g.town || g.hero.hp <= 0 || !['walk', 'fight'].includes(g.phase))
    return 'Switch to Manual combat first'
  if (g.level < 2) return 'Mobility unlocks at level 2'
  if (g.hero.motion) return 'Already moving'
  if (g.explore.retreat || (g.outing && g.phase !== 'fight')) return 'Finish this route first'
  const setting = kit(g)
  const action = actions[setting[slot]]
  const cd = slot === 'step' ? g.hero.stepCD : g.hero.forceCD
  if (cd > 0) return action.name + ' · ' + cd.toFixed(1) + 's'
  if (slot === 'step') {
    if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.z)) return 'Aim at open ground'
    if (!startMove(g, point)) return 'Aim farther away on open ground'
    g.cast = null
    const n = nav(g)
    n.path = []
    if (!n.pin && g.policy === CLICK && !g.outing) anchor(g, g.hero.motion)
    return ''
  }
  const pick = forceTarget(g)
  if (!startForce(g, pick))
    return setting.force === 'pull'
      ? pick?.kind === 'warden'
        ? 'Guardians resist Pull'
        : 'Select a foe 1.5–7.6 m away'
      : 'No movable enemies within 3.35 m'
  return ''
}
export function castSkill(g, slot) {
  if (!g.manual || g.town || !['walk', 'fight'].includes(g.phase)) return 'Skills are unavailable here'
  const id = g.slots[slot]
  if (id == null || !known(g, id)) return 'Empty slot · Learn a skill with T'
  if (g.cds[id] > 0 && !canAdvance(g, id)) return schools(g)[id].name + ' · ' + g.cds[id].toFixed(1) + 's'
  let foe = null
  if(id>=5){
    foe=target(g)||[...g.enemies].sort((a,b)=>dist(a,g.hero)-dist(b,g.hero))[0]
    const error=castError(g,id,foe)
    if(error)return error
    if(foe)g.targetId=foe.id
  }
  if (id === 0 || id === 2 || (id === 1 && isMage(g))) {
    foe = target(g) || [...g.enemies].sort((a, b) => dist(a, g.hero) - dist(b, g.hero))[0]
    if (!foe) return 'Left-click an enemy first'
    if (!foe.side && !clear(field(g), g.hero, foe)) return 'Target is behind cover'
    if (id !== 0 && dist(foe, g.hero) > 9) return schools(g)[id].name + ' · Move closer'
    g.targetId = foe.id
  }
  if (!isMage(g) && id === 1 && !g.enemies.some((e) => dist(e, g.hero) < (path(g, 1, 1) ? 4.8 : 3.2)))
    return schools(g)[id].name + ' · Move closer'
  g.cast = { id, targetId: foe?.id ?? null }
  return ''
}
export const incoming = warning
// Cooldowns and costs are committed once, at release. Delayed casts keep
// their world position, including across a save or an automatic dodge.
function spendCast(g, id) {
  if (canAdvance(g, id)) {
    const cost = Math.ceil(g.hero.max * 0.08)
    if(g.hero.hp>1){g.lastHealthLoss=g.seconds;g.safeCombat=0}
    g.hero.hp = Math.max(1, g.hero.hp - cost)
    proc(g,'Grave Pact',cost,'HP paid')
    g.pactCD = 6
    floatNumber(g, g.hero, '−' + cost, 'hurt')
    fx(g, g.hero, 'burst', 0.45, { color: '#fa5598', r: 1.4 })
  }
  g.hero.spellPose = { id, until: g.seconds + 0.36 }
  beginTimer(g,id,schools(g)[id].name,cooldown(g,id))
}
function fireCast(g, point) {
  spendCast(g, 1)
  const r = blastRadius(g)
  const ring = { x: point.x, z: point.z, r, t: 0.8 }
  if(powerOn(g,'kiln')&&g.ward>0){
    ring.fueled=true
    proc(g,relics.kiln[0],1.5,'damage multiplier')
    barrier(g,"Kiln",floor(g.ward*.5),true)
    fx(g,g.hero,'burst',.4,{r:1.7,color:'#ff7754'})
  }
  if (!has(g, 'undertow')) return fireImpact(g, ring)
  proc(g,'Undertow Bell',ring.t,'s')
  ring.delayed = true
  g.undertow = ring
  fx(g, ring, 'burst', 0.36, { r: r + 2, color: '#74f7e3' })
  for (const e of g.enemies) {
    if (e.boss || e.elite || dist(e, ring) > r + 2 || dist(e, ring) < 1.4 || !clear(field(g), ring, e))
      continue
    shove(g, e, ring, true, 5.6)
  }
}
function fireImpact(g, p) {
  const mage = isMage(g)
  const r = p.r
  const t = g.build
  smash(g, p, r)
  fx(g, p, 'burst', 0.61, { r, color: '#ff853b', element: 'fire' })
  if (mage) fx(g, p, 'slam', 0.48, { r, color: '#ffd172' })
  if (
    capstone(g) === 'afterglow' ||
    carries(g, 2) ||
    carries(g, 7) ||
    (mage ? path(g, 1, 0) || has(g, 'comet') : has(g, 'embers'))
  )
    fireZone(g, p)
  if (perk(g, 1, 1, 1)) {
    g.echo = mage ? 0.56 : 0.54
    if (mage || p.delayed) g.echoAt = { x: p.x, z: p.z }
  }
  prime(g, 'fire', p, r)
  rememberSpell(g, 1, p, r)
  let thawed=0
  for (const e of [...g.enemies]) {
    if (dist(e, p) >= r || (p.delayed && !clear(field(g), p, e))) continue
    if (mage ? perk(g, 1, 0, 0) : path(g, 1, 0)) e.burn = !mage && perk(g, 1, 0, 0) ? 6 : 3
    if (perk(g, 1, 1, 0)) e.slow = 3
    if(e.hp>0&&e.chill>0&&powerOn(g,'thawlight'))thawed++
    const boost = perk(g, 1, 0, 1) ? (mage ? 1.6 : e.hp < e.max / 2 ? 2 : 1) : 1
    skillHit(
      g,
      e,
      ((mage ? 1.55 : 1.4) + t[1].rank * 0.19) * boost * (p.fueled?1.5:1) * (!mage && has(g, 'embers') ? 0.8 : 1),
      '#ff9754',
      'fire',
    )
  }
  if(thawed) relicWard(g,min(3,thawed)*.05,4)
  finishSpell(g)
}
function relicWard(g,portion,seconds){
  const next=round(g.hero.max*portion)
  if(next<=0)return
  barrier(g,seconds===4?"Thawlight":"Marrow",max(g.ward,next),true)
  g.wardTime=max(g.wardTime,seconds)
  fx(g,g.hero,'burst',.42,{r:1.55,color:'#91f3fb'})
}
function rememberSpell(g, id, p, r = 0) {
  if(debugging && has(g,'pilgrim'))proc(g,relics.pilgrim[0],1,'stored spell')
  if (has(g, 'pilgrim')) g.imprint = { id, x: p.x, z: p.z, r, hits: [] }
}
function repeatSpell(g) {
  const p = g.imprint
  if (!p || !has(g, 'pilgrim')) return
  g.imprint = null
  const ghost = { x: g.hero.x, z: g.hero.z }
  fx(g, ghost, 'shade', 0.85)
  if (p.id === 1) fx(g, p, 'burst', 0.58, { r: p.r, color: '#81f2ee' })
  for (const hit of p.hits) {
    const e = g.enemies.find((e) => e.id === hit.id)
    if (!e || dist(ghost, e) > 10 || !clear(field(g), ghost, e)) continue
    if (p.id === 1 && dist(e, p) > p.r) continue
    fx(g, ghost, 'bolt', 0.45, { tx: e.x, tz: e.z, tint: '#81f2ee' })
    strike(g, e, hit.mult * 0.5, '#81f2ee', p.id === 1 ? 'fire' : 'storm', true, null, "Pilgrim", true)
  }
}
function arc(g, first, hit) {
  if (!first || !has(g, 'stormheart')) return
  let p = first,
    power = 0.8
  const seen = new Set(hit)
  while (true) {
    const next = g.enemies
      .filter((e) => !seen.has(e) && dist(p, e) <= 5 && clear(field(g), p, e))
      .sort((a, b) => dist(a, p) - dist(b, p))[0]
    if (!next) break
    seen.add(next)
    fx(g, p, 'bolt', 0.55, { tx: next.x, tz: next.z, tint: '#bda0ff' })
    strike(g, next, power, '#bda0ff', 'storm', true, null, "Stormheart", true)
    power *= 0.8
    p = next
  }
}
function thaw(g, e) {
  if (!e.debt) return
  const n = Math.round(e.debt * 1.5)
  delete e.debt
  if (e.hp <= 0) return
  if(debugging){
    trace(g,'hit','Winter debt',n,'damage',{target:e.id})
    proc(g,'Winter debt',n,'damage')
  }
  e.hp -= n
  fx(g, e, 'burst', 0.52, { r: 1.65, color: '#90efff' })
  floatNumber(g, e, n, 'hit')
  if (e.hp <= 0) slain(g, e, 'frost')
}
function syncTactics(g, end = false) {
  if (end ? resetPlan(g) : routeFight(g)) {
    g.stance = plan(g).stance
    g.threshold = plan(g).threshold
    recalc(g)
  }
}
const extraHooks={strike,heal,fx,onHit,finishSpell,trigger}
function stepHero(g, dt) {
  const h = g.hero,
    s = g.stats,
    a = g.stance,
    t = g.build
  g.runeHeals = 0
  g.cds = g.cds.map((n) => max(0, n - dt))
  g.potCD = max(0, g.potCD - dt)
  if (h.motion) return
  const mage = isMage(g)
  const manual = g.manual
  if(manual && !g.firstLight?.entry && !g.cast && !target(g) && !nav(g).pin && g.enemies.length){
    const near=g.enemies.filter(e=>e.hp>0).sort((a,b)=>dist(h,a)-dist(h,b))[0]
    if(near){
      selectTarget(g,near.id)
      if(g.policy===0 && target(g))g.cast={id:0,targetId:near.id}
    }
  }
  const selected=manual && !g.cast && g.targetId!=null && g.enemies.find(e=>e.id===g.targetId)
  const cast = manual && (g.cast || (basicInRange(g,selected) ? {id:0,targetId:selected.id} : null))
  let warning = incoming(g)
  const intent = !manual && g.enemies.length ? focus(g, g.enemies) : null
  const row = intent ? nextRow(g, intent) : null
  const castRow = (id) => {
    queueAction(g,id)
    if (row?.action === sequenceAction(id) && row.ready) advanceRow(g, row)
  }
  if (g.deep && !manual && !warning && g.enemies.length) {
    const foe = intent
    const id = [1, 2].find(
      (i) => known(g, i) && !g.cds[i] && permits(g, i, true, null) && avoidCast(g, i, foe),
    )
    if (id) {
      const p = ground(g).find(
        (p) => p.kind === (id === 1 ? 'oil' : 'water') && !p.spent && !p.t && covers(p, h),
      )
      if (p) warning = { wind: { ...p, t: 0.2, max: 0.65 } }
    }
  }
  const use = (id, test, aim, count) =>
    known(g, id) &&
    (!g.cds[id] || (canAdvance(g, id) && (manual || h.hp > h.max * 0.65))) &&
    (manual
      ? cast?.id === id
      : !(warning?.wind?.surface && (id === 1 || id === 2)) &&
        allowStep(g, row, id, permits(g, id, test, warning, aim, count)) &&
        !(
          id === 1 &&
          has(g, 'undertow') &&
          g.enemies.length === 1 &&
          (g.enemies[0].wind?.from || g.enemies[0].motion)
        ))
  if (manual && (cast?.id !== 0 || !target(g))) g.cast = null
  if (
    g.contract?.id !== 1 &&
    !(g.contract?.expedition?.danger >= 2) &&
    g.enemies.length &&
    potionsAllowed(g) &&
    h.hp / h.max <= g.threshold / 100 &&
    g.kit > 0 &&
    !g.potCD
  ) {
    g.kit--
    if (g.deep?.inscription?.start != null) g.deep.inscription.usedPotion = true
    g.potCD = 5.5
    heal(g, h.max * 0.44, true, "Potion")
    log(g, 'potion', 'Used a potion · ' + g.kit + ' left', '#ffbfb3')
  }
  if (use(3, h.hp < h.max * 0.72)) {
    const cleanse = has(g, 'dawn')
    if (cleanse) {
      proc(g,'Dawn',1,'s immunity')
      h.slow = 0
      g.immunity = 1
    }
    heal(
      g,
      h.max *
        ((path(g, 3, 0) ? (mage ? 0.26 : 0.36) : mage ? 0.12 : 0.22) + 0.03 * t[3].rank) *
        (cleanse ? 0.8 : 1) * (supportArt(g)==='well' ? .8 : 1) * (powerOn(g,'windlass')?2/3:1), true, schools(g)[3].name,
    )
    if (mage) g.regen = 4
    if (perk(g, 3, 0, 0)) {
      barrier(g,schools(g)[3].name,max(g.ward, round(h.max * (mage ? 0.16 : 0.22))))
      g.wardTime = max(6, g.wardTime)
    }
    if (perk(g, 3, 0, 1)) g.haste = 4
    if (path(g, 3, 1) && t[3].leaf !== -1) g.regen = 4
    if (g.archetype === 'ranger') h.stepCD = 0
    if(powerOn(g,'windlass')){ g.cds[0]=0;g.haste=max(2,g.haste);proc(g,relics.windlass[0],g.haste,'s haste') }
    if (g.archetype === 'reaver'){
      const n=min(4,g.enemies.filter(e=>dist(h,e)<5&&stacks(e,'bleed')).length)
      if(powerOn(g,'marrow'))relicWard(g,.06*n,5)
      else heal(g,h.max*.04*n, true, "Feast")
    }
    if (etched(g, 4)) {
      fireZone(g, h)
      g.haste = max(2, g.haste)
    }
    supportRune(g, 3)
    castRow(3)
    beginTimer(g,3,schools(g)[3].name,cooldown(g,3))
  }
  if (
    use(
      4,
      g.enemies.some((e) => dist(e, h) < 3.4),
    )
  ) {
    g.ward = round(
      h.max *
        ((path(g, 4, 0) ? (mage ? 0.33 : 0.32) : mage ? 0.2 : 0.18) +
          t[4].rank * 0.025 +
          (has(g, 'silk') ? 0.12 : 0)),
    )
    g.ward = Math.round(g.ward * (1 + s.warding / 100))
    if (supportArt(g)==='winter') {
      g.ward=round(g.ward*.75)
      fx(g,h,'burst',.52,{r:5,color:'#97e2ff',element:'frost'})
      for(const e of g.enemies) if(dist(h,e)<5 && (h.side||clear(field(g),h,e))) applyMark(g,e,'chill')
    }
    if (has(g, 'anvil')) {
      proc(g,relics.anvil[0],.85,'s stun')
      fx(g, h, 'burst', 0.6, { r: 3.6, color: '#7adfff' })
      for (const e of [...g.enemies])
        if (dist(h, e) < 3.6) {
          if (!e.elite && !e.boss) {
            e.wind = null
            e.stun = 0.85
          }
          strike(g, e, 0.9, '#7adfff', 'frost', true, null, "Anvil of Dawn", true)
        }
    }
    g.wardTime = (mage ? 5 : perk(g, 4, 0, 0) ? 10 : 6) - (has(g, 'thaw') ? 1 : 0)
    // Passive shields can refresh the shared barrier, but not the spell's effects.
    g.wardCast = g.wardTime
    h.rampartArmed=powerOn(g,'rampart')
    if (['ranger', 'reaver'].includes(g.archetype))
      for (const e of g.enemies) if (dist(h, e) < 4) applyMark(g, e, mage ? 'venom' : 'bleed', 2)
    if(powerOn(g,'dirge'))shorten(g,3,min(4,g.enemies.filter(e=>dist(h,e)<4&&stacks(e,'bleed')).length),'Dirge Mantle',true)
    if(powerOn(g,'hedgerow')){
      g.ward=round(g.ward*.8)
      for(const e of g.enemies)if(!e.elite&&!e.boss&&dist(h,e)<4&&clear(field(g),h,e))shove(g,e,h,false,3.8)
    }
    if (etched(g, 1))
      for (const u of g.enemies)
        if (dist(h, u) < 5) {
          applyMark(g, u, 'venom')
          applyMark(g, u, 'chill')
        }
    if(debugging)trace(g,'shield',schools(g)[4].name,g.ward,'shield')
    supportRune(g, 4)
    castRow(4)
    beginTimer(g,4,schools(g)[4].name,cooldown(g,4))
    fx(g, h, 'burst', 0.59, { r: 3.4, color: '#7edfff' })
    if (path(g, 4, 1))
      for (const u of [...g.enemies])
        if (dist(u, h) < 3.4) {
          u.slow = 3
          if (perk(g, 4, 1, 0)) {
            if (mage) {
              if(u.wind && u.bossKey)interruptCast(g,u)
              else u.wind = null
              u.stun = 1.5
              u.special = 3
            } else strike(g, u, 1.65, '#7edfff', 'frost', false, null, schools(g)[4].name)
          }
        }
  }
  if (!g.enemies.length) return
  let enemies = g.enemies.slice().sort((x, y) => dist(h, x) - dist(h, y)),
    foe = focus(g, enemies)
  if (!manual) aimCue(g, foe)
  if (manual && cast?.targetId != null) {
    foe = enemies.find((e) => e.id === cast.targetId)
    if (!foe || !known(g, cast.id)) {
      g.cast = null
      return
    }
  }
  if (!foe) return
  // Trail fights block quest progress. An Auto hero clears the attackers
  // before resuming a long order, even if a ranged attacker kites past it.
  const post = g.policy === CLICK && (!g.trip || manual) && nav(g).order
  if (post && nav(g).pin && (!manual || cast?.id !== 0)) {
    march(g, dt)
    if (!manual || !cast) return
  }
  if (manual && !cast) return
  if (!manual && post && dist(h, post) > guardRadius + 0.35) {
    approach(g, h, post, 4.8 * dt)
    return
  }
  const hazard = (warning?.wind?.surface || a !== 0 || warning?.wind.type === 'Charged water') && warning
  const lane = a!==0 && hazard && escapeLane(g,foe,hazard.wind,post)
  const readyGroup = !manual && mage && !h.forceCD && g.level>=2 && g.enemies.length>1 &&
    [1,2].some(id=>{
      if(!known(g,id)||g.cds[id]||plan(g).rules[id]==='off')return false
      const aim=aimGroup(g,id,foe,plan(g),row)
      return coverage(g,id,aim)>=2 && use(id,true,aim)
    })
  if (
    !manual &&
    (maneuverStep(g, row, foe, post) ||
      thinkMovement(g, foe, warning, post, reserveMotion(g, 'force'), reserveMotion(g, 'step'), lane, readyGroup))
  ) {
    if (h.motion && !g.root) nav(g).path = []
    return
  }
  face(h, foe)
  const d = dist(h, foe),
    reach = s.reach + (mage ? 0 : (foe.size - 1) * 0.67)
  if (manual || plan(g).rules[0] !== 'off') readyPose(g, foe, d, reach, manual, cast)
  if (manual) {
    if (cast.id === 0 && d > reach + 0.11) {
      approach(g, h, foe, Math.min(d - reach, 4.4 * dt))
      nav(g).path = []
      return
    }
    g.cast = null
  } else if (lane) {
    move(g,h,lane.dx,lane.dz,min(lane.distance,(a===2?6.71:4.9)*dt))
  } else if (hazard && (!post || dist(h, post) < guardRadius)) {
    const loc = closest(h, hazard.wind)
    let dx = h.x - loc.x,
      dz = h.z - loc.z
    if (hazard.wind.inner && dist(h, loc) < (hazard.wind.inner + hazard.wind.r) / 2) {
      dx = -dx
      dz = -dz
    }
    if (hazard.wind.from && Math.hypot(dx, dz) < 0.14) {
      dx = hazard.wind.z - hazard.wind.from.z
      dz = hazard.wind.from.x - hazard.wind.x
    }
    if ((hazard.wind.surface || hazard.wind.type === 'Charged water') && Math.hypot(dx, dz) < 0.1) dx = -1
    if (Math.hypot(dx, dz) < 0.1) {
      dx = h.x - hazard.x
      dz = h.z - hazard.z
    }
    if (absWall(g, h, dx, dz)) {
      dx = Math.sign(h.x - foe.x) || 1
      dz = -Math.sign(dz)
      if (!dx && !dz) dx = 1
    }
    move(g, h, dx, dz, (a === 2 ? 6.71 : 4.9) * dt)
  } else if (spacing(g, foe, post, move, dt)) {
    // Keep attacking while stepping out of reach.
  } else if (
    (!post || dist(h, post) < guardRadius) &&
    a === 2 &&
    g.cds[0] > 0.58 &&
    dist(h, enemies[0]) < 2.42
  ) {
    let dx = h.x - foe.x,
      dz = h.z - foe.z
    if (absWall(g, h, dx, dz)) {
      dx = Math.sign(h.x - foe.x) || 1
      dz = -Math.sign(dz)
    }
    move(g, h, dx, dz, 5.35 * dt)
  } else if (
    !warning &&
    kit(g).moveWhen !== 'hold' &&
    reposition(g, foe, reach, post, dt, plan(g).footwork)
  ) {
    // Walking between attacks doesn't spend a movement skill.
  } else if (
    d > reach &&
    (!post || dist(foe, post) <= guardRadius + reach || dist(h, post) < guardRadius - 0.1)
  ) {
    const stride = min(d - reach + 0.015, (a === 2 ? 5.35 : a === 0 ? 4.1 : 3.45) * dt)
    if ((a === 0 && !g.deep) || !skirt(g, foe, stride, post)) approach(g, h, foe, stride)
  } else if (!manual && g.level >= 2 && g.cds[0] > 0.22 && h.anim <= 0.17 && kit(g).moveWhen !== 'hold')
    strafe(g, h, foe, dt, reach, post, true)
  // Arm counters before direct hits, and set up marks before spending them.
  // A committed extra cast owns this tick. Movement and dodges still run first.
  for(const id of [7,5,6]){
    if(!known(g,id)||g.cds[id]||manual&&cast?.id!==id)continue
    if(id===5&&g.archetype==='reaver'&&h.hp<=costOf(g))continue
    const list=aimList(g,id,foe)
    if(!list.length||!use(id,instinct(g,id,foe,list),foe,list.length))continue
    castRow(id)
    spendCast(g,id)
    h.anim=Math.max(h.anim||0,.25)
    castExtra(g,id,list,extraHooks)
    return
  }
  if (use(0, true, foe) && d <= reach + 0.11) {
    castRow(0)
    h.anim = 0.37
    h.windup = 0
    h.stroke = (h.stroke || 0) + 1
    beginTimer(g,0,schools(g)[0].name,s.interval / (g.haste > 0 ? 2 : 1))
    if (mage)
      fx(g, h, g.archetype === 'ranger' ? 'arrow' : 'bolt', 0.19, {
        tx: foe.x,
        tz: foe.z,
        weapon: g.gear[0]?.weapon,
      })
    else
      fx(g, h, 'swing', 0.32, {
        angle: h.facing,
        weapon: g.gear[0]?.weapon,
        style: impactStyle(g.gear[0]?.weapon),
        hand: h.stroke % 2 ? 1 : -1,
        reach: s.reach,
        tint: g.gear[0].weapon === 'maul' ? '#ffa564' : g.gear[0].weapon === 'gale' ? '#83ffea' : '#fff6c1',
      })
    g.swings = (g.swings || 0) + 1
    if (has(g, 'venomheart') && g.swings % 3 === 0) {
      for (const e of g.enemies) if (dist(foe, e) < 3.5) gearMark(g,e,'venom','Addercoil')
      fx(g, foe, 'burst', 0.5, { r: 3.5, color: '#b3ee82' })
    }
    if (has(g, 'ferry') && g.strides >= 4 && !g.bootsCD) {
      if (g.ward < round(h.max * 0.08)) {
        barrier(g,relics.ferry[0],round(h.max * 0.08),true)
        g.wardTime = 3
        g.wardCast = 0
      }
      g.strides = 0
      g.bootsCD = 8
    }
    g.combo = g.lastEnemy === foe.id ? (g.combo || 0) + 1 : 1
    g.lastEnemy = foe.id
    if (has(g, 'bell') && g.combo >= 3 && !g.bellCD) {
      heal(g, h.max * 0.04, true, relics.bell[0], true)
      g.bellCD = 3
      g.combo = 0
    }
    if (mage) {
      const pulse = g.swings % 3 === 0
      if(debugging && has(g,'mist'))proc(g,relics.mist[0],.02,'max HP fraction')
      if (has(g, 'mist') || (pulse && perk(g, 0, 1, 0)))
        heal(g, h.max * ((has(g, 'mist') ? 0.02 : 0) + (pulse && perk(g, 0, 1, 0) ? 0.06 : 0)), true, has(g,'mist')?'Rainstep + basic attack':schools(g)[0].name)
      const split=powerOn(g,'swiftwing')
      const long=powerOn(g,'farpine')&&d>=4
      const star=pulse&&powerOn(g,'astral')
      skillHit(g, foe, (pulse&&!star?1.35:1)*(split?.85:long?1.5:1))
      if(star){
        gearMark(g,foe,'void','Evenstar')
        for(const i of [1,2])shorten(g,i,1,'Evenstar',true)
        fx(g,foe,'burst',.38,{r:1.15,color:'#d89bff'})
      }
      if(pulse&&powerOn(g,'quill'))gearMark(g,foe,'venom','Bitter Quills',2)
      if(pulse&&powerOn(g,'recoil')&&foe.hp>0){
        gearMark(g,foe,'chill','Recoil')
        if(!foe.elite&&!foe.boss&&d<4)shove(g,foe,h,false,3.6)
      }
      const other = enemies.find((e) => e !== foe && dist(h, e) <= 8)
      if (g.archetype === 'ranger') {
        if (pulse && perk(g, 0, 1, 0)) {
          heal(g, h.max * 0.02, true, "Briar shot")
          h.slow = 0
        }
        const full = perk(g, 0, 0, 0),
          dx = (foe.x - h.x) / (d || 1),
          dz = (foe.z - h.z) / (d || 1)
        const line = enemies.filter(
          (u) =>
            u !== foe &&
            u.hp > 0 &&
            dist(h, u) < s.reach + 2 &&
            (u.x - h.x) * dx + (u.z - h.z) * dz > d - 0.25 &&
            Math.abs((u.x - h.x) * dz - (u.z - h.z) * dx) < 1.55,
        )
        const victims=split?enemies.filter(u=>u!==foe&&u.hp>0&&dist(h,u)<=s.reach&&clear(field(g),h,u)).sort((a,b)=>dist(a,foe)-dist(b,foe)).slice(0,full?3:2):line.slice(0,full?3:1)
        for (const u of victims) {
          fx(g, split?h:foe, 'arrow', 0.28, { tx: u.x, tz: u.z })
          strike(g, u, split?.45:full ? 0.7 : 0.55, '#b9fab3', null, true, null, split?'Swiftwing':'Briar shot')
          if(powerOn(g,'quill'))gearMark(g,u,'venom','Bitter Quills')
        }
      } else if (pulse && perk(g, 0, 0, 0) && other) {
        fx(g, foe, 'bolt', 0.35, { tx: other.x, tz: other.z })
        skillHit(g, other, 1)
      }
    } else {
      const charged=powerOn(g,'rampart')&&h.rampartCharge===g.gear[1].id
      delete h.rampartCharge
      skillHit(g,foe,(perk(g,0,0,0)&&g.swings%3===0?1.85:1)*(powerOn(g,'harrow')?.85:1))
      if(charged&&foe.hp>0){
        fx(g,foe,'burst',.43,{r:1.65,color:'#8edaff'})
        strike(g,foe,.9,'#8edaff','frost',true, null, "Rampart", true)
        applyMark(g,foe,'chill')
      }
    }
    if(g.swings%3===0 && mainArt(g)==='relay' && applyMark(g,foe,'void'))
      fx(g,foe,'burst',.3,{r:1.15,color:'#c2a2ff'})
    if (g.swings % 3 === 0 || g.swings % 5 === 0) pulseGear(g, foe)
  }
  if (!g.enemies.length) return
  if (foe.hp <= 0) foe = focus(g, g.enemies)
  // In free Auto, give the single-target primer one frame to land before
  // spending fire. Explicit timing, sequences, and party orders take priority.
  const prepare = !manual && !row && !g.root && foe && dist(h,foe)<=9 &&
    mainArt(g)==='lance' && plan(g).rules[1]==='normal' && plan(g).rules[2]==='normal' &&
    !stacks(foe,'venom') && known(g,1) && !g.cds[1] && use(2,true,foe)
  if (mage) {
    const aim = (id, target) => !known(g,id) || (g.cds[id] && !canAdvance(g,id))
      ? target : aimGroup(g,id,target,plan(g),row)
    const center=aim(1,foe)
    if (!prepare && !(row?.action === 1 && center.motion) && dist(h, center) <= 9 && use(1, true, center)) {
      castRow(1)
      aimCue(g, center, center !== foe)
      fireCast(g, center)
    }
    const first = aim(2,foe.hp > 0 ? foe : focus(g, g.enemies))
    if (first && use(2, true, first)) {
      if (dist(h, first) > 9) return
      const norm = dist(h, first) || 1,
        dx = (first.x - h.x) / norm,
        dz = (first.z - h.z) / norm
      const art=mainArt(g)
      const shaped=art==='scatter'||art==='lance'
      if (!shaped) fx(g, h, 'bolt', 0.5, { tx: h.x + dx * 9, tz: h.z + dz * 9 })
      castRow(2)
      spendCast(g, 2)
      aimCue(g, first, first !== foe)
      rememberSpell(g, 2, first)
      const hit = []
      let recoverTrap=false
      const width = boltWidth(g)
      if (!shaped) prime(g, 'storm', { x: h.x + dx * 9, z: h.z + dz * 9 }, width, h)
      if (!shaped && atFord(g) && inside(pool, { from: h, x: h.x + dx * 9, z: h.z + dz * 9, r: pool.r }))
        chargeWater(g)
      for (const u of shaped ? castStormShape(g,first,art) : [...g.enemies]) {
        if(u.hp<=0) continue
        if (!shaped && u !== first && !inLane(h,dx,dz,width,u)) continue
        hit.push(u)
        if(powerOn(g,'sparkpin')&&stacks(u,'venom'))recoverTrap=true
        if (perk(g, 2, 0, 0)) u.slow = 2
        if (perk(g, 2, 0, 1)) heal(g, h.max * 0.03, true, schools(g)[2].name)
        const bonus = u.elite || u.boss ? (has(g, 'lens') ? 1.4 : 1) * (perk(g, 2, 1, 1) ? 1.75 : 1) : 1
        skillHit(
          g,
          u,
          stormScale(g,art,u===first) * (1.45 + 0.18 * t[2].rank) * (u === first && path(g, 2, 1) ? 1.5 : 1) * bonus,
          '#aaf5ff',
          'storm',
        )
      }
      if(recoverTrap||powerOn(g,'refraction'))shorten(g,1,recoverTrap?2:1,recoverTrap?'Storm Shuttle':'Prism Cuffs',true)
      arc(g, first, hit)
      finishSpell(g)
    }
    return
  }
  if (
    !prepare && (!row?.ready || row.action !== 1 || (!foe.motion && dist(foe, h) < (path(g, 1, 1) ? 4.8 : 3.2))) &&
    use(
      1,
      g.enemies.some((e) => dist(e, h) < 2.7),
      foe,
    )
  ) {
    castRow(1)
    fireCast(g, h)
  }
  if (foe.hp <= 0) foe = focus(g, g.enemies)
  const art=mainArt(g)
  const shaped=art==='scatter'||art==='lance'
  if(foe && shaped && !g.cds[2]) foe=aimGroup(g,2,foe,plan(g),row)
  if (foe && use(2, g.enemies.length, foe)) {
    castRow(2)
    spendCast(g, 2)
    rememberSpell(g, 2, foe)
    const glass = has(g, 'glass'),
      hit = []
    let src = h,
      first = null,
      idx = 0
    const chain=shaped ? castStormShape(g,foe,art) :
      [...g.enemies].sort((x, y) => (x === foe ? -1 : y === foe ? 1 : dist(x, h) - dist(y, h)))
      .slice(0, (path(g, 2, 0) ? 5 : 3) - (glass ? 1 : 0))
    for (const u of chain) {
      if (u.hp <= 0) continue
      if(!shaped) prime(g, 'storm', u, 0.15, src)
      if (inPool(g, u) || inPool(g, h)) chargeWater(g)
      first = first || u
      hit.push(u)
      if(!shaped) fx(g, src, 'bolt', 0.42, { tx: u.x, tz: u.z })
      src = u
      skillHit(
        g,
        u,
        stormScale(g,art,u===foe) * (idx === 0 && glass ? 1.35 : 1) *
          (1.15 + t[2].rank * 0.18 + (perk(g, 2, 0, 0) ? (art==='lance' ? (stacks(u,'bleed') ? .35 : 0) : idx * .35) : 0)) *
          (perk(g, 2, 1, 1) && (u.boss || u.elite) ? 2 : 1),
        '#96efff',
        'storm',
      )
      if (perk(g, 2, 0, 1)) heal(g, h.max * 0.03, true, schools(g)[2].name)
      idx++
    }
    if (has(g, 'stormcaller') && hit.length >= 2) {
      const bounce = hit.find((e) => e.hp > 0 && e !== src)
      if (bounce) {
        fx(g, src, 'bolt', 0.51, { tx: bounce.x, tz: bounce.z })
        strike(g, bounce, 0.8, '#8aeeff', 'storm', false, null, relics.stormcaller[0],true)
      }
    }
    if (first && path(g, 2, 1))
      strike(g, first, perk(g, 2, 1, 1) && (first.boss || first.elite) ? 2 : 1, '#88e6fc', 'storm', false, null, schools(g)[2].branches[1][0])
    arc(g, src, hit)
    finishSpell(g)
  }
}
function castStormShape(g,aim,art) {
  const targets=stormTargets(g,aim,art)
  const spread=art==='scatter'
  const r=spread?burstRange(g):.15
  fx(g,g.hero,'bolt',.34,{tx:aim.x,tz:aim.z,tint:spread?'#a4dfff':'#b1f092'})
  fx(g,aim,'burst',.44,{r:spread?r:1.25,color:spread?'#86cbfa':'#b1f092',element:'storm'})
  prime(g,'storm',aim,r)
  if(atFord(g) && dist(aim,pool)<pool.r+r) chargeWater(g)
  return targets
}
function chargeWater(g) {
  const core = g.root || g
  if (core.poolTime > 0) return
  core.poolTime = 2
  core.shock = 0.5
  for (const e of g.enemies) if (e.role === 'lantern' && inPool(g, e)) e.stun = 2
  tether(g)
  fx(g, pool, 'burst', 0.5, { r: pool.r, color: '#83fbff' })
}
function effects(g, dt) {
  fightClock(g, dt)
  stepRuptures(g, dt)
  if (g.pactCD > 0) g.pactCD = max(0, g.pactCD - dt)
  if (g.undertow && (g.undertow.t -= dt) <= 0.00001) {
    const cast = g.undertow
    g.undertow = null
    fireImpact(g, cast)
  }
  for (const e of [...g.enemies]) {
    if (!g.root) {
      if (e.chill > 0) e.chill = max(0, e.chill - dt)
      if (e.debt && !e.chill) thaw(g, e)
      if (e.hp <= 0) continue
      if (e.seal && (e.seal.time -= dt) <= 0.00001) {
        const who = g
        delete e.seal
        trigger(who, e, 'rift', 0.55, true)
      }
    }
    if (g.root || e.hp <= 0 || (!e.bleeds && !e.venoms)) continue
    const overlap = fever(e)
    for (const owner of party(g))
      for (const key of ['bleed', 'venom']) {
        const list = (key === 'bleed' ? e.bleeds : e.venoms)?.[markOwner(owner)]
        if (!list?.length) continue
        const hits = pulses(list, dt)
        if (hits) {
          if (
            overlap &&
            owner.hero.hp > 0 &&
            branchFor(owner, 'fever') === 2 &&
            !(owner.hero.harvestAt > g.seconds + 0.00001)
          ) {
            owner.hero.harvestAt = g.seconds + 1
            heal(owner, owner.hero.max * 0.02, true, "Harvest")
          }
          strike(owner, e, pulsePower(owner, key, overlap) * hits, marks[key].color, key, true, null, key)
        }
      }
  }
  for (const key of ['burning', 'emberTrail']) {
    const patch = g[key]
    if (!patch) continue
    patch.t -= dt
    patch.pulse -= dt
    if (patch.pulse <= 0.00001) {
      patch.pulse += 0.5
      prime(g, 'fire', patch, patch.r)
      for (const e of [...g.enemies]) if (dist(e, patch) < patch.r) strike(g, e, 0.25, '#ff8139', 'fire', false, null, key)
    }
    if (patch.t <= 0.00001) g[key] = null
  }
  if (!g.root && g.poolTime > 0) {
    g.poolTime = Math.max(0, g.poolTime - dt)
    g.shock -= dt
    if (g.shock <= 0.00001) {
      g.shock += 0.5
      for (const e of [...g.enemies]) if (inPool(g, e)) strike(g, e, 0.32, '#a3fcff', 'storm', false, null, "Charged water")
      for (const member of [g])
        if (member?.hero.hp > 0 && inPool(g, member.hero) && g.enemies.length)
          hurt(member, g.enemies[0], member.hero.max * 0.04, 'storm')
    }
  }
  g.haste = max(0, g.haste - dt)
  if (g.wardCast === true) g.wardCast = g.wardTime
  g.wardTime = max(0, g.wardTime - dt)
  if (!g.wardTime) {
    if(debugging && g.ward)trace(g,'shield','Expired',0,'shield')
    g.ward=0
  }
  if (g.wardCast) g.wardCast = g.ward ? max(0, g.wardCast - dt) : 0
  if (g.echo > 0 && (g.echo -= dt) <= 0) {
    if (has(g, 'embers')) fireZone(g, g.hero)
    const point = g.echoAt || g.hero
    g.echoAt = null
    fx(g, point, 'burst', 0.5, { r: 4.8, color: '#ffb13a' })
    for (const e of [...g.enemies]) if (dist(e, point) < 4.8) strike(g, e, 0.8, '#ffc067', 'fire', false, null, schools(g)[1].branches[1][3][0])
  }
  if (g.regen > 0) {
    const prev = g.regen
    g.regen = max(0, g.regen - dt)
    if (Math.ceil(prev) !== Math.ceil(g.regen)) {
      if (isMage(g)) heal(g, g.hero.max * 0.04, true, schools(g)[3].name)
      if (perk(g, 3, 1, 0)) heal(g, g.hero.max * 0.03, true, "Regeneration")
      else if (perk(g, 3, 1, 1))
        for (const e of [...g.enemies]) if (dist(e, g.hero) < 3) strike(g, e, 0.52, '#c4f467', false, null, "Briar skin")
    }
  }
  if (g.root) return
  for (const e of [...g.enemies]) {
    if (e.reflect) {
      strike(g, e, e.reflect, '#ffefb1', 'frost', false, null, "Reflection")
      e.reflect = 0
    }
    if (e.burn > 0) {
      const old = e.burn
      e.burn = max(0, e.burn - dt)
      if (Math.ceil(old) !== Math.ceil(e.burn)) strike(g, e, 0.3, '#ff9e38', 'fire', false, null, "Burn")
    }
  }
}
function absWall(g, h, dx, dz) {
  return !h.side && !field(g).free(h.x + dx * 0.6, h.z + dz * 0.6)
}
function landAttack(team, e, m, footprint) {
  const w = m.wind
  smash(team, footprint, 0, footprint)
  for (const member of party(team)) {
    if (member.hero.hp <= 0 || m.hit.includes(member.heroName) || !canHit(member, e, footprint)) continue
    m.hit.push(member.heroName)
    if (w.signature) {
      if(member.ward>0)w.warded=true
      const old = member.hero.hp
      hurt(
        member,
        e,
        e.dmg * w.power * bossImpact(member, e, w),
        w.school,
        Math.ceil(member.hero.max * 0.72),
      )
      if (!member.immunity) {
        if (w.effect === 'slow') member.hero.slow = max(member.hero.slow || 0, 2.4)
        if (w.effect === 'lock') member.hero.stepCD = (member.hero.stepCD || 0) + 2
        if (w.effect === 'tax') member.hero.forceCD = (member.hero.forceCD || 0) + 3
        if (w.effect === 'strip') {
          barrier(member,"Dispel",Math.floor(member.ward * 0.35))
          if (!member.ward) member.wardCast = 0
        }
        if (w.effect === 'drain' && canFeed(e) && old > member.hero.hp && e.hp > 0) {
          const restored = min(e.max - e.hp, round((old - member.hero.hp) * 0.8), Math.ceil(0.06 * e.max))
          e.hp += restored
          if(debugging)trace(team,'heal','Drain',restored,'HP',{actor:'enemy',enemy:e.id})
          if (restored) floatNumber(team, e, '+' + restored, 'heal')
        }
      }
    } else hurt(member, e, e.dmg * (w.power ?? 2.3))
    if (displaceHero(member, e, w) && member === team) nav(team).path = []
    if ((w.from || e.enraged) && !member.immunity) member.hero.slow = w.snare ? 4 : 2.5
  }
  if ((!w.from || m.t>=m.duration) && resolveCounter(team,e,m)) {
    floatNumber(team,e,'Exposed','linked')
    fx(team,e,'burst',.33,{r:1.28,color:'#91ffce'})
  }
  if (!w.from || dist(e, w) < 0.15)
    fx(team, w, 'slam', 0.53, {
      r: w.r,
      color: w.inner ? '#c27fff' : w.move ? affixes[w.move].tint : '#ff6035',
    })
}
function stepEnemy(g, e, dt) {
  const h = g.hero
  const gateAttack = e.kind === 'warden' || e.captain || e.chillGate
  const attackLimit = round(h.max * (e.chillGate ? 0.44 : 0.48))
  e.slow = max(0, (e.slow || 0) - dt)
  e.cd = max(0, e.cd - dt * (e.slow || e.chill > 0 ? 0.45 : 1))
  if (e.stun > 0) e.stun = Math.max(0, e.stun - dt)
  e.rooted = Math.max(0, (e.rooted || 0) - dt)
  e.bulwark = Math.max(0, (e.bulwark || 0) - dt)
  if(e.openingGuard>0){
    e.openingGuard=Math.max(0,e.openingGuard-dt)
    if(!e.openingGuard) {
      floatNumber(g,e,'Guard down','linked')
      fx(g,e,'burst',.38,{r:1.8,color:'#ffdb90'})
    }
  }
  if (e.motion || e.stun > 0) return
  if(!e.marshal && e.volley!=null)e.volley-=dt*(e.chill>0 || e.slow ? .78 : 1)
  if (e.bossKey) {
    const phase = shiftPhase(e)
    if (phase) {
      fx(g, e, 'burst', 0.85, { r: 3.25, color: '#ffcb61' })
      floatNumber(g, e, phase.name, 'phase')
      log(g, 'attack', e.title + ' · ' + phase.name + ' · ' + bosses[e.bossKey].tip, '#ffd685')
    }
  } else patterns(g, e, h, dt, log)
  if (e.chillGate) raiseGuard(g, e, log)
  if (!e.march && e.kind === 'warden' && g.area === 2 && e.hp <= e.max * 0.5 && !e.enraged) {
    e.enraged = true
    e.special = 0
    e.speed *= 1.28
    fx(g, e, 'burst', 0.65, { r: 3, color: '#ff9553' })
    log(g.root || g, 'attack', enemyName(g, e) + ' · Roots awaken!')
  }
  e.special -= dt
  if (e.wind) {
    const team = g.root || g
    for (const member of party(team)) {
      if (!has(member, 'ashwalk') || member.hero.hp <= 0) continue
      const id = markOwner(member)
      if (inside(member.hero, e.wind)) {
        e.wind.footprints ??= {}
        e.wind.footprints[id] ??= { x: member.hero.x, z: member.hero.z }
      } else if (e.wind.footprints?.[id] && e.wind.t <= dt) {
        proc(member,relics.ashwalk[0],2,'s')
        member.emberTrail = { ...e.wind.footprints[id], t: 2, r: 2.75, pulse: 0.5 }
        fx(member, member.emberTrail, 'burst', 0.52, { r: 2.75, color: '#ff9c53' })
      }
    }
    e.wind.t -= dt
    if (e.wind.t <= 0) {
      if(debugging)trace(g,'cast',e.wind.signature || e.kind || 'Enemy',e.wind.power??1,'power multiplier',{actor:'enemy',enemy:e.id})
      const team = g.root || g
      if (e.wind.signature) {
        const w = e.wind
        expeditionFollowUp(team,e,h)
        // The live pipes amplify each uninterrupted hymn. Silence the
        // chorus or interrupt the channel to keep it from building.
        if (team.deep?.tale===1 && w.signature==='choir' && canFeed(e) &&
            team.enemies.some(u=>u !== e && u.hp>0 && u.pack===e.pack)) {
          e.verses = min(6,(e.verses||0)+1)
          floatNumber(team,e,'Hymn ×'+e.verses,'crit')
        }
        if (w.effect === 'heal' && canFeed(e)) {
          const gain = Math.min(e.max - e.hp, round(e.max * 0.075))
          e.hp += gain
          if(debugging)trace(team,'heal',w.signature,gain,'HP',{actor:'enemy',enemy:e.id})
          if (gain > 0) floatNumber(team, e, '+' + gain, 'heal')
        }
        if (w.effect === 'ignite' || w.effect === 'shock') prime(team, w.school, w, w.r, w.from, true)
        if (!releaseMove(g, e, w)) landAttack(team, e, { wind: w, hit: [] }, w)
      } else if (e.wind.hatch) {
        hatch(team, e, fx)
      } else if (e.wind.mend != null) {
        const friend = team.enemies.find((u) => u.id === e.wind.mend)
        if (friend && dist(friend, e) < 8) {
          const before=friend.hp
          friend.hp = min(friend.max, friend.hp + Math.ceil(friend.max * 0.19))
          if(debugging)trace(team,'heal','Mend',friend.hp-before,'HP',{actor:'enemy',enemy:e.id,target:friend.id})
          fx(g, e, 'bolt', 0.45, { tx: friend.x, tz: friend.z, tint: '#92ffb7' })
          fx(g, friend, 'burst', 0.43, { r: 1.5, color: '#72ffb4' })
        }
      } else if (e.wind.snare) {
        for (const member of party(team))
          if (inside(member.hero, e.wind)) {
            member.hero.slow = 2.4
            hurt(member, e, e.dmg * 0.75, 'frost')
          }
      } else if (e.wind.element) {
        fx(g, e, 'bolt', 0.4, {
          tx: e.wind.x,
          tz: e.wind.z,
          tint: e.wind.element === 'storm' ? '#73efff' : '#ff913b',
        })
        prime(g, e.wind.element, e.wind, 0.15, null, true)
      } else if (!releaseMove(g, e, e.wind)) landAttack(team, e, { wind: e.wind, hit: [] }, e.wind)
      if (!e.march && e.kind === 'warden' && g.area === 5) {
        for (let k = 0; k < 2; k++) fx(g, e, 'burst', 0.54 + k * 0.25, { r: 3.66, color: '#ffd053' })
        if (dist(h, e) < 3.66) hurt(g, e, e.dmg * 0.8)
      }
      if (e.wind.repeat) {
        e.wind = marchMove(e, h, true)
        markThreat(team,e)
        e.anim = 0.3
        return
      }
      e.anim = 0.37
      e.cd = gateAttack ? 0.48 : e.delve && e.bossKey ? .34 : e.volley!=null ? .82 : e.interval
      e.special = e.wind.rest ?? (e.march ? 2.1 : e.enraged ? 2.35 : e.affix ? 3.25 : e.boss ? 3.88 : 5.2)
      e.wind = null
    }
    return
  }
  if (g.deep && e.spark && primeEnemy(g, e)) return
  face(e, h)
  const d = dist(h, e)
  // A direct attack between casts requires line of sight. The escort
  // crossfire and longer-range volleys below use traveling projectiles.
  if(e.delve && e.bossKey && !e.breach && e.cd<=0 && e.special>0 && d<7 && clear(field(g),e,h)){
    // Interrupts and cover prevent the follow-up. Clearing the escorts
    // removes the coordinated strike for the rest of this fight.
    e.cd=e.interval
    e.anim=.37
    const supported=g.difficulty===HARD && (g.cycle||g.area>=2) &&
      g.enemies.some(u=>u!==e && u.pack===e.pack && u.hp>0 && !u.stun)
    if(d>e.range)fx(g,e,'bolt',.34,{tx:h.x,tz:h.z,evil:true})
    hurt(g,e,e.dmg*(supported ? 1.35 : d>e.range ? .92 : 1.18))
    return
  }
  // Ranged escorts assist one another. A stun, a wall or splitting up
  // the group prevents crossfire, as does taking out the shooter first.
  if(e.delve?.escort && e.cd<=0 && d>e.range && d<7 && clear(field(g),e,h) &&
     g.enemies.some(u=>u!==e && u.pack===e.pack && !u.bossKey && !u.stun && u.hp>0 && dist(e,u)<5)){
    e.cd=e.interval
    e.anim=.37
    shoot(g.root||g,e,h)
    return
  }
  if(!e.marshal && e.volley!=null && e.volley<=0 && d>e.range+.6 && d<9 && e.special>.6 && !e.breach && clear(field(g),e,h)){
    shoot(g.root||g,e,h)
    e.volley=3.6
    e.anim=.32
    return
  }
  if (e.marshal && e.special <= 0 && d <= 8 && clear(field(g), e, h)) {
    e.wind=roadCast(e,h,g.root||g)
    if(e.wind.from) Object.assign(e.wind,sweep(g,e,e.wind))
  } else if (e.bossKey && e.special <= 0 && d <= 7.5 && clear(field(g), e, h)) {
    e.wind = bossCast(g, e, h, sweep)
  } else if (
    e.affix &&
    e.special <= 0 &&
    d <= (e.affix === 'push' && !e.secondBeat ? 3.1 : 7.2) &&
    (e.side || clear(field(g), e, h))
  ) {
    const opener=eliteWind(g,e,h)
    e.wind=captainStyle(g,e)?captainCast(g,e,h,sweep,opener):opener
  } else if (
    !e.march &&
    e.kind === 'warden' &&
    g.area === 8 &&
    e.special <= 0 &&
    d < 7.2 &&
    clear(field(g), e, h)
  ) {
    e.wind = { ...telegraph(e, h), move: 'blink', type: 'Astral blink', max: 1.12, t: 1.12 }
  } else if (e.march && e.special <= 0 && d <= 8) {
    if(counterSong(g,e)){
      fx(g,e,'burst',.9,{r:2,color:'#ffde89'})
      notice(g,'Nine voices','The singers stopped Eclipse.',2.4)
      return
    }
    e.wind = marchMove(e, h)
    if (e.wind.from) Object.assign(e.wind, sweep(g, e, e.wind))
  } else if ((e.role === 'burrow' || e.enraged) && e.special <= 0 && d <= 6.8) {
    e.wind = telegraph(e, h)
    if (e.wind.from) Object.assign(e.wind, sweep(g, e, e.wind))
  } else if (gateAttack && d > e.range && d <= 7.5 && e.cd <= 0 && clear(field(g), e, h)) {
    // A ranged build can bait a charge, but cannot kite an entire fight for free.
    e.cd = e.interval
    e.anim = 0.37
    fx(g, e, 'bolt', 0.35, { tx: h.x, tz: h.z, evil: true })
    hurt(g, e, e.dmg * (e.kind === 'warden' ? 2.25 : 1.9), undefined, attackLimit)
  } else if (e.styleAI === 'brood' && !e.hatched && d < 6.5 && clear(field(g), e, h)) {
    e.wind = { type: 'Hatching', hatch: true, x: e.x, z: e.z, r: 1.92, t: 0.78, max: 0.78 }
    fx(g, e, 'burst', 0.78, { r: 1.92, color: '#b9f68a' })
  } else if (skirmish(g, e, h, dt, d) || enemyFootwork(g, e, h, dt)) {
    // Keep sight of the target while creating space for the pack.
  } else if (d > e.range || (e.styleAI === 'quill' && !clear(field(g), e, h))) {
    if (!e.rooted) {
      const stride = e.speed * dt * (e.slow || e.chill > 0 ? 0.45 : 1)
      approach(g, e, h, min(d > e.range ? d - e.range + 0.02 : d, stride))
    }
  } else if (e.special <= 0 && !e.affix && !e.bossKey) {
    const delay = e.kind === 'warden' && g.area === 8 ? 0.99 : 1.42
    e.wind = captainStyle(g,e)?captainCast(g,e,h,sweep):{ ...telegraph(e, h), max: delay, t: delay }
  } else if (e.cd <= 0) {
    e.anim = 0.37
    e.cd = e.interval
    if (gateAttack) hurt(g, e, e.dmg * (e.kind === 'warden' ? 2.6 : 2.1), undefined, attackLimit)
    else if (e.styleAI === 'quill' && !e.role) shoot(g.root || g, e, h)
    else {
      hurt(g, e, e.dmg)
      if (e.kind === 'wisp') fx(g, e, 'bolt', 0.36, { tx: h.x, tz: h.z, evil: true })
      if (e.styleAI === 'skitter') {
        e.rebounding = true
        fx(g, e, 'burst', 0.32, { r: 0.82, color: '#ffc34e' })
      }
    }
  } else if (g.level >= 2 && !e.boss && e.anim < 0.14 && e.cd > 0.2)
    strafe(g, e, h, dt, e.range, null, false)
  if(e.wind && (e.bossKey||e.boss||e.marshal))markThreat(g.root||g,e)
}
function separate(g) {
  // Resolve bodies together, keeping player orders and committed casts fixed.
  // Additional passes fix contacts created by the first push in a tight group.
  const units = [...g.enemies, g.hero]
  const count = g.enemies.length
  for (let pass = 0; pass < 3; pass++) {
    let touched = false
    for (let i = 0; i < count; i++) {
      const a = units[i], fixed = a.motion || a.wind || a.rooted
      for (let j = i + 1; j < units.length; j++) {
        const b = units[j], hero = j >= count
        const pinned = hero || b.motion || b.wind || b.rooted
        if (fixed && pinned) continue
        // Never separate small enemies beyond their own or a short blade's reach.
        const limit = hero ? min(a.range - 0.04, 1.46 + (a.size - 1) * 0.67, (a.size + b.size) * 0.71)
          : (a.size + b.size) * 0.91
        const d = dist(a, b)
        if (d >= limit - 0.001) continue
        const phi = (i * 7 + j) * 2.4
        const dx = d ? b.x - a.x : Math.cos(phi), dz = d ? b.z - a.z : Math.sin(phi)
        // Split penetration by inverse mass. A committed attack or the
        // player's order stays put. Never push the hero off a guard pin.
        const push = min(0.42, limit - d)
        // Boss escorts need to keep their normal formation and melee access.
        // Only actual impacts should move that formation asymmetrically.
        const share = fixed ? 0 : pinned ? 1 : a.boss || b.boss ? 0.5 :
          clamp(enemyMass(b) / (enemyMass(a) + enemyMass(b)), 1 / 3, 2 / 3)
        if (!fixed) move(g, a, -dx, -dz, push * share)
        if (!pinned) move(g, b, dx, dz, push * (1 - share))
        touched = true
      }
    }
    if (!touched) break
  }
}
export function advance(g) {
  if (g.phase !== 'win' || visiting(g) || g.postgame) return false
  const next = nextChapter(g)
  if (!next) {
    if(g.cycle===1)for(const i of pendingPages(g))storePage(g,i)
    return false
  }
  reclaim(g, true)
  parkChapter(g,next)
  g.contractsOpen = true
  if (!g.cycle) {
    if(g.idle)g.idleMissed=g.quests.map((q,i)=>q==='unseen'?i:-1).filter(i=>i>=0)
    recordChapter(g)
    carryVoyage(g)
    g.firstJourney = { pip: pipSaved(g) }
    crossBank(g)
  }
  if (fenHome(g)) (g.shore ??= {}).fenHome = true
  g.cycle=next.cycle
  delete g.lastContract
  delete g.reprisal
  delete g.influence
  for (const v of Object.values(g.settlements)) {
    // Only the two seasonal town quests change with a new journey.
    v.jobs.splice(0, 2, 'available', 'available')
    delete v.contracts
  }
  delete g.missedIdle
  g.quests=Array(next.areas.length).fill('unseen')
  g.atlas = {}
  g.sleeping = {}
  delete g.approaching
  g.cleared = g.high = 0
  start(g, 0)
  log(g, 'attack', next.label, '#ffbc77')
}
// The ranger stays on the caravan road. Straying into the woods loses
// cover, and a ranger never tags a sleeping group or advances a clue.
function patrolAid(g, dt) {
  const id = patrolFor(g),
    h = g.hero
  const roadZ = route(h.x, g.area)
  if (!id || (!g.contract && Math.abs(h.z - roadZ) > 10)) {
    delete g.ranger
    return
  }
  const dir = direction(g.area)
  const x = h.x - 2.65 * dir
  const goal = { x, z: g.contract ? h.z + 1.4 : route(x, g.area) - 1.02 }
  const m = field(g)
  let u = g.ranger
  if (!u || u.guild !== id || u.area !== g.area || dist(u, h) > 15) {
    const at = nearest(m, { x: h.x - 5 * dir, z: goal.z })
    u = g.ranger = {
      id: -451,
      kind: 'ranger',
      guild: id,
      area: g.area,
      x: at.x,
      z: at.z,
      cd: 0.48,
      anim: 0,
      flash: 0,
      facing: 1.57 * dir,
      size: 1.1,
    }
  }
  u.cd = max(0, u.cd - dt)
  u.anim = max(0, u.anim - dt)
  const foe = g.enemies.find((e) => dist(u, e) < 8.8 && clear(m, u, e))
  u.moving = !foe && dist(u, goal) > 0.43
  if (u.moving) {
    const destination = m.free(goal.x, goal.z) ? goal : nearest(m, goal)
    face(u, destination)
    approach(g, u, destination, 4.9 * dt)
  }
  if (!foe) return
  face(u, foe)
  if (u.cd || u.anim) return
  const n = round((9 + 2 * g.area + 15 * g.cycle) * (rank(g, id) === 3 ? 1.5 : 1) * defense(foe))
  u.cd = 2.45
  u.anim = 0.37
  u.shots = (u.shots || 0) + 1
  fx(g, u, 'bolt', 0.34, { tx: foe.x, tz: foe.z, tint: factions[id].color })
  if(debugging)trace(g,'hit','Patrol',n,'damage',{actor:'patrol',target:foe.id})
  foe.hp -= n
  foe.flash = 0.14
  floatNumber(g, foe, n, 'hit')
  if (foe.hp <= 0) slain(g, foe)
}

// Travel, not elapsed time, gives the hostile band a trail. Once the
// ambush is placed, it stays in that district, even after a retreat.
function pursueParty(g) {
  if (!g.alliance || g.contract || g.town || g.deep || g.outing || g.trip || g.explore.retreat) return
  const h = g.hero,
    f = factions[g.alliance]
  if (g.reprisal?.cycle !== g.cycle) g.reprisal = { cycle: g.cycle, left: 18 }
  const track = g.reprisal
  if (track.defeated || (track.area != null && track.area !== g.area)) return
  if (track.last) track.left = max(0, track.left - min(0.18, dist(track.last, h)))
  track.last = { x: h.x, z: h.z }
  if (track.left > 0 || g.enemies.length || g.wild.some((e) => e.hunter) || h.motion) return
  const m = field(g)
  // Start the hunter outside the immediate view, then let it walk in.
  const at = [0, 1.4, -1.4, Math.PI, 2.2, -2.2, 0.7, -0.7]
    .map((angle) => ({
      x: h.x + 18 * Math.cos(angle) * direction(g.area),
      z: h.z + 18 * Math.sin(angle),
    }))
    .find((pt) => section(pt.x, pt.z) === g.area && m.free(pt.x, pt.z) && pathfind(m, pt, h).length)
  if (!at) return
  track.area = g.area
  wildGroup(g, at, [f.kind], 'hunter-' + g.alliance, f.hunter)
  const hunter = g.wild.at(-1)
  hunter.hunter = g.alliance
  hunter.affix = f.affix
  hunter.size = 1.46
  hunter.max = hunter.hp = round(hunter.hp * (2.1))
  hunter.dmg *= 1.4
  hunter.special = 0.75
  log(g, 'attack', f.enemy + ' sent ' + f.hunter, '#ff937c')
}

function slain(g, e, element = 'physical', seed = false) {
  const index = g.enemies.indexOf(e)
  if (index < 0) return
  g.enemies.splice(index, 1)
  for(const owner of party(g.root||g))if(owner.hero.resonance)releaseTarget(owner,e)
  if (seed) {
    const patch = plantSpores(g, e)
    proc(g,'Spore Crown',patch.t,'s')
    fx(g, patch, 'burst', 0.54, { color: '#b0ef72', r: patch.r })
    fx(g, patch, 'text', 1.15, { text: 'Spore Crown', color: '#c6f186', h: 2.6, drift: 0.1, kind: 'spore' })
  }
  if (e.keyGuard && unlockGate(g.deep)) log(g, 'map', 'Patrol key · Cross-passage unlocked', '#adfcdb')
  const cuts = stacks(e, 'bleed')
  if (cuts && has(g, 'bloodletter')) {
    for (const u of g.enemies) if (dist(e, u) <= 4) gearMark(g,u,'bleed','Bloodletter',min(3,cuts))
    fx(g, e, 'burst', 0.48, { r: 4, color: '#ff7198' })
  }
  if (e.styleAI !== 'mite') {
    villageCleared(g.root||g,e)
    growGear(g,e,log)
    materials(g.root || g, e, log)
    loot(g, e)
  }
  finishFx(g, e, element)
}

// A single pack in each district may have a time-limited encounter. Only
// discovering that group starts the clock. The atlas records the result.
function encounter(g, awake) {
  if (g.deep || g.trip || g.contract || g.outing) return
  const m = memory(g)
  if (g.area === 0) return findCargo(g,m,awake,log)
  if (!m.event) {
    const pack = [32, 46, 58, 84][Math.floor(rand(m.seed, 411 + g.area) * 4)]
    const host = awake.find((e) => e.pack === pack)
    if (host) {
      const type = Math.floor(rand(m.seed, 501 + g.area) * 3)
      const title = ['Falling star', 'Caravan ambush', 'The gilded stray'][type]
      m.event = { type, title, pack, x: host.x, z: host.z, until: g.seconds + 18, host: host.id }
      if (type === 2) {
        host.title = 'Gilded stray'
        host.elite = true
        host.affix = 'blink'
        host.special = 0.6
        host.speed *= 1.3
      }
      log(
        g,
        'map',
        title +
          ' · ' +
          [
            'Stay near the star for 3 seconds',
            'Clear the raiders before time runs out',
            'Slay the gilded stray',
          ][type],
        '#ffdb73',
      )
    }
  }
  if (g.storehouse && g.area === 3 && !m.writWatch && awake.some((e) => !e.boss)) {
    m.writWatch = true
    const route = g.storehouse.route
    log(
      g,
      'map',
      routes[route][3] + ' · ' + ['Shields raised', 'A collector ambushes you', 'Patrol volley'][route],
    )
    if (route === 0) {
      barrier(g,"Patrol",g.ward + round(g.hero.max * 0.28))
      g.wardTime = max(g.wardTime, 18)
    } else if (route === 1) {
      Object.assign(awake[0], { title: 'Toll collector', elite: true, affix: 'pull', special: 0.71 })
      awake[0].hp = awake[0].max = round(awake[0].max * 1.5)
    } else
      for (const u of awake) {
        u.hp = max(1, round(u.hp * 0.6))
        fx(g, u, 'burst', 0.4, { r: 1, color: '#ffd371' })
      }
  }
}
function worldEvent(g, dt) {
  if (g.deep || g.trip || g.outing || g.contract) return
  const m = memory(g),
    q = m.event
  if (m.cargo && !m.cargo.done) recoverCargo(g,m,log)
  if (!q || q.ended) return
  if (g.seconds > q.until) {
    q.ended = 'missed'
    log(g, 'map', q.title + ' · Time ran out')
    return
  }
  if (!q.type && dist(g.hero, q) < 5) q.time = (q.time || 0) + dt
  if (
    q.type === 0
      ? q.time >= 3
      : q.type === 1
        ? ![...g.wild, ...g.enemies].some((e) => e.pack === q.pack)
        : q.slain
  ) {
    q.ended = 'won'
    const prize = ['+6 crystals', '+75 gold and potions', 'Epic gear'][q.type]
    if (!q.type) g.gems += 6
    else if (q.type === 1) {
      g.gold += 75
      g.kit = 3
    } else {
      const it = rollDrop(g, item(g, floor(r() * slots.length), 3, gearTier(g, g.area, 1)))
      stash(g, it)
      lootFlash(g, q, it)
      autoDress(g)
    }
    log(g, 'gem', q.title + ' · ' + prize, '#ffdb73')
    fx(g, q, 'burst', 0.65, { r: 3, color: '#ffd481' })
  }
}
function patrol(g, dt) {
  const h = g.hero,
    near = new Set(),
    m = field(g)
  const scouting = !g.manual && (g.policy === 1 || g.policy === 2) && g.phase === 'walk' &&
    !g.deep && !g.trip && !g.outing && !g.contract && !g.explore.pin && !g.explore.retreat &&
    !g.explore.seek && !g.explore.safeRoute
  for (const e of g.wild) {
    if (e.repairAt != null && g.seconds >= e.repairAt) {
      e.hp = e.max
      delete e.repairAt
      if (!g.deep && !g.outing && !g.trip) log(g, 'shield', 'Road captain recovered at the gate', '#ffc179')
    }
    migrate(g, e)
    if (e.returningHome && hereNow(g, e) && !g.trip && !g.outing) {
      const point = { x: e.originX, z: e.originZ }
      if (dist(e, point) > 0.24) {
        approach(g, e, point, 3 * dt)
        face(e, point)
        continue
      }
      delete e.returningHome
    }
    if (e.escaped && g.explore.retreat?.emergency) continue
    if (e.pursuit && !g.trip && !g.deep && !g.outing) followTrail(e, dt)
    if (g.explore.retreat && g.explore.hazards?.some((p) => p.area === g.area && p.pack === e.pack))
      continue
    if (!hereNow(g, e)) continue
    if (e.hunter && !e.escaped && !g.explore.retreat && !g.enemies.length) {
      if (!e.huntPath?.length || dist(h, e.huntPath.at(-1)) > 1.5) e.huntPath = walkingPath(m, e, h)
      followPath(e, e.huntPath, 4.8 * dt)
      e.originX = e.x
      e.originZ = e.z
    }
    if (Math.abs(e.originX - h.x) > 22 || Math.abs(e.originZ - h.z) > 22) continue
    // Move toward a shifting patrol point, never snap through cover or
    // directly back onto an orbit after a district change or retreat.
    if(e.runner)runForHelp(g,e,dt)
    if (!e.runner && !e.pursuit && !e.hunter && !e.caravan && !e.destination && !e.boss) {
      const phase = g.seconds * 0.76 + e.id * 2.33
      const radius = e.solitary ? 1.65 : 0.79
      const p = {
        x: e.originX + Math.cos(phase) * radius,
        z: e.originZ + Math.sin(phase * 0.79) * radius * 0.91,
      }
      e.moving = false
      if (!e.side && !clear(m, e, p)) {
        p.x = e.originX
        p.z = e.originZ
      }
      const d = dist(e, p)
      if (d > 0.01 && (e.side || clear(m, e, p))) {
        face(e, p)
        move(g, e, p.x - e.x, p.z - e.z, min(d, (e.solitary ? 1.4 : 0.9) * dt))
      }
    }
    if(inKeep(g)){
      const room=halls[gateIndex(g)]
      if(h.x<room.x-room.w+(g.policy===CLICK?-.42:1.82))continue
    }
    const watching = scouting && !(e.pack === 8 && !g.area && h.x < 2.5)
    const range = inKeep(g)?12:watching ? (e.kind === 'wisp' ? 8.2 : 7.45) : e.kind === 'wisp' ? 6.1 : 4.68
    if (
      (g.manual && (g.cast?.targetId === e.id || basicInRange(g,e))) ||
      (!g.manual &&
        g.policy === CLICK &&
        nav(g).order &&
        !nav(g).pin &&
        dist(e, nav(g).order) <= guardRadius &&
        clear(field(g), e, h)) ||
      (e.side
        ? dist(e, h) < 4.68 || (g.trip.returning
          ? g.trip.depth <= fork(g.area).z-e.originZ+1.2
          : g.trip.depth >= fork(g.area).z-e.originZ-1.2)
        : dist(e, h) < range && clear(m, e, h))
    )
      near.add(e.pack)
  }
  if (!near.size) return
  endApproach(g,true)
  const awake = g.wild.filter((e) => near.has(e.pack))
  g.wild = g.wild.filter((e) => !near.has(e.pack))
  if (g.salts && !g.enemies.length) {
    g.salts = false
    barrier(g,"Ember salts",g.ward + Math.ceil(g.hero.max * 0.3))
    g.wardTime = Math.max(30, g.wardTime)
    log(g, 'defend', 'Ember salts · +30% shield', '#ffc483')
  }
  const captain=awake.find(e=>e.marshal)
  if(captain) {
    const road=memory(g).ascent
    road.engaged=true
    log(g,'attack',companies[captain.company][3],'#f7d597')
  }
  if(g.trip?.plan==='chase'&&!g.trip.rallied&&!g.trip.caught&&awake.some(e=>e.runner)){
    g.trip.caught=true
    log(g,'attack','Intercepted before the guards arrived.','#95e3c0')
  }
  encounter(g, awake)
  recognize(g, awake, log)
  for (const enemy of awake) {
    if (onRoad(g) && (enemy.marshal || enemy.boss)) {
      enemy.openingGuard ??= [0,2.85,3.78,4.32,5.2][enemy.marshal||4]
      if(enemy.openingGuard>0)floatNumber(g,enemy,'Guard up','linked')
    }
    prepare(g, enemy)
    promote(g, enemy)
    if(enemy.roadBudget?.area>=9 && enemy.boss)enemy.openingGuard??=1.45
    if((enemy.delve?.guard||enemy.roadBudget?.area>=9)&&enemy.openingGuard>0)floatNumber(g,enemy,'Guard up','linked')
    if(!enemy.marshal) enhanceElite(g, enemy)
    if(enemy.mods?.shell)log(g,'shield','Echo armor · Alternate basic attacks with skills or change elements to break it.','#ffdb88')
    formation(g,enemy,awake)
    if(enemy.guardStyle)log(g,'shield',counterHint(enemy),'#ffda8b')
    delete enemy.repairAt
    division(g, enemy, awake)
  }
  gateEscort(g, awake)
  for(const e of awake){
    if(e.bossKey)encounterRecord(g,e.bossKey).faced=true
    else noteEncounter(g,e)
  }
  const retry = g.explore.retryPatrol
  if (!g.deep && retry?.area === g.area && awake.some(e=>e.pack===retry.pack)) delete g.explore.retryPatrol
  g.enemies.push(...awake)
  g.phase = 'fight'
  if (g.policy !== CLICK || !nav(g).pin || (g.trip && !g.manual)) nav(g).path = []
  const leader = awake.find((e) => e.boss || e.elite)
  if (leader) {
    log(g, 'attack', enemyName(g, leader) + ' approaches!', '#ffad89')
    if (watchProtects(g, leader)) log(g, 'shield', 'Starwatch sentries · 20% less elite damage', '#acf1ff')
    if (plansFor(g, leader)) log(g, 'defend', 'Battle plans · +30% damage · −25% taken', '#9afed4')
    if (leader.bossKey) log(g, 'defend', bosses[leader.bossKey].tip, '#93edfc')
    if (leader.affix)
      log(
        g,
        'defend',
        affixes[leader.affix].name + ' · ' + affixes[leader.affix].hint + ' · Weak to ' + weakness(leader),
        affixes[leader.affix].tint,
      )
    if (leader.kind === 'warden')
      log(
        g,
        'defend',
        leader.march
          ? guardianHints[leader.march - 1]
          : ['Watch for the root slam', 'Beware the golden shockwave', 'Dodge the astral blink'][
              floor(g.area / 3)
            ],
        '#fff4b6',
      )
  } else log(g, 'attack', awake.length === 1 ? enemyName(g, awake[0]) : 'Spotted ' + awake.length + ' foes')
}
// Evaluate this exactly once when stock is rolled. Never re-evaluate a held
// choice after a purchase, after loading, or while opening Settings.
export function roadsideReason(g, kind, ordered = false, stock = g.shop) {
  const key = g.caravan ? 'caravan-' + g.caravan : kind
  if (ordered || g.manual || g.policy === CLICK) return 'Your order'
  if (!g.roadServices?.[key]) return 'First visit'
  if ((g.bag.length >= packCapacity || g.overflow.length) && [...g.bag, ...g.overflow].some(it => !it.locked))
    return 'Pack needs room'
  const planned = (member, it) => g.hunt?.kind === member.archetype && accepts(it, g.hunt.slot)
  if (kind === 'shop') {
    for (const it of stock) {
      if (!it) continue
      const pin = wantedEffect(g, it)
      if (pin) return 'Pinned · ' + pin
      if (price(it) <= g.gold && party(g).some(u => planned(u, it) && gain(u, it) > 0))
        return 'Loot hunt upgrade · ' + it.name
    }
  } else if (kind === 'forge') {
    for (const u of party(g)) for (const it of u.gear) {
      if (it.empty || it.locked || it.rank >= 5 || (!planned(u, it) && !wantedEffect(g, it))) continue
      const [coins, gems] = upgradeCost(it, g)
      if (coins <= g.gold && gems <= g.gems) return 'Upgrade ready · ' + it.name
    }
  }
  return ''
}
function arrive(g, stop, ordered = false) {
  const h = g.hero
  stop.visited = true
  h.moving = false
  if (stop.kind === 'quest') {
    if (!ordered && g.quests[g.area]==='declined' && !g.manual && g.policy!==CLICK) { g.phase='walk';g.site=null;return }
    g.phase = 'offer'
    ;(g.rumors ??= {})[rumorFor(g).index] = true
    g.site = 'quest'
    g.wait = g.idle ? 2.4 : 8
    h.facing = 2.65
    g.quests[g.area] = 'offered'
    log(g, 'map', story(g).npc + ' needs help', '#ffe985')
  } else if (isTown(stop.kind)) {
    g.site = stop.kind
    g.phase = 'stop'
    g.wait = 8
    g.handled = false
    h.facing = 2.52
    if (g.site === 'shop')g.shop=inKeep(g)?memory(g).ascent.stock??shopStock(g):g.marketVillage!=null?(memory(g).outpost.goods??=villageGoods(g,memory(g).outpost)):shopStock(g)
    if(inKeep(g)) {
      g.tradeReason=g.site==='shop'?'Last shop before the throne room. The forge is just ahead.':'Last chance to upgrade your gear before the throne room.'
    }
    if(!ordered && g.policy!==CLICK && !g.manual && !g.explore?.pin && !autoTrade(g) &&
       district(g)===1 && !inKeep(g) && (g.site!=='shop'||!g.voyage.solo)){leave(g);return}
    if(!ordered && !autoTrade(g) && g.site==='shop' && g.pauses?.skipMerchants){leave(g);return}
    const filter = !inKeep(g) && !autoTrade(g) && pauseOn(g, 'trades') && g.pauses?.usefulTrades
    const reason = filter && (g.marketVillage!=null&&!memory(g).outpost.visitedShop?'Village market':roadsideReason(g, g.site, ordered))
    if(g.marketVillage!=null)memory(g).outpost.visitedShop=true
    ;(g.roadServices ??= {})[g.caravan ? 'caravan-' + g.caravan : g.site] = true
    if (filter && !reason) {
      const title = g.caravan || labels[g.site]
      leave(g)
      log(g, 'map', 'Passed ' + title + ' · No pinned find or planned upgrade')
      return
    }
    if (reason) g.tradeReason = reason
    log(g, g.site, inKeep(g)?(g.site==='shop'?'Armoury shop':'Royal forge'):g.caravan ? g.caravan + ' · Traveling merchant' : 'Reached ' + labels[g.site], '#ffdf85')
    if (autoTrade(g)) idleVisit(g)
  } else if (stop.kind === 'shrine') {
    heal(g, h.max * 0.32, true, "Wildspring")
    g.kit = min(3, g.kit + 1)
    log(g, 'leaf', 'Wildspring · Restored health and potions', '#a9ffaa')
    g.phase = 'discover'
    g.wait = 1.45
    g.site = stop.kind
  } else if (stop.kind === 'exit') {
    if(g.postgame||visiting(g))return
    if (g.cycle===1 && !memory(g).guardian) {stop.visited=false;return}
    g.fx=g.fx.filter(f=>f.type!=='text')
    endRoad(g,log)
    g.phase = 'win'
    log(g, 'map', g.cycle>1 ? 'Replay complete' : g.cycle ? 'The Marches sing again.' : 'The Last Beacon burns bright!', '#ffe082')
  }
}
function wildGroup(g, p, kinds, pack, leader) {
  const m = field(g)
  const scaled=g.deep && g.postgame && g.contract?.expedition
  const power = undergroundPower(scaled ? {area:8,cycle:1} : g)
  for (let j = 0; j < kinds.length; j++) {
    const kind = kinds[j],
      elite = !!leader && j === 0,
      below = !!g.deep
    const u = nearest(m, { x: p.x + [0, 1.75, -1.5, -1.6][j], z: p.z + [0, -1.1, 1.21,-1.84][j] })
    const hp = round(
      (elite ? (scaled || g.deep?.kind === 'dungeon' ? 183 : 127) : kind === 'stone' ? 72 : 43) *
        power.life,
    )
    g.wild.push({
      id: ++g.seq,
      kind,
      x: u.x,
      z: u.z,
      originX: u.x,
      originZ: u.z,
      below,
      elite,
      title: elite ? leader : '',
      boss: false,
      hp,
      max: hp,
      pack,
      wind: null,
      slow: 0,
      moving: false,
      flash: 0,
      anim: 0,
      cd: 1.1,
      facing: -1.14,
      speed: kind === 'stone' ? 0.99 : 1.45,
      range: kind === 'wisp' ? 4.9 : 1.58,
      size: elite ? 1.25 : kind === 'slime' ? 1.08 : 0.91,
      interval: 1.71,
      special: elite ? 1.46 : 999,
      dmg: (elite ? 10 : 5) * power.damage,
    })
  }
}
function placeWilderness(g) {
  const m = field(g)
  for (const e of g.wild)
    if (!e.side && !e.below) {
      const p = nearest(m, e)
      e.x = e.originX = p.x
      e.z = e.originZ = p.z
    }
  for (const [k, foes] of [
    ['grove', ['slime', 'wisp', 'imp']],
    ['tracks', ['imp', 'slime']],
    ['runes', ['bone', 'wisp']],
    ['shrine', ['imp', 'imp']],
  ]) {
    const p = site(g, k)
    if (!p.visited) wildGroup(g, p, foes, k)
  }
  if (g.cycle && site(g, 'cache4') && !site(g, 'cache4').visited) {
    wildGroup(g, site(g, 'cache4'), ['stone', 'wisp', 'imp'], 'seal', 'Seal keeper')
    role(g.wild.at(-2), 'lantern')
  }
  for (const p of g.stops.filter((s) => ['wild2', 'wild3', 'wild5'].includes(s.kind) && !s.visited)) {
    wildGroup(g, p, ['imp', 'wisp'], p.kind)
  }
  if (g.cycle===1 && g.area===8 && !g.atlas?.[8]?.guardian)
    g.wild=g.wild.filter(e=>![84,102,110].includes(e.pack))
  spreadPatrols(g)
  for (const e of g.wild) assignStyle(g, e)
}
function placeFinal(g) {
  stageRoad(g,wildGroup)
}
function enterKeep(g,retry=false) {
  const road=memory(g).ascent
  if(!road?.last)return
  const n=g.explore
  Object.assign(n,{pin:null,order:null,retreat:null,safeRoute:null,seek:false,help:false,inspect:false,ramble:null})
  clearPath(g)
  g.castle={visits:0,outside:g.wild}
  road.rooms??={}
  g.cast=g.targetId=null
  n.track=[]
  road.engaged=false
  g.wild=[]
  g.fx=[]
  g.trail=retry ? halls[road.step].x-halls[road.step].w-2 : 323
  Object.assign(g.hero,{x:g.trail,z:aisle,facing:Math.PI/2,moving:false})
  if(g.policy===CLICK)anchor(g)
  placeFinal(g)
  log(g,'map',retry?'Castle checkpoint · '+keepHint(g):'Castle of Silence · The Queen’s riders took the last shipment of voices through this gate.','#ffdc95')
}
// The exit, field waypoints and town gate must all restore the surface
// population before streaming another district. Never export a castle fight.
function restoreApproach(g) {
  if(!g.castle)return
  const a=memory(g).ascent
  if(g.site==='shop'||g.town?.anchor?.site==='shop')a.stock=g.shop
  if(!a.last)a.last=g.wild.filter(e=>e.pack===120)
  g.wild=g.castle.outside
  delete g.castle
  g.shop=[]
  g.cast=g.targetId=null
  delete g.tradeReason
}
// A victory is immutable. Continue in the same world with the same party,
// outside the cleared interior. Ascension still creates a separate hero.
export function continueAdventure(g){
  if(!campaignComplete(g)||g.postgame || g.town || g.deep)return false
  if(g.cycle===1)for(const i of pendingPages(g))storePage(g,i)
  register(g)
  if(!g.riskChosen && !g.contractRisk)g.contractRisk=1
  g.postgame=JSON.parse(JSON.stringify(victory(g)))
  g.contractsOpen=true
  const interior=!!g.castle
  restoreApproach(g)
  g.phase='walk'
  g.wait=0
  g.site=null
  g.fx=[]
  g.enemies=[]
  g.cast=g.targetId=null
  if(interior){
    g.trail=keepDoor.x-2.4
    Object.assign(g.hero,{x:g.trail,z:route(g.trail,8),moving:false})
  }
  const exit=site(g,'exit')
  if(exit)exit.visited=true
  for(const u of party(g))delete u.hero.motion
  Object.assign(g.explore,{pin:null,order:null,track:[],seek:false,retreat:null,safeRoute:null})
  delete g.explore.roam?.finishAt
  clearPath(g)
  if(g.policy===CLICK)anchor(g)
  if(g.homeId && found(g,byId[g.homeId]))
    requestTown(g,{what:'postgame',text:'Act I complete · Free exploration'})
  return true
}
export function withdrawKeep(g) {
  if(!inKeep(g)||g.phase!=='walk'||g.enemies.length||g.hero.motion||decision(g))return false
  if(g.idle)setIdle(g,false)
  restoreApproach(g)
  g.fx=[]
  g.trail=keepDoor.x-2.4
  Object.assign(g.hero,{x:g.trail,z:route(g.trail,8),moving:false})
  travelStyle(g,CLICK)
  anchor(g)
  return true
}
function walkKeep(g,dt) {
  const c=g.castle,n=nav(g),h=g.hero
  if(memory(g).guardian)return arrive(g,{kind:'exit'})
  const i=hallAt(h.x)
  const seen=memory(g).ascent.rooms
  if(i>=0&&!seen[i]) {
    seen[i]=true
    log(g,'map',hallLine(g,i),'#ffdeae')
  }
  const station=gateIndex(g)===3?counters[c.visits]:null
  if(station && h.x>=station.x-.2) {
    g.trail=h.x
    clearPath(g)
    return arrive(g,{...station},true)
  }
  if(g.policy===CLICK){
    if(n.order&&(n.pin||dist(n.order,h)>.01))march(g,dt)
    return
  }
  const p=n.pin||station||roadTarget(g)
  if(!p)return
  if(!n.path.length||!n.goal?.castle||dist(p,n.goal)>1.5){
    n.goal={castle:true,kind:'intercept',label:keepHint(g),x:p.x,z:p.z}
    n.path=walkingPath(field(g),h,p)
  }
  steerPath(field(g),h,n.path)
  followPath(h,n.path,walkDistance(g,dt,h.slow>0?2.6:4.5,n.path))
  g.trail=h.x
  if(!n.path.length){n.pin=null;clearPath(g)}
}
function wilderness(g) {
  setup(g)
  const preview = g.approaching?.[g.area]
  if (preview) {
    g.wild = preview.wild
    delete g.approaching[g.area]
  } else placeWilderness(g)
  placeFinal(g)
  frontier(g)
  observe(g)
}

// Populate a border before it enters view. Use a separate, temporary
// context so the new district has no notebook, visits or discovery flags.
function lookAcross(g) {
  const { x, z } = g.hero
  for (const area of [section(x - 24, z), section(x + 24, z), section(x, z - 24), section(x, z + 24)]) {
    if (area === g.area || g.sleeping?.[area] || g.approaching?.[area]) continue
    const stops = [...field(g).parts[area].sites, ...waypoints(area), fork(area)].map((p) => ({
      ...p, visited: !!g.atlas[area]?.claimed[p.kind],
    }))
    const view = { ...g, area, stops, wild: [] }
    populate(view)
    placeWilderness(view)
    g.seq = view.seq
    ;(g.approaching ??= {})[area] = { wild: view.wild }
  }
}
// Streaming changes the nearby cast, never the hero, route or world clock.
function surroundings(g) {
  if (g.contract || g.deep || g.trip || g.outing || g.town || g.enemies.length || g.phase !== 'walk') return
  lookAcross(g)
  const a = section(g.hero.x, g.hero.z)
  if (a === g.area) return
  const n = g.explore
  if (n.goal && !['wander', 'pin', 'ramble', 'withdraw', 'safe', 'intercept'].includes(n.goal.kind)) return
  const saved = (g.sleeping ??= {})
  saved[g.area] = { stops: g.stops, wild: g.wild, shop: g.shop, skipped: n.skipped, crossed: n.crossed }
  const returning = saved[a]
  g.area = a
  if(g.idle && a>g.high){
    g.missedIdle??=[]
    for(let i=g.high;i<a;i++)if(g.quests[i]==='unseen'&&!g.missedIdle.includes(i))g.missedIdle.push(i)
  }
  g.high = max(g.high, a)
  if (returning) {
    g.stops = returning.stops
    g.wild = returning.wild
    g.shop = returning.shop
    n.skipped = returning.skipped
    n.crossed = returning.crossed
    delete saved[a]
  } else {
    g.stops = waypoints(a)
    g.wild = []
    g.shop = []
    questInit(g)
    if (!g.approaching?.[a]) populate(g)
    wilderness(g)
    n.skipped = []
    n.crossed = false
    g.explore = n
    log(g, 'map', 'Discovered ' + areaNames(g)[a], '#ffe38a')
  }
  n.seed = memory(g).seed
  n.tick = 0
  if (!site(g, 'settlement')) n.seek = false
  observe(g)
}
function notice(g, title, detail, seconds = 1.8) {
  g.phase = 'discover'
  g.site = 'find'
  g.wait = seconds
  g.find = { title, detail }
  g.hero.moving = false
}
function treasure(g, s) {
  const book = memory(g)
  if (book.claimed[s.kind]) return
  book.claimed[s.kind] = true
  ;(g.chronicle ??= startBook(true)).treasures++
  if (s.kind === 'cache4') {
    const count = seals(g)
    const key = ['mist', 'dawn', 'bell', 'silk', 'ferry', 'comet', 'glass', 'thaw', 'lens'][count - 1]
    const it = stamp(
      item(g, [3, 2, 0, 1, 3, 0, 2, 1, 2][count - 1], count % 3 === 0 ? 4 : 3, gearTier(g, g.area, 4)),
      classPrize(g,key),
    )
    stash(g, it)
    autoDress(g)
    fx(g, s, 'burst', 1.3, { color: '#a3f9ff', r: 3 })
    log(g, 'gem', 'March seal ' + count + ' / 9 · ' + it.name, '#a3f9ff')
    notice(g, 'March seal ' + count + ' / 9', it.name + ' · ' + districtSeals(g) + '/3 local seals', 2.3)
    return
  }
  const n = 16 + g.area * 4 + floor(r() * 12),
    gems = 2 + floor(r() * 3)
  g.gold += n
  g.gems += gems
  let prize = '+' + n + ' gold · +' + gems + ' crystals'
  if (g.firstLight && !g.cycle && !g.firstLight.reed) {
    g.firstLight.reed = true
    g.stones[0]++
    prize = 'Reed component · ' + prize
  }
  log(g, 'bag', 'Buried chest · ' + prize, '#ffdc81')
  fx(g, s, 'drop', 1.7, { icon: 'coin' })
  fx(g, s, 'burst', 1.31, { color: '#ffcb49', r: 2 })
  notice(g, 'Hidden treasure', prize, 2.3)
}
export { contracts }
// Underground jobs belong to the actual door. A quest panel or an old
// waypoint button cannot bypass discovery, proximity or the surface walk.
export function atEntrance(g) {
  if (
    g.town ||
    g.deep ||
    g.trip ||
    g.outing ||
    g.contract ||
    g.phase !== 'door' ||
    g.enemies.length ||
    !under(g.site)
  )
    return false
  const gate = site(g, g.site)
  return !!(gate && memory(g).seen[g.site] && dist(g.hero, gate) < 2.6)
}
export function dungeonJobs(g) {
  if (!atEntrance(g)) return []
  return contracts
    .map((_, i) => i)
    .filter((i) => matchesEntrance(g, i) && available(g, i >= writId ? byId.kilnreach : home(g), i))
}
export function startContract(g, id) {
  const post = contracts[id]
  if (!post || g.contract || g.trip || g.outing || g.deep) return false
  if (post.field) {
    if (!g.town || !here(g, 'waypoint') || g.town.depart != null) return false
  } else if (!dungeonJobs(g).includes(id)) return false
  const t = id >= writId ? byId.kilnreach : home(g),
    p = posting(id, t)
  if (!available(g, t, id) || (g.idle && (p.risk > g.contractRisk || g.lastContract === g.cycle)))
    return false
  if (p.field) {
    const record = terms(g, t, id)
    if (!walkTown(g, 'gate', false)) return false
    ;(local(g).contracts ??= {})[id] = record
    g.town.depart = 'contract'
    g.town.posting = id
    g.town.guided = false
    g.town.exploring = false
    g.town.wish = null
  } else {
    const key = g.site,
      plan = id === expeditionId ? itineraryFor(g) : null
    g.phase = 'walk'
    g.site = null
    g.wait = 0
    if (!g.explore.skipped.includes(key)) g.explore.skipped.push(key)
    openContract(g, t, id, { entrance: key, stage: 0, mage: isMage(g), keeper: p.keeper, key: p.key })
    if (id === expeditionId) g.contract.expedition = plan
    else if (id >= writId) g.contract.route = id - writId
    const d = underground(g, key)
    memory(g)[key + 'Trips'] = d.visit + 1
    enterFloor(g, d)
    g.wild.forEach((e, i) => {
      if (id === 0 && ['under-guard', 'under-hall'].includes(e.pack) && i % 2 === 1 && !e.elite)
        role(e, 'lantern')
      const factor = g.postgame && plan ? 1.77 : 1.45 + 0.13 * (g.high - g.area) + (id >= expeditionId ? 0.32 : p.key ? 0.15 : id * 0.4)
      e.max = e.hp = round(e.hp * factor)
      e.dmg *= id >= expeditionId ? 1.4 : p.key ? 1.32 : 1.3 + id * 0.2
    })
    if (id >= expeditionId) configureDepth(g)
  }
  if (g.idle) g.lastContract = g.cycle
  log(g, p.icon, 'Contract · ' + p.name, t.accent)
  return true
}
function openContract(g, t, id, record) {
  const keys = [...suspended, 'site', 'wait', 'phase']
  const saved = Object.fromEntries(keys.map((k) => [k, g[k]]))
  delete g.castle
  const { x, z, facing } = g.hero
  const p = posting(id, t, record.caseId)
  g.contract = {
    ...record,
    id,
    townId: t.id,
    field: !!p.field,
    name: p.name,
    steps: p.steps,
    saved,
    x,
    z,
    facing,
  }
  g.town = null
  g.stops = []
  g.wild = []
  g.fx = []
  g.wait = 0
  g.site = null
  g.phase = 'walk'
  g.cast = g.targetId = null
  g.explore = { goal: null, path: [], pin: null, track: [], skipped: [], tick: 0 }
}
export function beginHunt(g) {
  const town = g.town
  if (town?.depart !== 'contract' || !here(g, 'gate')) return
  const id = town.posting,
    t = home(g),
    record = local(g).contracts[id]
  town.depart = town.posting = null
  openContract(g, t, id, record)
  g.area = t.area
  if (!memory(g)) setup(g)
  const c = g.contract
  if (!c.points) Object.assign(c, trail(g, t, c))
  // Retain visible landmarks and discovered shortcuts on the party's walk.
  // Route interaction belongs to the contract until it is turned in or paused.
  const district = c.saved.area === t.area ? c.saved : g.sleeping?.[t.area]
  g.stops =
    district?.stops?.slice() ??
    surface(g).sites.map((p) => ({ ...p, visited: !!memory(g).claimed[p.kind] }))
  if (hasPassage(g, t) && !site(g, 'postern'))
    g.stops.push({ ...passagePoint(t), visited: !!memory(g).claimed.postern })
  const start = c.gate
  Object.assign(g.hero, { x: start.x, z: start.z, facing: 0, moving: true })
  g.trail = start.x
  markHunt(g)
  observe(g)
  if (c.stage === 3) fieldReached(g)
}
function saveHunt(g) {
  const c = g.contract,
    v = g.settlements[c.townId].contracts[c.id]
  for (const k of ['stage', 'checked', 'points', 'buried', 'gate', 'paid', 'proof', 'item', 'clue'])
    v[k] = c[k]
}
function markHunt(g) {
  const c = g.contract,
    t = byId[c.townId],
    p = posting(c.id, t, c.caseId)
  c.point = currentPoint(c)
  const key = stageKey(c)
  const pack = 'job-' + key
  if (c.id === commission) {
    if (key === 'ledger') wildGroup(g, c.point, ['imp', 'bone', 'imp'], pack)
    if (key === 'core') wildGroup(g, c.point, ['stone', 'imp'], pack)
    if (key === 'signal') wildGroup(g, c.point, ['wisp', 'bone'], pack)
    if (key === 'duel' && !c.proof) {
      wildGroup(g, c.point, p.pack, pack, p.leader)
      const boss = g.wild.at(-3)
      boss.bounty = true
      boss.affix = p.affix
      boss.special = 0.52
      boss.size = 1.5
      boss.max = boss.hp = round(boss.hp * (2.35))
      boss.dmg *= 1.42
    }
  }
  if (key === 'dial') wildGroup(g, c.point, ['imp', 'slime'], pack)
  if (key==='cart' && p.formation!=null){
    wildGroup(g,c.point,[['imp','bone'],['wisp','imp'],['bone','slime']][p.formation],pack)
  }
  if(key==='camp'){
    if(p.formation==null)wildGroup(g,c.point,['bone','wisp','imp'],pack)
    else{
      wildGroup(g,c.point,[['stone','wisp'],['stone','imp'],['wisp','wisp']][p.formation],pack)
      if(p.formation===0)role(g.wild.at(-1),'lantern')
      if(p.formation===1)role(g.wild.at(-2),'burrow')
    }
  }
  if (key === 'mark' && !c.proof) {
    const group=p.formation==null?[p.kind,'bone','imp']:[p.kind,['bone','wisp','imp'][p.formation]]
    wildGroup(g,c.point,group,pack,p.foe)
    const [leader,guard]=g.wild.slice(-group.length)
    leader.bounty = true
    leader.affix = p.affix
    leader.special = 0.48
    leader.size = 1.48
    leader.max = leader.hp = round(leader.hp * (2.15))
    leader.dmg *= 1.42
    const support=p.formation??t.region
    if(support===1)role(guard,'burrow')
    if(support===2)role(guard,'lantern')
  }
  saveHunt(g)
}
function claimContract(g, it) {
  const c = g.contract
  if (!c || c.paid) return
  c.paid = true
  c.item = it.name
  if (c.id === commission && c.townId === 'hearthmere') {
    g.lioSafe = true
    log(
      g,
      'map',
      g.storehouse
        ? 'Lio confirms the false writ. “That stamp belongs to no guild.”'
        : 'Lio · “Show me any toll writ you find in Kilnreach.”',
    )
  }
  if (c.field) {
    g.gold += c.gold
    g.gems += c.gems
    xp(g, c.xp)
    saveHunt(g)
  }
  stash(g, it)
  autoDress(g)
  g.contractWins = (g.contractWins || 0) + 1
  log(g, icons[it.slot], c.name + ' · ' + it.name, colors[it.quality])
  lootFlash(g, g.hero, it)
  notice(
    g,
    'Contract complete',
    it.name + (c.field ? ' · +' + c.gold + ' gold · +' + c.gems + ' crystals · +' + c.xp + ' XP' : ''),
    3,
  )
  g.site = 'bounty'
  const favor = c.key || c.id >= expeditionId ? null : reputation(g, c.townId, 'contract', c.id)
  reviewReward(g, it, c, { contract: true, favor, ending: c.trial?.result })
}
function fieldReached(g) {
  const c = g.contract,
    p = posting(c.id, byId[c.townId], c.caseId)
  const key = stageKey(c)
  if (c.paid || g.wild.some((e) => e.pack === 'job-' + key) || g.enemies.length) return
  if ((key === 'mark' || key === 'duel') && !c.proof) return
  if (key === 'gate') {
    let it
    if (c.id === commission) it = factionItem(g, c.townId, 2)
    else if (c.id === 2) {
      it = item(g, c.target.slot, 3, gearTier(g, g.high, 1))
      it.requires = g.archetype
      it.name = nameBase(it, g.archetype)
      it.hunted = true
    } else {
      it = item(g, p.slot, 3, gearTier(g, g.high, 2))
      it.name = p.gear
      it.requires = null
      it.stone = byId[c.townId].region
    }
    claimContract(g, it)
    return
  }
  if (c.id === commission) {
    if (key === 'spring')
      for (const member of party(g)) {
        barrier(member,"Spring",member.ward + Math.ceil(member.hero.max * 0.3))
        member.wardTime = Math.max(member.wardTime, 45)
        fx(g, member.hero, 'heal', 0.8, { r: 2, color: '#ffae66' })
      }
    const title = [
      p.title,
      ['Ledger recovered', 'Heart tempered', 'Watchfires linked'][byId[c.townId].region],
      p.leader + ' defeated',
    ][c.stage]
    c.clue = p.clues[c.stage++]
    log(g, p.icon, title + ' · ' + c.clue, factions[c.townId].color)
    markHunt(g)
    notice(g, title, c.clue, 2.1)
    return
  }
  const missed = key === 'dig' && !c.survey && c.checked < c.buried
  if (missed) c.checked++
  else c.stage++
  const clue = missed
    ? 'The hole is empty. Follow the spilled coins to the next patch of loose soil.'
    : {
        chart: p.hint,
        dial: c.survey
          ? 'Your survey marks the exact spot. Dig there for the cache.'
          : 'Three patches of soil look freshly dug. Search them for the cache.',
        dig: 'You found the cache. Bring it back to the town gate.',
        cart: p.track || 'Fresh tracks lead to a lookout camp.',
        camp: (p.reveal || p.foe + ' is hiding nearby.')+' '+affixes[p.affix].hint+'.',
        mark: 'You have proof of the kill. Take it to the town gate.',
      }[key]
  c.clue = clue
  const title = missed
    ? 'Another lead'
    : {
        chart: 'Map recovered',
        dial: 'Dig site located',
        dig: 'Treasure unearthed',
        cart: p.track?'Evidence found':'Tracks found',
        camp: p.reveal?'Target identified':'Hideout located',
        mark: p.foe + ' slain',
      }[key]
  log(g, p.icon, title + ' · ' + clue, '#ffd77d')
  fx(g, g.hero, 'burst', 1.25, { r: 2.6, color: c.id === 2 ? '#ffd75a' : '#ff8b67' })
  markHunt(g)
  notice(g, title, clue, 2.1)
}
// Check the actual destination in both movement modes. Stepping through a
// locked vault, killing a different elite or pointing at the exit never pays.
function contractReached(g) {
  const c = g.contract,
    point = contractObjective(g)
  if (!point || dist(point, g.hero) > 2.6 || g.enemies.length) return
  clearPath(g)
  if (c.field) return fieldReached(g)
  const d = g.deep,
    key = stageKey(c)
  if (g.wild.some((e) => e.pack === 'under-' + key) || (['sanctum', 'vault'].includes(key) && !d.slain))
    return
  d.taken[key] = true
  if (key === 'vault') {
    bringPortalToVault(g)
    if (c.route != null) {
      if (g.storehouse) return
      g.storehouse = { route: c.route, witness: !!g.lioSafe }
      const itemPrize = item(g, [9, 2, 8][c.route], 4, gearTier(g, g.high, 2))
      itemPrize.name = routes[c.route][2]
      itemPrize.requires = null
      itemPrize.signature = true
      log(g, 'map', routes[c.route][3] + ' · New goods at Kilnreach', '#ffe18c')
      claimContract(g, itemPrize)
      return
    }
    if (c.expedition) {
      const { danger, family } = c.expedition
      ;(g.expeditionWins ??= {})[danger] = (g.expeditionWins[danger] || 0) + 1
      let it
      if (family === 3) it = guardianDrop(g, g.area, danger === 3)
      else {
        const slot = [11, 1, 6][family]
        it = dress(
          item(g, slot, 4, gearTier(g, g.high, dangers[danger][2] + 1 + (c.expedition.bonus||0))),
          ['sky', 'tide', 'cinder'][family],
        )
        const key = ['storm', 'def', 'fire'][family]
        it.factionStats = { [key]: [14, 7, 14][family] }
      }
      const depth = c.expedition.depth || 1
      const old = g.bestDepth || 0
      g.bestDepth = max(old, depth)
      if (depth >= 2) {
        g.ore = (g.ore || 0) + depth
        it.aspect = Math.floor(rand(it.id, 815) * 6)
      }
      if (c.trial) {
        settleTrial(g, c, it)
        log(g, 'gem', c.trial.result, '#92e9d3')
      }
      if (depth > old) {
        g.gems += depth * 2
        log(g, 'gem', 'First clear · Depth ' + depth + ' · +' + depth * 2 + ' crystals', '#fdd586')
      }
      claimContract(g, it)
      return
    }
    if (c.key) {
      ;(g.keeperKills ??= {})[c.keeper] = (g.keeperKills[c.keeper] || 0) + 1
      ;(g.keeperSites ??= {})[c.keeper] = g.area
      claimContract(g, keeperPrize(g, c.keeper, c.key))
      return
    }
    const relic = vaultPower(g,c.id)
    claimContract(g, stamp(item(g, c.id ? 2 : 0, 4, gearTier(g, g.high, 2)), relic))
    return
  }
  c.stage++
  if (key === 'passage' && !c.id) {
    g.kit = min(3, g.kit + 1)
    heal(g, g.hero.max * 0.28, true, "Contract recovery")
  }
  if (key === 'den' && c.route == null) g.gems += 3
  const title =
    c.route != null
      ? [
          [
            'Lio · “The watch left us a key.”',
            'Lio · “Both receipts have the same number.”',
            'The clerk accepts Lio’s testimony',
            'The seal guardian falls',
          ],
          [
            'A boot print leads behind the desk',
            'You slip past the watch',
            'The collector’s seal is yours',
            'The seal guardian falls',
          ],
          [
            'The watch refuses to stand down',
            'A bronze key opens the office',
            'The collector yields the writ',
          ],
        ][c.route][c.stage - 1]
      : c.expedition
        ? [
            'Hall secured',
            'Den crossed',
            c.expedition.danger === 3 ? 'The Unbound defeated' : 'Guardian defeated',
          ][c.stage - 1]
        : {
            belfry: 'Bell Keeper silenced',
            hall: c.key ? 'Fresh trail' : 'Wick recovered',
            den: 'Seal impression · +3 crystals',
            passage: c.id ? 'Both seals aligned' : 'Spring lantern lit',
            sanctum: 'Vault unsealed',
          }[key]
  c.clue = title
  log(g, 'gem', title + ' · ' + stageText(c), '#ffd77d')
  notice(g, title, stageText(c), 1.65)
  fx(g, g.hero, 'burst', 1.2, { color: '#ffe086', r: 2.3 })
}
function restoreWaystone(g, c) {
  delete g.spores
  reclaim(g)
  for (const member of party(g)) {
    delete member.hero.rampartCharge
    delete member.hero.rampartArmed
    syncTactics(member, true)
  }
  g.fronts = []
  g.deep = null
  g.enemies = []
  g.cast = g.targetId = null
  g.contract = null
  Object.assign(g, c.saved)
  Object.assign(g.hero, { x: c.x, z: c.z, facing: c.facing, moving: false })
  for (const owner of party(g)) {
    owner.hero.motion = null
    owner.ruptures = owner.undertow = owner.imprint = null
    owner.burning = owner.emberTrail = owner.echoAt = null
    owner.echo = 0
    if (owner.hero.hp <= 0) {
      owner.hero.hp = owner.hero.max
      owner.kit = 3
      owner.potCD = 0
    }
  }
}
export function finishContract(g) {
  const c = g.contract
  if (!c) return
  restoreWaystone(g, c)
  if (c.entrance) {
    clearPath(g)
    if (g.policy === CLICK) anchor(g)
    else bearings(g)
    observe(g)
    log(g, 'map', (c.paid ? 'Contract complete' : 'Contract ended') + ' · ' + nameAt(g, c.entrance))
    return
  }
  const town = g.town
  town.auto = g.idle
  town.message = c.paid ? 'Contract complete' : c.field ? 'Hunt paused' : 'Contract ended'
  if (c.field) {
    town.node = 'gate'
    town.path = []
    town.target = town.open = town.between = null
    town.at = 'gate'
    town.exploring = false
    if (!g.idle) walkTown(g, 'waypoint', false)
  } else town.open = g.idle ? null : 'waypoint'
  if (g.idle) {
    if (!town.queue.length) town.queue = [town.foot ? 'gate' : 'portal']
    if (g.bag.length + g.overflow.length >= packCapacity && !town.queue.includes('stash')) town.queue.unshift('stash')
  }
  log(
    g,
    'map',
    (c.paid ? 'Contract complete' : c.field ? 'Hunt paused' : 'Contract ended') + ' · ' + c.name,
  )
}
// Reuse the streaming system for fast travel, preserving monsters, stock,
// discovery, and unfinished business in the district the hero left.
export function fieldStones(g) {
  return Object.entries(g.atlas).flatMap(([area, book]) =>
    [0, 1].filter((bank) => book.stones?.[bank]).map((bank) => waystone(+area, bank)),
  )
}
export function canUseStone(g) {
  return !!(
    g.town &&
    here(g, 'waypoint') &&
    g.town.depart == null &&
    !g.deep &&
    !g.trip &&
    !g.outing &&
    !g.contract &&
    !decision(g) &&
    ['walk', 'win', 'stop', 'discover'].includes(g.town.anchor?.phase) &&
    !g.explore.retreat
  )
}
// Leaving the victory screen to explore must keep the beacon available
// for the later move to the next chapter.
function reopenBeacon(g) {
  if (g.town?.anchor?.phase !== 'win') return
  const beacon = site(g, 'exit')
  if (beacon) beacon.visited = false
}
// Change regions only at a physical town waypoint. Never suspend a
// dungeon, quest map, battle, retreat, pending choice or castle interior.
export function canCross(g,auto=false) {
  return canUseStone(g) && !g.castle && !g.town.prologue && !g.hero.motion &&
    !g.enemies.length && g.town.anchor.phase!=='win' && !g.town.invite &&
    !g.town.trade && (!g.town.auto || auto) && !g.town.destination
}
export function crossChapter(g,cycle) {
  const auto=idleDestination(g)?.cycle===cycle && g.idle
  if(!canCross(g,auto))return false
  const dest=connections(g).find(c=>c.cycle===cycle)
  if(!dest)return false
  const landing=changeWorld(g,dest)
  const port=byId[g.homeId]
  g.town=null
  g.pendingTown=false
  g.cast=g.targetId=g.site=null
  g.fx=[]
  g.wait=0
  g.phase='walk'
  g.townAI.threats=[]
  delete g.hero.motion
  if(landing){
    Object.assign(g.hero,landing.point)
    Object.assign(g,landing.anchor)
  } else {
    const gate=gateAt(port.area,g.worldSeed)
    Object.assign(g.hero,{x:gate.x,z:gate.z,side:false,facing:0,moving:false})
    g.trail=gate.x
    surroundings(g)
    const door=site(g,'settlement')
    if(door)door.visited=true
    observe(g)
  }
  if(g.policy===CLICK&&!g.explore.order)anchor(g)
  recalc(g)
  requestTown(g,{what:'crossing',text:dest.label},port.id)
  g.town.at='waypoint'
  g.town.exploring=false
  if(!auto)g.town.waitForOrder=true
  return true
}
export function useStone(g, id) {
  if (!canUseStone(g)) return false
  const dest = fieldStones(g).find((s) => s.id === id)
  if (!dest || !surface(g).free(dest.x, dest.z)) return false
  reopenBeacon(g)
  restoreApproach(g)
  if (g.caravan) leaveTrader(g)
  if (g.idle) setIdle(g, false)
  g.town = null
  g.phase = 'walk'
  g.site = null
  g.wait = 0
  g.pendingTown = false
  g.cast = g.targetId = null
  g.fx = []
  const n = g.explore
  n.track = []
  n.pin = n.order = n.safeRoute = n.seek = n.help = null
  clearPath(g)
  bearings(g)
  Object.assign(g.hero, { x: dest.x, z: dest.z, side: false, facing: 0, moving: false })
  g.trail = dest.x
  surroundings(g)
  frontier(g)
  if (g.policy === CLICK) anchor(g)
  observe(g)
  fx(g, g.hero, 'burst', 0.9, { color: '#66fff1', r: 2.5 })
  log(g, 'map', areaNames(g)[dest.area] + ' · ' + dest.title + ' waypoint', '#82fff0')
  return true
}
export function surveyAvailable(g) {
  return !!(g.contractsOpen && g.area === byId.kilnreach.area && g.site === 'dungeon' && atEntrance(g))
}
export function door(g, enter, delve = false, survey = null) {
  if (g.phase !== 'door' || g.town || g.deep || !under(g.site) || (enter && !atEntrance(g))) return false
  if (survey != null && (!enter || delve || !surveyAvailable(g) || ![0,1].includes(survey))) return false
  const k = g.site
  delete g.routineDoor
  g.phase = 'walk'
  g.wait = 0
  g.site = null
  if (!enter) {
    g.explore.skipped.push(k)
    log(g, 'map', 'Passed ' + nameAt(g, k))
    return
  }
  const hidden = k === 'postern'
  const d = underground(g, hidden ? 'dungeon' : k)
  if (!delve && survey == null && availableTale(g,k)) setTale(g,d)
  if (survey != null) {
    fitSurvey(d, survey)
    // Only the site and choice persist between visits. Every visit rolls a new layout.
    const record = (g.ruinPlans ??= {})[g.area + ':' + k] ??= {}
    record.last = survey
    log(g, 'map', 'Seal broken · ' + ruinChoices[survey][0], '#85edf5')
  }
  memory(g)[d.kind + 'Trips'] = d.visit + 1
  if (delve) d.run.limit = delve === 5 ? 5 : 3
  d.run.repeat = !!memory(g).claimed[d.kind]
  if (hidden) d.run.via = k
  enterFloor(g, d)
  return true
}
function enterFloor(g, d) {
  const k = d.kind,
    hidden = d.run.via === 'postern' && d.run.floor === 1
  g.deep = d
  g.phase = 'walk'
  g.site = null
  g.wait = 0
  g.cast = g.targetId = null
  g.wild = g.wild.filter((e) => !e.below)
  g.enemies = []
  g.fronts = []
  for (const u of party(g)) {
    u.hero.motion = null
    u.ruptures = u.undertow = u.imprint = u.burning = u.emberTrail = u.echoAt = null
    u.echo = 0
  }
  placeTerrain(g)
  g.fx = []
  const [start, hall, den, passage, sanctum] = d.rooms
  if (hidden) {
    d.via = 'postern'
    if (!d.lines.some((line) => line[0] === passage && line.at(-1) === sanctum))
      d.lines.push([passage, { x: sanctum.x, z: passage.z }, sanctum])
    d.taken.passage = true
    d.wing = 'passage'
  }
  const spawn = hidden ? passage : start
  Object.assign(g.hero, { x: spawn.x, z: spawn.z, facing: Math.atan2(d.axis.x, d.axis.z), moving: true })
  if (d.survey === 0) {
    const q = d.rooms.find(room => room.kind === 'survey')
    d.surfaces.push({
      kind: 'water', type: 'Charged water', surface: true,
      x: q.x, z: q.z, r: 3.4, base: 3.4, t: 0,
    })
    wildGroup(g, q, ['wisp', 'wisp'], 'under-survey', 'Flood warden')
  }
  let packs = tales[d.tale]?.packs
  if(d.tale===17){
    packs=packs.map(p=>p.slice())
    if(d.crew[0])packs[0].pop()
    if(d.crew[2])packs[2].shift()
  }
  if(d.tale===17&&Couriers.link(g,3)?.step==='settled'){
    packs[1]=packs[1].slice(0,Math.max(1,packs[1].length-1))
    d.singer=true
    log(g,'map','Sola led a patrol away from the choir.','#8befce')
  }
  if (!hidden) wildGroup(g, hall, packs?.[0] || (k === 'cave' ? ['slime', 'imp'] : ['bone', 'bone']), 'under-hall')
  wildGroup(g, den, packs?.[1] || ['stone', 'slime'], 'under-den')
  if (d.locked) Object.assign(g.wild.at(-2), { keyGuard: true, title: 'Gate patrol', special: 1.2 })
  if (!hidden) wildGroup(g, passage, packs?.[2] || ['wisp', 'imp'], 'under-passage')
  const key = resident(g.area, k, d.run.floor, g.contract)
  d.bossKey = key
  const title = bosses[key].name
  wildGroup(g, sanctum, packs?.[3] || [k === 'cave' ? 'imp' : 'stone', 'bone', 'wisp'], 'under-guard', title)
  const boss = g.wild.at(-3)
  boss.boss = true
  boss.size = k === 'cave' ? 1.55 : 1.46
  d.bossId = boss.id
  embody(boss, key, d.run.floor, g.postgame && g.contract?.expedition ? 8 : g.area)
  encounterRecord(g, key)
  const keeper = keepers.find((q) => q.name === title)
  if (keeper && keeper.kind === k && d.run.floor === 1) boss.keeper = keeper.index
  const bell = d.rooms.find((r) => r.kind === 'belfry')
  if (bell) {
    wildGroup(g, bell, ['stone'], 'under-belfry', keepers[0].name)
    g.wild.at(-1).keeper = 0
    embody(g.wild.at(-1), 'bell')
  }
  for (const room of d.rooms)
    if (room.role === 'nest') wildGroup(g, room, themes[d.theme].enemies, 'under-' + room.kind)
  const power = floorPower(d.run.floor)
  for (const e of g.wild)
    if (e.below) {
      e.max = e.hp = round(e.hp * power.life)
      e.dmg *= power.damage
      if (e.bossKey) continue
      if ((e.pack === 'under-hall' && e.kind !== 'slime') || e.kind === 'imp') e.spark = 'oil'
      else if (['under-den', 'under-belfry'].includes(e.pack) || e.kind === 'wisp') e.spark = 'water'
    }
  log(
    g,
    'map',
    d.tale ? tales[d.tale].title : nameAt(g, k) + ' · ' + themes[d.theme].name + ' · ' + d.run.floor + '/' + d.run.limit,
    themes[d.theme].color,
  )
  observe(g)
}
// A supply run suspends this exact floor. The town portal ends on the
// approach trail, and the party walks back through the same entrance.
export function returnToTrail(g) {
  const d = g.deep
  if (!d || g.town) return
  if (g.site === 'portal') {
    returnFromDepth(g)
    g.phase = 'walk'
    g.wait = 0
    g.site = null
    return
  }
  const k = d.run.via || d.kind,
    gate = site(g, k)
  const { x, z, facing } = g.hero
  const stored = (memory(g).shelters ??= {})
  stored[k] = {
    d,
    x,
    z,
    facing,
    wild: g.wild.filter((e) => e.below),
    phase: g.phase,
    wait: g.wait,
    site: g.site,
    find: g.find,
  }
  g.deep = null
  g.wild = g.wild.filter((e) => !e.below)
  g.fx = []
  g.phase = 'walk'
  g.site = null
  g.wait = 0
  const m = surface(g)
  const p =
    [...g.explore.track]
      .reverse()
      .find((q) => dist(q, gate) > 6 && dist(q, gate) < 12 && m.free(q.x, q.z)) ||
    nearest(m, { x: gate.x, z: gate.z + Math.sign(base(g.area) - gate.z || 1) * 6 })
  Object.assign(g.hero, { x: p.x, z: p.z, facing: 0, moving: false })
  g.trail = p.x
  const n = g.explore
  clearPath(g)
  bearings(g)
  n.track = []
  if (g.policy === CLICK) anchor(g, gate)
  n.pin = { kind: 'pin', x: gate.x, z: gate.z, label: 'Returning to ' + nameAt(g, k) }
  observe(g)
}
function resumeFloor(g, k) {
  const m = memory(g),
    s = m.shelters?.[k]
  if (!s) return false
  delete m.shelters[k]
  g.deep = s.d
  g.wild.push(...s.wild)
  Object.assign(g, { phase: s.phase, wait: s.wait, site: s.site, find: s.find, fx: [] })
  Object.assign(g.hero, { x: s.x, z: s.z, facing: s.facing, moving: false })
  log(g, 'map', 'Resumed ' + nameAt(g, k) + ' · Floor ' + g.deep.run.floor, '#95fff2')
  return true
}
function returnFromDepth(g) {
  reclaim(g)
  const d = g.deep,
    k = d.run?.via || d.via || d.kind,
    gate = site(g, k)
  const h = g.hero
  g.wild = g.wild.filter((e) => !e.below)
  g.fx = []
  g.echo = 0
  g.deep = null
  if (g.policy === CLICK) anchor(g, gate)
  Object.assign(h, { x: gate.x, z: gate.z, facing: 0, moving: false })
  g.trail = h.x
  clearPath(g)
  gate.visited = true
  if (d.taken.vault) memory(g).claimed[k] = true
  observe(g)
  fx(g, h, 'burst', 0.95, { r: 2.35, color: '#89dbff' })
  log(g, 'map', nameAt(g, k) + (d.taken.vault ? ' cleared' : ' · Left before the vault'), '#b2ffa1')
}
function passageReward(g) {
  const gate = site(g, 'postern')
  if (!gate || memory(g).claimed.postern) return
  memory(g).claimed.postern = gate.visited = true
  const region = floor(g.area / 3)
  const it = item(g, [9, 6, 11][region], 3, gearTier(g, g.area, 2))
  it.name = ['Ferryman’s Compass', 'Cindergrip', 'Moonlit Astrolabe'][region]
  it.requires = null
  stash(g, it)
  log(g, icons[it.slot], nameAt(g, 'postern') + ' · ' + it.name, colors[it.quality])
  autoDress(g)
  return it
}
function roomReached(g, s) {
  const d = g.deep
  if (d.taken[s.kind] || (s.kind === 'vault' && !d.slain)) return
  if (d.tale && !d.taken.guide && s.kind !== 'guide') return
  if (s.kind === 'survey' && d.survey === 0 &&
      [...g.wild, ...g.enemies].some(e => e.pack === 'under-survey' && e.hp > 0)) return
  d.taken[s.kind] = true
  const room = d.rooms.find((q) => q.kind === s.kind)
  if (d.tale && s.kind === 'guide') {
    g.phase = 'offer'
    g.site = 'guide'
    g.wait = 5
    log(g,'map',tales[d.tale].npc + ' · ' + tales[d.tale].title)
    return
  }
  if (d.tale && s.kind === 'den') {
    const t = tales[d.tale]
    if(d.tale===11){
      // The spillway is shorter when the emergency chute is open.
      const [, ,den,pass]=d.rooms
      if(!d.answer)d.lines.push([den,pass])
      else {
        d.lines.push([den,{x:den.x,z:den.z+7},{x:pass.x,z:den.z+7},pass])
      }
    }else d.lines.push([d.rooms[2],d.rooms[3]])
    passageOpened(d)
    if (!d.answer && [1,10,11,14,16,17].includes(d.tale)) {
      const guard=g.wild.find(e=>e.below && e.pack==='under-guard' && e.kind==='wisp' && !e.boss)
      if(guard)g.wild.splice(g.wild.indexOf(guard),1)
    }
    if (!d.answer && [2,13].includes(d.tale)) {
      for (const p of d.surfaces) if (p.oven) Object.assign(p, {kind:'water',type:'Charged water',t:0})
      for (const e of g.wild) if (e.below && e.pack==='under-guard' && e.spark==='oil') e.spark='water'
    }
    g.gems += 3
    log(g,'gem',room.title + ' · +3 crystals')
    fx(g,room,'burst',1.3,{r:3,color:'#affff2'})
    notice(g,room.title,t.beats[d.answer],3.8)
    return
  }
  if (s.kind === 'survey' && d.survey != null) {
    const dry = d.survey === 1
    if (!dry) g.ore = (g.ore || 0) + 2
    const message = dry ? 'Beyond the hall patrol' : '+2 star ore'
    fx(g, room, 'burst', 1, { r: 2, color: dry ? '#ffde83' : '#74eaff' })
    log(g, dry ? 'map' : 'gem', room.title + ' · ' + message, '#9deeff')
    return
  }
  if (turnValve(d, room)) {
    const done = d.valves === 3
    const msg = done
      ? 'Furnace quenched · A treasury passage opened'
      : 'Find the second sluice to cool the vault'
    log(g, 'map', room.title + ' · ' + msg, '#7bf5ec')
    notice(g, done ? 'Both sluices open' : room.title + ' · 1/2', msg, 2.3)
    fx(g, room, 'burst', 1.1, { r: 3, color: '#74f8ef' })
    return
  }
  if (room?.role === 'seam') {
    g.ore = (g.ore || 0) + 1
    log(g, 'gem', 'Star ore seam · +1 star ore', '#ffca77')
    fx(g, room, 'burst', 1, { r: 1.8, color: '#ffca77' })
    return
  }
  if (room?.role === 'spring') {
    heal(g, g.hero.max * 0.35, true, "Exploration")
    g.kit = min(3, g.kit + 1)
    log(g, 'potion', 'Miner’s spring · Restored')
    fx(g, room, 'burst', 1, { r: 1.8, color: '#75ffb7' })
    return
  }
  if (['den', 'passage'].includes(s.kind)) d.wing ??= s.kind
  if (s.kind === 'reliquary') {
    const p = d.inscription
    p.start = g.seconds
    g.ore = (g.ore || 0) + 1
    const msg = [
      'Light both side chambers',
      'Open the vault in 60 seconds',
      'Reach the vault without drinking a potion',
    ][p.objective]
    notice(g, 'Echo reliquary', msg, 3)
    log(g, 'gem', '+1 star ore · ' + msg + ' for an Epic item', '#b3f7ff')
    return
  }
  if (s.kind === 'archive') {
    const it = rollDrop(g, item(g, floor(r() * slots.length), 3, gearTier(g, g.area, 2)))
    g.gems += 4
    stash(g, it)
    autoDress(g)
    lootFlash(g, s, it)
    log(g, 'gem', 'Hidden treasury · ' + it.name + ' and 4 crystals', '#e1abff')
    notice(g, 'Hidden treasury', it.name + ' · +4 crystals', 2.7)
    return
  }
  if (s.kind === 'vault') {
    const k = d.kind
    bringPortalToVault(g)
    // Commit the find with the loot before offering either destination.
    const run = d.run
    if (run.floor === 1) {
      memory(g).claimed[k] = true
      site(g, k).visited = true
      if (d.via === 'postern') passageReward(g)
    }
    const best = (memory(g).bestFloor ??= {})
    best[k] = max(best[k] || 0, run.floor)
    g.hero.facing = 2.17
    const echo = d.inscription
    if (
      echo?.start != null &&
      !echo.paid &&
      [d.taken.den && d.taken.passage, g.seconds - echo.start <= 60, d.slain && !echo.usedPotion][
        echo.objective
      ]
    ) {
      echo.paid = true
      const treasure = rollDrop(g, item(g, echo.order[0] + 5, 3, gearTier(g, g.area, 2)))
      stash(g, treasure)
      log(g, 'gem', 'Echo challenge · ' + treasure.name, '#cbb2ff')
    }
    const firstCave = !run.repeat && run.floor === 1 && k === 'cave' && g.area === 0 && !g.cycle
    // The boss owns the equipment drop. Standard vaults stock the forge.
    // Keep the first weapon, deeper-floor prizes and repeat farming runs.
    const supplies = d.bossPrize && !firstCave && run.floor === 1 && !run.repeat
    const n = 25 + g.area * 6
    const crystals = k === 'cave' ? 7 : 3
    let prize
    if (supplies) {
      const ore = k === 'cave' ? 1 : 2
      g.ore = (g.ore || 0) + ore
      prize = '+' + ore + ' star ore'
      log(g, 'gem', 'Vault · ' + prize + ' · +' + n + ' gold', '#aee8fa')
    } else {
      const loot = item(
        g, firstCave ? 0 : floor(r() * slots.length),
        min(4, (k === 'cave' ? 2 : 3) + floor(g.area / 6) + floor((run.floor - 1) / 2)),
        gearTier(g, g.area, 1 + floor((run.floor - 1) / 2)),
      )
      if (firstCave) stamp(loot, {vanguard:'embers', arcanist:'astral', ranger:'swiftwing', reaver:'harrow'}[g.archetype] || 'embers')
      else rollDrop(g, loot)
      infuse(g, loot, loot.luck, 0.45)
      stash(g, loot)
      autoDress(g)
      prize = loot.name
      log(g, icons[loot.slot], prize + ' · +' + n + ' gold', colors[loot.quality])
      lootFlash(g, g.hero, loot)
    }
    g.gold += n
    g.gems += crystals
    xp(g, 30 + g.area * 3)
    fx(g, g.hero, 'burst', 1.4, { r: 2.75, color: '#ffcf62' })
    notice(g, 'Vault opened', prize + ' · +' + n + ' gold · +' + crystals + ' crystals', 3.25)
    const finale = finishTale(g,d)
    if (finale) {
      g.find.ending = finale
      log(g,'map',tales[d.tale].title + ' · ' + finale,'#9debd2')
      g.wait = 6
    }
    if (run.limit > 1) {
      run.purse = stake(run.floor)
      g.site = 'descent'
      if (run.floor === run.limit) resolveVault(g, false)
    } else g.site = 'portal'
  } else if (s.kind === 'sanctum') {
    if (d.slain) log(g, 'bag', 'The vault is open', '#ffcc69')
  } else if (s.kind === 'den' || s.kind === 'passage') {
    const gems = s.kind === 'den'
    if (gems) g.gems += 3
    else {
      g.kit = min(3, g.kit + 1)
      heal(g, g.hero.max * 0.28, true, "Exploration")
    }
    log(g, gems ? 'gem' : 'potion', gems ? 'Crystal seam · +3 crystals' : 'Healing font · Restored')
    fx(g, g.hero, 'burst', 0.82, { color: gems ? '#df99ff' : '#78ffae', r: 1.7 })
  }
}
// A town job borrows the region's real outdoor grid. Keep the original
// expedition, even a rescue or an underground room, in one suspended frame.
const suspended = [
  'castle',
  'area',
  'stops',
  'explore',
  'wild',
  'deep',
  'trip',
  'find',
  'shop',
  'trail',
  'fx',
  'town',
  'handled',
]
// Accepting from the counter reserves the quest. Only a separate departure
// command (or an automated visit) starts travel and suspends the world.
export function acceptJob(g,index) {
  if (!here(g,'localJob') || g.outing || g.town.depart!=null) return false
  const t=home(g), v=local(g), q=localStories(g,t)[index]
  if (!q || !v.unlocked || !['available','declined'].includes(v.jobs[index])) return false
  v.jobs[index]='accepted'
  const town=g.town
  town.invite=null
  town.guided=town.exploring=false
  town.waitForOrder=true
  town.message='Quest accepted'
  log(g,'leaf','Accepted · '+q.title,t.accent)
  return true
}
export function startJob(g, index) {
  if (!here(g, 'localJob') || g.outing) return false
  const t = home(g),
    q = localStories(g, t)[index],
    v = local(g)
  if (!q || !v.unlocked || v.jobs[index] === 'done') return false
  if (!walkTown(g, 'gate', false)) return false
  g.town.depart = index
  if(v.jobs[index]!=='accepted') log(g, 'leaf', 'Accepted · ' + q.title, t.accent)
  return true
}
export function beginJob(g, index) {
  if (!g.town || g.town.depart !== index || !here(g, 'gate')) return false
  const t = home(g),
    q = localStories(g, t)[index],
    v = local(g)
  g.town.depart = null
  const { x, z, facing, moving, side } = g.hero
  const saved = Object.fromEntries(suspended.map((k) => [k, g[k]]))
  delete g.castle
  g.outing = { townId: t.id, index, step: 0, saved, hero: { x, z, facing, moving, side } }
  v.jobs[index] = 'active'
  g.town = null
  g.trip = null
  g.deep = null
  g.area = t.area
  g.phase = 'walk'
  g.site = null
  g.wait = 0
  g.wild = []
  g.fx = []
  g.echo = 0
  g.stops = []
  if (!memory(g)) setup(g)
  const gate = gateAt(t.area, g.worldSeed),
    points = backroads(t.area, index)
  // The captive can be in an unmarked patch of forest. Keep objectives on walkable ground.
  for (const point of points) Object.assign(point, nearest(field(g), point))
  const stalls = waypoints(t.area)
    .filter((s) => isTown(s.kind))
    .map((s) => ({ ...s, visited: true }))
  g.stops = [{ ...gate, visited: true }, ...stalls, ...points.map((p) => ({ ...p, visited: false }))]
  Object.assign(g.hero, { x: gate.x, z: gate.z, facing: 0, moving: true, side: false })
  g.trail = gate.x
  g.explore = { goal: null, path: [], track: [], pin: null, skipped: [], tick: 0, seed: memory(g).seed }
  for (const s of [gate, ...points]) memory(g).seen[s.kind] = true
  const hunt = q.stages.findIndex(([type]) => type === 'hunt')
  const guard = hunt >= 0 ? hunt : points.length - 1
  for (const [i, p] of points.entries()) {
    if (i === guard) wildGroup(g, p, q.pack, 'job' + i, q.foe)
    else if (i === 0) wildGroup(g, p, [q.pack[1]], 'job' + i)
  }
  observe(g)
  log(g, 'leaf', t.name + ' · ' + q.title, t.accent)
  return true
}
export function declineJob(g, i) {
  if (!here(g, 'localJob') || g.outing || !localStories(g, home(g))[i] || local(g).jobs[i] !== 'available')
    return
  return abandon(g, home(g), i)
}
export function decideTown(g, t, choice) {
  const option = t && decisions[t.id]?.options.find(([key]) => key === choice)
  if (!option || !canDecide(g, t)) return false
  const v = g.settlements[t.id]
  v.choice = choice
  reputation(g, t.id, 'choice')
  if (t.id === 'hearthmere' && pipSaved(g)) letter(g)
  if (choice === 'smith') {
    v.jobs.push('available')
    if (g.town?.id === t.id && g.town.auto && g.idleQuests && !g.town.queue.includes('localJob'))
      g.town.queue.unshift('localJob')
  }
  log(g, option[1], t.name + ' · ' + option[2], t.accent)
  remember(g, 'place', 'outcome-' + t.id, t.name + ' · ' + option[2], 'towns')
  if (g.town?.id === t.id) {
    g.town.message = option[2]
    g.town.delay = 2.5
  }
  if (g.area === t.area && !g.town && !g.deep && !g.trip && !g.outing && g.phase === 'walk') frontier(g)
  return true
}
export function applyTownPlans(g) {
  if (!g.idle) return
  for (const t of towns) {
    const pref = g.settlements[t.id].preference
    if (pref && pref !== 'later') decideTown(g, t, pref)
  }
}
export function abandon(g, t, i) {
  const v = g.settlements[t.id]
  if (!v.unlocked || v.jobs[i] !== 'available') return false
  v.jobs[i] = 'declined'
  if (i === 0 && !v.raid) {
    v.raid = 'active'
    log(g, 'attack', decisions[t.id].raid + ' occupy the road to ' + t.name, '#ff997d')
  } else log(g, 'leaf', 'Declined · ' + localStories(g, t)[i].title)
  return true
}

// Only materialize changes on the current surface. A town visit, an outing,
// or a portal can suspend this district while a decision is made elsewhere.
function frontier(g) {
  if (g.deep || g.outing || g.trip || g.contract || g.town) return
  const t = townAt(g.area)
  if (!t) return
  const v = g.settlements[t.id]
  if (hasPassage(g, t) && !site(g, 'postern')) {
    const p = passagePoint(t)
    g.stops.push({ ...p, visited: !!memory(g).claimed.postern })
  }
  if (
    v.raid === 'active' &&
    !g.wild.some((e) => e.pack === 'raiders') &&
    !g.enemies.some((e) => e.pack === 'raiders')
  ) {
    wildGroup(g, raidPoint(t), ['bone', 'wisp', 'imp'], 'raiders', decisions[t.id].raid)
    for (const e of g.wild.slice(-3)) {
      e.hp = e.max = round(e.max * 1.45)
      e.dmg *= 1.3
    }
  } else if (v.raid === 'relieved' && g.wild.some((e) => e.pack === 'raiders')) {
    g.wild = g.wild.filter((e) => e.pack !== 'raiders')
  }
}

function letter(g) {
  g.pipLetter =
    g.settlements.hearthmere.choice === 'crossing'
      ? 'Pip’s letter · The west bank mail arrives before sunrise now.'
      : 'Pip’s letter · The ferry brought Tess a whole crate of reeds.'
  log(g, 'leaf', g.pipLetter)
}
function finishJob(g, success) {
  reclaim(g)
  const o = g.outing,
    q = jobFor(g),
    t = byId[o.townId]
  for (const k of suspended) g[k] = o.saved[k]
  Object.assign(g.hero, o.hero, { anim: 0, flash: 0 })
  g.outing = null
  g.homeId = t.id
  g.enemies = []
  g.phase = 'town'
  g.wait = 0
  g.site = null
  const v = local(g)
  const a = g.town
  a.open = null
  a.message = ''
  a.target = null
  a.auto = g.idle
  a.queue = g.idle ? a.queue.filter((k) => !['gate', 'portal', 'localJob'].includes(k)) : []
  a.at = null
  a.reason = { what: 'job', text: 'Back in ' + t.name }
  a.node = 'gate'
  a.path = []
  a.wish = null
  a.depart = null
  Object.assign(g.hero, { facing: Math.PI, moving: false })
  v.jobs[o.index] = success ? 'done' : 'available'
  if (success) {
    if (o.index === 0) {
      v.earned = true
      if (v.raid === 'active') v.raid = 'relieved'
      applyTownPlans(g)
      if (canDecide(g, t)) log(g, 'leaf', t.keeper + ' needs a decision · Open Quests', t.accent)
    }
    if (o.index === 2 && t.id === 'kilnreach') {
      v.smith = true
      witnessRescue(g, log, o.witness)
    }
    if (o.index === 1 && !g.cycle && t.id === 'hearthmere') (g.shore ??= {}).fenHome = true
    const it = item(g, q.slot, q.quality, jobTier(g,q))
    it.name = q.gift
    if (q.favor) {
      if (o.index === 0 && v.stock?.[t.slot]) v.stock[t.slot].stone = t.region
      log(g, 'gem', q.favor, t.accent)
    }
    if (!q.favor && t.id === 'hearthmere' && o.index === 0) {
      stamp(it, 'ferry')
    }
    g.gold += q.gold
    stash(g, it)
    xp(g, q.xp)
    autoDress(g)
    log(g, 'leaf', 'Completed · ' + q.title, t.accent)
    log(g, icons[it.slot], it.name + ' · +' + q.gold + ' gold · +' + q.xp + ' XP', colors[it.quality])
    a.reward = o.index
    const favor = reputation(g, t.id, 'job', o.index)
    reviewReward(g, it, q, { favor, ending: q.ending ? t.keeper + ' · “' + q.ending + '”' : '', council: o.index === 0 && canDecide(g, t) ? t.id : null, town: t.id })
    if (g.idle) {
      a.message = q.gift + ' · +' + q.xp + ' XP'
      a.delay = 1.85
      // A local job can unlock a requested commission during this very visit.
      if (
        g.contractMode === 'commission' &&
        idlePosting(g, t) === commission &&
        !a.queue.includes('waypoint')
      )
        a.queue.push('waypoint')
      if (g.idleQuests && v.jobs.includes('available') && !a.queue.includes('localJob'))
        a.queue.push('localJob')
    } else if (a.guided) {
      if(g.pauses?.singleJob && a.foot){
        a.guided=false
        if(v.jobs.includes('available'))log(g,'map','More work available · Local quests in '+t.name)
      }
      a.message = q.gift + ' · +' + q.xp + ' XP'
      a.delay = 2
    } else walkTown(g, 'localJob', false)
  } else {
    g.hero.hp = g.hero.max
    g.kit = 3
    g.potCD = 0
    a.guided = false
    a.message = 'Recovered in ' + t.name
    a.delay = 1
    log(g, 'leaf', 'Returned to ' + t.name + ' · Job available again')
  }
  if (g.idle) {
    if (!a.queue.includes('localJob') && success) a.queue.unshift('localJob')
    a.queue.push(a.foot ? 'gate' : 'portal')
  }
}
function jobReached(g, goal) {
  const o = g.outing,
    q = jobFor(g)
  if (goal.kind === 'settlement') {
    if (o.step === q.stages.length) finishJob(g, true)
    return
  }
  if (goal.kind !== 'errand' + o.step) return
  const [type, task] = q.stages[o.step]
  const s = site(g, goal.kind)
  // An objective guarded by an enemy cannot be taken by slipping past it.
  if (g.wild.some((e) => e.pack === 'job' + o.step)) return
  s.visited = true
  o.step++
  if (type === 'rescue') {
    o.escort = true
    if (o.townId === 'kilnreach' && o.index === 2) o.witness = rescueSnapshot(g)
  }
  fx(g, s, 'burst', 1.18, { color: '#ffe584', r: 2.2 })
  log(g, 'leaf', '✓ ' + task, '#c8f8af')
  notice(g, task + ' ✓', objectiveText(g), 1.56)
}
export function leaveGate(g) {
  if (!g.town || !here(g, 'waypoint') || g.outing) return false
  const t = home(g)
  if (g.idle) setIdle(g, false)
  if (!walkTown(g, 'gate', false)) return false
  g.town.depart = 'leave'
  return true
}
export function beginDeparture(g) {
  if (!g.town || g.town.depart !== 'leave' || !here(g, 'gate')) return false
  const t = home(g)
  const { x, z } = gateAt(t.area, g.worldSeed)
  reopenBeacon(g)
  restoreApproach(g)
  g.town = null
  if (g.deep || g.trip) reclaim(g)
  if (g.trip) g.quests[g.area] = 'unseen'
  g.deep = g.trip = null
  g.wild = g.wild.filter((e) => !e.below && !e.side)
  g.phase = 'walk'
  g.site = null
  g.fx = []
  Object.assign(g.hero, { x, z, side: false })
  g.explore.track = []
  g.explore.pin = g.explore.safeRoute = null
  clearPath(g)
  bearings(g)
  surroundings(g)
  const gate = site(g, 'settlement')
  gate.visited = true
  Object.assign(g.hero, { x: gate.x, z: gate.z, facing: 0 })
  g.trail = gate.x
  if (g.policy === CLICK) anchor(g)
  g.explore.track = []
  observe(g)
  log(g, 'map', t.name + ' · Departed through the gate', t.accent)
  return true
}

function revisitStop(g, stop) {
  const n = g.explore
  stop.visited = false
  n.skipped = n.skipped.filter((k) => k !== stop.kind)
  n.goal = { kind: stop.kind, x: stop.x, z: stop.z, ordered: true }
}
function reached(g, goal) {
  if (goal.kind === 'keep' && onRoad(g)) return enterKeep(g)
  if (goal.kind === 'intercept') return endApproach(g)
  clearPath(g)
  g.hero.moving = false
  if (g.contract) {
    if (goal.kind === 'pin') nav(g).pin = null
    contractReached(g)
    return
  }
  if (g.outing) {
    jobReached(g, goal)
    return
  }
  if (goal.kind === 'safe') {
    g.explore.safeRoute = null
    bearings(g, true)
    if (goal.label !== 'Returning stronger' && goal.label !== 'Revisiting a blocked trail') log(g, 'leaf', 'Back on safer ground')
    return
  }
  if (goal.kind === 'withdraw') {
    const scout = g.explore.retreat?.scout
    const emergency = g.explore.retreat?.emergency
    const gate = g.explore.retreat?.gate
    bearings(g, true)
    if (emergency) {
      for (const member of party(g)) if (member.hero.hp > 0) heal(member, member.hero.max * 0.34, true, "Rest")
      log(g, 'leaf', 'Wounds bound · Recovering on safer ground', '#9debce')
      if (
        gate &&
        !autoRetry(g) &&
        style(g) === 'chill' &&
        !g.pendingTown &&
        !g.manual &&
        g.policy !== CLICK
      ) {
        g.explore.regroup = { ...gate, detour: saferWork(g, null, gate) }
      }
      return
    }
    if (scout && !g.manual && g.policy !== CLICK && g.wild.some((e) => e.id === scout)) {
      g.explore.safeRoute = {
        x: g.hero.x,
        z: g.hero.z,
        kind: 'safe',
        label: 'Intercepting outrider',
        scout,
      }
      const job = saferWork(g, scout)
      if (job) {
        g.explore.goal = job
        g.explore.help = false
        log(g, 'map', 'Regrouping · ' + job.label, '#a8efb0')
      } else log(g, 'attack', 'Outrider in pursuit · Seize the battle plans', '#ffda89')
      return
    }
    log(g, 'leaf', g.explore.help ? 'Seeking safer work' : 'Looking for safer ground', '#a8efb0')
    return
  }
  if(goal.village!=null){
    const v=memory(g).outpost
    if(goal.village>=4){if(v&&v.tour===goal.village)delete v.tour;return}
    if(v?.tour===goal.village)visitVillage(g,goal.village)
    return
  }
  if (goal.kind === 'ramble') return
  if (goal.kind === 'wander') {
    const end = reachedTrail(g)
    if (end) {
      if (end.glint) g.gems += 2
      const msg = (end.glint ? 'Found 2 crystals · ' : '') +
        (g.explore.goal?.kind === 'ramble' && !g.deep ? 'Exploring beyond the trail' : 'Turning back')
      log(g, end.glint ? 'gem' : 'map', end.title + ' · ' + msg)
      if (g.deep) notice(g, end.title, msg, 1.5)
    }
    return
  }
  if (g.deep) {
    if (goal.kind === 'pin') {
      g.deep.pin = null
      inspectOrder(g, g.deep)
      return
    }
    roomReached(g, goal)
    return
  }
  const k = goal.kind
  if (k === 'pin') {
    g.explore.pin = null
    bearings(g)
    log(g, 'map', 'Reached scout marker')
    if(inspectVillage(g))return
    // A deliberate return to a known location can reopen a passed offer.
    const nearby = g.stops.find(
      (p) =>
        memory(g).seen[p.kind] &&
        dist(p, g.hero) < 2.5 &&
        (under(p.kind) || p.kind === 'quest' || isTown(p.kind) || p.kind === 'settlement'),
    )
    if (
      nearby &&
      (nearby.kind !== 'postern' || !memory(g).claimed.postern) &&
      (nearby.kind !== 'quest' || g.quests[g.area] !== 'done')
    ) {
      revisitStop(g, nearby)
    }
    return
  }
  const s = site(g, k)
  memory(g).seen[k] = true
  if (k === 'settlement') {
    s.visited = true
    const t = onBank(g,townAt(g.area))
    g.explore.seek = false
    if (g.policy === CLICK) anchor(g)
    if (unlock(g)) remember(g, 'place', 'town-' + t.id, t.name + ' · Waypoint unlocked', 'towns')
    g.homeId = t.id
    requestTown(g, { what: 'discovery', text: 'Exploring the streets' })
    return
  }
  if (under(k)) {
    if (dist(s, g.hero) > 2.6) return
    if (resumeFloor(g, k)) return
    if (memory(g).claimed[k] && k === 'postern') return
    if (memory(g).claimed[k]) s.visited = true
    if (k === 'postern' && memory(g).claimed.dungeon) {
      const reward = passageReward(g)
      if (reward) notice(g, 'Hidden reliquary', reward.name, 2.8)
      return
    }
    g.phase = 'door'
    g.wait = g.idle ? 2 : 4
    g.site = k
    g.routineDoor = !g.manual && g.policy !== CLICK && !goal.ordered && !availableTale(g,k) && !surveyAvailable(g) && entranceRank(g,k)!=='Challenging'
    if(g.routineDoor && g.pauses?.selectDoors)g.wait=1.25
    g.hero.facing = Math.PI
    log(g, 'map', 'At the entrance to ' + nameAt(g, k), '#ffdb74')
    return
  }
  if (untamed(k)) {
    s.visited = true
    if (memory(g).claimed[k]) return
    memory(g).claimed[k] = true
    const title = nameAt(g, k)
    const detail =
      k === 'wild1' || k === 'wild3'
        ? 'Restored health and potions'
        : k === 'wild0' || k === 'wild4'
          ? 'Found 5 crystals'
          : 'Found 30 gold and 2 crystals'
    if (k === 'wild1' || k === 'wild3') {
      g.kit = 3
      heal(g, g.hero.max * 0.66, true, "Rest")
    } else if (k === 'wild0' || k === 'wild4') g.gems += 5
    else {
      g.gold += 30
      g.gems += 2
    }
    xp(g, 15 + g.area * 2)
    fx(g, s, 'burst', 1.55, { color: '#94fff8', r: 2.4 })
    log(g, 'leaf', title + ' · ' + detail, '#98fce3')
    notice(g, title, detail, 2.1)
    return
  }
  if (cache(k)) {
    s.visited = true
    treasure(g, s)
    return
  }
  if (k === 'grove') {
    s.visited = true
    g.kit = min(3, g.kit + 1)
    heal(g, g.hero.max * 0.39, true, "Standing stones")
    fx(g, s, 'heal', 1.4, { color: '#81ffaa', r: 2.5 })
    log(g, 'leaf', 'Rested by the standing stones')
    notice(g, 'Old standing stones', 'Restored health and a potion')
    return
  }
  if (k === 'tracks' || k === 'runes') {
    s.visited = true
    log(
      g,
      'map',
      k === 'tracks' ? 'Crystal shards lead to a cave' : 'Ancient ruins lead underground',
      '#9fe0ff',
    )
    return
  }
  arrive(g, s, goal.ordered)
}
// A tracked bounty may guide Idle to a previously discovered entrance.
// An order always takes priority. The entrance can only start the job on arrival.
function followKnownLair(g) {
  const n = g.explore
  if (
    !g.idle ||
    !g.contractRisk ||
    n.pin ||
    n.retreat ||
    n.safeRoute ||
    n.seek ||
    g.phase !== 'walk' ||
    g.policy === CLICK
  )
    return
  if(g.lastContract===g.cycle)return
  let target
  if (g.contractMode === 'relic') {
    const quest = contracts[g.wantedRelic]
    if (!quest?.key || quest.risk > g.contractRisk) return
    target = { area: findSite(g, quest.keeper), kind: quest.kind }
  } else if (g.contractMode === 'expedition' && g.contractsOpen) {
    target = itineraryFor(g)
    if (!target || target.risk > g.contractRisk) return
  } else if(g.postgame && g.contractMode==='vault'){
    const known=Object.entries(g.atlas).flatMap(([i,b])=>['cave','dungeon'].filter(k=>
      (k==='cave'||g.contractRisk>1)&&(b.seen[k]||b.claimed[k])&&!b.shelters?.[k]).map(kind=>({area:+i,kind})))
    target=known.sort((a,b)=>Math.abs(a.area-g.area)-Math.abs(b.area-g.area))[0]
    if(!target)return
  } else return
  const { area, kind } = target
  const known = g.atlas[area]
  if (!known || (!known.seen[kind] && !known.claimed[kind]) || known.shelters?.[kind]) return
  if (n.trackedGate === area + kind) return
  const gate = surface(g).parts[area].sites.find((s) => s.kind === kind)
  if (gate && placePin(g, gate)) {
    n.trackedGate = area + kind
    log(g, 'map', 'Following the trail to ' + nameAt({ area }, kind), '#a1f2e2')
  }
}
function scout(g, dt) {
  const n = nav(g)
  n.tick = (n.tick || 0) - dt
  if (n.tick > 0) return
  n.tick = 0.14
  const seen = observe(g)
  if (!g.town && !g.deep && !g.trip && !g.outing && !g.contract) {
    followKnownLair(g)
    const book = memory(g)
    const noted=survey(g,surface(g),book)
    if(noted)log(g,'map',noted,'#f2cd7f')
    const hamlet=discoverHamlet(g,surface(g),book)
    if(hamlet){
      log(g,'map',hamlet.name+' · Hidden village','#ffd56b')
      remember(g,'place','hamlet-'+hamlet.id,hamlet.name+' · Village market and local work','map')
      notice(g,hamlet.name,'Village discovered',3)
      if(!g.manual&&g.policy!==CLICK&&g.policy&&!n.pin)hamlet.tour=2
    }
    const v=book.outpost
    const guest=v&&Couriers.visitorAt(g,v.id)
    // A traveler may arrive after this village was first discovered.
    // Notice them once on a later visit, never while following a user order.
    if(guest?.step==='sent'&&!guest.greeted&&!guest.postponed&&!v.active&&v.tour==null&&
       !g.manual&&g.policy!==CLICK&&g.policy&&!n.pin&&!n.order&&!g.enemies.length&&
       (g.idle?g.idleQuests:g.baseQuests!==false)&&dist(g.hero,v)<9){
      guest.greeted=true
      v.tour=2
    }
    for (const bank of [0, 1]) {
      if (book.stones?.[bank]) continue
      const stone = waystone(g.area, bank)
      if (dist(stone, g.hero) > 5) continue
      ;(book.stones ??= {})[bank] = true
      fx(g, stone, 'burst', 1.25, { r: 2.5, color: '#70ffea' })
      log(g, 'map', stone.title + ' waypoint lit · ' + areaNames(g)[g.area], '#86fff1')
    }
  }
  for (const s of seen) {
    const k = s.kind
    log(
      g,
      cache(k) ? 'bag' : 'map',
      cache(k)
        ? 'A glint in the grass…'
        : k === 'settlement'
          ? 'Spotted the gates of ' + nameAt(g, k)
          : k === 'tracks'
            ? 'Crystals by the trail'
            : k === 'runes'
              ? 'Weathered stones ahead'
              : 'Discovered ' + nameAt(g, k),
      '#ffdf8b',
    )
  }
  if (!g.contract && !g.deep && !g.outing && !g.trip) {
    const e = g.explore
    // Record a crossing after actually reaching the other bank.
    if (
      !e.crossed &&
      offset(g.area, g.hero.x) >= 80 &&
      offset(g.area, g.hero.x) < 84 &&
      Math.abs(g.hero.z - base(g.area)) < 24
    ) {
      e.crossed = true
      const z = (memory(g).last =
        Math.abs(g.hero.z - base(g.area)) < 8
          ? 0
          : field(g).parts[g.area].crossings[g.hero.z < base(g.area) ? 0 : 1])
      log(
        g,
        'map',
        z === 0
          ? 'Crossed the stone ford'
          : z < 0
            ? 'Took the northern bridge'
            : 'Took the southern bridge',
      )
    }
  }
}
// Commands take precedence over a chase. Unpursued foes return to their
// own patrol without granting a kill, loot or a post-combat heal.
function disengage(g, emergency = false) {
  if ((!emergency && g.policy !== CLICK) || g.trip || g.outing || !g.enemies.length) return
  for (const e of [...g.enemies]) {
    if (!emergency && (dist(e, g.hero) < 11 || g.cast?.targetId === e.id)) continue
    if (!emergency && Math.hypot(g.hero.x - e.originX, g.hero.z - e.originZ) < 7) continue
    if (e.namedLeader) {
      lostFight(g, e, log)
      continue
    }
    g.enemies.splice(g.enemies.indexOf(e), 1)
    if (e.styleAI === 'mite') continue
    if (e.captain && e.hp < e.max) {
      e.repairAt = g.seconds + 45
      log(g, 'defend', 'Road captain repairing · Return within 45s to keep the damage', '#ffc179')
    }
    Object.assign(e, {
      ...(emergency ? { escaped: true } : {}),
      returningHome: true,
      wind: null,
      burn: 0,
      chill: 0,
      seal: null,
      bleeds: null,
      venoms: null,
      motion: null,
      braced: 0,
      breach: 0,
      slow: 0,
      reflect: 0,
      moving: false,
    })
    g.wild.push(e)
  }
  if (!g.enemies.length && g.phase === 'fight') {
    g.fronts = []
    for (const member of party(g)){delete member.hero.resonance;syncTactics(member, true)}
    g.phase = 'walk'
  }
}
// Use the whole stride across grid bends. Tiny intermediate vertices
// otherwise steal a frame and make walking speed depend on path complexity.
function followPath(h, path, stride) {
  while (path.length && stride > 0) {
    const q = path[0], d = dist(h, q)
    if (d > 0.00001) {
      face(h, q)
      h.moving = true
    }
    if (d > stride) {
      h.x += (q.x - h.x) * (stride / d)
      h.z += (q.z - h.z) * (stride / d)
      return 0
    }
    h.x = q.x
    h.z = q.z
    path.shift()
    stride -= d
  }
  return stride
}
function march(g, dt) {
  const h = g.hero,
    n = nav(g),
    p = n.order
  if (!p) return
  if (!n.path.length && g.trip) {
    const start = fork(g.area),
      a = start.z - h.z,
      b = start.z - p.z
    const count = Math.ceil(Math.abs(a - b) / 1.4)
    for (let i = 1; i < count; i++) n.path.push(branch(g.area, a + ((b - a) * i) / count))
    n.path.push({ ...p })
  }
  if (!n.path.length) n.path = walkingPath(field(g), h, p)
  if (!n.path.length) {
    anchor(g)
    log(g, 'map', 'Path blocked · Holding here')
    return
  }
  const speed=h.slow>0?2.6:4.5
  if (!g.trip && g.phase!=='fight') steerPath(field(g),h,n.path)
  followPath(h,n.path,g.phase==='fight'?speed*dt:walkDistance(g,dt,speed,n.path))
  if (!g.deep && !g.trip) g.trail = h.x
  if (!n.path.length) {
    if (n.pin) n.inspect = true
    n.pin = null
    n.goal = null
    h.moving = false
  }
}
// Resolve nearby interactables once, on arrival. Passing within sight of
// an entrance or clearing the last foe shouldn't start another expedition.
function inspectOrder(g, n) {
  n.inspect = false
  if(inspectVillage(g))return
  if (g.contract) return contractReached(g)
  if (g.outing) {
    const next = site(g, 'errand' + g.outing.step) || site(g, 'settlement')
    if (next && dist(next, g.hero) < 2.5) {
      if (dist(next, g.hero) > 0.2) {
        n.order = { x: next.x, z: next.z }
        n.pin = { ...n.order, kind: 'pin' }
      } else jobReached(g, next)
    }
    return
  }
  if (g.deep) {
    const d = g.deep
    const s = d.rooms
      .filter(
        (s) =>
          s.kind !== 'entry' &&
          !d.taken[s.kind] &&
          (s.kind !== 'vault' || d.slain) &&
          (s.kind !== 'sanctum' || d.slain) &&
          dist(s, g.hero) < 2.6,
      )
      .sort((a, b) => dist(a, g.hero) - dist(b, g.hero))[0]
    if (s) roomReached(g, s)
    return
  }
  const s = g.stops
    .filter((p) => {
      if (dist(p, g.hero) >= 2.5) return false
      if (under(p.kind)) return p.kind !== 'postern' || !memory(g).claimed.postern
      if (p.kind === 'quest') return g.quests[g.area] !== 'done'
      if (isTown(p.kind) || p.kind === 'settlement') return true
      if (p.kind === 'exit') return !g.postgame && !visiting(g) && memory(g).guardian && g.area === 8
      return !p.visited && p.kind !== 'guardian'
    })
    .sort((a, b) => dist(a, g.hero) - dist(b, g.hero))[0]
  if (!s) return
  if ((s.kind === 'quest' || s.kind === 'settlement' || under(s.kind)) && dist(s, g.hero) > 0.2) {
    n.order = { x: s.x, z: s.z }
    n.pin = { ...n.order, kind: 'pin' }
    return
  }
  g.explore.skipped = g.explore.skipped.filter((k) => k !== s.kind)
  reached(g, s)
}
export function runesInHall(g, dt) {
  const d = g.deep,
    p = d?.inscription,
    h = g.hero
  if (
    d?.surfaces?.some((s) => s.kind === 'oil' && s.t > 0 && dist(s, h) < 5.5) &&
    !g.manual &&
    g.policy !== CLICK &&
    !d.pin
  ) {
    const oil = d.surfaces.find((s) => s.kind === 'oil' && s.t > 0 && dist(s, h) < 5.5)
    if (dist(oil, h) < oil.r + 0.2) move(g, h, h.x - oil.x || 0.01, h.z - oil.z, 3.47 * dt)
    return true
  }
  if (!p || !d.seen.hall || g.enemies.length || g.contract || g.phase !== 'walk') return false
  if (p.open) {
    if (g.policy === CLICK || d.pin || !g.policy || d.taken.reliquary || dist(h, d.rooms[1]) > 13)
      return false
    const next = d.seen.reliquary
      ? d.rooms.find((r) => r.kind === 'reliquary')
      : { x: d.rooms[1].x + 4 * d.axis.x, z: d.rooms[1].z + 4 * d.axis.z }
    if (dist(h, next) < 1.6 && d.seen.reliquary) {
      roomReached(g, next)
      return false
    }
    if (dist(h, next) < 0.1) return false
    approach(g, h, next, 3.47 * dt)
    return true
  }
  if (dist(h, d.rooms[1]) > 5.1) return false
  if (!p.found) {
    p.found = true
    log(
      g,
      'map',
      (p.reverse ? 'Read backwards · ' : 'Read forwards · ') +
        p.order.map((i) => p.pads[i].glyph).join(' → '),
      '#aaf8ee',
    )
  }
  const i = p.pads.findIndex((u) => dist(h, u) < 0.87)
  const want = p.order[p.reverse ? 2 - p.pos : p.pos]
  if (i < 0) p.last = -1
  if (i >= 0 && i !== p.last) {
    p.last = i
    if (i === want) {
      p.pos++
      fx(g, p.pads[i], 'burst', 0.54, { r: 1.3, color: '#87ffda' })
      if (openEcho(d)) {
        log(g, 'map', 'Echo shortcut opened · Find the reliquary', '#a0ffe6')
        notice(g, 'Echo shortcut', 'A new passage through the hall', 2)
        return false
      }
    } else {
      p.pos = 0
      log(g, 'map', 'The stones reset · Try the carving again', '#ffbd8d')
    }
  }
  if (g.policy === CLICK || d.pin || g.policy === 0 || (g.manual && d.order)) return false
  const target = p.pads[p.order[p.reverse ? 2 - p.pos : p.pos]]
  approach(g, h, target, 3.47 * dt)
  d.path = []
  d.goal = null
  return true
}
// The winding road doubles back beside later districts. Crossing the woods
// can put a roaming party at the finale before it followed the campaign.
// Rejoin the road on foot. Orders, quest refusals and retreats take priority.
function rejoinMarch(g){
  const n=g.explore
  if(g.cycle!==1 || !g.voyage || g.postgame || g.manual || g.policy===CLICK ||
     g.deep || g.outing || g.trip || g.contract || n.seek || n.pin || n.order ||
     n.safeRoute || n.retreat || n.regroup || n.goal?.ordered ||
     g.atlas[8]?.ascent?.step || g.atlas[8]?.guardian)return false
  if(n.goal?.kind==='intercept' && !n.goal.gauntlet)return false
  if(n.goal?.kind==='detour'||n.goal?.village!=null)return false
  const road=g.atlas[g.area]
  // Stop for local work in sight, never send the hero to an unseen NPC.
  const quest=site(g,'quest')
  if(g.idle && g.idleQuests && quest && road.seen.quest && !quest.visited &&
     g.quests[g.area]==='unseen' && !n.skipped.includes('quest') &&
     !n.hazards?.length && dist(g.hero,quest)<12 &&
     (!n.goal || ['wander','ramble','quest','keep'].includes(n.goal.kind))){
    if(n.goal?.kind!=='quest'){clearPath(g);n.goal={...quest}}
    return true
  }
  if(n.hazards?.length || (n.rejoinAfter||0)>g.seconds)return false
  // Keep wandering until a district has gone several minutes without forward progress.
  if(g.idle&&g.policy===1&&g.high<8){
    if(g.marchPace?.high!==g.high)g.marchPace={high:g.high,at:g.seconds}
    if(g.seconds-g.marchPace.at>300 && (!n.goal||n.goal.back||['wander','ramble'].includes(n.goal.kind))){
      const next=[2,5].find(i=>i<=g.high&&!g.atlas[i]?.guardian)
      const point=next==null?fork(g.high+1):waypoints(next).find(p=>p.kind==='guardian')
      if(point&&dist(g.hero,point)>2){
        if(!n.goal?.marchRoad){clearPath(g);n.goal={kind:'ramble',x:point.x,z:point.z,marchRoad:true,label:'Rejoining the campaign road'}}
        return true
      }
    }
  }
  const missed=[2,5].find(i=>g.high>i && !g.atlas[i]?.guardian)
  let point=missed==null?null:waypoints(missed).find(p=>p.kind==='guardian')
  // Idle with quest acceptance checks the public road through bypassed
  // districts before heading for the castle. It may still miss side trails.
  if(g.idle && g.idleQuests && g.policy!==0 && g.high===8){
    const unseen=g.quests.findIndex((status,i)=>i<= (missed??8) && status==='unseen' &&
      !g.atlas[i]?.seen.quest && !g.atlas[i]?.checkedRoad)
    if(unseen>=0)point={...fork(unseen),district:unseen}
  }
  if(!point)return false
  if(dist(g.hero,point)<1){
    if(point.district!=null && g.atlas[point.district])g.atlas[point.district].checkedRoad=true
    n.rejoinAfter=g.seconds+6
    return false
  }
  if(!n.goal?.marchRoad || dist(n.goal,point)>.1){
    clearPath(g)
    n.goal={kind:'ramble',x:point.x,z:point.z,marchRoad:true,label:'Rejoining the campaign road'}
  }
  return true
}
function travel(g, dt, carried = 0) {
  if(inKeep(g))return walkKeep(g,dt)
  if(g.postgame && g.idle && g.contractRisk && !g.manual && g.policy!==CLICK && g.phase==='walk' &&
     !g.town&&!g.trip&&!g.deep&&!g.outing&&!g.contract&&!g.enemies.length&&!g.hero.motion){
    const n=nav(g), mode=g.contractMode||'any'
    const fieldJob=['any','treasure','commission','bounty'].includes(mode)
    const again=g.lastContract===g.cycle
    if(!n.pin&&!n.order&&!n.retreat&&!n.safeRoute&&!n.regroup&&!n.seek &&
      (again || (fieldJob && (n.roam?.revisits||g.atlas[8]?.guardian))) &&
      g.seconds>=(g.nextBoard||0)){
      const nearest=towns.filter(t=>found(g,t)&&(!fieldJob||idlePosting({...g,lastContract:null,town:{id:t.id}},t)!=null))
        .sort((a,b)=>dist(g.hero,gateAt(a.area,g.worldSeed))-dist(g.hero,gateAt(b.area,g.worldSeed)))[0]
      g.nextBoard=g.seconds+15
      if(nearest && requestTown(g,{what:'postgame',text:'Returning to the contract board'},nearest.id))return
    }
  }
  // Explore all can cross the entrance on the way to an unfinished fork.
  // Only commit when the notebook returns here, or the player orders entry.
  const village = onRoad(g) && memory(g).outpost
  const visiting = village && village.tour!=null && g.policy!==CLICK && g.policy && !g.manual &&
    !nav(g).pin && !nav(g).skipped?.includes('village') &&
    dist(g.hero,village.points[village.tour]||village)<=42
  const rejoining=rejoinMarch(g)
  const sweep = visiting || (g.policy===2 && !g.manual && onRoad(g) && !memory(g).ascent?.step)
  if(!rejoining&&onRoad(g)&&memory(g).ascent?.last&&dist(g.hero,keepDoor)<1.35&&!nav(g).retreat &&
     (!sweep || nav(g).pin || nav(g).goal?.kind==='keep'))return enterKeep(g)
  // A manual order may cross a story trigger without ending on its center.
  if (g.deep?.tale) {
    const d = g.deep
    const trigger = !d.taken.guide ? d.rooms[6] : !d.taken.den ? d.rooms[2] :
      d.slain && !d.taken.vault ? d.rooms[5] : null
    if (trigger && dist(g.hero,trigger) < (trigger.kind === 'guide' ? 3.2 : 2.4)) {
      clearPath(g)
      roomReached(g,trigger)
      return
    }
  }
  if (runesInHall(g, dt)) return
  if (shoreStep(g, dt, log, approach)) return
  const h = g.hero,
    n = nav(g)
  if (g.policy === CLICK && !n.retreat && !n.seek && n.order) {
    if (n.pin || dist(n.order, h) > 0.001) march(g, dt)
    else if (n.inspect) inspectOrder(g, n)
    return
  }
  if (!g.contract && !g.deep && !g.outing) {
    const gate = site(g, 'settlement')
    if (
      gate &&
      n.pin &&
      memory(g).seen.settlement &&
      n.pin.z < gate.z &&
      n.pin.z > gate.z - 36 &&
      Math.abs(n.pin.x - gate.x) < 18
    ) {
      n.pin = null
      n.seek = true
      clearPath(g)
    }
    if (
      gate &&
      !n.pin &&
      !n.retreat &&
      !n.safeRoute &&
      memory(g).seen.settlement &&
      !gate.visited &&
      dist(gate, h) < 1.5 &&
      n.goal?.kind !== 'settlement'
    ) {
      clearPath(g)
      n.goal = { ...gate }
    }
  }
  if (!g.deep && !g.outing && n.safeRoute?.scout && !n.goal?.regroup && !n.retreat && !n.pin && !n.seek) {
    const pursuer = g.wild.find((e) => e.id === n.safeRoute.scout)
    if (pursuer) {
      if (!n.goal || dist(n.goal, pursuer) > 1.75) {
        n.goal = { kind: 'safe', x: pursuer.x, z: pursuer.z, label: 'Intercepting outrider' }
        n.path = []
      }
    } else {
      n.safeRoute = null
      clearPath(g)
    }
  }
  const opponent=roadTarget(g)
  if(!rejoining && opponent && !sweep && g.policy!==CLICK && !n.pin && !n.retreat && !n.safeRoute && !n.seek && !n.order &&
    (memory(g).ascent.step>0 || offset(g.area,h.x)>=61 || dist(opponent,h)<18)) {
    if(!n.goal?.gauntlet || dist(n.goal,opponent)>1.6) {
      clearPath(g)
      n.goal={kind:'intercept',gauntlet:true,x:opponent.x,z:opponent.z,label:'Castle of Silence'}
    }
  } else {
    if (!rejoining && n.goal?.village==null && initiative(g, log, reached)) return
    if(!rejoining)villageRoute(g,n)
    reactToSight(g)
    if(!rejoining)villageRoute(g,n)
  }
  const starting = !n.goal
  const goal = itinerary(g)
  if (starting && goal.label === 'Leaving the road') log(g, 'leaf', 'Leaving the road')
  if (starting && !goal.turning && goal.fork && goal.mark !== 'road') log(g, 'map', goal.label)
  const pt = n.path[0]
  if (!pt) {
    if(goal.marchRoad){n.rejoinAfter=g.seconds+35;clearPath(g);return}
    if(goal.village!=null){delete memory(g).outpost.tour;clearPath(g);return}
    if (goal.kind === 'intercept') return endApproach(g)
    // A new marker can be inaccessible from a saved combat position.
    if (goal.kind === 'pin') {
      n.pin = null
      clearPath(g)
      log(g, 'map', 'Scout marker unreachable')
      return
    }
    // A disconnected path is a dead end. Keep the
    // hero where he is and let him rediscover a way out on foot.
    const r = n.roam
    if (r && goal.kind === 'wander') {
      const p = r.nodes[r.at]
      if (p) p.exits = p.exits.filter((q) => dist(q, goal) > 0.01)
      r.leg = null
      r.retrace = []
      if (!p || dist(p, goal) < 0.01) r.at = null
    } else if (g.contract) {
      log(
        g,
        'map',
        g.contract.field
          ? 'Route blocked · Return to the waypoint'
          : 'Route blocked · Return to the entrance',
      )
      return finishContract(g)
    } else if (g.outing) {
      finishJob(g, false)
      return
    } else {
      if (g.deep) (g.deep.blocked ??= []).push(goal.kind)
      else {
        g.explore.skipped.push(goal.kind)
        g.explore.seek = false
      }
    }
    clearPath(g)
    log(g, 'map', 'Trail blocked · Looking for another way')
    return
  }
  const returning = !g.deep && goal.back && (goal.kind === 'wander' || goal.kind === 'ramble') &&
    !g.manual && !n.pin && !n.retreat && !n.seek && !n.safeRoute && !(h.slow > 0)
  const safe = returning && !g.wild.some((e) => hereNow(g, e) && dist(h, e) < 10.5)
  if (!safe) delete n.jogSince
  else n.jogSince ??= g.seconds
  // Ease into a jog only on remembered ground and slow near threats.
  // Distances still advance one simulation step at a time.
  const jog = safe ? min(1.28, (g.seconds - n.jogSince) * 2.6) : 0
  const speed =
    goal.kind === 'withdraw' || (g.deep && goal.back && h.slow <= 0) ? 5.65 : h.slow > 0 ? 2.1 : 3.47 + jog
  const through = ['wander','ramble','intercept','detour'].includes(goal.kind)
  steerPath(field(g),h,n.path)
  const stride = goal.kind==='withdraw' ? speed*dt : walkDistance(g,dt,speed,n.path,!through)
  const left = followPath(h, n.path, stride)
  if (!g.deep) g.trail = h.x
  if (!n.path.length && goal.kind !== 'detour') {
    reached(g, goal)
    if (g.phase === 'walk' && !g.deep && (goal.kind === 'wander' || goal.kind === 'ramble')) {
      h.moving = true
      if (left > 0.001 && carried < 2 && section(h.x, h.z) === g.area)
        travel(g, dt * left / stride, carried + 1)
    }
  }
}
function finishFight(g) {
  for(const member of party(g))delete member.hero.resonance
  delete g.spores
  if (autoTrain(g)) for (const who of party(g)) autoStudy(who)
  g.fronts = []
  for (const member of party(g)) syncTactics(member, true)
  // Let the last lunge or knockback finish before steering back to the route.
  if (g.hero.motion) return
  g.cast = null
  g.tonic = false
  for (const member of party(g)) member.ruptures = member.imprint = member.undertow = null
  heal(g, g.hero.max * 0.052, true, "After combat")
  g.phase = 'walk'
  if (g.recheckGear) {
    delete g.recheckGear
    dressIdle(g)
  }
  if(inKeep(g)&&memory(g).guardian)return arrive(g,{kind:'exit'})
  const road=onRoad(g)&&memory(g).ascent
  if(road?.engaged && road.step<3 && !g.wild.some(e=>e.company===road.step)) {
    road.step++
    road.engaged=false
    placeFinal(g)
    for(const owner of party(g)) if(owner.hero.hp>0) {
      heal(owner,owner.hero.max*.16, true, "Intermission")
      owner.kit=min(3,owner.kit+1)
    }
    if(!nav(g).pin && g.policy!==CLICK)clearPath(g)
    notice(g,halls[road.step-1].name+' cleared',inKeep(g)?hallLine(g,road.step):'Return to the castle gate.',3.4)
  }
  if (g.keeperReward) {
    const it = [...g.bag, ...g.overflow, ...g.storage, ...g.gear].find(
      (v) => v.id === g.keeperReward.item,
    )
    if (it)
      reviewReward(
        g,
        it,
        { title: g.keeperReward.title, gold: 0, xp: 0, gems: 0 },
        {
          keeper: true,
          ending: g.deep?.portal
            ? 'Return portal open. The vault is still ahead.'
            : 'Walk back to this entrance for another hunt.',
        },
      )
    delete g.keeperReward
  }
  if (g.contract && g.policy === CLICK && !nav(g).pin) contractReached(g)
  if(g.trip?.defending && !g.wild.some(e=>e.side)){
    g.trip.defending=false
    fx(g,branch(g.area,signals[g.trip.lit-1]),'burst',.78,{r:2.2,color:'#a5f8c1'})
    log(g,'shield','Signal secured · '+g.trip.lit+' / 2','#95e3c0')
  }
  if (g.trip && !g.trip.returning)
    g.trip.depth = clamp(max(g.trip.depth, fork(g.area).z - g.hero.z), 0, depth)
}
// The rift appears when the floor boss falls. Once the chest is open,
// bring the same rift beside it so the party never has to backtrack to leave.
function bringPortalToVault(g) {
  const p = g.deep?.portal
  if (!p) return
  // Vault choices freeze the clock. Finish any follower movement here so
  // a dash cannot hold the travel buttons closed during that pause.
  for (const member of party(g)) member.hero.motion = null
  const room = g.deep.rooms.find((r) => r.kind === 'vault')
  const spot = nearest(field(g), { x: room.x - 2.35, z: room.z - 0.84 })
  Object.assign(p, { x: spot.x, z: spot.z, ask: false })
}
export function portalTown(g) {
  return onBank(g,found(g, byId[g.homeId]) ? byId[g.homeId] : towns.find((t) => found(g, t)))
}
export function canUsePortal(g) {
  const d = g.deep
  if (
    !d?.portal ||
    !d.slain ||
    g.town ||
    g.enemies.length ||
    g.hero.motion ||
    g.hero.hp <= 0
  )
    return false
  if (g.phase === 'walk') return !decision(g) || decision(g) === 'exit'
  return (
    g.phase === 'discover' &&
    ['portal', 'descent', 'bounty'].includes(g.site) &&
    (!g.contract || g.contract.paid) &&
    decision(g) !== 'reward'
  )
}
export function askPortal(g, open) {
  if (g.phase !== 'walk' || !canUsePortal(g)) return false
  if (g.idle && open) setIdle(g, false)
  g.deep.portal.ask = open
  return true
}
export function exitDungeon(g, destination) {
  if (!canUsePortal(g) || !['entrance', 'town'].includes(destination)) return false
  const town = destination === 'town' ? portalTown(g) : null
  if (destination === 'town' && !town) return false
  if (g.site === 'descent' && !resolveVault(g, false)) return false
  if (g.contract) finishContract(g)
  else {
    const d = g.deep
    if (!d.taken.vault && d.run.purse > 0)
      log(g, 'gem', 'Left ' + d.run.purse + ' unbanked star ore behind')
    returnFromDepth(g)
    g.phase = 'walk'
    g.site = null
    g.wait = 0
  }
  g.pendingTown = false
  if (town) requestTown(g, g.idle ? { what: 'full', text: 'Backpack full' } : null, town.id)
  return true
}

export function wouldContinue(g) {
  return (
    g.bag.length + g.overflow.length < packCapacity &&
    party(g).every((u) => u.hero.hp > u.hero.max * 0.6 && u.kit > 0)
  )
}
export function resolveVault(g, more) {
  if (g.phase !== 'discover' || g.site !== 'descent' || !g.deep?.taken.vault) return false
  const d = g.deep,
    run = d.run
  if (more && run.floor < run.limit) {
    reclaim(g)
    run.floor++
    enterFloor(g, underground(g, d.kind, run))
  } else {
    g.ore = (g.ore || 0) + run.purse
    g.find.detail += ' · +' + run.purse + ' star ore'
    log(g, 'gem', 'Banked ' + run.purse + ' star ore · Floor ' + run.floor, '#ffd287')
    run.purse = 0
    g.site = 'portal'
    g.wait = 2.6
  }
  return true
}
function finishDiscovery(g) {
  if (g.site === 'descent') return resolveVault(g, wouldContinue(g))
  if (g.deep?.portal && (g.site === 'portal' || g.site === 'bounty')) {
    const toTown = g.idle && g.bag.length + g.overflow.length >= packCapacity && portalTown(g)
    if (exitDungeon(g, toTown ? 'town' : 'entrance')) return
  }
  if (g.site === 'bounty') return finishContract(g)
  if (g.site === 'portal') returnFromDepth(g)
  g.phase = 'walk'
  g.site = null
  g.wait = 0
}

// A real escape never awards XP or a fresh fight. Revisit the last known
// position or follow a safer objective the hero has already discovered.
export function returnToGate(g, detour = false) {
  const n = g.explore,
    p = n.regroup
  if (!p || g.phase !== 'walk' || (detour && !p.detour)) return false
  // A level earned while retreating is already shown with the regroup choice.
  // Keep the points, but do not pause again as soon as a route is selected.
  if (decision(g) === 'regroup') delete g.pendingLevel
  delete n.regroup
  if (g.policy !== CLICK && !g.manual) {
    n.help = false
    n.path = []
    n.goal = detour ? p.detour : { x: p.x, z: p.z, kind: 'safe', label: 'Returning to the fight' }
  }
  return true
}
export function continueReview(g) {
  const reason = decision(g)
  if (reason === 'regroup') return returnToGate(g)
  if (!['reward', 'trade', 'level', 'alliance'].includes(reason)) return
  clearReview(g)
  if (reason === 'reward' && g.phase === 'discover' && decision(g) !== 'exit') finishDiscovery(g)
  if (g.town && !g.town.target) g.town.delay = 0
}

// Trace a continuous approach on the actual district grid. Prefer open
// shoulders for dodging and avoid putting a second patrol on the route.
function approachRoad(g,gate){
  const map=field(g)
  let best,score=-Infinity
  for(let i=-30;i<=30;i++){
    const angle=i*.049,dx=Math.sin(angle),dz=Math.cos(angle)
    const at=d=>({x:gate.x+d*dx,z:gate.z+d*dz})
    for(const length of [52,46,40,34,28,22,16,10,6,4]){
      const from=at(length)
      if(!clear(map,gate,from))continue
      let grade=length-3*Math.abs(angle)
      for(let j=3;j<length;j+=2){
        const p=at(j)
        if(map.free(p.x+2*dz,p.z-2*dx)&&map.free(p.x-2*dz,p.z+2*dx))grade+=.46
        if(g.wild.some(e=>dist(e,p)<4))grade-=.75
      }
      if(grade>score){
        score=grade
        const gap=Math.min(4.1,length*.1)
        best={from,stops:Array.from({length:4},(_,j)=>at(length*(1-j*.25)-gap))}
      }
      break
    }
  }
  return best
}
function roadFoe(g,index,point){
  const [kind,hp,speed]=[['slime',52,1.8],['stone',91,1.55],['imp',108,2.2],['bone',144,1.65]][index]
  if(index===0){
    for(const side of [1,-1]){
      const p={...point,x:point.x+side*1.65}
      if(clear(field(g),g.hero,p)&&clear(field(g),p,point)){point=p;break}
    }
  }
  wildGroup(g,point,[kind],'approach')
  return Object.assign(g.wild.pop(),point,{originX:point.x,originZ:point.z,hp,max:hp,range:1.35,speed,cd:1.9})
}
function beginLesson(g,e){
  const route=g.firstLight.entry
  route.elapsed=0
  delete route.after
  delete route.next
  delete route.step
  delete route.warned
  delete route.evaded
  g.cast=g.targetId=null
  if(g.policy===CLICK)anchor(g)
  g.enemies.push(e)
  face(e,g.hero)
  face(g.hero,e)
  g.phase='fight'
}
export function startApproach(g,gate) {
  const road=approachRoad(g,gate)
  if(!road)return false
  const {from,stops}=road
  Object.assign(g.hero,from)
  g.trail=from.x
  g.firstLight.entry={x:gate.x,z:gate.z,stops,index:0}
  g.explore.pin=null
  beginLesson(g,roadFoe(g,0,stops[0]))
  memory(g).fog.push(from)
  log(g,'attack','The road to Hearthmere is blocked. Clear a path to the gate.')
  return true
}
function endLesson(g,route){
  delete g.hero.resonance
  finishFight(g,null)
  if(g.phase!=='walk')return
  g.cast=g.targetId=null
  // Saves from the single encounter opening continue straight to town.
  if(!route.stops || route.index+1>=route.stops.length)return
  const next=route.index+1
  route.next=roadFoe(g,next,route.stops[next])
  face(route.next,g.hero)
  if(next===1&&!autoEquip(g)&&g.bag.some(i=>i.origin==='First find'))route.compare=true
}
export function resumeRoad(g){
  const route=g.firstLight?.entry
  if(!route?.compare)return
  delete route.compare
  g.firstLight.compared=true
}
// A short, collision-checked step. The same danger footprint is used
// for the warning, the chosen destination and the actual damage check.
export function roadStep(g,point){
  const route=g.firstLight?.entry,w=g.enemies[0]?.wind,h=g.hero
  if(!route?.stops || !g.manual || !w || !inside(h,w) || h.motion)return false
  const map=field(g),yaw=point?Math.atan2(point.x-h.x,point.z-h.z):h.facing+Math.PI/2
  for(const offset of [0,Math.PI,.65,-.65,1.57,-1.57,2.35,-2.35]){
    const p={x:h.x+Math.sin(yaw+offset)*2.65,z:h.z+Math.cos(yaw+offset)*2.65}
    if(!inside(p,w)&&clear(map,h,p)&&dist(g.enemies[0],p)>1.25){
      route.step=p
      g.cast=null
      return true
    }
  }
  return false
}
function stepApproach(g,dt) {
  const gate=g.firstLight.entry, h=g.hero
  gate.elapsed+=dt
  advanceMotion(g,h,dt)
  if(!g.enemies.length) {
    if(g.phase==='fight')endLesson(g,gate)
    if(g.phase==='fight'||gate.compare&&!g.idle&&!autoEquip(g))return
    if(gate.compare)resumeRoad(g)
    g.cds=g.cds.map(v=>max(0,v-dt))
    effects(g,dt)
    gate.after=(gate.after||0)+dt
    if(gate.after<(gate.stops?1.15:.85))return
    const next=gate.next||gate
    if(gate.next && dist(h,next)<=4.4 && clear(field(g),h,next)){
      gate.index++
      beginLesson(g,next)
    }else if(dist(h,next)>.12){
      face(h,next)
      approach(g,h,next,(gate.stops?3.05:3.65)*dt)
      if(gate.stops && dist(h,memory(g).fog.at(-1)||gate)>3)memory(g).fog.push({x:h.x,z:h.z})
    } else {
      g.targetId=g.cast=null
      clearPath(g)
      enterHearthmere(g)
    }
    return
  }
  const e=g.enemies[0]
  advanceMotion(g,e,dt,landAttack)
  effects(g,dt)
  if(!g.enemies.length)return endLesson(g,gate)
  if(gate.elapsed<.6)return
  const waiting = g.manual ? !target(g) && !g.cast : plan(g).rules[0]==='off'
  if(waiting){
    if(nav(g).pin && g.policy===CLICK)march(g,dt)
    face(e,h)
    if(dist(h,e)>3.4)approach(g,e,h,Math.min(dist(h,e)-3.4,e.speed*dt))
    return
  }
  if((gate.index===1||gate.index===3) && !gate.warned && !e.motion && !e.stun && (e.hp<e.max||dist(h,e)<2.5)){
    const delay=gate.index===1?2.4:1.6
    gate.warned=true
    e.wind={...telegraph(e,h),t:delay,max:delay,rest:999}
  }
  if(gate.step){
    if(dist(h,gate.step)>.09)approach(g,h,gate.step,5.4*dt)
    else delete gate.step
  }else stepHero(g,dt)
  if(g.enemies.length) {
    const wind=e.wind
    stepEnemy(g,e,dt)
    if(wind&&!e.wind)gate.evaded=!inside(h,wind)
    separate(g)
    if(h.hp<=0){
      g.phase='dead'
      g.wait=autoRetry(g)?3:0
      g.downs++
      delete g.firstLight.entry
    }
  } else endLesson(g,gate)
}

function stepLead(g, dt) {
  if (g.town) {
    stepTown(g, dt)
    meetWitnesses(g, log)
    return
  }
  if (g.phase === 'win' || (g.phase === 'dead' && !adventuring(g))) return
  const entry=g.firstLight?.entry
  const castle=inKeep(g)
  if(g.roadRivals?.due && !entry && !castle && meetRival(g,field(g)))return
  if(!entry && !castle)surroundings(g)
  if (!entry && !castle && onRoad(g) && (!g.atlas[8].ascent || g.wild.some(e=>e.company!=null||e.pack===120))) placeFinal(g)
  if (!entry && !castle && g.phase === 'walk') {
    frontier(g)
    scatter(g)
    circuit(g, log)
    reassess(g, log)
    if(!g.deep && !g.trip && !g.outing && !g.contract && memory(g).shelters){
      for(const [kind,s] of Object.entries(memory(g).shelters)){
        if(s.regroupLevel!=null && g.level>s.regroupLevel){
          g.explore.skipped=g.explore.skipped.filter(k=>k!==kind)
          delete s.regroupLevel
        }
      }
    }
  }
  if (
    g.phase === 'walk' &&
    !entry && !castle &&
    !g.manual &&
    g.policy !== CLICK &&
    !g.contract &&
    !g.deep &&
    !g.trip &&
    !g.outing &&
    !g.pendingTown
  ) {
    const n = g.explore
    n.caution = (n.caution || 0) - dt
    if (n.caution <= 0) {
      n.caution = 0.16
      const foe = threat(g)
      if (foe && g.idle) noteRetreat(g)
      if (foe)
        log(
          g,
          'defend',
          (foe.pursuit ? 'Patrol' : enemyName(g, foe)) + ' too strong · Retreating',
          '#ff9b76',
        )
    }
  }
  if (!entry && g.phase === 'walk' && !g.hero.motion) {
    const reason = castle || g.pendingTown || g.explore.retreat || g.explore.pin ? null :
      idleDestination(g) ? {what:'campaign',text:'Returning to the campaign'} : idleReason(g)
    if (g.pendingTown || reason) {
      requestTown(g, reason, g.pendingTown || g.homeId)
      return
    }
  }
  g.seconds += dt
  for (const e of g.enemies) if (typeof e.bounty === 'number' && e.bounty !== season(g)) clearMark(e)
  for (const u of [g.hero, ...g.enemies]) {
    u.anim = max(0, u.anim - dt)
    u.flash = max(0, u.flash - dt)
    if (u.kind === 'hero') u.windup = 0
    u.moving = false
  }
  // Keep numbers readable at 2× and 3× without slowing the fight.
  const numberTime = dt / pace(g)
  for (const f of g.fx) f.life -= f.type === 'text' ? numberTime : dt
  g.fx = g.fx.filter((f) => f.life > 0)
  if (entry) return stepApproach(g,dt)
  if (g.phase === 'door') {
    g.wait -= dt / pace(g)
    if (g.wait <= 0) {
      const posting = g.idle ? idlePosting(g, home(g)) : null
      if (posting == null || !startContract(g, posting)) door(g, true)
    }
    return
  }
  if (g.phase === 'offer' || g.phase === 'stop') {
    if (adventuring(g) || !decision(g)) {
      g.wait -= g.idle ? dt : dt / pace(g)
      if (g.wait <= 0) {
        if (g.phase === 'offer') decide(g, g.idle ? g.idleQuests : g.baseQuests !== false)
        else leave(g)
      }
    }
    return
  }
  if (g.phase === 'dead' || g.phase === 'discover') {
    g.wait -= dt
    if (g.wait <= 0) {
      if (g.phase === 'dead') retry(g)
      else finishDiscovery(g)
    }
    return
  }
  for (const member of party(g)) {
    if (member.hero.motion?.kind === 'dash') repeatSpell(member)
    advanceMotion(member, member.hero, dt)
  }
  for (const e of g.enemies) advanceMotion(g, e, dt, landAttack)
  if(!castle)scout(g, dt)
  if (g.policy === CLICK && !g.trip && !g.outing && !nav(g).order && !g.explore.retreat && !nav(g).seek)
    anchor(g)
  if (g.targetId != null && !target(g)) selectTarget(g, null)
  if (g.cast && !known(g, g.cast.id)) g.cast = null
  if(!castle) {
    disengage(g)
    pursuit(g, dt, wildGroup, log)
    traffic(g, dt, log)
    if (g.phase === 'walk') pursueParty(g)
  }
  patrol(g, dt)
  if(!castle)worldEvent(g, dt)
  if (!castle && (g.alliance || g.ranger || g.contract?.id === commission)) patrolAid(g, dt)
  if (g.deep) tickTerrain(g, dt, party(g), strike, hurt)
  tickSpores(g, dt)
  tether(g)
  effects(g, dt)
  if (!g.enemies.length) {
    if (g.phase === 'fight') return finishFight(g)
    if (!castle && canTrade(g)) {
      const road = memory(g).traffic
      road.trade = 'selling'
      g.caravan = road.merchant.name
      g.trail = g.hero.x
      reputation(g, road.guild, 'rescue', g.area)
      arrive(g, { kind: 'shop' })
      return
    }
    if (g.manual && g.cast) stepHero(g, dt)
    else {
      g.cds = g.cds.map((v) => max(0, v - dt))
      g.potCD = max(0, g.potCD - dt)
    }
    if (!g.manual && g.policy !== CLICK && atFord(g) && g.poolTime > 0 && dist(g.hero, pool) < pool.r + 1)
      return
    if (g.hero.motion) return
    if (g.trip) sideStep(g, dt)
    else travel(g, dt)
    return
  }
  resolveZones(g, dt, party, fx, hurt)
  syncTactics(g)
  if (fallback(g, dt)) {
    noteRetreat(g)
    for (const member of party(g)) syncTactics(member, true)
    g.fronts = []
    disengage(g, true)
    g.cast = g.targetId = null
    if(g.deep){
      const d=g.deep,k=d.run.via||d.kind,n=g.explore
      d.withdrew=true
      d.pin=null
      clearPath(g)
      for(const u of party(g)){
        u.ruptures=u.undertow=u.imprint=u.burning=u.emberTrail=u.echoAt=null
        u.echo=0
      }
      delete g.spores
      // Suspend the same floor and resume at its entry instead of in melee.
      returnToTrail(g)
      const saved=memory(g).shelters[k], entry=d.rooms[d.via==='postern'?3:0]
      Object.assign(saved,{x:entry.x,z:entry.z,regroupLevel:g.level})
      n.pin=null
      if(!n.skipped.includes(k))n.skipped.push(k)
      n.escapes=(n.escapes||0)+1
      n.bailouts=(n.bailouts||0)+1
      for(const u of party(g))if(u.hero.hp>0)heal(u,u.hero.max*.34, true, "Rest")
      log(g,'defend','Retreated to the trail · Return through the same entrance to resume the floor.','#ff9076')
      return
    }
    log(g, 'defend', 'Low health · Falling back to regroup', '#ff9076')
    return
  }
  stepHero(g, dt)
  for(const e of g.enemies)stepEnemy(g,e,dt)
  separate(g)
  if (g.hero.hp <= 0) {
    delete g.spores
    for (const member of party(g)) syncTactics(member, true)
    if (g.deep?.run?.purse) {
      log(g, 'gem', 'Lost ' + g.deep.run.purse + ' unbanked star ore', '#ffad9e')
      g.deep.run.purse = 0
    }
    g.phase = 'dead'
    g.pendingTown = false
    g.tonic = false
    g.wait = autoRetry(g) ? 3 : 0
    g.downs++
    if(g.roadRivals)countRival(g,'fall',log)
    if (g.rivals) releaseRivals(g, log)
    if (g.contract && autoRetry(g)) {
      finishContract(g)
      return
    }
    log(g, 'defend', 'Fell at ' + areaNames(g)[g.area], '#ffad9e')
  } else if (!g.enemies.length) finishFight(g)
}

export const canChange = (g) =>
  ['walk', 'town', 'stop', 'win'].includes(g.phase) && !g.enemies.length && !g.contract
// Compare each recipient against their own preset and locked equipment. A swap
// is by item identity so a stale selection can never take another hero's gear.
export function vaultPicks(g, other = false) {
  const owner = other ? null : g
  if (!owner || !here(g, 'stash') || owner.hero.hp <= 0) return []
  const best = []
  for (const it of g.storage) {
    const value = gain(owner, it)
    if (value <= 0.001) continue
    const slot = destination(owner, it)
    if (value > (best[slot]?.value ?? 0)) best[slot] = { it, old: owner.gear[slot], slot, value }
  }
  return best.filter(Boolean)
}
export function equipStored(g, id, other = false) {
  const pick = vaultPicks(g, other).find((p) => p.it.id === id)
  if (!pick) return false
  const member = other ? null : g
  const i = g.storage.indexOf(pick.it)
  if (pick.old.empty) g.storage.splice(i, 1)
  else g.storage[i] = pick.old
  pick.it.slot = pick.slot
  member.gear[pick.slot] = pick.it
  recalc(member)
  log(member, icons[pick.it.slot], 'Equipped from chest · ' + pick.it.name, colors[pick.it.quality])
  return true
}
export function equipFromPack(g, id, other = false, slot = null) {
  const it = g.bag[id],
    member = other ? null : g
  if (!it || !member || !fits(member, it) || (g.phase !== 'dead' && member.hero.hp <= 0)) return false
  slot ??= destination(member, it)
  if (!accepts(it, slot)) return false
  it.slot = slot
  const old = member.gear[it.slot]
  if (old.empty) g.bag.splice(id, 1)
  else g.bag[id] = old
  member.gear[it.slot] = it
  refillPack(g)
  recalc(member)
  return true
}
export function playStep(g, dt) {
  if(ended(g))return false
  if (decision(g) || g.town?.open) return false
  const level = g.level
  step(g, dt)
  if (!g.idle && g.level > level && pauseOn(g, 'levels')) {
    // A single new point is always spendable from the HUD. Keep the first
    // training decision, both mastery gates and any backlog with either hero.
    if([2,5,9].some(n=>level<n&&g.level>=n) || (!g.pauses?.milestones &&
       (!g.pauses?.keyLevels || g.points>=2))) g.pendingLevel ??= level
  }
  // Someone may have spent their point from the HUD before combat ended.
  if (
    g.pendingLevel &&
    (g.phase === 'dead' ||
      g.phase === 'win' ||
      (!autoTrain(g) &&
        !g.points &&
        !traits(g).some(([lv]) => g.pendingLevel < lv && lv <= g.level)))
  )
    delete g.pendingLevel
  return true
}

export function step(g, dt) {
  if(ended(g))return
  if (!g.town && (g.phase === 'win' || (g.phase === 'dead' && !adventuring(g)))) return
  if(g.phase==='fight' && g.enemies.length && !g.town) {
    const b=book(g)
    if(g.roadRivals)countRival(g,'clock',log,dt)
    g.safeCombat=(g.safeCombat||0)+dt
    b.fight=(b.fight||0)+dt
    if(b.fight>(b.bestFight?.duration||0))
      b.bestFight={duration:b.fight,place:areaNames(g)[g.area]}
  } else if(g.chronicle?.fight)g.chronicle.fight=0
  if (g.ascension && !g.contract?.trial && g.level>=4 && g.enemies.length) {
    g.ascensionFight ??= {mask:g.ascension,open:{},call:0,swap:0,proved:0}
    tickTrial(g.ascensionFight,dt)
  } else if(g.ascensionFight)delete g.ascensionFight
  if (g.contract?.trial && !g.contract.paid) tickTrial(g.contract.trial, dt)
  if (g.explore?.regroup) returnToGate(g)
  if (g.review) delete g.review
  if (g.town?.trade) delete g.town.trade
  return stepLead(g,dt)
}

// Village stops share normal outdoor movement, combat, fog and shop controls.
export function villageGoods(g,v){
  const goods=shopStock(g), [name,owner,,shop,stat]=villages[v.id]
  for(const i of [1,2,5]){
    const it=goods[i]
    it.name=name+' '+it.name
    it.factionStats={...it.factionStats,[stat]:6+v.id%3*2}
    it.origin=owner+' · '+shop
    it.signature=true
    it.discount=v.stage===3?30:10
  }
  return goods
}
const localPack=(v)=>'hamlet-'+v.id+'-'+v.stage
function villageFoes(g,v){
  return [...g.wild,...g.enemies].filter(e=>e.pack===localPack(v)&&e.hp>0)
}
function dispatch(g,v){
  if(!v.active||!v.stage||v.returning||villageFoes(g,v).length)return
  const [,,,,,kind]=villages[v.id], captain=v.stage===2
  const escort=[
    ['slime','bone','wisp'],['stone','imp','imp'],['wisp','wisp','stone'],
    ['bone','bone','slime'],['stone','imp','bone'],['wisp','imp','wisp']
  ][v.id]
  const force=captain?[kind,...escort]:[kind,kind]
  const n=g.wild.length
  wildGroup(g,v.points[3+v.stage],force,localPack(v),captain?jobOf(v)[2]:null)
  for(const e of g.wild.slice(n)){
    e.errand=v.id
    if(captain&&e===g.wild[n+1]&&v.id>=2)role(e,v.id%2?'burrow':'lantern')
    if(captain&&e.elite){
      e.hp=e.max=round(e.max*1.38)
      e.dmg*=1.16
      e.affix=['pull','push','blink','rush','pull','blink'][v.id]
    }
  }
}
function villageCleared(g,e){
  if(e.courier!=null)return courierCleared(g,e)
  if(e.errand==null||g.deep||g.town||g.trip||g.outing||g.contract)return
  const v=memory(g).outpost
  if(v?.active&&!v.returning&&e.pack===localPack(v)&&!villageFoes(g,v).length){
    v.returning=true
    v.tour=0
    log(g,'map',jobLabel(v))
  }
}
function visitVillage(g,i,ordered=false){
  const v=memory(g).outpost
  if(!v||g.deep||g.town||g.trip||g.outing||g.contract||g.enemies.length||dist(g.hero,v.points[i])>2.42)return false
  const [name,seller,local,shop]=villages[v.id]
  clearPath(g)
  delete v.tour
  const guest=Couriers.visitorAt(g,v.id)
  if(i===1){
    if(guest?.step==='deliver'){
      guest.step='report'
      v.tour=2
      log(g,'map',seller+' received the delivery. '+Couriers.objective(guest))
      return true
    }
    v.shopped=true
    g.marketVillage=v.id
    g.trail=g.hero.x
    arrive(g,{kind:'shop'},ordered)
    return true
  }
  if(i===2||i===3){
    const visitorFirst=i===2&&(guest?.step==='report'||(ordered&&guest?.step==='sent'&&(!v.active||v.stage>0||v.returning)))
    if(!v.water||Couriers.watchReady(g,v)){
      v.water=true
      v.nextWater=g.seconds+90
      g.kit=max(3,g.kit)
      log(g,'leaf',name+' · Potions refilled at the pump')
      fx(g,g.hero,'burst',.57,{r:1.4,color:'#90efee'})
    }
    if(v.active&&!v.stage&&!v.returning){
      v.returning=true
      log(g,'map',jobOf(v)[2]+' · Evidence recovered')
    }
    if(guest&&(!v.active||visitorFirst)){
      if(guest.step==='sent'&&(ordered||(!guest.postponed&&(g.idle?g.idleQuests:g.baseQuests!==false))))return talkRoad(g,'guest')
      if(guest.step==='report'){
        guest.step='settled'
        g.gold+=100
        const traveler=Couriers.routes[guest.id]
        log(g,'gem',traveler.name+' · '+traveler.end+' +100 gold')
        remember(g,'lead','guest-'+guest.id,traveler.end,'village')
        return talkRoad(g,'report')
      }
      if(guest.step==='hunt'||guest.step==='deliver'){v.tour=Couriers.visitPoint(guest);return true}
    }
    if(!ordered||v.returning)v.tour=0
    if(ordered&&v.returning&&guest&&['sent','report'].includes(guest.step))log(g,'map','Return the evidence first. The traveler will wait.')
    return true
  }
  if(i!==0)return false
  if(v.active&&!v.returning){v.tour=3+v.stage;return true}
  if(v.returning){
    const job=jobOf(v)
    v.stage++
    v.active=v.returning=false
    g.gold+=25*v.stage
    const reward=25*v.stage+' gold'
    log(g,'gem',local+' · '+job[3]+' +'+reward,'#ffdf81')
    remember(g,'lead','village-'+v.id+'-'+v.stage,job[3],'village')
    if(v.stage===3){
      for(const it of v.goods||[])if(it?.signature)it.discount=30
      if(g.idle?!g.idleQuests:g.baseQuests===false){v.tour=1;return true}
      return talkRoad(g,'vote')
    }
  }
  // Later means wait for a deliberate visit. Do not hide the next stage or a turn-in.
  if (!ordered && v.deferredStage===v.stage && !v.active) {v.tour=1;return true}
  if(v.stage===3){
    if(!Couriers.link(g,v.id))return talkRoad(g,'vote')
    if(ordered)return talkRoad(g,'home')
    v.tour=1
    return true
  }
  if(!ordered&&(g.idle?!g.idleQuests:g.baseQuests===false)){v.tour=1;return true}
  g.phase='offer'
  g.site='village'
  g.wait=g.idle?1.2:5
  g.hero.moving=false
  v.met=true
  log(g,'map',local+' · '+jobOf(v)[0])
  return true
}
function answerVillage(g,take,path){
  const v=memory(g).outpost
  g.phase='walk';g.site=null;g.wait=0
  if(g.parley)return replyRoad(g,v,take,path)
  if(!v||v.stage>=3)return
  v.active=take
  if(take)delete v.deferredStage
  if(!take){
    v.deferredStage=v.stage
    v.tour=1
    log(g,'map','Job still available in '+v.name)
    return
  }
  v.tour=3+v.stage
  dispatch(g,v)
  log(g,'map',jobOf(v)[0]+' · '+jobOf(v)[2])
}
function inspectVillage(g){
  const v=memory(g).outpost
  if(!v||g.contract||g.town||g.trip||g.outing||g.deep)return false
  const guest=Couriers.visitorAt(g,v.id)
  if(guest?.step==='hunt'&&v.points[6]&&dist(v.points[6],g.hero)<3){sendHunter(g,v,guest);return true}
  if(v.active&&!v.returning&&v.stage&&dist(v.points[3+v.stage],g.hero)<3){dispatch(g,v);return true}
  const i=[0,1,2].sort((a,b)=>dist(g.hero,v.points[a])-dist(g.hero,v.points[b]))[0]
  return dist(g.hero,v.points[i])<2.3&&visitVillage(g,i,true)
}
function villageRoute(g,n){
  if(g.deep||g.trip||g.outing||g.contract||g.town||n.pin||n.skipped?.includes('village')||n.seek||n.safeRoute||n.retreat||n.order||n.help||n.regroup||g.manual||g.policy===CLICK||!g.policy||g.pendingTown)return
  const v=memory(g).outpost
  if(!v||v.tour==null||n.goal?.ordered||n.goal?.kind==='intercept'||n.goal?.kind==='detour'||n.goal?.regroup)return
  if(n.goal&&!['ramble','wander'].includes(n.goal.kind))return
  if(v.active)dispatch(g,v)
  const i=v.tour
  if(i===6)sendHunter(g,v,Couriers.visitorAt(g,v.id))
  const p=v.points[i]
  if(!p||dist(p,g.hero)>42||n.hazards?.some(a=>a.area===g.area&&dist(a,p)<12)){
    delete v.tour
    return
  }
  if(n.goal?.village===i)return
  const foes=i===6?roadFoes(g,Couriers.guestId(v.id)):villageFoes(g,v)
  if(i>=4&&dist(g.hero,p)<2.4&&foes.length){
    const e=foes[0]
    if(dist(e,p)>2.5)v.points[i]={x:e.x,z:e.z}
    else return
  }
  n.path=[]
  n.goal={...v.points[i],kind:'ramble',village:i,label:i===6?Couriers.objective(Couriers.visitorAt(g,v.id)):i===1?villages[v.id][3]:i===2?'Village pump':jobLabel(v)}
}

// A conversation belongs to the current location. Only its outcome is global.
function talkRoad(g,type){
  g.parley=type
  g.phase='offer'
  g.site='village'
  g.wait=g.idle?1.3:5
  g.hero.moving=false
  return true
}
function replyRoad(g,v,take,path){
  const type=g.parley
  delete g.parley
  if(!v)return
  if(type==='vote'){
    if(!take)v.deferredStage=v.stage
    else delete v.deferredStage
    v.tour=1
    if(!take||v.stage!==3||Couriers.link(g,v.id))return
    const story=Couriers.routes[v.id]
    path=path==='guard'||path==='trade'?path:g.kit<2?'guard':'trade'
    const r=(g.roads??={})[v.id]={id:v.id,path,step:'sent'}
    if(path==='guard')v.nextWater=g.seconds
    const lead=Couriers.objective(r)+' in '+villages[story.to][0]
    remember(g,'lead','road-'+v.id,lead,'village')
    log(g,'map',Couriers.power(g,v.id)+' '+lead,'#ffe395')
    notice(g,story.title,lead,3)
  }else if(type==='report'){
    v.tour=v.active?stepOf(v):v.stage===3?1:0
  }else if(type==='guest'){
    const r=Couriers.visitorAt(g,v.id)
    if(!r||r.step!=='sent')return
    if(!take){r.postponed=true;v.tour=v.active?stepOf(v):v.stage===3?1:0;return}
    r.step=r.path==='guard'?'hunt':'deliver'
    if(r.step==='hunt'){
      v.points[6]={...v.points[5]}
      sendHunter(g,v,r)
    }
    v.tour=Couriers.visitPoint(r)
    log(g,'map',Couriers.objective(r))
  }
}
const roadFoes=(g,id)=>[...g.wild,...g.enemies].filter(e=>e.courier===id&&e.hp>0)
function sendHunter(g,v,r){
  if(r?.step!=='hunt'||roadFoes(g,r.id).length)return
  const n=g.wild.length
  const kind=villages[r.id][5]
  wildGroup(g,v.points[6],[kind,'bone',r.id%2?'stone':'imp','wisp'],'road-'+r.id,Couriers.routes[r.id].foe)
  const group=g.wild.slice(n)
  for(const e of group)e.courier=r.id
  const leader=group[0]
  leader.affix=['blink','push','rush','pull','rush','blink'][r.id]
  leader.hp=leader.max=round(leader.max*1.55)
  leader.dmg*=1.18
  role(group[3],'lantern')
}
function courierCleared(g,e){
  const r=Couriers.link(g,e.courier),v=memory(g)?.outpost
  if(!v||r?.step!=='hunt'||Couriers.routes[r.id].to!==v.id||roadFoes(g,r.id).length)return
  r.step='report'
  v.tour=2
  log(g,'map',Couriers.objective(r))
}

