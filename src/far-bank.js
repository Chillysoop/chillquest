// The three ferries carry their guilds across the river. Contracts, trust,
// alliances and the shared chest belong to those guilds. Streets, counters
// and waypoints belong to the settlement on this bank.
const ports = [
  {name:'Reedhaven',motto:'Lantern boats tied to a flooded orchard',market:'Pontoon market',
    accent:'#72e1cd',roof:0x23756f,banner:0x298d80,sky:0xffe4a1,
    goods:'Marsh leather', stat:'hp', value:16, dye:0x257069},
  {name:'Saltbridge',motto:'A kiln town under the broken viaduct',market:'Salt exchange',
    accent:'#ffb792',roof:0xbc6846,banner:0xcf7950,sky:0xa4f4ff,
    goods:'Salt steel',stat:'crit',value:4,dye:0xa94b37},
  {name:'Glassfall',motto:'A refuge beneath the Queen’s mirrors',market:'Prism arcade',
    accent:'#d1baff',roof:0x615396,banner:0x895ac6,sky:0xa7eefe,
    goods:'Nightglass',stat:'warding',value:6,dye:0x473886},
]
export function onBank(g,t){
  if(!t || !g.cycle || t.far)return t
  const port=ports[t.region]
  return {...t,...port,far:true,specialty:port.goods+' · '+t.signature}
}
export function crossBank(g){
  if(g.cycle)return
  g.firstJourney.harbors={}
  for(const [id,v] of Object.entries(g.settlements)){
    g.firstJourney.harbors[id]={visits:v.visits,jobs:[...v.jobs],choice:v.choice}
    Object.assign(v,{unlocked:false,roads:{},seen:{},visits:0,tier:-1,stock:[]})
  }
  g.homeId=null
  g.roadServices={}
}
export function welcomeBack(g,t){
  if(!g.cycle || !t)return ''
  const choir=g.taleEndings?.[17]
  if(choir&&t.region===2)return choir.answer?'The nine singers have hung their glass bell over the road to Glassfall.':'Nim set the broken glass into the windows of the choir hall.'
  const past=g.firstJourney?.harbors?.[t.id]
  const result=g.taleEndings?.[10+3*t.region]
  if(result)return [
    ['The hospital boats have left. Children now count the drowned by the empty swings.','The orchard children run down to the boats when they hear your boots.'],
    ['A black ribbon hangs from each of the three empty bunks.','The masons you freed have laid the first span across the gap.'],
    ['The watch still guides travelers with a rope in the dark.','Families come outside at night to point at the real stars.']
  ][t.region][result.answer]
  if(t.region===0 && g.taleEndings?.[1]?.answer===1)return 'Ivo made it across. He heard children singing in the flooded bell orchard. Nell has a rescue boat ready.'
  if(t.region===1 && g.taleEndings?.[2]?.answer===1)return 'Orsa hands out the last of Tovin’s bread. Three masons are still missing under the viaduct.'
  if(t.region===2 && g.voyage?.signal)return 'Vela hung three bells over the gate. She remembers the signal that brought Ada home.'
  if(past?.jobs?.includes('done'))return t.keeper+' saved you a bunk on the ferry. Your old crew came across to help.'
  return ['Follow the singing upriver to the bell orchard.','Three masons went down to mend the bridge. Only their tools came back.','Count the north stars. One of them is a mirror.'][t.region]
}
export function bankBenefit(g,region){
  return g.cycle && g.taleEndings?.[10+3*region]?.answer===1
}

