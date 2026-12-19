import {extra,targets,rangeOf,costOf,rankScale} from './extra-skills.js'
import {clear,field,gap} from './atlas.js'
import {applyMark,stacks,consume} from './runes.js'
import {interruptCast,shove} from './mobility.js'
import {barrier,shorten,trace} from './combat-trace.js'

// Side rooms use their own bounds instead of the overworld terrain grid.
const sight=(g,a,b)=>!!a.side||clear(field(g),a,b)
export function aimList(g,id,aim){
  return targets(g,id,aim,(a,b)=>sight(g,a,b))
}
export function castError(g,id,aim){
  if(!g.enemies.length)return 'No enemies in reach'
  if(g.archetype==='reaver'&&id===5&&g.hero.hp<=costOf(g))return 'Not enough health'
  if(!aimList(g,id,aim).length)return 'Need a clear target within '+rangeOf(g,id)+' m'
  return ''
}
export function instinct(g,id,aim,list){
  const h=g.hero
  if(g.archetype==='reaver'){
    if(id===5)return h.hp>h.max*.31
    if(id===6)return list.some(e=>stacks(e,'bleed'))||!g.build[5].known||g.cds[5]>1
  }
  if(g.archetype==='ranger'&&id===6)return !!aim.wind||aim.elite||aim.boss||gap(h,aim)<5||!!stacks(aim,'venom')||g.enemies.length===1
  if(g.archetype==='vanguard'&&id===7)return !!aim.wind||gap(h,aim)<=3.8||aim.boss
  return true
}
function shield(g,s,fraction,duration=5){
  const size=Math.round(g.hero.max*fraction*(1+g.stats.warding/100))
  barrier(g,s.name,Math.max(size,g.ward))
  g.wardTime=Math.max(g.wardTime,duration)
}
function cue(g,s,from,to,fx){
  if(from!==to)fx(g,from,'bolt',.32,{tx:to.x,tz:to.z,tint:s.color})
  fx(g,to,'burst',.39,{r:1.17,color:s.color})
}
function takeCuts(e,n){
  // Oldest wounds go first, even with two party members.
  while(n-->0){
    let list,index,best=Infinity
    for(const a of Object.values(e.bleeds||{}))
      a.forEach((v,i)=>{if(v<best){list=a;index=i;best=v}})
    if(!list)break
    list.splice(index,1)
  }
}
export function castExtra(g,id,list,hooks){
  const {strike,heal,fx,onHit,finishSpell}=hooks
  const h=g.hero,kind=g.archetype,s=extra(g,id),b=g.build[id]
  const left=b.path===0,right=b.path===1
  const a=left&&b.leaf===0,c=left&&b.leaf===1,d=right&&b.leaf===0,f=right&&b.leaf===1
  const key=kind+id,scale=rankScale(g,id)
  let energy=0,cuts=0
  if(s.shape==='circle')fx(g,h,'burst',.54,{r:rangeOf(g,id),color:s.color})
  if(s.shape==='cluster')fx(g,list[0],'burst',.64,{r:left?4.5:3,color:s.color})
  if(key==='vanguard6'){
    const spent=Math.floor(g.ward*.5)
    energy=Math.min(1.5,spent/g.stats.atk)
    if(!right&&spent)barrier(g,s.name,g.ward-spent)
    if(d)energy+=.5*g.stats.def/g.stats.atk
    if(f&&g.ward)heal(g,h.max*.05,true,s.name)
  }
  if(key==='reaver5'){
    const cost=costOf(g)
    h.hp-=cost
    g.lastHealthLoss=g.seconds;g.safeCombat=0
    trace(g,'cost',s.name,cost,'HP')
    fx(g,h,'text',.9,{text:'−'+cost,kind:'hurt',color:'#ff846f',h:2.5})
    if(c)shield(g,s,Math.min(.16,.04*list.length))
  }
  if(key==='vanguard5'&&f)shield(g,s,.1)
  if(key==='arcanist5'&&f&&list.length===1)shield(g,s,.10)
  if(key==='arcanist6'&&f&&list.length===1)shield(g,s,.12)
  if(id===7){
    const guard=kind==='vanguard'
    const duration=guard?(d?7:4):(kind==='ranger'&&left||kind==='reaver'&&c)?9:6
    const charges=guard?(d?5:3):kind==='arcanist'?(left?3:2):kind==='ranger'&&left?6:4
    if(guard)shield(g,s,right?.2:.12,duration)
    if(kind==='reaver'&&f)shield(g,s,.12,duration)
    h.resonance={until:g.seconds+duration,charges,ids:list.map(e=>e.id)}
    fx(g,h,'text',.95,{text:s.name,kind:'linked',color:s.color,h:2.9})
  }
  for(const [i,e] of list.entries()){
    if(e.hp<=0)continue
    const anchored=e.boss||e.elite||e.kind==='warden'||e.braced>0||e.motion?.kind==='blink'
    let mult=s.power,mark=s.mark,n=1
    cue(g,s,s.shape==='bounce'&&i?list[i-1]:h,e,fx)
    switch(key){
      case 'vanguard5':
        if(anchored)mult*=1.6
        else if(gap(h,e)>1.6)shove(g,e,h,true,Math.min(5.6,gap(h,e)-1.2))
        n=right?3:2
        if(d&&stacks(e,'bleed'))mult*=1.6
        break
      case 'vanguard6':
        mult+=energy
        if(c&&!anchored)shove(g,e,h,false,3.2)
        break
      case 'vanguard7':if(a){mark='bleed';n=2}break
      case 'arcanist5':
        if(i&&!c)mult*=.5
        if(!i&&right)mult*=1.45
        if(!i&&d&&e.chill>0)mult*=1.7
        break
      case 'arcanist6':
        if(i&&!anchored&&gap(e,list[0])>1.2)shove(g,e,list[0],true,gap(e,list[0])-.8)
        if(!i&&right)mult*=2
        if(c)e.slow=Math.max(e.slow||0,3)
        break
      case 'arcanist7':if(f){mark='venom';n=2}break
      case 'ranger5':
        n=f?3:2
        if(!i&&right)mult*=1.6
        if(d&&list.length===1)mult*=2
        if(a&&!anchored)e.rooted=Math.max(e.rooted||0,1.5)
        break
      case 'ranger6':
        if(interruptCast(g,e)){
          mult*=1.6
          if(c)shorten(g,id,3,s.name)
        }else if(!anchored)e.rooted=Math.max(e.rooted||0,2)
        if(left)mark='chill'
        if(right){mark='bleed';n=2}
        if(d&&stacks(e,'venom'))mult*=1.8
        if(f)e.slow=Math.max(e.slow||0,4)
        break
      case 'reaver5':
        n=f?3:2
        if(d&&h.hp<h.max*.5)mult*=1.7
        break
      case 'reaver6':{
        const spent=Math.min(3,stacks(e,'bleed'))
        if(!left)takeCuts(e,spent)
        cuts+=spent
        mult+=spent*(right?.75:.45)
        if(c&&spent)mark='void'
        if(d)mark='chill'
        break
      }
      case 'reaver7':if(left){mark='bleed';n=2}break
    }
    const marked=!!(e.chill||e.seal||stacks(e,'bleed')||stacks(e,'venom'))
    strike(g,e,mult*scale,s.color,s.element,false,id)
    if(mark)applyMark(g,e,mark,n)
    if(key==='vanguard5'&&c||key==='arcanist6'&&a)applyMark(g,e,'chill')
    if(key==='vanguard6'&&a)applyMark(g,e,'bleed',2)
    if(key==='ranger5'&&c)applyMark(g,e,'bleed')
    if(key==='reaver5'&&a)applyMark(g,e,'venom',2)
    if(key==='ranger6'&&a)for(const u of g.enemies)if(u!==e&&gap(e,u)<=3&&sight(g,e,u))applyMark(g,u,'chill')
    // Resolve the setup from this hit before its bonus damage. A fire
    // echo can now consume a seal placed by the very spell it repeats.
    if(id!==7&&h.resonance)followThrough(g,e,false,hooks)
    onHit(g,e,id,marked)
  }
  if(key==='arcanist6'&&d)heal(g,h.max*.02*Math.min(4,list.length),true,s.name)
  if(key==='reaver6'&&cuts){
    heal(g,h.max*.02*Math.min(a?10:6,cuts),true,s.name)
    if(f)shorten(g,id,Math.min(4,cuts),s.name)
  }
  finishSpell(g)
}
export function activeWindow(g){
  const w = g.hero.resonance
  return w&&g.build[7]?.known&&g.seconds<w.until&&w.charges>0?w:null
}
// Only direct attacks (or blocks for Vanguard) spend charges. Follow-up
// damage has no skill source, so it can't trigger another follow-up.
export function followThrough(g,e,block,{strike,heal,fx,trigger}){
  const w=activeWindow(g),kind=g.archetype
  if(!w||g.hero.hp<=0||block!==(kind==='vanguard')||e.kind==='terrain')return
  const b=g.build[7],left=b.path===0,right=b.path===1
  const a=left&&b.leaf===0,c=left&&b.leaf===1,d=right&&b.leaf===0,f=right&&b.leaf===1
  const s=extra(g,7)
  if((kind==='ranger'||kind==='reaver')&&!w.ids.includes(e.id))return
  const partner=kind==='reaver'&&g.enemies.find(u=>u.hp>0&&u!==e&&w.ids.includes(u.id))
  const aim=partner||e
  if(aim.hp<=0||gap(g.hero,aim)>14||!sight(g,g.hero,aim))return
  let power,element,spread=false
  if(block){power=left?1.2:.85;element='storm';spread=c}
  if(kind==='arcanist'){power=d?1.1:.75;element=right?'fire':'frost';spread=c}
  if(kind==='ranger'){power=(right?.65:.45)*(d&&aim.hp<aim.max*.4?2:1);element=right?'void':null}
  if(kind==='reaver'){power=(partner?(right?1.15:.8):(right?.65:.4))*(d&&aim.hp<aim.max*.35?2:1);element='void'}
  w.charges--
  if(f&&(block||kind==='ranger')||a&&kind==='reaver')heal(g,g.hero.max*(kind==='ranger'?.02:.03),true,s.name)
  const secondary=spread&&g.enemies.find(u=>u!==aim&&u.hp>0&&gap(aim,u)<4&&sight(g,aim,u))
  for(const u of secondary?[aim,secondary]:[aim]){
    if(u.hp<=0)continue
    cue(g,s,partner?e:g.hero,u,fx)
    const reactions=element==='fire'||element==='storm'?consume(u,element,false,g):[]
    strike(g,u,power*rankScale(g,7),s.color,element,true,null,s.name)
    if(a&&kind==='arcanist')applyMark(g,u,'chill')
    if(a&&kind==='ranger')applyMark(g,u,'bleed')
    for(const [id,mult] of reactions)trigger(g,u,id,mult)
  }
}
// A tagged enemy may die to a reaction, a lingering effect or the last
// bonus hit. Handle its death exactly once, regardless of damage source.
export function releaseTarget(g,e){
  const w=activeWindow(g)
  if(!w||!w.ids.includes(e.id))return
  if(g.archetype==='ranger'){
    const b=g.build[7]
    if(b.path===0&&b.leaf===1)shorten(g,7,5,extra(g,7).name)
    delete g.hero.resonance
  }
}
