// Presets are starting points. A campaign owns its current settings and
// remembers the last configuration the player applied for each preset.
// Once a district is reached, returning home keeps its options available.
// Legacy free play has no campaign introduction. Preserve access there.
export const district=g=>g.cycle||!g.voyage?10:1+Math.max(g.area||0,g.high||0)
export const hasContracts=g=>district(g)>=2 || !!(g.contract || g.contractWins || g.contractsOpen ||
  Object.values(g.settlements||{}).some(s=>Object.keys(s.contracts||{}).length))
export const hasFactions=g=>district(g)>=2 || !!(g.alliance||g.invitation)
export const hasRunes=g=>district(g)>=2 || !!g.build?.some(b=>b.rune!=null)
const play = {
  travel: 1,
  combat: 0,
  skills: 0,
  gear: 0,
  trade: 0,
  quests: 0,
  doors: 0,
  levels: 0,
  rewards: 0,
  retry: 0,
}
export const modes = {
  idle: {
    name: 'Idle',
    symbol: 'leaf',
    tag: 'Hands off',
    summary: 'Your hero fights, trains, buys gear and sells unlocked items.',
    settings: {
      travel: 1,
      combat: 0,
      skills: 1,
      gear: 1,
      trade: 1,
      quests: 1,
      doors: 1,
      levels: 1,
      rewards: 1,
      retry: 1,
    },
  },
  chill: {
    name: 'Chill',
    symbol: 'fire',
    tag: 'Auto combat',
    summary: 'Your hero explores and fights. You choose skills, gear and quests. Your hero can take spare gear to town storage.',
    settings: { ...play, trade: 3, rewards: 1, levels: 3, doors: 2, quests: 3 },
  },
  active: {
    name: 'Active',
    symbol: 'attack',
    tag: 'Manual combat',
    summary: 'Right-click to move. Select an enemy to repeat basic attacks in range. You use skills and dodge.',
    settings: { ...play, travel: 3, combat: 1 },
  },
}
export const options = [
  ['travel', 'Movement', ['Direct', 'Wander', 'Explore all', 'Click to move']],
  ['combat', 'Combat', ['Auto', 'Manual']],
  ['skills', 'Skills, traits & passives', ['I choose', 'Auto train']],
  ['gear', 'Equipment', ['I choose', 'Auto equip']],
  ['trade', 'Shops & forges', ['Ask me', 'Auto trade & forge', 'Pass by', 'First visit or useful stock', 'Don’t stop at merchants']],
  ['quests', 'Side quests', ['Ask me', 'Accept', 'Decline', 'Ask · one town job per visit']],
  ['doors', 'Caves & dungeons', ['Ask me', 'Enter', 'Story & danger']],
  ['levels', 'Level-ups', ['Pause', 'Keep going', 'Key levels', 'Milestones']],
  ['rewards', 'Quest rewards', ['Review each', 'Collect fixed rewards']],
  ['retry', 'Retreats & defeats', ['Wait for me', 'Retry']],
]
export const autoTrain = (g) => !!(g?.idle || g?.assistance?.skills)
export const autoEquip = (g) => !!(g.idle || g.assistance?.gear)
export const autoTrade = (g) => !!(g.idle || g.assistance?.trade)
export const autoRetry = (g) => !(g.hardcore && g.phase==='dead') && !!(g.idle || g.assistance?.retry)
export const style = (g) =>
  g.idle
    ? g.mode || 'idle'
    : g.mode === 'idle' && !g.assistance
      ? 'chill'
      : g.mode || (g.manual ? 'active' : 'chill')
export function choices(g) {
  const paused = (k) => Number(g.pauses?.[k] === false)
  return {
    travel: g.policy,
    combat: Number(!!g.manual),
    skills: +autoTrain(g),
    gear: +autoEquip(g),
    trade: autoTrade(g) ? 1 : paused('trades') ? 2 : g.pauses?.skipMerchants ? 4 : g.pauses?.usefulTrades ? 3 : 0,
    quests: g.idle ? (g.idleQuests ? 1 : 2) : g.baseQuests === false ? 2 : g.pauses?.singleJob ? 3 : paused('offers'),
    doors: g.idle ? 1 : g.pauses?.selectDoors ? 2 : paused('doors'),
    levels: g.idle ? 1 : g.pauses?.milestones ? 3 : g.pauses?.keyLevels ? 2 : paused('levels'),
    rewards: g.idle ? 1 : paused('rewards'),
    retry: +autoRetry(g),
  }
}
export const customized = (id, p) => Object.entries(modes[id].settings).some(([k, v]) => k!=='travel'&&p[k] !== v)
export const modeText = (g) => modes[style(g)].name + (customized(style(g), choices(g)) ? ' · Custom' : '')
export const handsFree = (p) =>
  !p.combat &&
  p.travel !== 3 &&
  p.skills &&
  p.gear &&
  p.trade === 1 &&
  (p.quests===1 || p.quests===2) &&
  p.doors === 1 &&
  p.levels === 1 &&
  p.rewards &&
  p.retry
export const valid = (p) =>
  p && options.every(([k, , labels, values]) => (values || labels.map((_, i) => i)).includes(p[k]))
