import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { gap, seeded } from './src/atlas.js'
import { focus, permits } from './src/tactics.js'
import { coverage, aimGroup } from './src/assessment.js'
import { warning, inside } from './src/battle.js'
import { escapeLane, thinkMovement } from './src/mobility.js'

function fight(kind, points) {
  Math.random = seeded(44)
  const g = G.fresh(kind, 71)
  g.level = 4
  G.recalc(g)
  g.hero.x = g.hero.z = 0
  g.stats.crit = 0
  g.phase = 'fight'
  g.enemies = points.map(([x, z], i) => ({
    ...g.wild[0],
    id: 1001 + i,
    kind: 'bone',
    hp: 6000,
    max: 6000,
    x,
    z,
    originX: x,
    originZ: z,
    cd: 99,
    special: 99,
    interval: 20,
    speed: 0,
    dmg: 8,
    range: 1.5,
    info: null,
  }))
  g.wild = []
  Object.assign(g.plans[0], { moveWhen: 'hold', forceWhen: 'hold', footwork: 'brace' })
  g.plans[0].rules[0] = 'off'
  return g
}
const save = (g) => G.resumeCampaign(JSON.parse(JSON.stringify(g)))
import {forms} from './src/callings.js'
import {configure,mainArt,supportArt} from './src/techniques.js'
import {learn} from './src/skills.js'
import {sourceReport,swapLine,tacticWarnings} from './src/combinations.js'
import {stacks} from './src/runes.js'
import {saveSet,restoreSet} from './src/loadouts.js'
function equipped(kind,weapon,support=4) {
 const g=fight(kind,[[1,0],[1,2.4],[5,0]])
 g.points=3
 for(const id of [1,2,support])assert(learn(g,id,0))
 g.gear[0].weapon=weapon
 g.gear[4]=G.item(g,4,1)
 g.gear[4].requires=kind
 G.recalc(g)
 g.stats.crit=0
 assert(!configure(g,1))
 const opponents=g.enemies
 g.enemies=[]
 assert(configure(g,1))
 assert(configure(g,support===3?4:3))
 g.enemies=opponents
 G.setManual(g,true)
 return g
}
function cast(g,id){
 const e=g.enemies[0]
 assert(G.selectTarget(g,e.id)!==false)
 assert.equal(G.castSkill(g,g.slots.indexOf(id)),'')
 G.step(g,.025)
 assert(g.cds[id]>0,'did not cast '+id)
}
for(const [kind,[base,fast,heavy]] of Object.entries(forms)){
 const g=equipped(kind,base)
 const [a,b,c]=g.enemies
 assert.equal(mainArt(g),'scatter')
 assert.equal(coverage(g,2,a),2)
 cast(g,1)
 assert(stacks(a,'bleed')>0)
 const pre=g.enemies.map(e=>e.hp)
 cast(g,2)
 assert(a.hp<pre[0] && b.hp<pre[1])
 assert.equal(stacks(a,'bleed'),kind==='ranger'?1:0)
 const q=equipped(kind,heavy)
 const [x,y,z]=q.enemies
 assert.equal(mainArt(q),'lance')
 assert.equal(coverage(q,2,x),1)
 q.plans[0].rules[2]='pair'
 assert(tacticWarnings(q).some(s=>s.includes('group rule')))
 assert(!permits(q,2,true,null,x))
 cast(q,2)
 assert(x.hp<6000 && y.hp===6000 && z.hp===6000)
 assert(stacks(x,'venom'))
 cast(q,1)
 assert(!stacks(x,'venom'))
 const v=equipped(kind,fast,3)
 assert.equal(supportArt(v),'well')
 v.hero.hp=v.hero.max*.4
 cast(v,3)
 v.swings=2
 cast(v,0)
 assert(v.enemies[0].seal)
 v.cds[2]=4
 const cd=v.cds[3]
 cast(v,1)
 assert.equal(!!v.enemies[0].seal,kind==='reaver')
 assert(v.cds[2]>2.4&&v.cds[2]<2.6)
 assert(v.cds[3]<cd-2)
 assert.equal(supportArt(g),'winter')
 assert(sourceReport(g).have.has('chill'))
 cast(g,4)
 assert(a.chill>0)
 assert.equal(supportArt(g),'winter')
 assert(saveSet(g,0))
 g.enemies=[]
 configure(g,0)
 configure(g,2)
 g.phase="walk"
 const loaded=save(g)
 assert(restoreSet(loaded,0))
 assert.equal(mainArt(loaded),'scatter')
 assert.equal(supportArt(loaded),'winter')
 const replacement={...loaded.gear[0],weapon:heavy}
 assert.match(swapLine(loaded,loaded,replacement,0),/Crossfire → Concentrate/)
 loaded.gear[0]=replacement
 assert.equal(mainArt(loaded),'lance')
 loaded.gear[4]={empty:true}
 assert.equal(supportArt(loaded),'')
 loaded.idle=true
 assert(!configure(loaded,0))
 assert(loaded.weaponArt)
 console.log(kind,'manual, marks, aim, recovery, save and gear checks passed')
}

import {skillView} from './src/technique-panel.js'
for (const [kind,[base,fast,heavy]] of Object.entries(forms)){
  const g=equipped(kind,heavy)
  G.setManual(g,false)
  const e=g.enemies[0]
  g.plans[0].priority='near'
  g.plans[0].rules[4]='off'
  G.step(g,.025)
  assert(stacks(e,'venom') && g.cds[2]>0 && !g.cds[1])
  G.step(g,.025)
  assert(g.cds[1]>0 && !stacks(e,'venom'))
  const normal=equipped(kind,base)
  G.setManual(normal,false)
  normal.plans[0].rules[1]='off'
  normal.plans[0].rules[2]='pair'
  normal.plans[0].rules[4]='off'
  normal.plans[0].priority='cluster'
  G.step(normal,.025)
  assert(normal.cds[2]>0 && !normal.cds[1])
  assert.match(skillView(normal,2).root,/Crossfire/)
  assert.match(skillView(g,2).branches[0][1],/50%/)
  assert.doesNotMatch(skillView(normal,2).branches[0][1],/50%/)
  const a=equipped(kind,fast)
  a.idle=true
  a.gear[0].weapon=heavy
  a.plans[0].rules[2]='crowd'
  assert.equal(mainArt(a),'')
  a.idle=false
  assert.equal(mainArt(a),'lance')
}
console.log('Auto setup, group targeting, locked timing, and skill descriptions passed')

{
  const g=equipped('ranger','longbow')
  g.phase='walk'
  g.enemies=[]
  assert(saveSet(g,0))
  const restored=save(g)
  assert.equal(restored.archetype,'ranger')
  assert(restored.weaponArt && restored.supportArt==='winter')
  assert(g.weaponArt && g.supportArt==='winter')
  g.cycle=1
  assert(G.recruit(g,'vanguard'))
  const pair=save(g)
  assert(G.swapLead(pair))
  assert(!pair.weaponArt && !pair.supportArt)
  assert(configure(pair,4))
  assert(G.swapLead(pair))
  assert(pair.weaponArt && pair.supportArt==='winter' && pair.partner.supportArt==='well')
  assert(restoreSet(pair,0))
  const old=pair.loadouts.ranger[0]
  delete old.weaponArt
  delete old.supportArt
  assert(restoreSet(pair,0))
  assert(!pair.weaponArt && !pair.supportArt)
  console.log('Class persistence, party swap and legacy loadout passed')
}
