import { coverage, targetCost } from './assessment.js'
import { fightingWeight, actionDetails } from './weight.js'
import { config } from './sequences.js'
import { footwork, kit, actions, moveRules, forceRules, exposed } from './mobility.js'
import { usefulGround } from './terrain.js'
import { stacks, activeMarks, tacticMarks } from './runes.js'
// Rules belong to skill IDs, so changing the order on the bar never changes a rule.
export const priorities = {
  stance: 'Follow stance',
  threat: 'Highest threat',
  near: 'Nearest',
  cluster: 'Densest group',
  healer: 'Healers first',
  sniper: 'Ambushers first',
  weak: 'Lowest health',
  marked: 'Most marks',
  surface: 'Standing in oil or water',
  strong: 'Highest health',
  elite: 'Bosses & elites',
  breach: 'Exposed foes',
  support: 'Lantern bearers',
  ranged: 'Ranged enemies',
  caster: 'Charging a heavy hit',
  nemesis: 'Nemesis first',
}
export const conditions = {
  normal: 'Default timing',
  ready: 'Whenever ready',
  pair: '2+ targets',
  crowd: '3+ targets',
  elite: 'Elite or boss present',
  execute: 'Target below 35%',
  bleed: 'Target bleeding',
  venom: 'Target poisoned',
  void: 'Void seal on target',
  chill: 'Target chilled',
  combo: 'Reaction ready',
  specialized: 'Specialized reaction ready',
  ignite: 'Target on matching terrain',
  low: 'Below 35% HP',
  half: 'Below 50% HP',
  high: 'Below 75% HP',
  warning: 'Incoming heavy hit',
  breach: 'Target exposed',
  smoke: 'Target escaping',
  safe: 'Outside danger',
  bare: 'No shield',
  slow: 'Slowed',
  off: 'Never in Auto',
}
export const tags = {
  any: 'Highest stats',
  movement: 'Movement',
  crowd: 'Crowds',
  boss: 'Bosses',
  defense: 'Defense',
  sustain: 'Sustain',
  recovery: 'Recovery',
}
export function initPlans(g) {
  g.tactic ??= 0
  g.idlePlan ??= -1
  g.plans ??= [
    {
      name: 'Trail',
      stance: g.stance,
      threshold: g.threshold,
      priority: 'stance',
      rules: Array(5).fill('normal'),
      fallback: true,
      wishes: [],
      tag: 'any',
    },
    {
      name: 'Crowd control',
      stance: 0,
      threshold: 40,
      priority: 'support',
      rules: ['normal', 'pair', 'pair', 'half', 'normal'],
      fallback: true,
      wishes: [1, 2, 3],
      tag: 'crowd',
    },
    {
      name: 'Boss guard',
      stance: 1,
      threshold: 50,
      priority: 'elite',
      rules: ['normal', 'pair', 'normal', 'half', 'warning'],
      fallback: true,
      wishes: [4, 3, 2],
      tag: 'defense',
    },
  ]
  for(const p of g.plans)while(p.rules.length<8)p.rules.push('normal')
}
export const plan = config
export function applyPlan(g, i) {
  if (!g.plans?.[i]) return
  g.combatPlan = g.chain = null
  g.tactic = i
  g.stance = plan(g).stance
  g.threshold = plan(g).threshold
}
export function focus(g, enemies) {
  const key = plan(g).priority
  const h = g.hero
  const score = (e) => {
    const d = Math.hypot(e.x - h.x, e.z - h.z)
    switch (key) {
      case 'cluster':
        return d - 30 * enemies.filter((u) => Math.hypot(e.x - u.x, e.z - u.z) < 3.75).length
      case 'healer':
        return d - (e.familyRole === 'mender' ? 200 : e.role === 'lantern' ? 100 : 0)
      case 'sniper':
        return d - (['sapper', 'seer'].includes(e.familyRole) ? 200 : e.range > 3 ? 100 : 0)
      case 'surface':
        return d - (usefulGround(g, 1, e) || usefulGround(g, 2, e) ? 100 : 0)
      case 'marked':
        return d - 50 * activeMarks(e).length
      case 'weak':
        return e.hp
      case 'strong':
        return -e.hp
      case 'nemesis':
        return d - (e.namedLeader ? 200 : 0)
      case 'caster':
        return e.wind ? e.wind.t : 100 + d
      case 'breach':
        return (exposed(e,g) ? -200 : e.affix ? -100 : 0) + d
      case 'elite':
        return (e.boss ? -200 : e.elite ? -100 : 0) + d
      case 'support':
        return (e.role === 'lantern' ? -100 : 0) + d
      case 'ranged':
        return (e.range > 3 ? -100 : 0) + d
      case 'threat':
        return targetCost(g, e, d, true)
      case 'stance':
        if (!g.manual && enemies.length>1 && g.level>=2) return targetCost(g,e,d,false)
        if (g.stance === 0) return e.hp + 3 * d
    }
    return d
  }
  // Sequence conditions and aim can see the same pack in different orders.
  // Prefer the nearer foe on a tie, even when the pack is unsorted.
  let best = null,
    value = Infinity
  for (const e of enemies) {
    const n = score(e)
    if (
      !best ||
      n < value ||
      (n === value && Math.hypot(e.x - h.x, e.z - h.z) < Math.hypot(best.x - h.x, best.z - h.z))
    ) {
      best = e
      value = n
    }
  }
  return best
}
export function permits(g, id, usual, threat, aim, count) {
  const p = plan(g),
    k = p.rules[id]??'normal',
    h = g.hero,
    foes = g.enemies
  if (!foes.length) return false
  if (k === 'normal') return usual
  if (k === 'off') return false
  const ratio = h.hp / h.max
  const near = foes.filter(
    (u) =>
      Math.hypot(h.x - u.x, h.z - u.z) < (id === 1 && !isMage(g) ? (g.build[1].path === 1 ? 4.8 : 3.2) : 9),
  )
  if ((id === 1 || id === 2) && !near.length) return false
  if (id === 3 && ratio === 1 && k !== 'slow' && k !== 'warning') return false
  if (k === 'pair' || k === 'crowd')
    return (
      (count??((id===1||id===2) ? coverage(g,id,aim??focus(g,foes)) : near.length)) >= (k === 'pair' ? 2 : 3) ||
      (p.fallback && foes.length === 1 && (foes[0].boss || foes[0].elite) && usual)
    )
  // A basic attack can change health or marks in the same simulation step.
  // Check the enemy the spell will actually hit, even if priorities changed.
  if (k === 'ignite') return usefulGround(g, id, aim ?? focus(g, foes))
  if (k === 'elite') return foes.some((e) => e.boss || e.elite)
  const required = tacticMarks(g, id, k)
  if (required) {
    const enemy = aim ?? focus(g, foes)
    if (id === 1 && !isMage(g) && !near.includes(enemy)) return false
    return required.some((mark) => stacks(enemy, mark) > 0)
  }
  if (k === 'execute') {
    const e = aim ?? focus(g, foes)
    return e.hp / e.max < 0.35
  }
  if (k === 'smoke') return (aim ?? focus(g, foes))?.smoke > 0
  if (k === 'breach') return exposed(aim ?? focus(g, foes),g)
  if (k === 'warning') return !!threat
  if (k === 'safe') return !threat
  if (k === 'bare') return !g.ward
  if (k === 'slow') return h.slow > 0
  if (k === 'ready') return true
  return ratio <= ({ low: 0.35, half: 0.5, high: 0.75 }[k] || 0)
}
import { displayName, ranged } from './callings.js'
export const isMage = (g) => ranged(g)
export const className = (g) => displayName(g.archetype || 'vanguard')
export const title = (g) => g.heroName || 'Rowan'
export const html = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
export function select(label, key, choices, value) {
  return (
    '<label>' +
    label +
    '<select name="' +
    key +
    '">' +
    Object.entries(choices)
      .map(
        ([k, v]) =>
          '<option value="' +
          k +
          '" ' +
          (String(value) === k ? 'selected' : '') +
          '>' +
          html(v) +
          '</option>',
      )
      .join('') +
    '</select></label>'
  )
}
export function planView(g, i, trees, ico, btn) {
  const p = g.plans[i] || plan(g)
  const touch=typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches
  const motion = kit(g, p)
  const weight = fightingWeight(g.gear)
  function pair(key, names, when, rules, shortcut) {
    return `<div class="moveConfig"><div class="moveHeader"><b>${touch?'':shortcut}</b><span>${key === 'step' ? 'Movement' : 'Control'}</span>${select('', '' + when, rules, motion[when]).replace('<select ', '<select aria-label="' + shortcut + ' timing" ')}</div>
     <div class="motionChoices">${names
       .map((name) => {
         const a = actions[name]
         const info = actionDetails(weight, name, a)
         return `<label style="--tint:${a.tint}"><input type="radio" name="${key}" value="${name}" ${motion[key] === name ? 'checked' : ''}><span>${ico(name)}<strong>${a.name}</strong><small>${info.cd}s</small></span><em>${info.desc}</em></label>`
       })
       .join('')}</div></div>`
  }
  const skillChoices = { '-1': 'No preference' }
  trees.forEach((t, k) => {
    if (k) skillChoices[k] = t.name
  })
  const idleChoices = { '-1': 'Keep active preset' }
  g.plans.forEach((v, j) => (idleChoices[j] = v.name))
  return `<div class="planTabs">${g.plans.map((v, j) => `<button data-act="planTab" data-id="${j}" class="${i === j ? 'viewed' : ''}">${ico(['map', 'attack', 'defend'][j])}<span>${html(v.name)}<small>${j === g.tactic ? '◆ Active' : 'Preset ' + (j + 1)}</small></span></button>`).join('')}</div>
 <form id="strategy">
 <div class="prefs"><label>Preset name<input name="title" maxlength="20" value="${html(p.name)}"></label>
 ${select('Battle stance', 'stance', ['Aggressive', 'Balanced', 'Evasive'], p.stance)}
 ${select('Target priority', 'priority', priorities, p.priority)}
 ${select('Potion below', 'threshold', Object.fromEntries([0, 20, 30, 40, 50, 60, 70].map((v) => [v, v ? v + '% HP' : 'Off'])), p.threshold)}
 </div>
 <p class="soft">Highest threat weighs incoming attacks, enemy support and targets in reach. Group rules count enemies the skill can hit.</p>
 <div class="powerLink seqLink"><div><b>Combat sequence</b><span>${p.sequence?.mode && p.sequence.mode !== 'off' ? p.sequence.rows.length + ' steps · ' + (p.sequence.mode === 'loop' ? 'Repeat' : 'Opening') : 'Choose the order of your actions.'}</span></div>${btn('sequence', 'Edit sequence', i, 'mini goldbtn')}</div>
 <div class="motionHeader"><strong>Mobility</strong><span class="weightTactic">Combat weight · ${weight.label}</span><span>${g.level < 2 ? 'Unlocks at level 2' : touch?'Tap movement, then the ground. Tap control to push or pull.':'Manual · E toward cursor · D to push or pull'}</span></div>
 <div class="strideChoice">${select('Footwork', 'footwork', footwork, p.footwork || 'adapt')}<span>Your hero still dodges danger when standing ground.</span></div>
 <div class="motionPairs">${pair('step', ['dash', 'blink'], 'moveWhen', moveRules, 'E')}${pair('force', ['push', 'pull'], 'forceWhen', forceRules, 'D')}</div>
 <div class="moveNote">Interrupt casts saves Push or Pull for a windup. Interrupting a boss exposes it. Guardians resist both moves.</div>
 <div class="strategySplit"><div><div class="subhead">Auto combat</div>
 ${trees.map((t, j) => `<div class="ruleLine">${ico(t.icon)}<div>${t.name}<small>${g.build[j].known ? 'Slot ' + (g.slots.indexOf(j) + 1) : 'Unlearned'}</small></div>${select('', 'rule' + j, j === 1 || j === 2 ? conditions : Object.fromEntries(Object.entries(conditions).filter(([k]) => !['combo', 'specialized', 'ignite'].includes(k))), p.rules[j]).replace('<select ', '<select aria-label="' + t.name + ' condition" ')}</div>`).join('')}
 <label class="fallback"><input type="checkbox" name="fallback" ${p.fallback ? 'checked' : ''}>Use group skills against a lone boss or elite</label>
 </div><div><div class="subhead">Idle preferences</div>
 ${select('Preset when Idle starts', 'idlePlan', idleChoices, g.idlePlan)}
 ${select('Prefer gear for', 'tag', tags, p.tag)}
 <div class="subhead">Skill wish list</div>
 ${[0, 1, 2].map((j) => select('Learn ' + (j + 1), 'wish' + j, skillChoices, p.wishes[j] ?? -1)).join('')}
 <p class="soft">Reaction rules check the target’s marks. Terrain rules match fire to oil and lightning to water.</p></div></div>
 </form><div class="footline planFoot"><span>${title(g)} · ${className(g)} · Auto combat only</span><div class="actions">${btn('planSave', 'Save', i)}${btn('planUse', 'Save & activate', i, 'goldbtn')}</div></div>`
}
export function savePlan(g, i, form, activate) {
  const data = new FormData(form),
    read = (k) => data.get(k)
  const p = g.plans[i]
  const wishes = [0, 1, 2].map((j) => Number(read('wish' + j))).filter((k) => k > 0)
  Object.assign(p, {
    name: read('title').trim().slice(0, 20) || p.name,
    priority: read('priority'),
    step: read('step'),
    force: read('force'),
    moveWhen: read('moveWhen'),
    footwork: read('footwork') || 'adapt',
    forceWhen: read('forceWhen'),
    threshold: +read('threshold'),
    stance: +read('stance'),
    fallback: data.has('fallback'),
    tag: read('tag'),
    wishes: [...new Set(wishes)],
    rules: p.rules.map((_, j) => read('rule' + j)),
  })
  g.idlePlan = +read('idlePlan')
  if (activate || i === g.tactic) applyPlan(g, i)
}
