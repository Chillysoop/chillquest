// All coordinates here belong to the interior. The collision grid, markers,
// scenery, service stops and objectives use the same west-to-east plan.
export const aisle=240
export const halls=[
  {x:331,w:6,d:5,name:'Lancers’ Gate',line:'Broken blue bottles lie in the hoofprints. The labels bear the same house numbers you saw on the ferry.'},
  {x:349,w:5,d:7,name:'Hall of Tithes',line:'The toll books list names instead of coins. The Queen took a voice from every home along the river.'},
  {x:367,w:6,d:6,name:'The Bell Chapel',line:'You hear a child calling for his mother inside a bell. Silver threads carry the sound to the Queen’s crown.'},
  {x:382,w:4,d:4,name:'The Royal Armoury',line:'The armourers have turned against the Queen. They’ve opened their stores for one last stand.'},
  {x:398,w:8,d:7,name:'Throne Room',line:'The Queen lifts her crown. You hear the people of the Marches calling for help. Break the spell.'}
]
export const counters=[{x:380,z:aisle,kind:'shop'},{x:384,z:aisle,kind:'forge'}]
export const inKeep=g=>!!g.castle&&!g.town
export const hallAt=x=>halls.findIndex(h=>Math.abs(h.x-x)<=h.w+.5)
export const stage=g=>g.atlas[8].ascent.step
export const gateIndex=g=>stage(g)<3?stage(g):g.castle.visits<2?3:4
export const gateX=i=>halls[i].x+halls[i].w
export const keepGoal=g=>halls[gateIndex(g)].name
export const keepHint=g=>stage(g)<3?'Clear '+keepGoal(g):g.castle.visits<2?['Visit the armoury shop','Visit the royal forge'][g.castle.visits]:'Defeat the Queen of Silence'
export function hallLine(g,i) {
  if(i===1&&g.taleEndings?.[11]?.answer===1)return 'The numbers in the toll book match the family names you saved. Every delivery went to the bell chapel.'
  if(i===2&&g.taleEndings?.[14]?.answer===1)return 'You recognise the labels you sorted at the kiln. The bells hold the original voices. Silver threads carry their sound to the Queen’s crown.'
  if(i===4&&g.taleEndings?.[17]?.answer)return 'The singers drown out the Queen’s first spell. The crown still holds the other voices. Break its hold.'
  return halls[i].line
}
export function openTile(i,x,z) {
  if(x<322||x>gateX(i))return false
  const j=hallAt(x), dz=Math.abs(z-aisle)
  if(j===-1)return dz<=1
  const h=halls[j],dx=Math.abs(x-h.x)
  if(dz>h.d)return false
  if(j===3&&z<=aisle-2)return false
  if(j===4&&z<=aisle-5&&dx<=3)return false
  return !(j===2&&dz+dx>10)
}
