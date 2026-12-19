import {HARD} from './difficulty.js'

// Campaign encounters use district and depth, never the player's current gear.
// Contract expeditions already have their own depth, party and danger budgets.
export function delvePressure(g,kind){
  if(g.difficulty!==HARD || g.contract?.expedition || g.postgame)return null
  const late=!!g.cycle, area=g.area
  const cave=kind==='cave', pair=1
  // The second chapter restarts the district index while the party keeps its
  // equipment. Bridge the gap in the original district and boss curves.
  const boss=late?[15,8.2,6.6,5.4,4.6,4,3.6,3.2,2.95][area]:1.25+.15*area
  const escort=late?24-area*1.07:1.65+area*.94
  const damage=late?14-area*.68:2.35+.48*area
  return {
    bossLife:boss*pair*(late ? 1.45 : 1),
    groupLife:escort*pair,
    impact:damage*(cave ? .87 : 1.09),
    guard:late ? 2.45 : 1.4+area*.1,
    tempo:.76
  }
}

// Apply once on engagement, including when a surviving patrol is revisited.
// Undo the previous budget before changing tier. Keep damage already taken.
export function prepareDelve(g,e){
  if(!g.deep || !e.below)return
  const p=delvePressure(g,g.deep.kind)
  const old=e.delve
  if(!old&&!p)return
  const boss=!!e.bossKey
  const escort=e.pack==='under-guard' && !boss && g.difficulty===HARD && (g.cycle||g.area>=2)
  const life=p?(boss?p.bossLife:p.groupLife*(escort?3.35:1)):1
  const impact=p?p.impact*(boss?1:escort?1.86:.84):1
  const tempo=p?p.tempo:1
  if(old && old.life===life && old.impact===impact && old.tempo===tempo)return
  const fraction=e.hp/e.max
  e.max=Math.round(e.max*life/(old?.life||1))
  e.hp=Math.max(1,Math.round(e.max*fraction))
  e.dmg*=impact/(old?.impact||1)
  e.interval*=tempo/(old?.tempo||1)
  if(old?.speed)e.speed/=old.speed
  if(old?.shot)delete e.volley
  if(old?.guard)delete e.openingGuard
  delete e.delve
  if(!p)return
  const budget=e.delve={life,impact,tempo}
  if(escort){
    budget.escort=true
    budget.speed=1.85
    e.speed*=budget.speed
  }
  if(boss){
    if(!old && fraction===1){
      e.openingGuard=p.guard
      budget.guard=true
      e.special=Math.min(e.special,.62)
      e.cd=.4
    }
    if(e.volley==null){
      e.volley=1.2
      budget.shot=true
    }
  }else if(!old){
    // The ranged escorts can fire before the melee line closes.
    e.cd=Math.min(e.cd,e.kind==='wisp' ? .46 : .82)
  }
}

// Estimate the combined threat of a boss and its escorts. A companion helps
// against split attacks, but does not double the incoming damage.
export function delveDemand(g,kind,zone,depth,multiplier){
  const p=delvePressure(g,kind)
  const base=multiplier*(kind==='cave'?4700:7400)*zone.life*zone.damage*depth.life*depth.damage
  if(!p)return base
  const stamina=g.cycle?1:1+.11*g.area
  const mix=.65*p.bossLife+.35*p.groupLife
  // Late caves have smaller bosses, but their escorts and signature attacks
  // still threaten an injured party. Don't discount their damage twice.
  const cave=kind==='cave' && (g.cycle||g.area>=3)
  return base*Math.max(1,mix*p.impact*stamina*(g.cycle ? .16 : .24)*(cave?1.55:1))
}
