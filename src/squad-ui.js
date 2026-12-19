import { defaults, shapes, aims, orders, setOrders, trained } from './squad.js'
import { schools } from './skills.js'
import { plan, html } from './tactics.js'
const formations = {
  trail: [52, 36, 35, 56, 'Follow at two paces. Fight freely.'],
  line: [36, 45, 68, 45, 'Stay beside the leader.'],
  rear: [52, 30, 52, 60, 'Stay back within attack range.'],
  flank: [52, 54, 52, 13, 'Circle behind your target.'],
}
const descriptions = {
  free: 'Use the ally’s own tactics.',
  assist: 'Attack the leader’s target.',
  guard: 'Hit the foe closest to the leader.',
  split: 'Pick a different foe when possible.',
}
function diagram(k) {
  const [x, y, a, b] = formations[k],
    z = k === 'flank' ? 33 : 11
  return `<svg viewBox="0 0 104 72" aria-hidden="true">
    <path d="M4 36H100M52 3V69" stroke="#545169" stroke-dasharray="3 5"/>
    <ellipse cx="52" cy="36" rx="43" ry="31" stroke="#454358" fill="none"/>
    <path d="M${x} ${y} L52 ${z} L${a} ${b}" stroke="#b6b1cd" stroke-width="1.7" fill="none" stroke-dasharray="3 3"/>
    <path d="M52 ${z - 7}l7 7-7 7-7-7z" fill="#f27e73" stroke="#ffc3a7" stroke-width="1.5"/>
    <g stroke="#171724" stroke-width="2"><circle cx="${x}" cy="${y}" r="9" fill="#ffd773"/>
    <circle cx="${a}" cy="${b}" r="9" fill="#86def8"/></g>
    <path d="M${x - 4} ${y + 2}l4-5 4 5" stroke="#694224" stroke-width="2.5" fill="none"/>
    <path d="M${a - 4} ${b}h8m-4-4v8" stroke="#234462" stroke-width="2.5"/></svg>`
}
function pick(key, k, chosen, body) {
  return `<label class="orderPick"><input type="radio" name="${key}" value="${k}" ${chosen === k ? 'checked' : ''}><span>${body}</span></label>`
}
function abilities(who, key, id) {
  const all = schools(who)
  const options = key === 'opener' ? [-1, 0, 1, 2, 5, 6, 7] : [0, 1, 2, 5, 6, 7]
  return `<div class="linkPair"><label>${key === 'opener' ? '01 · ' + who.heroName + ' opens' : '02 · ' + who.heroName + ' follows'}<select name="${key}">${options.map((i) => `<option value="${i}" ${id === i ? 'selected' : ''}>${i < 0 ? 'No linked attack' : all[i].name + (!who.build[i].known ? ' · Unlearned' : '')}</option>`).join('')}</select></label></div>`
}
export function squadButton(g, ico, btn) {
  if (!g.partner) return ''
  return `<div class="powerLink squadLink"><div><b>Party tactics · ${html(orders(g).name)}</b><span>${shapes[orders(g).shape]} · ${aims[orders(g).aim]} · ${orders(g).opener < 0 ? 'No linked attack' : 'Linked attack'}</span></div>${btn('squad', 'Edit party · J', 0, 'mini')}</div>`
}
export function squadView(g, i, ico, btn) {
  const plans = g.squad?.plans ?? defaults,
    active = g.squad?.active ?? 0,
    p = plans[i]
  const ally = g.partner
  return `<div class="planTabs">${plans.map((o, j) => `<button data-act="partyTab" data-id="${j}" class="${i === j ? 'viewed' : ''}" aria-pressed="${i === j}">${ico(['map', 'defend', 'attack'][j])}<span>${html(o.name)}<small>${j === active ? '◆ Active' : 'Preset ' + (j + 1)}</small></span></button>`).join('')}</div>
  <form id="partyOrders">
    <div class="orderHeading"><b>Formation</b><div><span>● ${g.heroName}</span> <span>● ${ally.heroName}</span> <span>◆ Enemy</span></div></div>
    <div class="orderGrid">${Object.keys(shapes)
      .map((k) =>
        pick(
          'shape',
          k,
          p.shape,
          diagram(k) + '<b>' + shapes[k] + '</b><small>' + formations[k][4] + '</small>',
        ),
      )
      .join('')}</div>
    <div class="orderHeading"><b>Ally target</b><small>Blue arcs mark the ally’s target.</small></div>
    <div class="orderGrid targets">${Object.keys(aims)
      .map((k) => pick('aim', k, p.aim, '<b>' + aims[k] + '</b><small>' + descriptions[k] + '</small>'))
      .join('')}</div>
    <div class="orderHeading"><b>Linked attack</b><small>+35% on one follow-up · 5s cooldown</small></div>
    <div class="linkSkills module">${abilities(g, 'opener', p.opener)}<b>→</b>${abilities(ally, 'reply', p.reply)}
    <span class="linkHelp" role="status"></span></div>
    <div class="partyActions"><label>Preset name<input name="title" maxlength="20" value="${html(p.name)}"></label>
    <div class="actions">${btn('heroes', 'Heroes')}${btn('partyReset', 'Reset')}${btn('partySave', 'Save & activate', i, 'goldbtn')}</div></div>
  </form>`
}
function values(form) {
  const v = Object.fromEntries(new FormData(form))
  return { name: v.title, shape: v.shape, aim: v.aim, opener: Number(v.opener), reply: Number(v.reply) }
}
export function bindOrders(g, form) {
  const update = () => {
    const p = values(form)
    form.elements.reply.disabled = p.opener < 0
    const text = form.querySelector('.linkHelp')
    text.classList.remove('warn')
    if (p.opener < 0)
      text.textContent =
        'The heroes use their own skill timing. Choose an opening attack to coordinate them.'
    else if (!trained(g, p)) {
      text.classList.add('warn')
      text.textContent =
        'Inactive until learned · ' +
        [
          [g, p.opener],
          [g.partner, p.reply],
        ]
          .filter(([w, i]) => !w.build[i].known)
          .map(([w, i]) => w.heroName + ' needs ' + schools(w)[i].name)
          .join(' and ') +
        '.'
    } else if (
      (!g.manual && plan(g).rules[p.opener] === 'off') ||
      plan(g.partner).rules[p.reply] === 'off'
    ) {
      text.classList.add('warn')
      text.textContent =
        'An attack is disabled in the current tactics. Enable it with K or use an explicit sequence.'
    } else
      text.textContent =
        'Hit the same foe within the green ring’s 2.5s countdown. The ally can wait up to 1.25s for an Auto opener. Skill rules still apply.'
  }
  form.onchange = update
  update()
}
export function saveOrders(g, i, form) {
  const v = values(form)
  if (v.opener < 0) v.reply = Number(form.elements.reply.value)
  return setOrders(g, i, v)
}
