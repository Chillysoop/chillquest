import {sequenceSkill,sequenceAction} from './sequences.js'
import { classRelics, imprintMark, needsSkill, hasClassPower } from './class-relics.js'
import {mainArt,supportArt,weaponArt,techniques,unlock,explain} from './techniques.js'
// A mark can be shared by the party. A ward, learned skill, rune or equipment
// trigger belongs to its owner. Nothing in this module changes campaign state.
import { schools, perk } from './skills.js'
import { marks, rune, tacticMarks } from './runes.js'
import { capstone, complete, carries, birthrights } from './legacies.js'
import { branchFor, burnsChill } from './specialties.js'
import { learned, etched } from './paths.js'
import { kit } from './mobility.js'
import { giftMarks, gifts, parts } from './equipment.js'
import { infusionMark, infusions } from './drops.js'
import { html } from './tactics.js'

const testMark = { poison: 'venom', seal: 'void', cut: 'bleed', chill: 'chill' }
const seq = (p) => (p?.sequence?.mode && p.sequence.mode !== 'off' ? p.sequence.rows : [])
const attacks = [0, 1, 2, 5, 6, 7]
const always = () => true
const users = (g) => [g]
const titles = { venom: 'Flashover', bleed: 'Red lightning', void: 'Collapse', chill: 'Shatter' }
const line = (text, warn = false) =>
  text ? '<div class="buildChain' + (warn ? ' needsSource' : '') + '">' + html(text) + '</div>' : ''

// Each source records its activation requirement instead of counting gear
// with matching damage bonuses. Only actual pulses can add an infusion mark.
function providers(w, p, automatic) {
  const slots = w.slots,
    cards = schools(w),
    node = capstone(w)
  const gear = (k) => w.gear.some((it) => it.relic === k)
  const names = (i) => cards[i].name
  const known = (i) => !!w.build[i]?.known
  const entries = []
  const add = (mark, label, actions, needs = always, absorbs = false, gift = null) => {
    const skills = [].concat(actions).filter(known)
    if (skills.length) entries.push({ mark, label, skills, needs, who: w, p, absorbs, gift })
  }
  const art=mainArt(w)
  if(art==='scatter') add('bleed', 'Crossfire · '+names(1), 1)
  if(art==='relay') add('void', 'Alternating current · third basic', 0)
  if(art==='lance') add('venom', 'Concentrate · '+names(2), 2)
  if(supportArt(w)==='winter') add('chill', 'Cold front · '+names(4)+' within 5 m', 4)
  const pulse = new Map()
  for (const it of w.gear) {
    if (it.infusion != null) {
      const id = it.infusion
      if (!pulse.has(id)) pulse.set(id, new Set())
      pulse.get(id).add(it.resonant ? '3rd' : '5th')
    }
    const m = giftMarks[it.gift?.key]
    if (m) {
      const { part, key } = it.gift
      add(
        m,
        gifts[key][0] + ' on ' + parts[part][1],
        part === 1 ? 0 : part === 2 ? attacks.slice(1) : attacks,
        (have) => part !== 4 || have.size > 0,
        false, it.gift,
      )
    }
  }
  for (const [id, periods] of pulse) {
    const m = infusionMark(id)
    if (m) add(m, infusions[id].title + ' · every ' + [...periods].sort().join(' or ') + ' basic', 0)
  }
  for (const i of slots) {
    const r = rune(w, i)
    if (!r) continue
    add(r.mark, r.name + (r.when ? ' · ' + r.when : r.radius ? ' within ' + r.radius + ' m' : ''), i)
  }
  for (const [key,mark] of Object.entries(imprintMark)) {
    if(!hasClassPower(w,key)) continue
    const guard=key==='rampart'
    add(mark,classRelics[key][0],guard?0:needsSkill(key),guard?(_,allowed)=>known(4)&&allowed(4):always)
  }
  if (w.archetype === 'ranger') {
    add('bleed', names(2) + ' survivors', 2)
    add('venom', names(4) + ' within 4 m', 4)
  }
  if (w.archetype === 'reaver') {
    add('void', names(1) + ' survivors', 1)
    add('bleed', names(4) + ' within 4 m', 4)
    if (perk(w, 0, 0, 0)) add('bleed', 'Split bone · third basic', 0)
    if (perk(w, 1, 0, 0)) add('venom', 'Slow burn · fire survivors', 1)
  }
  const motion = kit(w, p)
  const moveInSequence = seq(p).filter(([action]) => action === 6 || action === 7)
  if (w.level >= 2 && (!automatic || motion.moveWhen !== 'hold' || moveInSequence.length)) {
    const dash = motion.step === 'dash'
    const manualOnly = motion.moveWhen === 'hold'
    const label =
      (dash ? 'Dash through foes' : 'Blink near foes') +
      (manualOnly && !moveInSequence.length ? ' · manual' : '')
    const needs = (have) =>
      !automatic ||
      !manualOnly ||
      moveInSequence.some(([, test]) => !testMark[test] || have.has(testMark[test]))
    entries.push({ who: w, mark: dash ? 'bleed' : 'chill', label, skills: [], needs, p })
  }
  if (learned(w, 18)) {
    add('venom', 'Black sap · third basic', 0)
    add('void', 'Black sap · third basic', 0)
  }
  if (etched(w, 1)) {
    add('venom', 'Winter hive · ward within 5 m', 4)
    add('chill', 'Winter hive · ward within 5 m', 4)
  }
  if (etched(w, 2)) add('venom', 'Storm orchard · storm hits', 2)
  if (learned(w, 9)) add('chill', 'Whiteout · storm hits', 2)
  if (node === 'wounds') add('bleed', 'Basic attacks', 0)
  if (node === 'icebreaker') add('chill', 'Third basic', 0)
  if (node === 'polarity') add('void', 'Storm hits', 2)
  if (complete(w, 'tide')) add('chill', 'Tide · fifth basic', 0)
  if (complete(w, 'cinder')) add('venom', 'Cinder · fire survivors', 1)
  for (const [id, mark, action, rule] of [
    [1, 'venom', 0, 'basic crits'],
    [4, 'void', 0, 'fourth basic'],
    [5, 'chill', 2, 'storm hits'],
    [6, 'bleed', 0, 'basic hits'],
    [7, 'venom', 1, 'fire survivors'],
    [8, 'void', 2, 'storm hits'],
    [8, 'chill', 2, 'storm hits'],
  ])
    if (carries(w, id)) add(mark, birthrights[id][0] + ' · ' + rule, action)
  if (gear('bloodthorn')) add('bleed', 'Bloodthorn · crits', attacks)
  if (gear('venomheart')) add('venom', 'Addercoil · third basic', 0)
  // These effects only work if the owner can supply their own shield.
  const ward = (label, skill, needs) => {
    if (gear('thorns')) add('venom', label + ' → Thornhide on an absorbed hit', skill, needs, true)
    if (gear('hoarfrost')) add('chill', label + ' → Hoarfrost Prism on an absorbed hit', skill, needs, true)
    if (node === 'rime' && known(skill))
      add(
        'chill',
        label + ' → shielded basic',
        [0],
        (have, allowed) => allowed(skill) && (!needs || needs(have)),
      )
  }
  if (gear('ferry')) ward('Ferryman’s Treads · move 4 m then strike', 0)
  if (pulse.has(1)) ward('Rime shield', 0)
  if (learned(w, 13)) ward('Breakwater', 0)
  if (complete(w, 'tide')) ward('Tide shield', 0)
  if (etched(w, 5)) ward('Red ledger on bleeding foe', 0, (have) => have.has('bleed'))
  if (perk(w, 3, 0, 0) || rune(w, 3)?.guard) ward(names(3), 3)
  if (w.archetype === 'reaver') {
    ward(names(2), 2)
    if (perk(w, 0, 1, 1)) ward('Iron spines', 0)
  }
  ward(names(4), 4)
  for(const id of [5,6,7]){
    if(!known(id))continue
    const {path,leaf}=w.build[id],key=w.archetype+id
    const branch=path<0||leaf<0?-1:path*2+leaf
    if(cards[id].mark)add(cards[id].mark,names(id),id)
    const on=mark=>add(mark,names(id),id)
    if(key==='vanguard5'&&branch===1||key==='arcanist6'&&branch===0||
       key==='arcanist7'&&branch===0||key==='ranger6'&&path===0||key==='reaver6'&&branch===2)on('chill')
    if(key==='vanguard6'&&branch===0||key==='vanguard7'&&branch===0||key==='ranger5'&&branch===1||
       key==='ranger6'&&path===1||key==='ranger7'&&branch===0||key==='reaver7'&&path===0)on('bleed')
    if(key==='arcanist7'&&branch===3||key==='reaver5'&&branch===0)on('venom')
    if(key==='reaver6'&&branch===1)add('void',names(id),id,have=>have.has('bleed'))
    if(key==='vanguard7'||branch===3&&['vanguard5','arcanist5','arcanist6','reaver7'].includes(key)||
       key==='reaver5'&&branch===1)ward(names(id),id)
  }
  return entries
}

function canStart(w, p, id, have) {
  const rule = p?.rules?.[id]
  if (rule === 'off') return false
  const requires = tacticMarks(w, id, rule)
  if (!requires || requires.some((k) => have.has(k))) return true
  return seq(p).some(([action, test]) => action === sequenceAction(id) && (!testMark[test] || have.has(testMark[test])))
}
// Iterating to a fixed point excludes circular plans such as a poison
// rune gated on poison. Target and cooldown conditions still matter.
export function sourceReport(
  g,
  { owner = g, item, slot, planOwner = owner, planIndex, automatic = false } = {},
) {
  const team = users(g).map((member) => {
    const who = Object.assign(Object.create(member), {
      level: g.level,
      idle: g.idle,
      assistance: g.assistance,
      manual: member === g && g.manual,
    })
    if (owner.heroName === member.heroName && item) {
      who.gear = who.gear.slice()
      who.gear[slot] = item
    }
    if (planOwner.heroName === member.heroName && planIndex != null) who.combatPlan = planIndex
    const index = (who.manual && !automatic ? null : who.combatPlan) ?? who.tactic
    return { who, p: who.plans?.[index] }
  })
  const sources = team.flatMap(({ who, p }) => providers(who, p, automatic))
  const have = new Set(),
    ready = new Set()
  let before
  do {
    before = have.size
    for (const src of sources) {
      const allowed = (id) => !automatic || canStart(src.who, src.p, id, have)
      if (src.needs(have, allowed) && (!src.skills.length || src.skills.some(allowed))) {
        have.add(src.mark)
        ready.add(src)
      }
    }
  } while (have.size > before)
  const pref = (who, s) => (team.length > 1 ? who.heroName + ' · ' + s : s)
  const labels = (k) => {
    if (k === 'fire' || k === 'storm') {
      const i = k === 'fire' ? 1 : 2
      return team.flatMap(({who})=>[i,7].filter(id=>who.build[id]?.known&&
        (id===i||(i===1?who.archetype==='arcanist'&&who.build[7].path===1:who.archetype==='vanguard')))
        .map(id=>pref(who,schools(who)[id].name)))
    }
    return [...new Set([...ready].filter((s) => s.mark === k).map((s) => pref(s.who, s.label)))]
  }
  const sourcesReady = [...ready]
  return {
    have,
    labels,
    sources: sourcesReady,
    team,
    canAbsorb: (owner) => sourcesReady.some((s) => s.who.heroName === owner.heroName && s.absorbs),
  }
}

export function tacticWarnings(g, owner = g, index = owner.tactic, item, slot, recipient = owner) {
  const p = owner.plans[index]
  if (!p) return []
  const { have, team } = sourceReport(g, {
    owner: recipient,
    item,
    slot,
    planOwner: owner,
    planIndex: index,
    automatic: true,
  })
  const w = team.find(({ who }) => who.heroName === owner.heroName).who
  const missing = []
  if(mainArt(w)==='lance' && w.build[2]?.known && ['pair','crowd'].includes(p.rules[2]))
    missing.push('Concentrate hits one target. '+schools(w)[2].name+' cannot meet a group rule')
  const check = (name, required) => {
    if (required && !required.some((m) => have.has(m)))
      missing.push(
        name + ' waits for ' + (required.map((k) => marks[k].name).join(' or ') || 'a chosen specialization'),
      )
  }
  for (const id of w.slots) check(schools(w)[id].name, tacticMarks(w, id, p.rules[id]))
  for (const [a, when] of seq(p))
    if (testMark[when] && (sequenceSkill(a)==null || (w.build[sequenceSkill(a)].known && p.rules[sequenceSkill(a)] !== 'off')))
      check('Sequence', [testMark[when]])
  return [...new Set(missing)]
}
export function planAlerts(g, i) {
  const problems = tacticWarnings(g, g, i)
  return problems.length ? line((problems.some(s=>s.includes('cannot meet a group rule'))?'Auto · ':'Auto needs a source · ') + problems.join(' · '), true) : ''
}
function finishers(report, m) {
  const result = []
  for (const { who: w } of report.team) {
    const prefix = report.team.length > 1 ? w.heroName + ' · ' : ''
    if (m === 'chill' && branchFor(w, 'shatter')) result.push(prefix + schools(w)[0].name)
    if (w.build[1].known && (m === 'venom' || m === 'void' || (m === 'chill' && burnsChill(w))))
      result.push(prefix + schools(w)[1].name)
    if (w.build[2].known && (m === 'bleed' || m === 'void')) result.push(prefix + schools(w)[2].name)
    if(w.build[7]?.known){
      const fire=w.archetype==='arcanist'&&w.build[7].path===1
      const storm=w.archetype==='vanguard'
      if(fire&&(m==='venom'||m==='void'||m==='chill'&&burnsChill(w))||storm&&(m==='bleed'||m==='void'))
        result.push(prefix+schools(w)[7].name)
    }
    if (m === 'chill' && !branchFor(w, 'shatter')) result.push(prefix + 'direct crit')
  }
  return result
}
function effect(report, m, attack = finishers(report, m)[0], later = false) {
  const fever = (m === 'bleed' && report.have.has('venom')) || (m === 'venom' && report.have.has('bleed'))
  if (!attack) return fever ? ' → Fever' : ''
  const furnace =
    m === 'venom' &&
    report.team.some(
      ({ who }) =>
        who.gear.some((it) => it.relic === 'furnace') &&
        (report.team.length === 1 || attack.startsWith(who.heroName + ' · ')),
    )
  return (
    ' → ' + (later ? 'next ' : '') + attack + ' → ' + titles[m] + (furnace ? ' → Furnace Crown heals' : '')
  )
}
export function skillLine(g, id) {
  if (!g.build[id].known) return ''
  const report = sourceReport(g)
  const name = schools(g)[id].name
  const results = []
  if(id===6&&g.archetype==='reaver'&&report.have.has('bleed')){
    results.push(report.labels('bleed')[0]+' → '+name+' gains damage and healing from bleeding')
  }
  for (const key of ['venom', 'bleed', 'void', 'chill']) {
    const target =
      id === 1
        ? key === 'venom' || key === 'void' || (key === 'chill' && burnsChill(g))
        : id === 2
          ? key === 'bleed' || key === 'void'
          : id === 0 && key === 'chill' && branchFor(g, 'shatter')
    if (target && report.have.has(key)) {
      const first = report.sources.find((s) => s.mark === key)
      const later = first.who.heroName === g.heroName && first.skills.length === 1 && first.skills[0] === id
      results.push(
        report.labels(key)[0] +
          ' → ' +
          marks[key].name +
          effect(report, key, name, later),
      )
    }
  }
  if (!results.length) {
    const source = report.sources.find((s) => s.who.heroName === g.heroName && s.skills.includes(id))
    if (source) results.push(source.label + ' → ' + marks[source.mark].name + effect(report, source.mark))
  }
  if (!results.length && id === 1) results.push('A poisoned target lets ' + name + ' trigger Flashover.')
  if (!results.length && id === 2) results.push('A bleeding target lets ' + name + ' trigger Red lightning.')
  return line(results.slice(0, 2).join(' · '))
}

export function swapLine(g, owner, item, slot) {
  if (item.requires && item.requires !== owner.archetype) return ''
  const prev = sourceReport(g),
    next = sourceReport(g, { owner, item, slot })
  const pre = owner.gear[slot]
  const notes = []
  if(g.level>=unlock && (slot===0||slot===4)){
    const find=slot===0?mainArt:supportArt
    const who=Object.assign(Object.create(owner),{level:g.level,idle:g.idle,assistance:g.assistance})
    const gear=owner.gear.slice()
    gear[slot]=item
    const before=find(who), after=find(who,gear)
    if(before!==after){
      notes.push((techniques[before]?.name||'Standard')+' → '+(techniques[after]?.name||'Standard'))
      if(after) notes.push(explain(after,schools(who),who.build[2].path===0,gear))
    } else if(slot===0&&!after&&weaponArt(item)&&weaponArt(pre)!==weaponArt(item)) {
      const art=weaponArt(item)
      notes.push('Optional · '+techniques[art].name+' · '+explain(art,schools(who),who.build[2].path===0,gear))
    }
  }
  for (const m of Object.keys(marks)) {
    const from = prev.labels(m),
      to = next.labels(m)
    const plus = to.find((s) => !from.includes(s))
    if (from.length && !to.length) notes.push('Lose last source of ' + marks[m].name + effect(prev, m))
    if (plus) notes.push(plus + ' → ' + marks[m].name + effect(next, m))
    else if (to.length && from.some((s) => !to.includes(s)))
      notes.push(marks[m].name + ' still from ' + to[0] + effect(next, m))
  }
  if (item.infusion != null && owner.gear.some((it, i) => i !== slot && it.infusion === item.infusion))
    notes.push(infusions[item.infusion].title + ' triggers once per swing even with two copies')
  if (
    pre.infusion != null &&
    pre.infusion !== item.infusion &&
    owner.gear.some((it, i) => i !== slot && it.infusion === pre.infusion)
  )
    notes.push('Keeps ' + infusions[pre.infusion].title + ' from a second piece')
  if ([0, 2].includes(item.infusion) && pre.infusion !== item.infusion)
    notes.push(infusions[item.infusion].title + ' adds secondary damage only')
  if (
    [pre.relic, item.relic].includes('furnace') &&
    item.relic !== pre.relic &&
    next.have.has('venom') &&
    owner.build[1].known
  )
    notes.push((item.relic === 'furnace' ? 'Gain' : 'Lose') + ' healing on Flashover')
  const spores = owner.gear.some((it) => it.relic === 'spore')
  if (
    item.relic === 'spore' ||
    (spores && pre.relic !== 'spore' && prev.have.has('venom') !== next.have.has('venom'))
  )
    notes.push(
      next.have.has('venom')
        ? 'Poisoned foe → direct kill → Spore Crown spreads venom'
        : 'Spore Crown needs another venom source',
    )
  if (['thorns', 'hoarfrost'].includes(item.relic) && !next.canAbsorb(owner))
    notes.push('Needs a shield to absorb an enemy hit')
  const problems = []
  for (const member of users(g)) {
    for (const [i, plan] of member.plans.entries()) {
      const warnings = tacticWarnings(g, member, i, item, slot, owner)
      if (!warnings.length) continue
      const old = tacticWarnings(g, member, i)
      for (const warning of warnings)
        if (!old.includes(warning))
          problems.push(plan.name + ' · ' + warning)
    }
  }
  const title = ''
  return (
    line(
      notes.length ? title + notes.join(' · ') : '',
      notes.some((s) => s.startsWith('Lose ')),
    ) + line(problems.length ? (problems.some(s=>s.includes('cannot meet a group rule'))?'Auto · ':'Auto needs a source · ') + problems.join(' · ') : '', true)
  )
}
