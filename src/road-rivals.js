import {noteContest} from './away.js'
import {visiting} from './campaign.js'

// One compact record per actual introduction or rematch. Old saves start
// with the next eligible victory, without filling in any previous meetings.
const rivals=['Sela','Torr']
const history=g=>g.roadRivals?.rounds||[]
const last=g=>history(g).at(-1)
const past=(g,id)=>history(g).filter(r=>r.id===id&&!['open','playing'].includes(r.state))
const played=(g,id)=>past(g,id).filter(r=>r.state==='won'||r.state==='lost')
const active=g=>last(g)?.state==='playing'?last(g):null
const eligible=g=>!g.postgame&&g.cycle<=1&&!visiting(g)
export const rivalName=g=>rivals[last(g)?.id]
export function markMeeting(g){
  if(!eligible(g)||g.area===8||g.atlas[8]?.guardian||g.contract||g.castle||g.trip||g.outing||g.deep)return
  if(![1,4,7].includes(g.cleared)||active(g))return
  const key=g.cycle*10+g.cleared
  if(history(g).some(r=>r.key===key))return
  ;(g.roadRivals??={rounds:[]}).due=key
}
export function meetRival(g,map){
  const book=g.roadRivals
  if(!book?.due||g.phase!=='walk'||g.enemies.length||g.hero.motion||g.deep||g.town||g.trip||
     g.contract||g.outing||g.explore.retreat||g.castle||g.explore.regroup||!eligible(g))return
  const key=book.due
  delete book.due
  if(g.atlas[8]?.guardian||Math.floor(key/10)!==g.cycle||active(g))return
  const id=book.rounds.length%2
  const prev=played(g,id)
  const wins=prev.filter(r=>r.state==='won').length
  // Stand beside the hero, never on top of them or inside an obstacle.
  const h=g.hero
  let spot
  for(const [dx,dz] of [[2.3,-1.4],[-2.3,-1.4],[2.5,0],[-2.5,0],[1,-2.5],[0,2.2]]){
    const x=h.x+dx,z=h.z+dz
    if(map.free(x,z)){spot={x,z};break}
  }
  const rank=Math.min(2,wins)
  book.rounds.push({id,key,state:'open',target:8+rank*4,limits:[[6,5,4][rank],[3,1,0][rank]]})
  book.spot=spot
  g.phase='offer'
  g.site='rival'
  g.wait=3
  h.moving=false
  if(spot)h.facing=Math.atan2(spot.x-h.x,spot.z-h.z)
  return true
}
const pay=r=>r.rule===r.id?40:25
const nameOf=r=>rivals[r.id]
const title=rule=>rule?'Guard':'Sprint'
const aim=(r,rule=r.rule)=>rule?['No damaging hits','At most 1 damaging hit'][r.limits[1]]||'At most '+r.limits[1]+' damaging hits':'Within '+r.limits[0]+'s of combat'
const score=r=>r.rule?r.hits+(r.hits===1?' hit':' hits'):(Math.ceil(r.time*10-1e-7)/10)+'s'
const bond=(g,id)=>{
  const rounds=played(g,id)
  if(!rounds.length)return past(g,id).length?'Acquaintance':'First meeting'
  if(rounds.length>=3)return 'Old rivals'
  return rounds.some(r=>r.state==='won')?'Respected rival':'Challenger'
}
const settlement=id=>id?'forge':'shop'
function line(g,r){
  const prev=past(g,r.id).at(-1), tip=g.roadRivals.advice?.[r.id]
  if(tip!=null&&g.roadRivals.after?.[r.id]===past(g,r.id).length)
    return r.id?['Bram sent me your grip sketch. I tried it. My thumb still hurts, but I haven’t dropped the hammer since.',
      'Bram says I should teach you my footwork. All right. First lesson’s a race.'][tip]:
      ['Tess packed a second lunch for you. I carried it all this way. At least give me a race.',
      'Tess said you wanted a proper rematch. I even brought a second watch.'][tip]
  if(!prev)return r.id?'I mend armour for a living. Let’s see who comes back with fewer dents.':
    'I run supplies to the ferry crews. Think you can beat my time?'
  if(prev.state==='passed')return r.id?'Still in a hurry? I can count dents while you work.':'No time last time. How about a race today?'
  if(prev.state==='closed')return 'We never finished that last round. Fresh start?'
  if(prev.state==='lost')return r.id?'Last round was mine. You got back up, though. Try again?':'I’ve still got your last score. Let’s cross it out and try again.'
  if(prev.rule!==r.id)return r.id?'You beat me for speed. How good are you at keeping dents out of your coat?':
    'Fine, you took fewer hits. But can you keep up with me?'
  return r.id?'I had to count twice last time. Let’s make it harder.':'You beat my best time. I’ve been running uphill with a full pack ever since.'
}
export function offerCard(g,likeness,take,timer){
  const r=last(g)
  if(r?.state!=='open')return ''
  const option=rule=>'<button class="btn '+(rule===r.id?'goldbtn':'')+'" data-act="accept" data-id="'+(rule+1)+'">'+
    title(rule)+' · '+pay({...r,rule})+' gold'+(take&&rule===r.id?timer:'')+'<small>'+aim(r,rule)+'</small></button>'
  return '<div class="roadcard plate offer questPaper rivalOffer">'+likeness(nameOf(r))+
    '<div class="eyebrow">Rival · '+bond(g,r.id)+'</div><h3>'+nameOf(r)+'</h3><p>“'+line(g,r)+'”</p>'+
    '<div class="gift">Defeat the next '+r.target+' foes. Pick your rules.</div>'+
    '<div class="actions">'+option(r.id)+option(1-r.id)+'</div><button class="btn mini" data-act="decline">Pass'+(!take?timer:'')+'</button></div>'
}
export function answerRival(g,take,choice,log){
  const r=last(g)
  if(g.phase!=='offer'||g.site!=='rival'||r?.state!=='open')return false
  delete g.roadRivals.spot
  g.phase='walk';g.site=null;g.wait=0
  if(!take){
    r.state='passed'
    noteContest(g,nameOf(r)+' · Challenge passed')
  }
  else Object.assign(r,{rule:choice===1||choice===2?choice-1:r.id,state:'playing',kills:0,hits:0,time:0})
  log(g,'attack',nameOf(r)+' · '+(take?title(r.rule)+' · '+aim(r):'Challenge passed'),'#ffc26f')
  return true
}
function finish(g,r,state,log){
  r.state=state
  if(state==='won')g.gold+=pay(r)
  r.at=Math.round(g.seconds*100)/100
  r.time=Math.ceil(r.time*1000-1e-6)/1000
  noteContest(g,nameOf(r)+' · '+title(r.rule)+' · '+result(r))
  log(g,'attack',nameOf(r)+' · '+result(r),state==='won'?'#aff4b4':'#ffc484')
}
function result(r){
  return r.state==='passed'?'Passed':r.state==='closed'?'Unfinished at campaign end':
    r.state==='won'?'Won · '+score(r)+' · +'+pay(r)+' gold':r.fell?'Lost · Defeated':'Lost · '+score(r)
}
export function countRival(g,event,log,dt=0){
  if(!g.roadRivals)return
  const r=active(g)
  if(!r||!eligible(g)||g.contract||g.town)return
  if(event==='kill')r.kills++
  if(event==='hit')r.hits++
  if(event==='clock')r.time+=dt
  if(event==='fall')r.fell=true
  if(r.fell||(r.rule?r.hits>r.limits[1]:r.time>r.limits[0]+1e-7))finish(g,r,'lost',log)
  else if(r.kills>=r.target)finish(g,r,'won',log)
}
export function endRoad(g,log){
  if(g.roadRivals)delete g.roadRivals.due
  if(g.cycle===1&&active(g))finish(g,last(g),'closed',log)
}
export function rivalryTask(g){
  const r=last(g)
  if(!r)return
  const label=nameOf(r)+' · '+title(r.rule)
  if(r.state==='playing'){
    const left=r.limits[1]-r.hits
    const rest=r.rule?(left?left+(left===1?' hit left':' hits left'):'Avoid all damage'):Math.max(0,Math.ceil(r.limits[0]-r.time))+'s of combat left'
    return [label,visiting(g)||g.contract?'Paused · Resume campaign':rest,r.kills+'/'+r.target]
  }
  if((r.state==='won'||r.state==='lost')&&g.seconds-r.at<6&&!g.postgame)return [label,result(r),'']
}
export function rivalJournal(g,likeness){
  const rounds=history(g)
  if(!rounds.length)return ''
  const r=active(g)
  const activeCard=r?'<section class="questPaper detail on rivalGoal">'+likeness(nameOf(r))+'<div class="eyebrow">Rival challenge</div><strong>'+
    nameOf(r)+' · '+title(r.rule)+'</strong><p>'+r.kills+'/'+r.target+' foes · '+aim(r)+' · '+score(r)+' so far</p><p>'+
    'Only campaign fights count. Contracts and return visits pause the challenge. Defeat ends the attempt.</p></section>':''
  return activeCard+'<details class="journalFold rivalBook"><summary>Rivals</summary>'+rivals.map((name,id)=>{
    const seen=rounds.filter(x=>x.id===id)
    if(!seen.length)return ''
    const history=seen.map(x=>'<p>'+(x.key>=10?'II':'I')+' · '+(x.state==='open'?'Challenge offered':
      x.state==='passed'?'Passed':title(x.rule)+' · '+x.target+' foes · '+aim(x)+' · '+(x.state==='playing'?'In progress':result(x)))+'</p>').join('')
    return '<section class="detail">'+likeness(name)+'<b>'+name+' · '+bond(g,id)+'</b>'+history+'</section>'
  }).join('')+'</details>'
}
export function reunion(g,shop){
  const id=shop?0:1, rounds=played(g,id)
  if(!rounds.length)return ''
  const wins=rounds.filter(r=>r.state==='won').length
  const text=wins?(id?'You earned my respect on the road. Let’s get that gear ready.':'You earned that purse. Spend it wisely.'):
    (id?'Keep your guard up this time. I’ll check your gear.':'Save the rematch for later. Let’s get you supplied.')
  const answer=g.roadRivals.advice?.[id]
  const thanks=id?['I tried your grip. It works.','Lesson one. Keep your feet apart.']:['I saved you half the loaf.','I still have your note from the bakery.']
  return rivals[id]+' · '+(answer==null?text:thanks[answer]+' '+text)
}

// A friend can pass a message on to a rival. The original conversation,
// visit limits and gifts are independent of this optional exchange.
export function news(g,key){
  const id=['shop','forge'].indexOf(key)
  if(id<0||!played(g,id).length)return null
  const prev=played(g,id).at(-1)
  const friend=g.settlements.hearthmere.friends?.[key]
  if(!friend?.replies?.length)return null
  if(g.roadRivals.advice?.[id]==null&&(g.postgame||past(g,id).length>=3||last(g)?.state==='open'))return null
  const prompt=id?'Torr used to work this forge. He asked me how you hold your weapon. What should I send him?':
    'Sela came in for road bread. She said you two had a contest. What should I put in her pack?'
  const options=id?['A sketch of my grip','A request for lessons']:['Lunch for both of us','A challenge to race again']
  const replies=id?['I’ll draw it on the back of his bill.','He’ll like that. He used to teach all the apprentices.']:
    ['I’ll put your name on one. She eats both otherwise.','I’ll wrap it round the loaf so she can’t miss it.']
  const answer=g.roadRivals.advice?.[id]
  const sent=g.roadRivals.after?.[id]
  const later=sent!=null&&past(g,id).length>sent
  const update=prev.state==='won'?(id?'He hung your score over the forge.':'She asked me to put your winning score in the window.'):
    (id?'He says your footwork’s improving.':'She says she’ll give you another try.')
  return {id,prompt,options,answer,reply:later&&past(g,id).slice(sent).includes(prev)?update:replies[answer]}
}
export function sendNews(g,id){
  const who=Math.floor(id/2),choice=id%2,key=settlement(who)
  const n=news(g,key)
  if(!Number.isInteger(id)||id<0||id>3||!n||n.id!==who||choice<0||n.answer!=null||!past(g,who).length)return false
  ;(g.roadRivals.advice??={})[who]=choice
  ;(g.roadRivals.after??={})[who]=past(g,who).length
  return true
}
