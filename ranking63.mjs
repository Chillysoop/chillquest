// Controlled counterfactual. Change one build input, rank the identical set of eligible gear.
import assert from 'node:assert/strict'
import * as G from './src/game.js'
import {seeded} from './src/atlas.js'
import {callings} from './src/callings.js'
import {learn} from './src/skills.js'
import {pickSchool} from './src/legacies.js'
import {applyPlan} from './src/tactics.js'
import {fits,rollDrop,gain} from './src/loot.js'
Math.random=seeded(6363)
let n=0,variants={}
for(const kind of callings){
  const g=G.fresh(kind,441)
  g.level=16;g.points=15
  function spec(master,path,plan,skill){
    const h=G.resumeCampaign(JSON.parse(JSON.stringify(g)))
    assert(pickSchool(h,master));assert(pickSchool(h,2+master))
    assert(learn(h,skill,0));assert(learn(h,skill,1+path))
    assert(learn(h,skill,3+3*path));assert(learn(h,skill,8+path))
    applyPlan(h,plan);G.recalc(h)
    return h
  }
  const choices={base:spec(0,0,0,1),mastery:spec(1,0,0,1),branch:spec(0,1,0,1),preset:spec(0,0,1,1),skill:spec(0,0,0,4)}
  for(let slot=0;slot<12;slot++)for(let j=0;j<40;j++){
    const items=[]
    while(items.length<8){
      const it=rollDrop(g,G.item(g,slot,2+(j%3),9))
      if(fits(g,it))items.push(it)
    }
    let first
    for(const [key,h] of Object.entries(choices)){
      const scores=items.map(it=>gain(h,it));assert(scores.every(Number.isFinite))
      const best=scores.indexOf(Math.max(...scores))
      first??=best
      variants[key]=(variants[key]||0)+Number(best!==first)
    }
    n++
  }
}
console.log('Comparable groups',n,'eligible gear rolls',n*8,'changed top pick',variants)
assert.equal(n,1920)

