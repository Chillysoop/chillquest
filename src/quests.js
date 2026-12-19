import { trailStories } from './marches.js'
import { along, route, ford } from './road.js'

const endings = [
  'Pip had Ada’s second letter tucked inside his coat. She’s steering by a golden light. Our beacon went out three nights ago. Who’s leading her away?',
  'Both drivers saw the same thing. A golden beam swept across the river from beyond the Old Gate. Ada turned the ferry straight toward it.',
  'The guards sent their thanks for the bread. From the gate they could see where that golden light comes from. It’s across the river in the Ember Vale.',
  'I cut that apple open and found gold dust around the seeds. The same dust blows in from the King’s lighthouse every time he lights it.',
  'Kit heard Ada through that bell. She said the King uses a glass lens to steer the ferry from shore. We have to break it.',
  'We got everyone off the rocks. The pilot knows a way up to the Last Beacon. Take the mountain pass above Starfall.',
  'Sia drew the route up the pass on this piece of ice. She used to haul lamp oil up to the Last Beacon.',
  'I can see the test light from the riverbank. Once the beacon burns again, Ada will see it all the way downstream.',
  'Here’s the turn we missed. This path goes straight to the beacon. Look where the ink runs off the edge. My mother crossed the river, too.',
]
export const quests = [
  [
    'Find Pip, the missing postrunner',
    'Mira',
    'postkeeper',
    'Fern Hollow',
    11.35,
    'rescue',
    'Pip went looking for the ferry and never came home. I found his mailbag torn open at the fork. His footprints lead into Fern Hollow. Will you find him?',
    'Pip',
    'Brambleback',
    'Postrunner’s Boots',
    3,
  ],
  [
    'Guide the wagons through the fog',
    'Orin',
    'lamplighter',
    'Foxfire Steps',
    51.8,
    'lights',
    'Two wagons are stuck in the fog at Foxfire Steps. The drivers swear they saw Ada’s ferry. Light both road lanterns so they can get here safely.',
    'Lanterns',
    'Gloom Keeper',
    'Lamplighter’s Ring',
    2,
  ],
  [
    'Recover the watchmen’s flour',
    'Nella',
    'miller',
    'The Old Mill',
    96.4,
    'recover',
    'The watchmen haven’t eaten since yesterday. Something tore the wheels off our cart by the Old Mill. Bring me the sack of flour we left behind.',
    'Flour sack',
    'Husk Collector',
    'Millstone Plate',
    1,
  ],
  [
    'Save the last apple seeds',
    'Ren',
    'orchard keeper',
    'Redleaf Copse',
    35.35,
    'recover',
    'The beetles stripped my orchard in a single night. One apple is still hanging in Redleaf Copse. Bring me its seeds so I can plant again.',
    'Apple seeds',
    'Sap Thief',
    'Orchard Edge',
    0,
  ],
  [
    'Rescue Kit from the mine',
    'Asha',
    'bell founder',
    'Copper Cut',
    11.35,
    'rescue',
    'The mine collapsed with my apprentice inside. I can hear Kit banging on a bell down in Copper Cut. Please get him out.',
    'Kit',
    'Brass Giant',
    'Foundry Boots',
    3,
  ],
  [
    'Guide the rescue boat',
    'Corin',
    'ferryman',
    'Floodgate Rise',
    96.45,
    'lights',
    'A barge full of workers is stranded on the rocks at Floodgate Rise. Light both signal fires and I can steer a rescue boat through the channel.',
    'Signals',
    'Toll Keeper',
    'Ferryman’s Seal',
    2,
  ],
  [
    'Pull Sia out of the ice',
    'Elske',
    'crystal cutter',
    'Glassfall',
    96.42,
    'rescue',
    'The ice gave way under Sia at Glassfall. I can see her lantern moving at the bottom of the crack. Please get her out before it floods.',
    'Sia',
    'Mirror Warden',
    'Glacier Mail',
    1,
  ],
  [
    'Relight the signal mirrors',
    'Tavi',
    'astronomer',
    'The Lens Garden',
    35.35,
    'lights',
    'The storm knocked out both signal mirrors in the Lens Garden. Relight them or the boats won’t see the Last Beacon through the fog.',
    'Mirrors',
    'Hollow Star',
    'Moonlit Edge',
    0,
  ],
  [
    'Find the lost caravan route',
    'Sen',
    'cartographer',
    'Northwind Vault',
    11.35,
    'recover',
    'An avalanche buried the caravan road. My mother mapped another way through the mountains. Bring me her map from Northwind Vault.',
    'Route map',
    'Atlas Eater',
    'Wayfinder’s Ring',
    2,
  ],
].map(([title, npc, job, place, offset, type, line, target, foe, reward, slot], i) => ({
  title,
  npc,
  job,
  place,
  offset,
  type,
  line,
  target,
  foe,
  reward,
  slot,
  ending: endings[i],
  quality: i < 3 ? 2 : i < 6 ? 3 : 4,
  xp: 48 + i * 6,
  gold: 24 + i * 4,
}))
export const story = (g, a = g.area) => (g.cycle ? trailStories[a] : quests[a])
export function fork(a) {
  const x = along(a, quests[a].offset)
  return { x, z: route(x, a) }
}
export const depth = 29
export function branch(a, t) {
  const start = fork(a),
    v = t / depth,
    dir = start.x < ford(start.x, a) ? -1 : 1
  const bend = [4.6, 3.1, 4, 5.9, 4.2, 2.6, 5.2, 6.5, 4.7][a]
  const x =
    start.x +
    dir *
      (bend * Math.sin(Math.PI * v) +
        1.26 * Math.sin((3 + (a % 3)) * Math.PI * v) +
        Math.sin(v * 7 + a) * v)
  return { x, z: start.z - t }
}
// Keep the original objective on saves accepted before encounter plans existed.
export function trailPlan(g, area=g.area) {
  const q=story(g,area)
  if(q.type==='lights')return 'defend'
  if(q.type==='rescue')return 'escort'
  return (g.cycle?[1,6]:[3,8]).includes(area)?'chase':'breach'
}
export const brief={
  escort:'Escort · Keep the return path clear.',
  defend:'Defense · Stay by the lit signal to take less damage.',
  chase:'Pursuit · Catch the thief before help arrives.',
  breach:'Breakthrough · Stun or defeat the lantern bearers to break the shield.'
}
export const signals=[11.5,19.4]
export const coverRadius=3.25
export const signalPoint=g=>branch(g.area,signals[g.trip.lit-1])
export function inSignal(g){
  if(!g.trip?.defending)return false
  const p=signalPoint(g)
  return Math.hypot(g.hero.x-p.x,g.hero.z-p.z)<=coverRadius
}
export function trailGoal(g){
  const t=g.trip
  if(t.defending)return signalPoint(g)
  if(t.returning)return fork(g.area)
  if(t.plan==='defend' && t.lit<2)return branch(g.area,signals[t.lit])
  if(t.plan==='chase'&&!t.slain){
    const runner=g.enemies.find(e=>e.runner)||g.wild.find(e=>e.runner)
    if(runner)return {x:runner.x,z:runner.z}
  }
  return branch(g.area,depth)
}
export function objective(g) {
  const q = story(g),
    t = g.trip
  if (!t) return 'Follow the trail to ' + q.place
  if(t.plan==='escort'&&t.returning&&g.enemies.some(e=>e.pack==='branchBack'))return 'Clear the return path for '+q.target
  if(t.plan==='chase'&&!t.slain)return (t.rallied?'Defeat ':t.caught?'Stop ':'Catch ')+q.foe
  if(t.plan==='breach'&&g.enemies.some(e=>e.side&&e.role==='lantern'))return t.slain?'Clear the lantern bearers':'Break the shield · Target the lanterns'
  if(t.plan==='defend' && t.defending)return (inSignal(g)?'Cover · −25% damage taken':'Defend the signal')+' · '+t.lit+' / 2'
  if(t.plan==='defend' && t.lit<2)return 'Light the next signal · '+t.lit+' / 2'
  if(t.plan==='defend'&&!t.returning&&t.slain)return 'Secure the lookout'
  if (t.returning) return (q.type === 'rescue' ? 'Escort ' + q.target + ' to ' : 'Return to ') + q.npc
  if (q.type === 'lights' && t.lit < 2) return q.target + ' lit · ' + t.lit + ' / 2'
  if (!t.slain) return 'Defeat ' + q.foe
  return q.type === 'rescue'
    ? 'Find ' + q.target
    : q.type === 'recover'
      ? 'Recover ' + q.target.replace(/^The /, 'the ')
      : 'Check the signals at ' + q.place
}
export function questInit(g) {
  g.quests ??= Array(9).fill('unseen')
  g.idleQuests ??= true
  g.trip = null
  if (g.quests[g.area] !== 'done') g.quests[g.area] = 'unseen'
  const pos = fork(g.area)
  const stop = { ...pos, kind: 'quest', visited: g.quests[g.area] === 'done' }
  g.stops.push(stop)
  g.stops.sort((a, b) => a.x - b.x)
}
