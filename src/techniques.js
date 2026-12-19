import {shorten} from './combat-trace.js'
// A hero keeps the switches. Equipment supplies the actual techniques.
// Idle derives a temporary choice without overwriting the player's settings.
const family = {
  blade: 'scatter', focus: 'scatter', longbow: 'scatter', sickle: 'scatter',
  gale: 'relay', wand: 'relay', shortbow: 'relay', hook: 'relay',
  axe: 'scatter', maul: 'lance', orb: 'lance', arbalest: 'lance', reaper: 'lance'
}
export const techniques = {
  scatter: { name: 'Crossfire', icon: 2, skills: [1,2] },
  relay: { name: 'Alternating current', icon: 0, skills: [0,1,2] },
  lance: { name: 'Concentrate', icon: 2, skills: [2,1] },
  winter: { name: 'Cold front', icon: 4, skills: [4,1] },
  well: { name: 'Second wind', icon: 3, skills: [3] }
}
export const unlock = 3
export const assisted = g => !!(g.idle || g.assistance?.skills)
export const weaponArt = it => !it?.empty && Object.hasOwn(family,it?.weapon) ? family[it.weapon] : ''
export function mainArt(g, gear=g.gear) {
  if (!(g.level >= unlock) || !gear || !(assisted(g) || g.weaponArt)) return ''
  const id=weaponArt(gear[0])
  if (assisted(g)) {
    if (!g.build?.[2]?.known && (id==='lance'||!g.build?.[1]?.known)) return ''
    const p=g.plans?.[g.combatPlan??g.tactic]
    if (id==='lance' && ['pair','crowd','off'].includes(p?.rules?.[2])) return ''
  }
  return id
}
export function supportArt(g, gear=g.gear) {
  if (!(g.level >= unlock) || !gear?.[4] || gear[4].empty) return ''
  if (assisted(g)) return g.build?.[4]?.known ? 'winter' :
    g.build?.[3]?.known && mainArt(g,gear) && g.build[1].known && g.build[2].known ? 'well' : ''
  return ['winter','well'].includes(g.supportArt) ? g.supportArt : ''
}
export const fighting = g => !!g.enemies?.length && g.phase!=='dead'
export function configure(g, i) {
  if (assisted(g) || fighting(g) || g.level < unlock || !Number.isInteger(i) || i<0 || i>4) return false
  if (i<2) g.weaponArt=!!i
  else g.supportArt=['','winter','well'][i-2]
  return true
}
export function explain(id, cards, wide, gear) {
  const [,fire,storm,heal,shield]=cards.map(c=>c.name)
  switch(id) {
    case 'scatter': return fire+' deals 15% less direct damage and causes bleeding. '+storm+' becomes a '+(wide?'4':'3')+' m burst around its target. Up to '+(gear?.some(it=>it.relic==='glass')?'three':'four')+' nearby foes take 70% damage.'
    case 'lance': return storm+' hits one foe for '+(wide?'50':'35')+'% more damage and poisons it. Follow with '+fire+' to ignite the poison.'
    case 'relay': return 'Basic hits deal 10% less damage. Every third swing marks the target with Void. Trigger Collapse with '+fire+' or '+storm+' to cut 1.5s from the other skill’s cooldown, once per second.'
    case 'winter': return shield+' absorbs 25% less damage and chills foes within 5 m. A critical hit can shatter them.'
    case 'well': return heal+' restores 20% less health up front. Triggering a reaction reduces its cooldown by 2s, once every 2s.'
    default: return ''
  }
}
export const burstRange = g => g.build[2].path===0 ? 4 : 3
export const stormScale = (g,id,primary) => id==='lance' ? (g.build[2].path===0?1.5:1.35) :
  id==='scatter'&&!primary ? .7 : 1

// Timers belong to the wielder. One area attack may consume many marks.
export function recover(g,source,combo,fx) {
  const h=g.hero
  function refund(i,n,color) {
    if (!(g.cds[i]>0)) return false
    shorten(g,i,n,i===3?'Second wind':'Alternating current',true)
    fx(g,h,'burst',.32,{r:1.1,color})
    return true
  }
  if ((source===1||source===2) && mainArt(g)==='relay' && !(h.relayUntil>g.seconds) &&
    combo.some(([k])=>k==='rift') && refund(3-source,1.5,'#c2a2ff')) h.relayUntil=g.seconds+1
  if (supportArt(g)==='well' && !(h.wellUntil>g.seconds) &&
    refund(3,2,'#7ae8b5')) h.wellUntil=g.seconds+2
}

