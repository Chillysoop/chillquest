import { techniques, unlock, configure, explain, mainArt, supportArt, weaponArt, assisted, fighting } from './techniques.js'
import { weapons } from './equipment.js'
import { ranged } from './callings.js'
import { schools } from './skills.js'
export { configure }

// Works in the narrow worn-items column as well as the full Skills sheet.
export function techniquePanel(g,ico) {
  if(g.level<unlock)return ''
  const main=mainArt(g), side=supportArt(g), art=weaponArt(g.gear[0])
  const cards=schools(g), auto=assisted(g)
  const name=k=>techniques[k]?.name||'Standard'
  const subtitle=[main,side].filter(Boolean).map(name).join(' + ')||'Standard'
  function row(k,index,selected,ready,caption=''){
    const t=techniques[k]
    const missing=(k==='winter'?[4]:t.skills).filter(i=>!g.build[i]?.known)
    const wait=!ready?'Equip an off-hand item':missing.length?'Learn '+missing.map(i=>cards[i].name).join(' and ')+' for the full effect':''
    const desc=explain(k,cards,g.build[2].path===0,g.gear)
    const label=selected?'On':'Off'
    return '<button class="techRow" type="button" aria-pressed="'+selected+'" data-act="technique" data-id="'+(selected?(index===1?0:2):index)+'" '+(auto||fighting(g)||!ready&&!selected?'disabled':'')+'>'+
      ico(cards[t.icon].icon)+'<span><b>'+t.name+'</b><small>'+desc+'</small>'+
      (wait?'<em>'+wait+'</em>':'')+(caption?'<em>'+caption+'</em>':'')+'</span><strong>'+label+'</strong></button>'
  }
  const p=g.plans[g.tactic]
  const warn=art==='lance' && ['pair','crowd'].includes(p.rules[2])?'Auto needs a single-target rule for '+cards[2].name+'.':''
  return '<details class="techPanel" data-fold="techniques"><summary>Equipment techniques <span>'+(auto?'Auto · ':'')+subtitle+'</span></summary>'+
    '<p>'+(auto?'Automatic training picks techniques. Your manual choices are saved.':fighting(g)?'Change techniques between battles.':'Switch for free between battles. The main technique follows your weapon. Pick one off-hand technique or leave both off.')+'</p>'+
    '<h4>Main hand · '+(weapons[g.gear[0].weapon]?.name||'Empty')+'</h4>'+
    (art?row(art,1,main===art,true,warn):'<p>Equip a weapon to use its technique.</p>')+
    '<h4>Off hand</h4>'+['winter','well'].map((k,i)=>row(k,i+3,auto?side===k:g.supportArt===k,!g.gear[4].empty)).join('')+'</details>'
}

// Leave the shared class definitions intact, including on a refund.
export function skillView(g,id) {
  const tree=schools(g)[id], art=mainArt(g)
  if(id!==2 || !['lance','scatter'].includes(art))return tree
  const single=art==='lance', wide=g.build[2].path===0
  const extra=g.archetype==='ranger'?' Survivors bleed.':
    g.archetype==='reaver'?' Gain a 3% shield per hit, up to 18%.':''
  const root=techniques[art].name+' · '+(single?
    'Hit one enemy for '+(wide?50:35)+'% more storm damage and poison it.':
    'Strike the target and up to '+(g.gear[2]?.relic==='glass'||g.gear[10]?.relic==='glass'?'three':'four')+
    ' others within '+(wide?4:3)+' m. Nearby foes take 70% damage.')+extra
  const [left,right]=tree.branches
  const [name,,a,b]=left
  const branch=single?'Raise the damage bonus from 35% to 50%.':'Expand the burst from 3 to 4 m.'
  const change=ranged(g)?a:[a[0],single?'Deal an extra 35% of attack to a bleeding target.':'Each successive hit adds 35% of attack before the burst penalty.']
  return {...tree,root,branches:[[name,branch,change,b],right]}
}
export function techniqueNote(g,id){
  const active=[mainArt(g),supportArt(g)].filter(k=>techniques[k]?.skills.includes(id) && !(id===2 && k!=='relay'))
  return active.length?'<div class="techNote">'+active.map(k=>'<b>'+techniques[k].name+'</b> · '+explain(k,schools(g),g.build[2].path===0,g.gear)).join('<br>')+'</div>':''
}

export function savedTechniques(set,slots){
  const k=set.weaponArt&&weaponArt(slots[0]?.it)
  const names=[k?techniques[k].name:set.weaponArt?'Weapon technique':'',techniques[set.supportArt]?.name].filter(Boolean)
  return '<p>Equipment techniques · '+(names.join(' + ')||'Standard')+'</p>'
}

