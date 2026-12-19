import { counters,captainStyle } from './duels.js'
import { guardWindow,supportOf } from './gates.js'
import { forceBlock,kit,actions,weakness,exposed } from './mobility.js'
import { reserveMotion } from './sequences.js'
import { alertText } from './combat-feedback.js'
import { masks } from './crossing.js'
import { likeness } from './river-book.js'
import { infusions } from './drops.js'
import { select, html } from './tactics.js'
import { bosses, moves, resident, traitText } from './bosses.js'
import { symbols, counter } from './equipment.js'
import { caves, tombs } from './atlas.js'
const keys = Object.keys(bosses)
const palette = { fire: '#ff9978', storm: '#e8b0ff', frost: '#7cdeff' }
const avoid = {
  target: 'Leave the circle',
  rush: 'Step across the charge',
  blink: 'Leave the landing point',
  push: 'Knockback · move out',
  pull: 'Pull · leave the mark',
  ring: 'Stand inside the center or beyond the ring',
  channel: 'Interrupt the chant',
  echo: 'Repeats at the last mark',
  self: 'Get away from the boss',
}
const effects = {
  tax: 'Adds 3s to Push or Pull recovery',
  lock: 'Adds 2s to Dash or Blink recovery',
  strip: 'Strips 65% of ward',
  slow: 'Slows movement',
  drain: 'Steals life on hit',
  heal: 'Restores 7.5% life',
  shock: 'Charges water',
  ignite: 'Ignites oil',
}
function known(g) {
  // Only encounters that actually reached combat can be reviewed.
  return new Map(Object.entries(g.bossHistory || {}).filter(([id,x])=>bosses[id]&&(x.kills||x.faced)).map(([k])=>[k,'Encountered']))
}
export function guideLink(g, btn) {
  const entries=known(g)
  const focus=entries.has(g.deep?.bossKey)?g.deep.bossKey:[...entries.keys()].at(-1)
  return focus ? btn('bossGuide','Past encounters',keys.indexOf(focus),'mini'):''
}
export function guide(g, index, btn, ico, stat) {
  const key = keys[index],
    entries = known(g),
    roster = [...entries.keys()],
    i = roster.indexOf(key)
  if (i < 0) return '<p>Only bosses faced in battle appear here.</p>'
  const b = bosses[key],
    history = g.bossHistory?.[key]
  const step = (n) => keys.indexOf(roster[(i + n + roster.length) % roster.length])
  const list = [...new Set(b.stages.flatMap((s) => s.seq))]
  const fight = g.enemies.find((e) => e.bossKey === key)
  const tactic = g.matchups?.['boss:' + key] ?? -1
  const plans = Object.fromEntries(g.plans.map((p, i) => [i, p.name]))
  return `<section class="dossier" style="--school:${palette[b.school]}">
 <div class="guideTitle"><div class="bossFace">${likeness('chief-'+key)}<div><span>${entries.get(key)}</span><h3>${b.name}</h3></div></div>
 <div class="guideBrowse">${roster.length > 1 ? btn('bossGuide', '‹', step(-1), 'mini') + (i + 1) + ' / ' + roster.length + btn('bossGuide', '›', step(1), 'mini') : ''}</div></div>
 <details class="riverLegend" data-fold="story-${key}"><summary>River lore</summary><p>${masks[key][1]}</p></details>
 <div class="bossCounter"><b>${b.school[0].toUpperCase() + b.school.slice(1)} affinity</b> · Weak to ${counter[b.school]}<p>${b.tip}</p></div>
 <div class="bossTactic" data-boss="${key}">${select('Auto tactic for this boss', 'bossPlan', { ...plans, '-1': 'Usual boss tactic' }, tactic)}</div>
 <div class="subhead">Attack pattern <span>Repeats in order</span></div>
 ${b.stages.map((s, j) => `<div class="bossBeat ${fight?.stage === j + 1 ? 'live' : ''}"><b>${j ? s.at + '%' : 'Start'}</b><strong>${s.name}</strong><span>${s.seq.map((k) => moves[k].name).join(' → ')}</span></div>`).join('')}
 <details><summary>How to dodge & interrupt</summary>
 <p>Push or Pull during a windup interrupts the attack and exposes the boss. In Tactics, choose Interrupt casts under Control.</p>
 ${list
   .map((k) => {
     const m = moves[k]
     return `<p><b style="color:${palette[m.school]}">${m.name}</b> · ${m.school} · ${avoid[m.shape]}${m.effect ? ' · ' + effects[m.effect] : ''}</p>`
   })
   .join('')}</details>
 <div class="subhead">Signature loot <span>${history?.kills || 0} defeated</span></div>
 <p class="bossHunt">${g.deep?.bossKey === key && g.deep.bossPrize ? 'This floor · ' + html(g.deep.bossPrize) : 'A boss can drop signature gear or a random Rare piece. Deeper floors favor signature gear.'}</p>
 <div class="bossLoot">${b.pool.map((row, j) => `<article class="${j === 2 ? 'mythicDrop' : ''}"><div>${ico(symbols[row.slot])}<strong>${row.name}</strong>${history?.found & (1 << j) ? '<b title="Found">✓</b>' : ''}</div><span>${['Rare', 'Epic', 'Mythic'][j]} · ${stat(row.stat, row.value)}</span><p>${traitText(row.trait)}</p>${j === 2 ? '<p>✦ ' + infusions[row.infusion].title + ' · Every third basic attack · ' + infusions[row.infusion].effect + '</p>' : ''}</article>`).join('')}</div>
 <div class="actions">${btn('bag', 'Inventory', 0, 'mini') + btn('talents', 'Skills', 0, 'mini') + btn('editBossPlan', 'Tactics', 0, 'mini goldbtn')}</div></section>`
}

const seconds=n=>(Math.ceil(n*10)/10).toFixed(1)+'s'
export function response(g,e,pick){
  const w=e.wind
  if(!w)return {}
  const {force,forceWhen}=kit(g)
  const label=actions[force].name
  const avoid=w.inner?'Safe center':w.from?'Sidestep':w.effect==='heal'?'Healing':'Move clear'
  if(e.kind==='warden')return {text:'Unstoppable · '+avoid}
  if(g.level<2)return {text:avoid}
  const blocked=forceBlock(g,e,force)
  if(blocked)return {text:blocked+' · '+avoid}
  if(g.hero.forceCD>0)return {text:label+' '+seconds(g.hero.forceCD)+' · '+avoid}
  if(g.hero.motion || !g.hero.hp || g.explore.retreat)return {text:avoid}
  if(g.manual && force==='pull' && pick!==e)return {text:'Target boss to interrupt'}
  if(g.manual)return {text:'Interrupt · D '+label,ready:true}
  if(forceWhen==='hold'||reserveMotion(g,'force'))return {text:label+' held · '+avoid}
  return {text:'Interruptible · '+label+' ready'}
}

const heldHints=new WeakMap()
export function sourced(text){
  if(/Chill|frost/i.test(text))return 'Chill with Rime infusion'
  if(/poison|venom/i.test(text))return 'Poison with Briar infusion'
  if(/bleed/i.test(text))return 'Bleed with Thorn infusion'
  if(/seal|void/i.test(text)&&!/dodge/i.test(text))return 'Seal with Eclipse infusion'
  if(/ward the/i.test(text))return 'Shield with Rime infusion'
  return text.replace(/ · [0-9.]+s$/,'')
}
export function defenseLine(g,e) {
  const guard=guardWindow(g,e)
  if(guard)return guard.open?['open','Exposed · '+seconds(guard.remaining)]:
    ['guard',guard.element[0].toUpperCase()+guard.element.slice(1)+' or '+guard.other+' · '+seconds(guard.remaining)]
  if(e.breach>0)return ['open','Exposed · '+seconds(e.breach)]
  if(e.openingGuard>0)return ['guard','Opening guard · '+seconds(e.openingGuard)]
  const escorts=g.enemies.some(u=>u!==e && u.hp>0 && u.pack===e.pack)
  if(escorts && (e.bossKey==='choir'||(e.bossKey==='stars'&&e.stage===1)))return ['guard','Shielded by escorts']
  if(e.bossKey==='court')return ['hint',e.stage===1?'Stay close':'Keep your distance']
  if(e.bossKey==='chime' && e.wind?.inner && e.wind.switched)return ['hint','Damage type changed']
  if(e.bossKey && (e.bossKey==='stars'&&e.stage>1 || e.bossKey==='chime' && !e.wind?.inner))
    return [e.repeats?'guard':'hint','Alternate damage types']
  if(e.bossKey==='ink'&&e.stage===1)return ['hint','Avoid fire damage']
  if(e.bossKey==='unbound'&&!e.wind?.inner)return ['hint','Apply a seal']
  if(e.bossKey==='stars'&&!escorts)return ['hint','Dodge the star']
  const help=counters[e.bossKey]?.[0]
  if(help)return ['hint',help]
  if(e.affix && exposed(e))return ['open','Exposed']
  if(e.marshal)return ['hint',['Sidestep the return','Evade the chain','Enter the safe center'][e.marshal-1]]
  if(e.chillGate && supportOf(g.enemies))return ['hint',supportOf(g.enemies)==='lantern'?'Break lantern':'Target healer']
  if(e.kind==='warden')return ['hint',e.march?['Sidestep the rush','Dodge both strikes','Leave after the ring'][e.march-1]:
    ['Avoid the quake','Leave melee range','Evade the landing'][Math.floor(g.area/3)]]
  const captain=captainStyle(g,e)
  if(captain && e.affix && !e.wind?.final)return ['guard','Weak to '+weakness(e)]
  return ['hint',captain?'Evade '+captain[2]:'']
}
const signs={
 glow:'M3 13Q4 3 12 3T21 13ZM9 13L7 21H17L15 13M8 9h1m5-2h1',
 root:'M12 3v12l-6 6m6-6 6 6M4 5l8 7 8-7M3 18l9-5 9 5',
 fox:'M3 3l7 5h4l7-5-2 12-7 6-7-6ZM7 12l3 2m7-2-3 2',
 choir:'M3 18V9l4-3v12m3 0V5l4-3v16m3 0V9l4-3v12M3 21h18',
 jaw:'M3 6l3 13 6 2 6-2 3-13-6 8-3-4-3 4ZM8 3l4 3 4-3',
 king:'M3 6l4 12h10l4-12-6 6-3-9-3 9ZM7 21h10',
 ash:'M12 2Q3 9 6 17Q12 25 18 17Q22 12 16 6L14 12ZM11 13l-1 5 4-1Z',
 brass:'M4 5h16v5l-5 3v4l4 3H5l4-3v-4l-5-3ZM4 8h9',
 coil:'M16 3h-6L4 14h7l-2 7 11-12h-7ZM3 5h3m12 13h3',
 chime:'M3 7l5 5-5 5m18-10-5 5 5 5M12 3v18',
 tide:'M2 10Q6 2 12 9t10-2M2 16q4-8 10-1t10-2M6 21h12',
 ink:'M4 20l4-12 12-5-5 13ZM4 20l8-8m-1-1 2 2',
 glass:'M12 2l8 7-8 13L4 9ZM4 9h16m-8-7L9 9l3 13 3-13Z',
 echo:'M8 4Q0 12 8 20M16 4q8 8 0 16M11 8q-4 4 0 8m2-8q4 4 0 8',
 well:'M12 12q4-4 6 0t-6 6Q3 18 4 10T14 3q9 1 7 12',
 court:'M16 3Q-3 5 6 18Q14 26 21 13Q9 16 16 3ZM5 3v4M3 5h4',
 silence:'M3 12q9-14 18 0-9 14-18 0ZM4 20L20 4',
 stars:'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3ZM4 4l2 2m12 12 2 2',
 sentinel:'M12 2L3 6v6l9 10 9-10V6ZM12 3v14M7 8l5 5 5-5',
 toll:'M5 5h14v4l-5 4 5 7H5l5-7-5-4ZM9 9h6M8 2h8',
 unbound:'M10 3H4v17h6M14 3h6v17h-6M14 2L9 10l6 4-5 8',
 bell:'M4 17h16l-3-5Q17 4 12 4T7 12ZM10 20h4M12 2v2',
}
export function battleBar(el,e,hazard,g,name,pick){
  const data=bosses[e.bossKey]
  const phase=data?.stages[e.stage-1]
  const id=e.bossKey || ['leader',g.cycle,g.area,e.id].join('-')
  if(el.dataset.encounter!==id){
    el.dataset.encounter=id
    const dividers=data?data.stages.slice(1).map(s=>s.at):e.kind==='warden'?[69,31]:[]
    const symbol=e.kind==='warden'?(e.march?['root','echo','silence'][e.march-1]:['jaw','king','stars'][Math.floor(g.area/3)]):
      e.marshal?['coil','toll','court'][e.marshal-1]:['brass','tide','well','ash','glass','chime','root','echo','bell','ink','sentinel','silence'][(g.cycle?6:0)+g.area-Math.floor(g.area/3)]
    const sign=signs[e.bossKey]||signs[symbol]||signs.sentinel
    el.innerHTML='<div class="encounterLine"><svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" stroke="'+(palette[e.native]||'#ffcb80')+'" stroke-linejoin="round" stroke-linecap="round" stroke-width="2" fill="none"><path d="'+sign+'"/></svg><strong></strong><span></span></div><div class="bossTrack">'+
      dividers.map(n=>'<i style="left:'+n+'%"></i>').join('')+
      '</div><div class="encounterLine"><b></b><em></em></div><div class="castTrack"></div><div class="counterLine"><span></span><strong></strong></div>'
  }
  const put=(sel,s)=>{
    const node=el.querySelector(sel)
    if(node.textContent!==s)node.textContent=s
  }
  const hp=Math.ceil(100*e.hp/e.max)
  const [state,hint]=defenseLine(g,e)
  const signal=response(g,e,pick)
  const w=e.wind
  const other=hazard && hazard!==w
  const captain=captainStyle(g,e)
  const next=phase?moves[phase.seq[e.beat%phase.seq.length]]?.name:captain?.[e.secondBeat?2:1]
  const title=phase?['I','II','III'][e.stage-1]+' · '+phase.name:
    e.kind==='warden'?'Phase '+(e.stage||1):e.marshal?'Commander':w?.final?'Second strike':'Captain'
  put('strong','Boss · '+(data?.name||name))
  put('span',hp+'%')
  put('b',other && w?alertText(g.hero,w):title)
  put('em',other?'⚠ '+alertText(g.hero,hazard):w?alertText(g.hero,w):e.motion?.wind?'In motion':next?next+' next':'')
  const now=performance.now()
  let cue=heldHints.get(e)
  if(!cue||now>=cue.until){
    const line=signal.ready?'Interrupt with '+actions[kit(g).force].name:
      state==='open'?'Attack during openings':sourced(hint||signal.text||'')
    cue={line,until:now+(line?1500:0)}
    heldHints.set(e,cue)
  }
  put('.counterLine span',cue.line)
  put('.counterLine strong','')
  if(el.dataset.state!==state)el.dataset.state=state
  const cast=signal.ready?'ready':w?'wind':'rest'
  if(el.dataset.cast!==cast)el.dataset.cast=cast
  el.style.setProperty('--life',hp+'%')
  el.style.setProperty('--tell',hazard?'#ffab87':palette[e.native]||'#ffe1a2')
  el.style.setProperty('--countdown',(w?Math.min(1,Math.max(0,w.t/(w.max||1))):0)*100+'%')
  return signal
}
