import assert from 'node:assert/strict'
import * as G from './src/game.js'
import {fork,branch,objective,trailPlan,signals} from './src/quests.js'
import {order,CLICK} from './src/scout.js'
import {seeded} from './src/atlas.js'
import {snapshot} from './src/save-size.js'
import {prepareCampaign,readCampaign} from './src/archive.js'
import {writeFileSync} from 'node:fs'
const resume=g=>G.resumeCampaign(readCampaign(prepareCampaign(1,snapshot(g,1),null)))
export function trailGame(cycle,area,kind='vanguard'){
 const g=G.fresh(kind,71)
 g.cycle=cycle; g.level=24;g.points=23
 G.start(g,area)
 g.gear[0].stats.atk+=210;g.gear[1].stats.def+=140
 G.recalc(g)
 g.hero.hp=g.hero.max
 g.wild=[]
 Object.assign(g.hero,fork(area))
 g.trail=g.hero.x
 g.phase='offer'
 g.site='quest'
 g.quests[area]='offered'
 return g
}
Math.random=seeded(352)
// Optionally pass the source directory of the preceding release to
// produce genuine in-progress trails using the earlier encounter logic.
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {inSignal,signalPoint} from './src/quests.js'
const prev=process.argv[2]?await import(pathToFileURL(resolve(process.argv[2],'src/game.js'))):null
for(const legacy of prev?[false,true]:[false]){
 for(const a of [0,1,2,3]){
  let g=trailGame(0,a)
  ;(legacy?prev:G).decide(g,true)
  if(legacy){
    for(let j=0;j<160;j++)prev.step(g,.025)
    g=resume(g)
    assert(!g.trip.plan)
  }
  G.setManual(g,true)
  assert(order(g,branch(a,29)))
  let strikes=0,cover=0
  for(let i=0;i<6500&&g.trip;i++){
    if(g.trip.defending&&!cover){
      const pt=signalPoint(g)
      assert(inSignal({...g,hero:pt}))
      assert(!inSignal({...g,hero:{...pt,x:pt.x-5}}))
      cover++
    }
    if(g.enemies.length&&!g.cast&&!g.cds[0]){
      const u=g.enemies.find(u=>u.role==='lantern')||g.enemies[0]
      G.selectTarget(g,u.id)
      if(!G.castSkill(g,0))strikes++
    }else if(g.phase==='walk'&&!g.explore.pin)order(g,g.trip.returning?fork(a):branch(a,29))
    G.step(g,.025)
  }
  assert(g.manual&&strikes)
  assert.equal(g.quests[a],'done',JSON.stringify([legacy,a,g.phase,g.trip,g.hero.x,g.hero.z,g.enemies.map(e=>e.pack)]))
  if(!legacy&&a===1)assert(cover)
  assert.equal(g.site,'reward')
  console.log('PASS manual',a,legacy?'prior save':'current',strikes)
 }
}