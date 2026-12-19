import { cooldown, schools, perk, path } from './skills.js'
import { mainArt,supportArt } from './techniques.js'
import { hasClassPower as power } from './class-relics.js'
import { learned } from './paths.js'
import { carries } from './legacies.js'
import { secs,reduction } from './combat-trace.js'

export function timing(g,i){
  const tree=schools(g)[i],speed=cooldown(g,i)
  if(!i)return 'Every '+secs(speed)+(g.haste>0?' · Temporary boost '+secs(speed/2):'')
  const lines=['Cooldown '+secs(speed)], mods=[]
  if(i===2&&perk(g,2,1,0)||i===4&&perk(g,4,1,1))mods.push(tree.branches[1][i===2?2:3][0])
  if(i===3&&path(g,3,1))mods.push(tree.branches[1][0])
  if(i===4&&g.gear[4]?.relic==='anvil')mods.push('Anvil of Dawn +2s')
  if(g.stats.focus)mods.push('Focus '+g.stats.focus+'%')
  if(mods.length)lines[0]+=' ('+secs(tree.cd)+' base · '+mods.join(' · ')+')'
  if(i===1||i===2){
    if(learned(g,8))lines.push('Conduct −1s per basic crit')
    if(g.gear.some(it=>it.gift?.key==='pulse'))lines.push('Quickening −1s per trigger')
    if(mainArt(g)==='relay'&&g.build[3-i].known)lines.push('Alternating current −1.5s on Collapse from '+schools(g)[3-i].name)
    if(power(g,'astral'))lines.push('Evenstar −1s every third basic attack')
    if(i===2&&carries(g,3))lines.push('Spark −1s per basic crit')
    if(i===1&&power(g,'refraction'))lines.push('Prism Cuffs −1s on storm cast')
    if(i===1&&power(g,'sparkpin'))lines.push('Storm Shuttle −2s on storm hit against poison')
    if(g.gear[11]?.relic==='pact')lines.push('Grave Pact can spend health to cast up to 2s early')
  }
  if(i===3&&supportArt(g)==='well')lines.push('Second wind −2s on reaction')
  if(i===3&&power(g,'dirge'))lines.push('Dirge Mantle −1s per nearby bleeding foe on ward cast, up to 4s')
  if(i===6&&g.archetype==='ranger'&&perk(g,i,0,1))lines.push('−3s on interrupt')
  if(i===7&&g.archetype==='ranger'&&perk(g,i,0,1))lines.push('−5s on a tagged kill')
  if(i===6&&g.archetype==='reaver'&&perk(g,i,1,1))lines.push('−1s per cut, up to 4s')
  const actual=reduction(g,i)
  if(actual)lines.push(actual)
  return lines.join(' · ')
}
