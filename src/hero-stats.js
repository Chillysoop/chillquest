// Shared by combat and candidate previews. Keep this calculation side-effect free.
import { EASY, easyBoost } from './difficulty.js'
import { school } from './legacies.js'
import { ranged as isMage } from './callings.js'
import { weaponFor, bonuses } from './equipment.js'
import { spent, perk, path, schools } from './skills.js'
import { applyGrowth } from './paths.js'
import { allStats, has } from './loot.js'
const { min, max, round } = Math
// Traits are separate from skill points and can be changed between fights.
export const traits = (g) => [
  [
    3,
    isMage(g)
      ? ['Glass star', '+12% attack, −16 max health', { power: 12, hp: -16 }]
      : ['Heavy hand', '+12% attack, −6 haste', { power: 12, speed: -6 }],
    isMage(g)
      ? ['Moon shell', '+6 armor, −4 critical chance', { def: 6, crit: -4 }]
      : ['Bulwark', '+7 armor, −4 critical chance', { def: 7, crit: -4 }],
  ],
  [
    6,
    ['Quickstep', '+14 haste, −3 armor', { speed: 14, def: -3 }],
    ['Iron constitution', '+42 max health, −5 haste', { hp: 42, speed: -5 }],
  ],
  [
    10,
    isMage(g)
      ? ['Constellation', '+14 critical chance, −4 armor', { crit: 14, def: -4 }]
      : ['Reckless precision', '+12 critical chance, −18 max health', { crit: 12, hp: -18 }],
    ['Lifeblood', '+7% life leech, −5% attack', { leech: 7, power: -5 }],
  ],
  [
    11,
    ['Last candle', '+36% attack below half health. No life leech.', {}],
    ['Still water', 'Take 18% less damage. Critical hits are disabled.', {}],
  ],
]

// Optional accounting follows the same operations, including negatives,
// caps and rounding. Ordinary gameplay never creates the snapshots.
export function explainStats(g){
  const rows={}
  let prior={}
  const record=(source,s)=>{
    for(const [key,n] of Object.entries(s)){
      const d=n-(prior[key]||0)
      if(d)(rows[key]??=[]).push([source,d])
    }
    prior={...s}
  }
  const stats=evaluate(g,record)
  return {rows,stats}
}
export function evaluate(g,record) {
  const mage = isMage(g)
  const lv = g.level - 1,
    t = g.build
  // Recompute training after refunds and when previewing a different loadout.
  const trained = min(
    lv,
    t.reduce((sum, _, i) => sum + spent(g, i), 0),
  )
  let s = {
    trained,
    ferocity: has(g, 'bloodletter') ? -25 : 0,
    mastery: 0,
    focus: 0,
    warding: has(g, 'thorns') ? -15 : 0,
    hp: (mage ? 122 : 142) + lv * (mage ? 5 : 6) + trained * 6 + (path(g, 0, 1) ? (mage ? 26 : 36) : 0),
    atk: 13 + trained * 2,
    crit: (mage ? 10 : 6) + (perk(g, 0, 0, 1) ? (mage ? 18 : 20) : 0),
    def: 2 + (path(g, 0, 1) ? (mage ? 5 : 6) : 0) + (perk(g, 4, 0, 1) ? (mage ? 7 : 8) : 0),
    speed: 0,
    fire: 0,
    frost: 0,
    storm: 0,
    bleed: 0,
    venom: 0,
    void: 0,
    fireRes: 0,
    frostRes: 0,
    stormRes: 0,
    leech: !mage && perk(g, 0, 1, 0) ? 8 : 0,
  }
  if(record){
    const base={hp:(mage?122:142)+lv*(mage?5:6),atk:13,crit:mage?10:6,def:2}
    record('Base at level '+g.level,base)
    record('Training',{...base,hp:base.hp+trained*6,atk:13+trained*2})
    record('Skills',{...s,ferocity:0,warding:0})
    record('Gear powers',s)
  }
  // Easy grants growth without spending the player's skill or gear choices.
  for (const [k, v] of Object.entries(school(g)?.[2] || {})) s[k] += v
  record?.('Mastery',s)
  for (const it of g.gear) for (const [k, v] of Object.entries(allStats(it))) s[k] += v
  record?.('Gear',s)
  for (const [k, v] of Object.entries(bonuses(g.gear))) s[k] += v
  record?.('Set bonus',s)
  for (const k of ['fireRes', 'frostRes', 'stormRes']) s[k] = min(75, s[k])
  record?.('Resistance cap',s)
  const weapon = weaponFor(g)
  if(record)record('Weapon',{...s,reach:weapon.reach})
  s.reach = weapon.reach + (mage && perk(g, 0, 1, 1) ? 1.7 : 0)
  record?.('Skills',s)
  let power = 0
  if (g.traits)
    traits(g).forEach(([level, a, b], i) => {
      const selected = g.traits[i]
      if (level > g.level || !(selected === 0 || selected === 1)) return
      for (const [k, v] of Object.entries((selected ? b : a)[2])) {
        if (k === 'power') power += v
        else s[k] += v
      }
    })
  record?.('Traits',s)
  applyGrowth(g, s)
  record?.('Passives',s)
  s.def = max(0, s.def)
  s.crit = max(0, s.crit)
  if(record){
    record('Minimum',s)
    let bonus=s.atk*power/100
    if(power)record('Traits ('+power+'%)',{...s,atk:s.atk+bonus})
    if(path(g,0,0)){
      bonus+=s.atk*(mage?.18:.25)
      record('Skill branch',{...s,atk:s.atk+bonus})
    }
    if(t[0].rank)record('Skill ranks',{...s,atk:s.atk+bonus+s.atk*t[0].rank*.08})
  }
  s.atk = round(s.atk * (1 + power / 100 + (path(g, 0, 0) ? (mage ? 0.18 : 0.25) : 0) + t[0].rank * 0.08))
  record?.('Rounding',s)
  if(g.difficulty===EASY){
    const bonus=easyBoost(g)/100
    s.hp+=Math.floor(s.hp*bonus)
    s.atk+=Math.floor(s.atk*bonus)
    s.def+=Math.min(16,lv*2)
    record?.('Difficulty',s)
  }
  if(s.crit>95 && !(g.level>=11&&g.traits?.[3]===1)){
    s.ferocity+=s.crit-95
    record?.('Excess critical chance',s)
  }
  s.crit = min(95, s.crit)
  record?.('Critical cap',s)
  if (g.level >= 11 && g.traits?.[3] === 1) s.crit = 0
  if (g.level >= 11 && g.traits?.[3] === 0) s.leech = 0
  record?.('Trait restriction',s)
  if(record){
    const base=schools(g)[0].cd,stance=base/[1.3,1,.82][g.stance]
    record('Base',{...s,interval:base})
    record('Stance',{...s,interval:stance})
    record('Weapon',{...s,interval:stance/weapon.tempo})
  }
  s.interval = schools(g)[0].cd / ([1.3, 1, 0.82][g.stance] * weapon.tempo * (1 + s.speed / 100))
  record?.('Haste',s)
  s.block = s.def / (38 + s.def)
  if(record)record(s.def+' armor',s)
  if (has(g, 'farpine')) s.interval *= 1.18
  if (has(g, 'venomheart')) s.interval /= 0.9
  record?.('Gear powers',s)
  return s
}
