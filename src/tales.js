import {crew} from './crown.js'
import { farTales } from './far-tales.js'
// One story per physical entrance. Coordinates are offsets from the stairs.
// The break between rooms 2 and 3 is a real sealed passage on the collision map.
export const tales = {
  ...farTales,
  1: {
    place: 'Ivory Chapel', title: 'The Last Breath', npc: 'Edda', role: 'Organ keeper',
    line: 'My son Ivo is trapped inside the chapel organ. Those bellows are all that’s keeping him breathing. They also feed the ghosts in the choir. Will you keep the air flowing?',
    choices: ['Cut the bellows', 'Keep pumping'],
    costs: ['Cut off Ivo’s air. Fight one fewer ghost.', 'Keep Ivo alive. Fight the full choir for 3 star ore.'],
    acts: ['Cut the wind line', 'Prime the bellows'],
    beats: ['One ghost fades out of the choir. The knocking inside the pipes stops.', 'You pump air into the pipes. A boy coughs and knocks three times.'],
    end: ['Edda calls for Ivo. No one answers. She finds his brass whistle inside the organ and closes her hand around it.',
      '“You knocked back.” Ivo takes Edda’s hand. “I heard Ada calling from the river under the chapel.”'],
    theme: 2, seed: 42151, reward: '3 star ore',
    rooms: [
      [0,0,4,'West porch'], [20,0,5,'Empty pews'], [20,-15,4,'Organ loft'],
      [36,-15,4,'Wind chest'], [36,3,5,'Choir stalls'], [51,3,4,'Pipe chamber'],
      [6,0,3,'Edda'],
    ],
    packs: [['bone','wisp'],['bone','bone'],['wisp'],['stone','bone','wisp']],
    ground: [['hall','water',1,0,2],['sanctum','water',-1,-1,2.4]],
  },
  2: {
    place: 'The King’s Cellar', title: 'Bread for the Gate', npc: 'Tovin', role: 'Night baker',
    line: 'The guards at the gate are starving. The Copper King hid their wheat behind his ovens. We can flood the cellar to wash away the burning oil, but we’ll lose the grain.',
    choices: ['Flood the flues', 'Save the wheat'],
    costs: ['Wash away the oil. Lose the grain.', 'Save the grain. Fight near burning oil for 65 gold.'],
    acts: ['Open the sluice', 'Lift the dry gate'],
    beats: ['Water sweeps the oil off the floor. Sacks of wheat burst open in the flood.', 'You lift the gate. The grain is dry, but oil is leaking across the floor by the ovens.'],
    end: ['Tovin tips a sack of soggy wheat onto the floor. “I can feed this to the pigs. What am I supposed to feed the watch?”',
      'Tovin sends a cart of hot bread to the gate. “First loaf’s for you. Tear the end off while it’s still warm.”'],
    theme: 3, seed: 77310, reward: '65 gold',
    rooms: [
      [0,0,4,'Delivery stair'], [19,0,5,'Weigh house'], [34,0,4,'Cistern wheel'],
      [34,16,4,'Cooling pans'], [16,16,6,'Copper ovens'], [0,16,4,'Winter granary'],
      [6,0,3,'Tovin'],
    ],
    packs: [['imp','imp'],['stone'],['bone','imp'],['stone','imp','bone']],
    ground: [['hall','oil',0,1,2],['sanctum','oil',2,1,2.2],['sanctum','oil',-2,-1,2]],
  },
}
const kinds = ['entry','hall','den','passage','sanctum','vault','guide']
export function availableTale(g, kind) {
  const id=g.area+(g.cycle?9:0)
  return kind === 'dungeon' && !g.contract && !g.taleEndings?.[id] ? tales[id] : null
}
export function setTale(g,d) {
  const id=g.area+(g.cycle?9:0), t=tales[id]
  const { x, z } = d.rooms[0]
  const rooms = t.rooms.map(([dx,dz,r,title], i) =>
    ({ kind:kinds[i], x:x+dx, z:z+dz, r, title, role:'story' }))
  const [entry,hall,den,passage,guard,vault,guide] = rooms
  if(id===17)d.crew=crew(g)
  const lines = [[entry,guide],[guide,hall],[hall,den],[passage,guard],[guard,vault]]
  Object.assign(d, { rooms, lines, tale:id, theme:t.theme, seed:t.seed, sealed:false,
    inscription:null, locked:false, axis:{x:1,z:0} })
}
export function taleTarget(d) {
  const t = tales[d.tale]
  if (d.taken.vault) return [5,'Return portal open']
  if (!d.taken.guide || d.answer == null) return [6,'Talk to ' + t.npc]
  if (!d.taken.hall && !d.taken.den) return [1,'Cross the ' + t.rooms[1][3].toLowerCase()]
  if (!d.taken.den) return [2,t.acts[d.answer]]
  if (!d.taken.passage && !d.slain) return [3,'Reach the ' + t.rooms[3][3].toLowerCase()]
  if (!d.slain) return [4,t.guardian || (d.tale===1 ? 'Defeat Cantor Ysra' : 'Defeat the Copper King')]
  return [5,t.guardian ? 'Reach the '+t.rooms[5][3].toLowerCase() : d.tale===1 ? 'Search the pipes' : 'Open the granary']
}
export function finishTale(g,d) {
  const t = tales[d.tale]
  if (!t || g.taleEndings?.[d.tale] || d.answer == null) return
  const ending = t.end[d.answer]
  ;(g.taleEndings ??= {})[d.tale] = {answer:d.answer,ending}
  if(d.tale===17)g.taleEndings[17].crew=d.crew.slice()
  if (d.answer) {
    if (t.reward === '3 star ore') g.ore = (g.ore || 0) + 3
    else g.gold += 65
  }
  return ending + (d.answer ? '  +' + t.reward : '')
}
