// Campaign memory is independent of district visits and the seasonal atlas.
import {villages} from './outposts.js'
import {towns} from './settlements.js'
import {onBank} from './far-bank.js'

export const routes=[
 {name:'Una',to:1,title:'The children on the list',item:'Postmaster’s clasp',
  ask:'Una found six children listed under false names. Should we guard the river crossing or pay the drivers taking families inland?',
  guard:'The ferry clerk followed our children to Copper Nest. He has their real names. Stop him before he sells the list.',
  trade:'The children made it to Copper Nest. Deliver their boarding papers to Della so she can book them a ride home.',
  foe:'The Ferry Clerk', end:'All six are home. The youngest still writes to me every week.',
  post:'We keep a copy of every passenger list with the watch now.',cart:'Every wagon has room for a child traveling alone.'},
 {name:'Griff',to:2,title:'A warning in the dark',item:'Bellmaker’s chain',
  ask:'Griff can cast one more bell from the seized coins. Put it on our watchtower or lend it to the freight boats?',
  guard:'The new bell woke us in time to see a thief steal the mold. He fled to the ridge. Get it back before he can cast a false alarm bell.',
  trade:'The first ore boat is waiting offshore. Take this small bell to Olet. Two rings will tell the pilot the channel is clear.',
  foe:'Coin smuggler Vale',end:'The boats sound two bells at dusk. You can hear them from the mine.',
  post:'The miners take turns on watch. Even the night crew sleeps well.',cart:'The freight captains are paying for our next bell.'},
 {name:'Petra',to:0,title:'The lamp on the wreck',item:'Pilot’s brass pin',
  ask:'Petra salvaged a spare beacon. Shall we light the watch post or put it on a boat that leads traders past the wreck?',
  guard:'We spotted a wreck diver hanging a red lamp on the old ferry. Drive him off before a rescue boat follows him onto the rocks.',
  trade:'The pilot can see the wreck from here. Take the marked chart to Nori so the ferries can start carrying grain again.',
  foe:'Red Lamp Jack',end:'The river is open again. My sister brought the first boat through.',
  post:'Our night watch has a clear view down to the landing.',cart:'Three grain boats made it through the fog this week.'},
 {name:'Sola',to:5,title:'A song the Queen missed',item:'Singer’s silver cord',
  ask:'Sola remembers the tune the nets used to catch us. Teach it to our sentries or to the traders crossing the marsh?',
  guard:'Our sentries recognized the tune. The Queen sent a hunter after my choir. Break his silver net before he finds the rehearsal room.',
  trade:'I hid the counter-melody inside a merchant’s song. Give the score to Isla. Every wagon leaving the spire can carry it.',
  foe:'The Queen’s Listener',end:'Our children sang the last verse together. Nobody lost a word.',
  post:'Even the youngest sentry can hear a net being cast.',cart:'The teamsters sing with their children on the road.'},
 {name:'Dune',to:3,title:'Names in the salt',item:'Kiln hand’s token',
  ask:'Dune saved a wagon of salt. Shall we mark the village boundary against the guards or send it out with the salt boats?',
  guard:'The salt showed us a jailer’s tracks. He followed the escaped workers to the quay. Stop him before he takes them back.',
  trade:'Venn can use the salt to reveal invisible names on the jars. Take this sample to the shop before the labels fade.',
  foe:'The Jar Keeper',end:'We matched every jar to a family. I heard my father laugh for the first time in years.',
  post:'Our watch checks the salt every morning for tracks.',cart:'The first boat came back full of letters from the families.'},
 {name:'Briar',to:4,title:'The last rehearsal',item:'Choirmaster’s knot',
  ask:'Briar wants to put the choir back to work. Should the singers guard the refuge or travel with the salt caravans?',
  guard:'One of the Queen’s scribes copied our list before it burned. He is selling names at the kiln. Destroy his copy.',
  trade:'The caravan needs a safe place for the evening chorus. Give Kesh the singers’ passes so the kiln workers know to let them in.',
  foe:'The Black Scribe',end:'We sang in the kiln yard. Someone in the crowd knew every line.',
  post:'Our guards use a different verse as the password every night.',cart:'Every salt cart carries a singer now.'}
]
export const regionId=(g,t)=>t.region+(g.cycle?3:0)
export const homePort=(g,id)=>onBank({cycle:id>=3?1:0},towns[id%3]).name
export const guestId=id=>routes.findIndex(r=>r.to===id)
export const link=(g,id)=>g.roads?.[id]
export const visitorAt=(g,id)=>link(g,guestId(id))
export const bond=r=>!r?'Neighbor':r.thanks?'Friend':r.step==='settled'?'Trusted':'Ally'
export const visitPoint=r=>r.step==='hunt'?6:r.step==='deliver'?1:2
export const watchReady=(g,v)=>link(g,v.id)?.path==='guard'&&(v.nextWater||0)<=g.seconds
export const objective=r=>{
 const story=routes[r.id]
 switch(r.step){
   case 'hunt':return 'Defeat '+story.foe
   case 'deliver':return 'Deliver to '+villages[story.to][1]
   case 'report':return 'Return to '+story.name
   case 'settled':return 'Meet '+story.name+' at the market'
   default:return 'Talk to '+story.name
 }
}
export const power=(g,id)=>link(g,id)?.path==='guard'?'Watch · The pump refills potions every 90 seconds.':'Trade · Specialty gear is available at '+homePort(g,id)+'.'
export function scene(g,v){
 const type=g.parley
 if(!type)return
 const r=visitorAt(g,v.id),id=guestId(v.id), story=routes[id]
 if(type==='vote')return [villages[v.id][2],'The village fund',routes[v.id].ask,'Staff the watch','Open trade']
 if(type==='guest'&&r)return [story.name,story.title,story[r.path],'I’ll help','Later']
 if(type==='report')return [story.name,story.title,story.end+' Meet me at the market in '+homePort(g,id)+'.','See you there']
 if(type==='home'){
    const own=link(g,v.id),s=routes[v.id]
    return [villages[v.id][2],bond(own)+' · '+v.name,s[own.path==='guard'?'post':'cart']+' '+(own.step==='settled'?s.end:own.name+' sent word from '+villages[s.to][0]+'.'),'Goodbye']
 }
}
// The extra slot is issued once per regular shop restock, including when
// a player unlocks it after the market has already been generated.
export function importsFor(g,t,book,roll){
 const id=regionId(g,t),r=link(g,id)
 if(!r||r.path!=='trade'||book.courierSlot!=null)return
 const gear=roll()
 Object.assign(gear,{name:routes[id].item,origin:villages[id][0]+' · '+routes[id].name,signature:true,
   requires:null,discount:30,factionStats:{...gear.factionStats,[villages[id][4]]:10}})
 book.courierSlot=book.stock.length
 book.stock.push(gear)
}
export function restockCost(g){
 const t=towns.find(t=>t.id===g.town?.id)
 return t&&link(g,regionId(g,t))?.thanks==='tools'?5:15
}
export function thank(g,id,choice,auto=false){
 const r=link(g,id)
 if(!g.town||(!auto&&(g.town.at!=='shop'||g.town.target))||towns[id%3]?.id!==g.town.id||id!==regionId(g,towns[id%3])||r?.step!=='settled'||r.thanks||!['ore','gems','tools'].includes(choice))return false
 r.thanks=choice
 if(choice==='ore')g.ore=(g.ore||0)+3
 else if(choice==='gems')g.gems+=8
 return true
}

