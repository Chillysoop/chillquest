import { compareBuild } from './build-fit.js'
import { fits } from './loot.js'
import { html, plan } from './tactics.js'
import { school } from './legacies.js'
import { schools } from './skills.js'

const phrase = (up, down, n) => (n > 0 ? up : down)
export function reason(result, g) {
  const { a, b, offense, safety, sustain, effects } = result
  const cards = schools(g)
  const rows = [
    [offense, phrase('More damage', 'Less damage', offense)],
    [safety, phrase('More protection', 'Less protection', safety)],
    [sustain, phrase('Stronger recovery', 'Weaker recovery', sustain)],
    [effects, phrase('Better equipment effects', 'Weaker equipment effects', effects)],
  ]
  const s = a.stats,
    t = b.stats
  const agrees = (key, value) => (t[key] - s[key]) * value > 0
  if (agrees('crit', offense)) rows[0][1] = phrase('More critical hits', 'Fewer critical hits', offense)
  else if (agrees('ferocity', offense) && t.crit)
    rows[0][1] = phrase('Stronger critical hits', 'Weaker critical hits', offense)
  else if (agrees('mastery', offense) && (b.uses[1] || b.uses[2]))
    rows[0][1] =
      phrase('Stronger ', 'Weaker ', offense) +
      (b.uses[1] && b.uses[2] ? 'fire and storm skills' : cards[b.uses[1] ? 1 : 2].name)
  else if (agrees('bleed', offense) && b.marks.has('bleed'))
    rows[0][1] = phrase('Stronger bleeding', 'Weaker bleeding', offense)
  else if (agrees('venom', offense) && b.marks.has('venom'))
    rows[0][1] = phrase('Stronger poison', 'Weaker poison', offense)
  else if (agrees('interval', -offense) && b.uses[0])
    rows[0][1] = phrase('Faster basic attacks', 'Slower basic attacks', offense)
  if (agrees('def', safety)) rows[1][1] = phrase('More armor', 'Less armor', safety)
  else if (agrees('hp', safety)) rows[1][1] = phrase('More health', 'Less health', safety)
  if ((b.shield - a.shield) * sustain > 0) rows[2][1] = phrase('More shielding', 'Less shielding', sustain)
  if (b.extras !== a.extras && [...b.marks].some((m) => !a.marks.has(m)) && effects > 0)
    rows[3][1] = 'Adds a mark source'
  const positives = rows.filter(([n]) => n > 0.001).sort((a, b) => b[0] - a[0])
  const negatives = rows.filter(([n]) => n < -0.001).sort((a, b) => a[0] - b[0])
  return [positives[0], negatives[0]]
    .filter(Boolean)
    .map(([n, label]) => label)
    .join(' · ')
}
function relative(a, b, label) {
  if (!a || Math.abs(a - b) < 0.0001) return ''
  const n = Math.abs((b - a) / a) * 100
  return '<span>' + label + ' ' + (b > a ? '+' : '−') + (n < 0.1 ? '&lt;0.1' : +n.toFixed(1)) + '%</span>'
}
export function advice(who, item, slot, party = false, report = undefined) {
  if (!fits(who, item) || item.empty) return ''
  const result = report ?? compareBuild(who, item, slot)
  const { a, b, delta, sidegrade } = result
  const verdict = sidegrade
    ? 'Tradeoff'
    : delta > 0
      ? 'Upgrade'
      : delta < 0
        ? 'Keep equipped'
        : 'Similar fit'
  const theme = delta > 0 ? 'better' : delta < 0 ? 'worse' : ''
  const lock = item.locked || who.gear[slot]?.locked
  const context = [school(who)?.[0], who.manual ? 'Manual' : plan(who)?.name].filter(Boolean)
  const inactive = []
  if (who.level >= 11 && who.traits?.[3] === 1) inactive.push('Critical hits disabled')
  if (who.level >= 11 && who.traits?.[3] === 0) inactive.push('Life leech disabled')
  if (!b.uses[1] && !b.uses[2] && b.stats.mastery !== a.stats.mastery)
    inactive.push('No active fire or storm skill')
  if (!b.uses[4] && b.stats.warding !== a.stats.warding) inactive.push('No active shield skill')
  const label = reason(result, who) || inactive[0] || 'No estimated benefit'
  const details =
    relative(a.output, b.output, 'Damage') +
    relative(a.protection, b.protection, 'Protection') +
    relative(1 + 6 * a.sustain, 1 + 6 * b.sustain, 'Recovery and shields')
  return (
    '<details class="fitAdvice"><summary><b class="' +
    theme +
    '">' +
    (party ? html(who.heroName) + ' · ' : '') +
    verdict +
    '</b> ' +
    html(label) +
    '</summary>' +
    '<div class="fitContext">' +
    html(context.join(' · ')) +
    '</div>' +
    (details ? '<div class="fitNumbers">' + details + '</div>' : '') +
    '<p>Estimates assume repeated attacks against typical foes. Enemy defenses, movement and timing can change the result. Equipment effects and preferred powers also count.</p>' +
    (inactive.length ? '<p>' + html(inactive.join(' · ')) + '</p>' : '') +
    (lock ? '<p>A lock prevents automatic swaps.</p>' : '') +
    '</details>'
  )
}
