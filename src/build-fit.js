import {extra,rankScale} from './extra-skills.js'
import { classRelics, partnersFor, hasClassPower, missingSkills } from './class-relics.js'
// Expected values for a sustained exchange, not a simulation of a particular enemy.
// Both alternatives use the same encounter assumptions. Never touch the hero or roll RNG.
import { evaluate } from './hero-stats.js'
import { capstone, complete } from './legacies.js'
import { mainArt, supportArt, stormScale } from './techniques.js'
import { cooldown, perk, path } from './skills.js'
import { rune } from './runes.js'
import { pulsePower, branchFor } from './specialties.js'
import { sourceReport } from './combinations.js'
import { ranged } from './callings.js'
import { links } from './heirlooms.js'
import { plan } from './tactics.js'
import { has, relics } from './loot.js'

const { min, max, log } = Math
const factor = (n) => 1 + n / 100
const count = (n) => n.toString(2).replaceAll('0', '').length
const active = (g, id) => g.build[id].known && (g.manual || plan(g)?.rules?.[id] !== 'off')
function availability(g, id) {
  if (!active(g, id)) return 0
  const rule = g.manual ? 'ready' : plan(g)?.rules?.[id]
  if (rule === 'ready' || !rule || rule === 'normal') return 1
  return ['elite', 'execute', 'crowd', 'warning', 'low'].includes(rule) ? 0.52 : 0.75
}
function effectValue(g, have, uses, canAbsorb) {
  const tag = plan(g)?.tag
  const counted = new Set()
  let extras = 12 * count(links(g.gear))
  for (const it of g.gear) {
    if (it.empty) continue
    const gift = it.gift
    if (gift) {
      const trigger = [1, uses[0] ? 0.74 : 0, uses[1] || uses[2] || uses.slice(5).some(Boolean) ? 0.45 : 0, 0.56, have.size ? 0.6 : 0][
        gift.part
      ]
      if (gift.key !== 'pulse' || uses[1] || uses[2]) extras += gift.chance * trigger * 0.32
    }
    if (it.aspect != null) extras += 14
    if (it.legacy) extras += it.legacy.count >= 18 ? 10 : 4
    if (it.bossTrait) extras += 6
    if (it.infusion != null && uses[0]) extras += it.resonant ? 15 : 5
    if (it.birthright != null) extras += it.birthright >= 6 ? 45 : 12
    if (!it.relic) continue
    const key = it.relic
    // Identical powers never stack. Each ring still contributes its own
    // stats, maker, technique and infusion above.
    if (counted.has(key)) continue
    counted.add(key)
    if (classRelics[key]) {
      if (missingSkills(g, key).length || !hasClassPower(g, key)) continue
      const condition = {
        sparkpin: 'venom',
        marrow: 'bleed',
        dirge: 'bleed',
        due: 'bleed',
        funeral: 'void',
        thawlight: 'chill',
      }[key]
      if (condition && !have.has(condition)) continue
      if (key === 'kiln' && !canAbsorb) continue
      extras +=
        (tag === relics[key][2] ? 16 : 4) +
        (partnersFor[key].some((k) => hasClassPower(g, k) && !missingSkills(g, k).length) ? 5 : 0)
      continue
    }
    if (key === 'bloodthorn' && g.stats.crit === 0) continue
    if (['mist', 'bell', 'venomheart', 'ferry'].includes(key) && !uses[0]) continue
    if (key === 'dawn' && !uses[3]) continue
    if (key === 'spore' && !have.has('venom')) continue
    if (['thorns', 'hoarfrost'].includes(key) && !canAbsorb) continue
    if (['undertow', 'furnace', 'embers', 'comet'].includes(key) && !uses[1]) continue
    if (['stormheart', 'stormcaller', 'lens', 'glass'].includes(key) && !uses[2]) continue
    if (['anvil', 'silk'].includes(key) && !uses[4]) continue
    if (['pilgrim', 'pact'].includes(key) && !uses[1] && !uses[2]) continue
    extras += tag === relics[key]?.[2] ? 16 : 6
  }
  return extras
}

export function estimate(owner, gear) {
  // Compare candidate gear without changing the campaign.
  const g = Object.create(owner, { gear: { value: gear }, stats: { writable: true } })
  const s = (g.stats = evaluate(g))
  const manual = g.manual
  const p = plan(g)
  const mage = ranged(g),
    node = capstone(g),
    art = mainArt(g),
    support = supportArt(g)
  const uses = g.build.map((_,i) => availability(g, i))
  // Reuse the same mark prerequisites and disabled-skill checks as the tactics inspector.
  const report = sourceReport(g, { automatic: !manual })
  const { have } = report
  const own = new Set(report.sources.filter((v) => v.who.heroName === g.heroName).map((v) => v.mark))
  const worn = (k) => hasClassPower(g, k)
  const ward = uses[4] / cooldown(g, 4)
  const heal = (uses[3] / cooldown(g, 3)) * (worn('dirge') && have.has('bleed') ? 1 + ward : 1)
  const swings = (uses[0] / s.interval) * (worn('windlass') ? 1 + 2 * heal : 1)
  const refund = worn('astral') ? swings / 3 : 0
  const storm = (uses[2] / cooldown(g, 2)) * (1 + refund)
  const trap = worn('sparkpin') && have.has('venom') ? 2 : worn('refraction') ? 1 : 0
  const fire = (uses[1] / cooldown(g, 1)) * (1 + refund + storm * trap)
  const crit = 1 + (s.crit / 100) * factor(s.ferocity)
  const strike = crit * (node === 'execute' ? 1.14 : 1)
  const crowd = !manual && (p?.tag === 'crowd' || p?.priority === 'cluster')
  const elite = !manual && ['strong', 'elite', 'breach'].includes(p?.priority)
  let basic =
    swings * (art === 'relay' ? 0.9 : 1) * (mage ? 1 + 0.35 / 3 : perk(g, 0, 0, 0) ? 1 + 0.85 / 3 : 1)
  if (worn('astral')) basic /= 1 + 0.35 / 3
  if (worn('swiftwing')) basic = basic * 0.85 + swings * 0.45 * (crowd ? 2 : elite ? 0 : 0.6)
  if (worn('farpine')) basic *= worn('recoil') || (worn('hedgerow') && uses[4]) ? 1.35 : 1.22
  if (worn('harrow')) basic *= 0.85
  if (g.archetype === 'reaver') {
    if (worn('due')) {
      if (have.has('bleed')) basic += swings * 0.15 * (worn('razors') ? 2.5 : 1) * factor(s.void)
    } else basic += (swings * 0.45 * (crowd ? 2 : elite ? 0 : 0.6)) / (worn('harrow') ? 2 : 3)
  }
  if (worn('rampart')) basic += 0.9 * min(swings, ward) * factor(s.frost)
  let flame = fire * ((mage ? 1.55 : 1.4) + g.build[1].rank * 0.19) * (art === 'scatter' ? 0.85 : 1)
  if (perk(g, 1, 0, 1)) flame *= mage ? 1.6 : 1.5
  if (perk(g, 1, 1, 1)) flame *= 1.8
  if (worn('tripwire')) flame *= 0.85
  if (worn('tinder') && have.has('chill')) flame *= 1.25
  if (worn('kiln') && (ward || storm || report.canAbsorb(g))) flame *= 1.3
  if (has(g, 'embers')) flame *= 0.8
  if (crowd) flame *= path(g, 1, 1) ? 2.2 : 1.65
  let bolt = storm * ((mage ? 1.45 : 1.15) + g.build[2].rank * 0.18) * stormScale(g, art, true)
  if (worn('refraction')) bolt *= 0.85
  if (worn('funeral') && have.has('void')) bolt *= 1.2
  if (has(g, 'stormheart')) bolt *= 0.85
  if (has(g, 'glass')) bolt *= 1.35
  if (elite && has(g, 'lens')) bolt *= 1.4
  if (mage && path(g, 2, 1)) bolt *= 1.5
  if (elite && perk(g, 2, 1, 1)) bolt *= mage ? 1.75 : 2
  if (crowd && art !== 'lance') bolt *= path(g, 2, 0) ? 2.5 : 1.9
  const scorch = (mage ? perk(g, 1, 0, 0) : path(g, 1, 0))
    ? fire * (!mage && perk(g, 1, 0, 0) ? 1.8 : 0.9)
    : 0
  const zone = node === 'afterglow' || (mage && path(g, 1, 0)) || has(g, mage ? 'comet' : 'embers')
  const cast = factor(s.mastery) * strike
  const hits = basic * strike * factor(s.fire + s.frost + s.storm)
  const spells =
    (flame * cast + scorch + (zone ? fire * 0.6 : 0)) * factor(s.fire) + bolt * cast * factor(s.storm)
  // Estimate mark uptime separately from direct hits. Poison and bleed stacks have a cap.
  const rate = [swings, fire, storm, heal, ward,...[5,6,7].map(i=>uses[i]?uses[i]/cooldown(g,i):0)]
  // The same sustained-exchange assumptions as the original spells.
  // Exclude out-of-combat and on-kill refunds from the damage estimate.
  let additional=0,guard=0,restore=0
  for(const id of [5,6,7]){
    if(!rate[id])continue
    const skill=extra(g,id),key=g.archetype+id,branch=g.build[id].path
    const targets=skill.shape==='single'||elite?1:crowd?2:1.3
    const right=branch===1,left=branch===0
    let hit=skill.power,bonus=0
    if(key==='vanguard6'){
      if(ward||rate[7])hit+=min(1.5,.06*s.hp/s.atk)
      if(perk(g,id,1,0))hit+=.5*s.def/s.atk
    }
    if(key==='vanguard7'){
      guard+=rate[id]*(right?.2:.12)
      bonus=(left?1.2:.85)*factor(s.storm)*(crowd?2:1)
    }
    if(key==='arcanist5'&&right)hit*=1.45
    if(key==='arcanist6'&&right)hit*=2
    if(key==='arcanist7')bonus=(left?3:2)*(perk(g,id,1,0)?1.1:.75)*factor(right?s.fire:s.frost)
    if(key==='ranger5'&&right)hit*=1.6
    if(key==='ranger6'&&perk(g,id,1,0)&&have.has('venom'))hit*=1.8
    if(key==='ranger7')bonus=(left?5:3)*(right?.65*factor(s.void):.45)
    if(key==='reaver5')restore-=rate[id]*(right?.02:.06)
    if(key==='reaver6'&&have.has('bleed')){
      hit+=(right?.75:.45)*(rate[5]?2:1)
      restore+=rate[id]*targets*(rate[5]?.04:.02)
    }
    if(key==='reaver7')bonus=3*((targets>1?.8:.4)+(right?(targets>1?.35:.25):0))*factor(s.void)
    additional+=rate[id]*rankScale(g,id)*(hit*targets*factor(s[skill.element]||0)+bonus)
  }
  let frost = 0,
    marks = 0
  for (let i = 0; i < rate.length; i++) frost += rate[i] * (rune(g, i)?.frost || 0)
  for (const key of ['bleed', 'venom']) {
    if (!own.has(key)) continue
    const duration = key === 'bleed' ? 3 : 4
    let applications = 0
    for (const source of report.sources) {
      if (source.mark !== key || source.who.heroName !== g.heroName) continue
      const ratePerHit = source.skills.length ? source.skills.reduce((v, i) => v + rate[i], 0) : 0.06
      const gift = source.gift
      const probability = gift ? (gift.maker === 0 ? 1 / gift.period : gift.chance / 100) : null
      applications +=
        ratePerHit * (probability ?? (source.skills.some((i) => rune(g, i)?.mark === key) ? 1 : 0.35))
    }
    if (key === 'bleed' && node === 'wounds') applications = max(swings, applications)
    marks +=
      min(3, applications * duration) *
      pulsePower(g, key, have.has('venom') && have.has('bleed')) *
      factor(s[key])
  }
  const flash = have.has('venom')
    ? fire * (branchFor(g, 'flash') === 1 ? 0.9 : 0.45) * factor(s.venom) * factor(s.fire)
    : 0
  const red = have.has('bleed') ? storm * 0.38 * factor(s.bleed) * factor(s.storm) : 0
  const collapse = have.has('void') ? min(fire + storm, swings + fire + storm) * 0.55 * factor(s.void) : 0
  if (have.has('chill')) frost += min(0.35, (s.crit / 100) * (swings + fire + storm)) * 0.7
  const output =
    s.atk *
    ((hits + spells + additional) * (has(g, 'spore') ? 0.9 : 1) +
      marks +
      flash +
      red +
      collapse +
      frost * factor(s.frost))
  let shield =
    ward *
    ((path(g, 4, 0) ? (mage ? 0.33 : 0.32) : mage ? 0.2 : 0.18) +
      g.build[4].rank * 0.025 +
      (has(g, 'silk') ? 0.12 : 0)) *
    factor(s.warding) *
    (support === 'winter' ? 0.75 : 1)
  if (worn('hedgerow')) shield *= 0.8
  if (worn('thawlight') && have.has('chill')) shield += fire * (crowd ? 0.1 : 0.05)
  if (worn('marrow') && have.has('bleed')) shield += heal * (crowd ? 0.12 : 0.06)
  if (g.archetype === 'reaver') shield += storm * (worn('gaff') ? 0.015 : 0.03) * (crowd ? 2 : 1)
  if (worn('kiln') && fire) shield *= 0.75
  let recovery =
    heal *
    ((path(g, 3, 0) ? (mage ? 0.26 : 0.36) : mage ? 0.12 : 0.22) + 0.03 * g.build[3].rank) *
    (has(g, 'dawn') ? 0.8 : 1) *
    (support === 'well' ? 0.8 : 1)
  if (worn('windlass')) recovery *= 2 / 3
  if (g.archetype === 'reaver') {
    if (!worn('due')) recovery += (swings * 0.03) / (worn('harrow') ? 2 : 3)
    if (!worn('marrow') && have.has('bleed')) recovery += heal * (crowd ? 0.08 : 0.04)
  }
  shield+=guard*factor(s.warding)
  recovery+=restore
  if(has(g,'shepherd'))recovery*=1.2
  const protection = s.hp / (1 - s.block) / (1 - (s.fireRes + s.frostRes + s.stormRes) / 600)
  const sustain =
    shield * (node === 'bastion' || node === 'rime' || node === 'still' ? 1.4 : 1) +
    recovery +
    min(0.15, ((output * s.leech) / 100 / s.hp) * 0.55)
  const extras =
    effectValue(g, have, uses, report.canAbsorb(g)) +
    (complete(g, 'sky') ? 10 : 0) +
    (complete(g, 'tide') ? 10 : 0) +
    (complete(g, 'cinder') ? 10 : 0)
  return { output, protection, sustain, extras, stats: s, uses, shield, marks: own }
}

// Log differences keep equal relative improvements comparable across levels.
// Scores are differences of whole builds so reversing a swap reverses its sign.
export function compareBuild(owner, item, slot, baseline) {
  const gear = owner.gear.slice()
  gear[slot] = item
  const a = baseline ?? estimate(owner, owner.gear),
    b = estimate(owner, gear)
  const defensive = plan(owner)?.tag === 'defense'
  const offense = (defensive ? 99 : 119) * log((b.output + 4) / (a.output + 4))
  const safety = (defensive ? 94 : 74) * log(b.protection / a.protection)
  const sustain = 70 * log((1 + 6 * b.sustain) / (1 + 6 * a.sustain))
  const effects = b.extras - a.extras
  const delta = offense + safety + sustain + effects
  const split =
    max(offense, safety, sustain, effects) > 0.5 && min(offense, safety, sustain, effects) < -0.5
  const sidegrade = split && Math.abs(delta) < 1.5
  return {
    a,
    b,
    offense,
    safety,
    sustain,
    effects,
    delta: sidegrade || Math.abs(delta) < 0.001 ? 0 : delta,
    sidegrade,
  }
}
