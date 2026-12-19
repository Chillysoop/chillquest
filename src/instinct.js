// A journal of recent decisions, with no coordinates, seeds or references
// to world generation. Only the perception pass can record a discovery.
export const instincts = [
  ['Curious', 'Try unwalked trails and learn which routes pay off.'],
  ['Prospector', 'Follow faint tracks, search clearings and favor visible treasure.'],
  ['Delver', 'Check side passages and prioritize sighted caves and dungeons.'],
  ['Cautious', 'Stay near the road, look for settlements and avoid long detours.'],
]
export const activeInstinct = (g) =>
  g.policy === 1 &&
  !g.deep &&
  !g.town &&
  !g.outing &&
  !g.trip &&
  !g.contract &&
  !g.explore?.seek &&
  !g.explore?.pin &&
  !g.explore?.retreat
export function chooseInstinct(g, i) {
  if (!instincts[i] || !Number.isInteger(i)) return false
  g.instinct = i
  // Never clear an order, quest, return route or an unfinished leg.
  return true
}
export function beginTrail(g, mark) {
  if (!activeInstinct(g) || !['road', 'path', 'faint', 'wild'].includes(mark)) return
  const list = (g.pathMemory ??= [])
  const id = (g.turnSerial = (g.turnSerial || 0) + 1)
  list.push({ mark, id })
  if (list.length > 10) list.shift()
  g.explore.turnId = id
}
export function noteTrail(g, found) {
  if (!activeInstinct(g)) return
  const last = g.pathMemory?.at(-1)
  if (last && last.id === g.explore.turnId) {
    if (found === 'end') last.end = true
    else if (!last.found) last.found = found
  }
}
export function preference(g) {
  if (!activeInstinct(g)) return
  const score = { road: 0, path: 0, faint: 0, wild: 0 }
  for (const entry of g.pathMemory || []) {
    if (entry.found) score[entry.mark] += 0.084
    else if (entry.end) score[entry.mark] -= 0.092
  }
  const focus = g.instinct || 0
  const short = g.hero.hp < g.hero.max * 0.43 && !g.kit
  const clamp = (n) => Math.max(-0.16, Math.min(0.16, n))
  return {
    focus,
    side:
      clamp((score.path + score.faint) / 2 - score.road) +
      [0, 0.08, 0.17, -0.31][focus] -
      (short ? 0.16 : 0),
    faint: clamp(score.faint - score.path) + [0, 0.35, -0.15, -0.25][focus],
    wild:
      Math.max(0.006, [0.038, 0.092, 0.023, 0.01][focus] + clamp(score.wild) * 0.15) * (short ? 0.35 : 1),
    length: [1, 1.34, 0.82, 0.54][focus],
  }
}
export function instinctPanel(g, btn) {
  const i = g.instinct || 0
  const last = g.pathMemory
    ?.slice()
    .reverse()
    .find((o) => o.found)
  const learned = last
    ? ' · Last find on ' +
      { road: 'the road', path: 'a side path', faint: 'faint tracks', wild: 'open ground' }[last.mark] +
      ' · ' +
      last.found
    : ''
  return `<div class="travelInstinct"><div class="plans"><div>Instinct</div>${instincts.map(([name], n) => btn('instinct', name, n, n === i ? 'goldbtn' : '')).join('')}</div><p class="explain">${instincts[i][1]}${learned}</p></div>`
}
