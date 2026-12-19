import {proc} from './combat-trace.js'
// Family marks live on existing rolled equipment. Only the wearer advances
// an item, and the save stores its progress even when it changes hands.
import { applyMark, stacks } from './runes.js'

export const families={
  wisp:['Stormglass','storm',8,'critical hits chill'],
  bone:['Ribweave','bleed',9,'critical hits cause bleeding'],
  imp:['Ashbrand','fire',8,'critical hits leave void marks'],
  slime:['Boglace','venom',9,'critical hits poison'],
  stone:['Basalt','def',2,'take 8% less damage from elites']
}
export function bindFind(it,e,roll){
  const f=families[e.kind]
  if(!f||it.relic||it.suit||it.bossKey||it.empty||(!e.elite&&roll>.48))return false
  it.legacy={family:e.kind,count:0}
  it.name=f[0]+' '+it.name
  return true
}
export function legacyText(it){
  const l=it.legacy, f=families[l?.family]
  if(!f)return ''
  return f[0]+' · +'+f[2]+' '+(f[1]==='def'?'armor':'% '+f[1])+' · '+
    (l.count>=18?'Awake · '+f[3]:l.count+'/18 kills while worn to awaken · '+f[3])
}
export function grow(g,e,log){
  for(const it of g.gear){
    const l=it.legacy
    if(!l||l.count>=18||!families[l.family])continue
    l.count=Math.min(18,l.count+(e.kind===l.family?3:1))
    if(l.count===18)log(g,'gem',it.name+' awakened · '+families[l.family][3],'#ffda87')
  }
}
// Each recipe checks the wearer's sockets, regardless of which slot holds a stone.
export const pairs=[
  [0,1,'Kindling','Every fourth basic hit poisons the target.'],
  [2,3,'Pale moon','Critical hits chill poisoned enemies.'],
  [4,5,'Red tide','Skills leave a void mark on bleeding enemies.'],
  [6,7,'Night watch','Reactions restore 3% health, once every two seconds.']
]
export function links(gear){
  let mask=0
  for(const it of gear)if(!it.empty&&it.stone!=null)mask|=1<<it.stone
  return pairs.reduce((v,[a,b],i)=>v|((mask&(1<<a))&&(mask&(1<<b))?1<<i:0),0)
}
export function matchHit(g,e,source,crit,combo,heal,fx){
  const h=g.hero,m=links(g.gear)
  if((m&8)&&combo.length&&h.hp>0&&h.hp<h.max&&!(h.watchUntil>g.seconds)){
    h.watchUntil=g.seconds+2
    heal(g,Math.ceil(h.max*.03),true,'Night watch',true)
  }
  if(e.hp<=0)return
  let tint
  if(source===0&&(m&1)){
    h.reedCount=((h.reedCount||0)+1)%4
    if(!h.reedCount&&applyMark(g,e,'venom')){tint='#afd950';proc(g,'Kindling',1,'mark')}
  }
  if(crit&&(m&2)&&stacks(e,'venom')&&applyMark(g,e,'chill')){tint='#94eaff';proc(g,'Pale moon',1,'mark')}
  if(source>0&&(m&4)&&stacks(e,'bleed')&&applyMark(g,e,'void')){tint='#deb2ff';proc(g,'Red tide',1,'mark')}
  if(crit){
    let seen=0
    for(const it of g.gear){
      const l=it.legacy
      if(!l||l.count<18)continue
      const i=['wisp','bone','imp','slime'].indexOf(l.family)
      if(i<0||seen&(1<<i))continue
      seen|=1<<i
      if(applyMark(g,e,['chill','bleed','void','venom'][i])){tint=['#94eaff','#ff7270','#deb2ff','#afd950'][i];proc(g,it.name,1,'mark')}
    }
  }
  if(tint)fx(g,e,'burst',.32,{r:.86,color:tint})
}
export function counter(g,e,source,element,tick){
  if(!e.mods?.shell||tick||source==null)return 1
  const type=source===0?'basic':'skill'
  const broken=type!==e.lastType && !!e.lastType || element && element!==e.lastHue && !!e.lastHue
  e.lastType=type
  e.lastHue=element
  if(broken)e.openUntil=g.seconds+1.6
  return e.openUntil>g.seconds ? 1.18 : .66
}

