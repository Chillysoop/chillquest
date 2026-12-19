import {sequenceSkill,sequenceAction} from './sequences.js'
import { presets, tests, keys } from './sequences.js'
import { html, select, priorities } from './tactics.js'
import { schools } from './skills.js'
import { actions } from './mobility.js'
let draft
export function beginSequence(g, i) {
  const p = g.plans[i]
  draft = {
    mode: 'off',
    range: 0,
    reserve: 0,
    retreat: 0,
    wait: 2,
    rows: [[0, 'always']],
    hold: [],
    ...JSON.parse(JSON.stringify(p.sequence || {})),
    priority: p.priority,
    force: p.force || (g.hero.mage ? 'push' : 'pull'),
    step: p.step || (g.hero.mage ? 'blink' : 'dash'),
    matchups: { ...g.matchups },
  }
}
export function editSequence(g, i, act, id, form) {
  const data = new FormData(form)
  for (const k of ['mode', 'priority', 'force', 'step']) draft[k] = data.get(k)
  for (const k of ['range', 'reserve', 'retreat', 'wait']) draft[k] = Number(data.get(k))
  draft.hold = [1,2,5,6,7].filter((n) => data.has('hold' + n))
  draft.rows = draft.rows.map((_, n) => [Number(data.get('move' + n)), data.get('when' + n)])
  for (const k of keys) draft.matchups[k] = Number(data.get('for' + k))
  const rows = draft.rows
  if (act === 'seqExample') {
    const p = presets[id]
    Object.assign(draft, {
      mode: 'loop',
      force: p.force,
      step: p.step,
      priority: p.priority,
      rows: p.rows.map((r) => [...r]),
      hold: [...new Set(p.rows.map((r) => r[0]).filter((n) => n === 1 || n === 2))],
      wait: id === 1 ? 1.5 : 2.5,
      retreat: id === 1 ? 30 : 0,
    })
  }
  if (act === 'seqAdd' && rows.length < 8) {
    rows.push([0, 'always'])
    if (draft.mode === 'off') draft.mode = 'loop'
  }
  if (act === 'seqCut' && rows.length > 1) rows.splice(id, 1)
  if (act === 'seqUp' && id > 0) rows.splice(id - 1, 0, ...rows.splice(id, 1))
  if (act === 'seqSave') {
    const { priority, force, step, matchups, ...sequence } = draft
    sequence.hold = sequence.hold.filter((id) => sequence.rows.some((row) => row[0] === sequenceAction(id)))
    Object.assign(g.plans[i], { priority, force, step, sequence })
    g.matchups = matchups
    g.chain = null
  }
}
export function renderSequence(g, i, btn, ico) {
  const s = draft,
    p = g.plans[i],
    trees = schools(g)
  const options = Object.fromEntries(g.plans.map((v, j) => [j, v.name]))
  const actionsById = [
    ...trees.map(
      (v, k) => v.name + (!g.build[k].known ? ' · Unlearned' : p.rules[k] === 'off' ? ' · Off' : ''),
    ),
  ]
  actionsById.splice(5,0,'Use control','Move away','Move in')
  const row = (v, j) =>
    `<div class="seqRow"><b>${j + 1}</b>${ico(sequenceSkill(v[0])!=null ? trees[sequenceSkill(v[0])].icon : v[0] === 5 ? s.force : s.step)}${select('Action', 'move' + j, actionsById, v[0])}${select('When', 'when' + j, tests, v[1])}<div>${btn('seqUp', '↑', j, 'mini', !j)}${btn('seqCut', '×', j, 'mini', s.rows.length === 1)}</div></div>`
  return `<form id="sequenceForm"><div class="seqTop"><h3>${html(p.name)}</h3><div>${presets.map((v, n) => btn('seqExample', v.title, n, 'mini')).join('')}</div></div>
 <div class="seqColumns"><div><section class="powerPane">
 <div class="seqSets">${select('Run sequence', 'mode', { off: 'Off', once: 'Once per fight', loop: 'Repeat' }, s.mode)}${select('Skip step after', 'wait', { 1: '1 second', 1.5: '1.5 seconds', 2: '2 seconds', 2.5: '2.5 seconds', 4: '4 seconds', 6: '6 seconds' }, s.wait)}</div>
 ${s.rows.map(row).join('')}
 <div class="actions">${btn('seqAdd', '+ Add step', 0, 'mini', s.rows.length >= 8)}</div>
 <p>Steps have priority over normal rules. Missing and disabled skills are skipped. Other attacks can fill the wait.</p>
 ${[1,2,5,6,7].map((n) => `<label class="seqCheck"><input type="checkbox" name="hold${n}" ${s.hold.includes(n) ? 'checked' : ''}>Reserve ${trees[n].name} for its step</label>`).join('')}
 </section></div>
 <div class="powerPane"><small>COMBAT BEHAVIOR</small><div class="seqSets">${select('Target', 'priority', priorities, s.priority)}${select('Spacing', 'range', { 0: 'Adaptive', 1: 'Melee', 3: '3 meters', 5: '5 meters', 7: '7 meters' }, s.range)}${select('Movement', 'step', { dash: actions.dash.name, blink: actions.blink.name }, s.step)}${select('Control', 'force', { push: 'Push', pull: 'Pull' }, s.force)}${select('Retreat below', 'retreat', { 0: 'Stance default', 20: '20% HP', 30: '30% HP', 40: '40% HP', 50: '50% HP' }, s.retreat)}${select('Save for bosses', 'reserve', { 0: 'No reserve', 1: '1 potion', 2: '2 potions', 3: 'All potions' }, s.reserve)}</div>
 <p>Spacing stays inside weapon reach. Movement and control unlock at level 2.</p>
 <div class="capline">Auto switch · All presets for ${g.heroName}</div>
 ${keys.map((key, k) => select(['Ordinary pack', 'Elite', 'Boss', 'Nemesis'][k], 'for' + key, { ...options, '-1': key === 'nemesis' ? 'Usual matchup' : 'Active preset' }, s.matchups[key] ?? -1)).join('')}
 </div></div>
 <div class="footline">Manual combat bypasses sequences.<div class="actions">${btn('seqCancel', 'Back', i)}${btn('seqSave', 'Save sequence', i, 'goldbtn')}</div></div></form>`
}
