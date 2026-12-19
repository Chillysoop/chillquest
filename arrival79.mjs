import assert from 'node:assert/strict'
import * as G from './src/game.js'
import {beginAtHearthmere} from './src/town.js'
import {modes} from './src/participation.js'
import {seeded,clear,field} from './src/atlas.js'
import {beginVoyage, completeScene, goal} from './src/voyage.js'
import {answerOpening,playTip} from './src/hearth.js'
import {decision} from './src/decisions.js'
import {HARD,EASY,MEDIUM} from './src/difficulty.js'
import {callings} from './src/callings.js'
import {learn} from './src/skills.js'
const results={},failed=[]
const tick=(g,n)=>{for(let i=0;i<n;i++)if(!G.playStep(g,.025))break}
const reload=g=>G.resumeCampaign(JSON.parse(JSON.stringify(g)))
for(const k of callings)for(const mode of Object.keys(modes))for(const seed of [0,1,57,71,441,781,334442,1778,999999999]){
  Math.random=seeded(seed+79)
  let g=G.fresh(k,seed)
  assert(G.participate(g,mode,modes[mode].settings))
  g.difficulty=[EASY,MEDIUM,HARD][seed%3]
  g.speed=seed%2?3:.5
  assert(beginAtHearthmere(g,true))
  beginVoyage(g,true)
  if(!g.firstLight?.entry){failed.push([k,seed,mode]);continue}
  assert.equal(g.phase,'fight')
  assert(!g.homeId && !g.town && g.level===1 && !decision(g))
  assert(clear(field(g),g.hero,g.enemies[0]))
  assert.equal(g.voyage.seen,-1)
  assert.equal(g.enemies.length,1)
  assert.equal(g.slots.length,1)
  const before=g.hero.hp
  if(g.manual){
    tick(g,480)
    assert.equal(g.hero.hp,before)
    assert.equal(g.enemies[0].hp,g.enemies[0].max)
    assert(Math.hypot(g.enemies[0].x-g.hero.x,g.enemies[0].z-g.hero.z)>2)
    if(seed%2)assert(G.selectTarget(g,g.enemies[0].id))
    else assert.equal(G.castSkill(g,0),'')
  }
  const time=g.seconds
  const fights=new Set(),rests=new Set(),warnings=new Set()
  let firstLoot=false,learned=false
  for(let i=0;i<5200&&!g.town;i++){
    let d=decision(g)
    if(d==='roadGear'){
      assert(!firstLoot && g.kills===1 && !g.idle)
      const before=g.seconds
      tick(g,4)
      assert.equal(g.seconds,before)
      g=reload(g)
      assert.equal(decision(g),'roadGear')
      G.resumeRoad(g)
      firstLoot=true
    }else if(d==='level'){
      assert.equal(g.kills,3)
      g=reload(g)
      assert.equal(decision(g),'level')
      if(seed%2){assert(learn(g,1+seed%3,0));learned=true}
      G.continueReview(g)
    }
    const e=g.enemies[0],road=g.firstLight?.entry
    if(e){
      if(!fights.has(road.index)){
        fights.add(road.index)
        if(g.manual&&road.index>0){
          tick(g,40)
          assert.equal(e.hp,e.max)
          if(seed%2)G.selectTarget(g,e.id)
          else assert.equal(G.castSkill(g,0),'')
        }
        if(g.manual&&learned&&road.index===3)G.castSkill(g,1)
      }
      if(e.wind&&!warnings.has(road.index)){
        warnings.add(road.index)
        g=reload(g)
        if(g.manual&&seed%2)G.roadStep(g)
      }
    }else if(g.phase==='walk'&&!rests.has(g.kills)){
      rests.add(g.kills)
      g=reload(g)
      assert.equal(g.kills,rests.size)
    }
    tick(g,1)
  }
  if(!g.town||g.kills!==4){failed.push([k,mode,seed,g.phase,g.hero.hp,g.hero.x,g.hero.z,g.enemies[0]?.hp,g.firstLight?.entry?.index,decision(g)]);continue}
  assert.deepEqual([...fights],[0,1,2,3])
  assert.equal(rests.size,4)
  assert(warnings.has(1))
  assert.equal(firstLoot,!g.idle)
  assert(g.town.foot && g.town.prologue==='gate' && !g.firstLight.entry && g.firstLight.introduced)
  assert(g.homeId && g.level===2 && g.hero.hp>0)
  assert.equal(g.voyage.seen,-1)
  if(!g.idle)assert.equal(g.bag.filter(it=>it.origin==='First find').length,1)
  const r=results[mode]??={n:0,min:99,max:0}
  r.n++;r.min=Math.min(r.min,g.seconds-time);r.max=Math.max(r.max,g.seconds-time)
  completeScene(g,0,0)
  g=reload(g)
  for(let i=0;i<2400&&g.town&&!decision(g);i++)tick(g,1)
  if(!g.idle){
    assert.equal(decision(g),'hearth')
    assert(answerOpening(g,seed%3))
    for(let i=0;i<2400&&g.town;i++)tick(g,1)
    assert.notEqual(playTip(g)?.[0],'signet')
  }
  assert(!g.town && g.firstLight.departed && g.voyage.seen===0)
  assert.equal(g.manual,mode==='active')
}
console.log(results,failed.slice(0,12))
assert.equal(failed.length,0)
const old=G.fresh('ranger',71)
beginAtHearthmere(old,true)
delete old.firstLight.entry.stops
delete old.firstLight.entry.index
const legacy=reload(old)
for(let i=0;i<2400&&!legacy.town;i++)tick(legacy,1)
assert(legacy.town && legacy.kills===1)
const existing=G.fresh('vanguard',71)
assert(beginAtHearthmere(existing))
beginVoyage(existing,true)
assert.equal(reload(existing).town.prologue,'gate')
assert(!reload(existing).firstLight.entry)
console.log('PASS legacy start and saved opening, live fights, safe manual wait, mid-fight and post-loot reloads, all dialogue choices, idle departure')

