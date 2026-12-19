import {gap} from './atlas.js'
import {inside} from './battle.js'
import {stacks} from './runes.js'

// One punishable attack per defensive style. An opening rewards a response
// during the tell. A pre-existing safe position alone never counts as a dodge.
// Counterplay is independent of difficulty and of who controls the party.
const marked=(e,k)=>stacks(e,k)>0
const company=(team,e)=>team.enemies.filter(u=>u!==e&&u.pack===e.pack&&u.hp>0)
const players=g=>[g].filter(p=>p?.hero.hp>0)
const near=(g,e)=>players(g).some(p=>gap(p.hero,e)<=3)
const moves={
  glow:['Deny drain with poison or bleed', (g,e)=>marked(e,'venom')||marked(e,'bleed')],
  root:['Leave the crush', (g,e,w)=>w.signature==='stump'&&!near(g,e)],
  fox:['Chill before landing', (g,e,w)=>w.move==='blink'&&marked(e,'chill')],
  choir:['Clear escorts before the hymn', (g,e,w)=>w.effect==='heal'&&!company(g,e).length],
  jaw:['Sidestep the rush', (g,e,w)=>w.from],
  king:['Ward the hammer', (g,e,w)=>w.move==='push'&&w.warded],
  ash:['Evade the burning leap', (g,e,w)=>w.signature==='burrow'],
  brass:['Enter the safe center', (g,e,w)=>w.inner&&players(g).some(p=>gap(p.hero,w)<w.inner-.12)],
  coil:['Seal or poison during the pull',(g,e,w)=>w.move==='pull'&&(marked(e,'void')||marked(e,'venom'))],
  chime:['Change damage during the ring',(g,e,w)=>w.inner&&w.switched],
  tide:['Stay close after the pull',(g,e,w)=>w.signature==='drown'&&near(g,e)],
  ink:['Evade the repeated mark',(g,e,w)=>w.signature==='page'||w.signature==='ash'],
  glass:['Bleed during a leap',(g,e,w)=>w.move==='blink'&&marked(e,'bleed')],
  echo:['Seal the repeated strike',(g,e,w)=>w.signature==='echo'&&marked(e,'void')],
  well:['Escape the blast at range',(g,e,w)=>w.signature==='nova'&&players(g).every(p=>gap(p.hero,e)>4)],
  court:['Close first, then stay back',(g,e,w)=>e.stage===1?near(g,e):!near(g,e)],
  silence:['Poison before the heal',(g,e,w)=>w.effect==='heal'&&marked(e,'venom')],
  stars:['Clear escorts, dodge the star',(g,e,w)=>w.signature==='star'&&!company(g,e).length],
  sentinel:['Dodge the seal',(g,e,w)=>w.signature==='seal'],
  toll:['Bleed during the charge',(g,e,w)=>w.signature==='tribute'&&marked(e,'bleed')],
  unbound:['Seal before the ring',(g,e,w)=>w.signature==='equinox'&&marked(e,'void')],
  bell:['Ward the pull',(g,e,w)=>w.signature==='bell'&&w.warded],
}
export const counters=moves
const dodge=new Set(['root','jaw','ash','brass','ink','well','stars','sentinel'])
export function markThreat(team,e){
  const w=e.wind
  if(w && !w.repeat && w.effect!=='heal' && players(team).some(p=>inside(p.hero,w)))w.threatened=true
}
// Invoked once at impact, including the final swept segment of a charge.
export function resolveCounter(team,e,m){
  const w=m.wind
  if(!w||m.rewarded||e.hp<=0)return false
  const missed=w.threatened && !m.hit.length
  let earned=false
  if(e.bossKey){
    const test=moves[e.bossKey]
    if(!test)return false
    earned=(!dodge.has(e.bossKey)||missed)&&test[1](team,e,w)
  }else if(e.marshal){
    // Second beat of the charge, chain and landing patterns respectively.
    earned=missed && (e.marshal===1 ? w.from&&w.rest>1 : e.marshal===2 ? w.move==='pull' : w.inner)
  }else if(e.kind==='warden'){
    earned=missed && (e.march===1?w.from:e.march===2?!w.repeat:e.march===3?!w.inner:
      team.area===2?e.enraged&&!w.from:team.area===5?gap(team.hero,e)>=3.66:w.move==='blink')
    if(e.shieldUntil>team.seconds)return false
  }else if(e.boss && w.captain) earned=missed && w.final
  if(!earned)return false
  m.rewarded=true
  e.breach=Math.max(e.breach||0,1.35)
  e.special=Math.max(e.special||0,.9)
  return true
}

// Each completed dungeon cast leaves at most one second footprint. Its
// center follows the mechanic, never the player after the warning appears.
export function aftershock(team,e,h,circle){
  const w=e.wind,k=e.bossKey
  const d=gap(e,h)||1, x=(h.x-e.x)/d,z=(h.z-e.z)/d
  const offset=(p,a,b)=>({x:p.x+a*x-b*z,z:p.z+a*z+b*x})
  const side=e.beat%2?1:-1
  const ally=company(team,e)[0]
  const zone=(name,p,r,t,inner=0)=>circle(team,e,p,name,w.school,r,t,1.52,inner)
  switch(k){
    case 'glow': return zone('Spore husk',w,4.4,1.36,1.9)
    case 'root': return zone('Root knot',offset(e,Math.min(2,d/2),0),2.55,1.27)
    case 'fox': return zone('Fox embers',e,2.35,1.06)
    case 'choir': return zone('Overtone',ally||e,6,1.32,2.45)
    case 'jaw': return zone('Snap',offset(w,-1.25,0),2.4,1.12)
    case 'king': return zone('Royal seal',e,4.1,1.44)
    case 'ash': return zone('Cinder trail',offset(e,gap(e,w)*.5,0),2.2,1.18)
    case 'brass': return w.inner?zone('Hot core',e,2.52,1.47):zone('Furnace rim',e,6.2,1.32,3.2)
    case 'coil': return zone('Arc fork',offset(h,0,1.6*side),2.25,1.09)
    case 'chime': return zone('Refrain',e,w.inner?2.85:6.6,1.29,w.inner?0:2.75)
    case 'tide': return zone('Riptide',offset(h,-1.9,0),3.1,1.4)
    case 'ink': return zone('Ink stain',e.oldAim||w,2.68,1.23)
    case 'glass': return zone('Shard fan',offset(e,1.45,-1.4*side),2.36,1.04)
    case 'echo': return zone('Echo chamber',w,5.1,1.49,2.65)
    case 'well': return zone('Gravity sink',e,3.52,1.37)
    case 'court': return e.stage===1?zone('Night watch',e,7.2,1.21,3):zone('Day watch',e,3.2,1.34)
    case 'silence': return zone('Hush',h,4.75,1.3,1.8)
    case 'stars': return zone('Satellite',offset(h,.7*side,1.25*side),2.45,1.16)
    case 'sentinel': return zone('Wax imprint',e.oldAim||e,3.15,1.55)
    case 'toll': return zone('Collection',w.from||h,2.68,1.28)
    case 'unbound': return zone('Split sky',e,e.stage===2?3.08:7.8,1.31,e.stage===2?0:2.72)
    case 'bell': return zone('Backwash',e,5.4,1.55,2.12)
  }
}

// The same stone model once performed a generic slam at every crossing.
// Each captain keeps one two-beat pattern. No extra attacks or HP rolls.
const roads=[
  ['Flint','Split stone','Hammer fall','push','mark'],
  ['Reed','Bank step','Bank sweep','blink','push'],
  ['Cairn','Stone hook','Cracked earth','pull','self'],
  ['Cinder','Kiln door','Cinder drop','push','blink'],
  ['Glass','Mirror rush','Hollow arc','rush','ring'],
  ['Flare','Hot chain','Fireline','pull','rush'],
  ['Briar','Thorn step','Black bloom','blink','ring'],
  ['Mist','Fog run','Dewfall','rush','mark'],
  ['Flood','High tide','Undercurrent','push','pull'],
  ['Soot','Ember jump','Backdraft','blink','rush'],
  ['Veil','Dark thread','Nightfall','pull','ring'],
  ['Hush','Still air','Silence','push','self'],
]
export function captainStyle(g,e){
  if(!e.boss||e.below||e.pack!==120||e.kind==='warden'||e.bossKey||e.marshal||g.area%3===2)return
  return roads[(g.cycle?6:0)+g.area-Math.floor(g.area/3)]
}
export function captainCast(g,e,h,sweep,opener){
  const style=captainStyle(g,e)
  const final=!!e.secondBeat
  e.secondBeat=!final
  if(!final && opener)return {...opener,type:style[1],captain:true,final}
  const mode=style[final?4:3]
  const self=['ring','push','self'].includes(mode)
  const p=self?e:h
  const w={x:p.x,z:p.z,type:style[final?2:1],captain:true,final,r:self?3.05:2.46,t:1.25,max:1.25,power:mode==='pull'?1.12:1.48}
  if(mode==='ring'){w.r=5.6;w.inner=2.1}
  if(mode==='rush'){w.from={x:e.x,z:e.z};Object.assign(w,sweep(g,e,h));w.r=1.15}
  if(['push','pull','blink'].includes(mode))w.move=mode
  return w
}
