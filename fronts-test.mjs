import assert from 'node:assert/strict'
import * as G from './src/game.js'
import {saveSet,restoreSet} from './src/loadouts.js'
import {bindFind,grow,matchHit,links,counter} from './src/heirlooms.js'
import {outposts,discover,front} from './src/outposts.js'
import {memory,surface,seeded,gap,clear} from './src/atlas.js'
import * as T from './src/town.js'
import {decision} from './src/decisions.js'
import {modes} from './src/participation.js'
import {placePin} from './src/scout.js'
import {stacks} from './src/runes.js'
Math.random=seeded(71)
const reload=g=>G.resumeCampaign(JSON.parse(JSON.stringify(g)))
{
 let g=G.fresh('ranger',71)
 const i=g.tactic
 g.plans[i].priority='healer'
 saveSet(g,0)
 g.plans[i].priority='stance'
 assert(restoreSet(g,0))
 assert.equal(g.plans[i].priority,'healer')
 assert(bindFind(g.gear[0],{kind:'wisp'},0))
 for(let j=0;j<6;j++)grow(g,{kind:'wisp'},()=>{})
 g=reload(g)
 assert.equal(g.gear[0].legacy.count,18)
 g.gear=Array.from({length:8},(_,stone)=>({stone}))
 assert.equal(links(g.gear),15)
 const e={hp:90,mods:{shell:true}}
 for(let j=0;j<4;j++)matchHit(g,e,0,false,[],()=>{},()=>{})
 assert(stacks(e,'venom'))
 matchHit(g,e,0,true,[],()=>{},()=>{})
 assert(e.chill)
 assert(counter(g,e,0,'fire',false)<1)
 assert(counter(g,e,2,'fire',false)>1)
 console.log('PASS equipment growth, socket pairs, elite counters, saved tactics')
}
{
 let g=G.fresh('vanguard',71)
 G.participate(g,'chill',modes.chill.settings)
 g.homeId='hearthmere'
 Object.assign(g.settlements.hearthmere,{visits:1,unlocked:true})
 g.bankRule=2
 g.bag=Array.from({length:72},()=>G.item(g,1,0,1))
 g.gear[1]=G.item(g,1,4,20)
 g.bag[0].locked=true
 const id=g.bag[0].id
 assert(T.storageList(g).length)
 g.wild=[]
 G.step(g,.025)
 assert(g.town?.bankRun)
 for(let i=0;g.town&&i<5000;i++){
    if(i===15)g=reload(g)
    assert(G.playStep(g,.025),'unwanted stop '+decision(g))
 }
 assert(!g.town&&g.storage.length>0&&g.bag.some(it=>it.id===id))
 console.log('PASS saved stash trip',g.storage.length)
}
for(const seed of [441,71,32,99,4001]){
 for(const second of [false,true]){
  const root=G.fresh('ranger',seed)
  if(second){root.phase='win';G.advance(root)}
  const map=surface(root)
  const sites=[...outposts(map).values()]
  assert.equal(sites.length,3)
  for(const site of sites){
    for(const p of site.points)assert(map.free(p.x,p.z))
    assert(site.homes.every(q=>clear(map,site,q.door)))
    assert(site.homes.slice(0,2).every(h=>clear(map,h.door,h.resident)&&gap(h.resident,h.door)>1))
    assert(site.points.slice(4).every(p=>gap(p,site)>12))
    if(seed!==441)continue
    let g=reload(root)
    G.start(g,site.area)
    G.participate(g,'chill',modes.chill.settings)
    Object.assign(g.hero,{x:site.x,z:site.z})
    g.wild=[];g.enemies=[];g.kit=0
    if(process.argv.includes('--regional')){
      g.level=2+site.area*2+g.cycle*13
      g.points=g.level-1
      g.gear=g.gear.map((_,i)=>G.item(g,i,2,G.gearTier(g,g.area)))
      G.setIdle(g,true)
      G.setIdle(g,false)
      g.baseQuests=true
      g.kit=3
    }else g.gear[0].stats={atk:600,hp:6000,def:180}
    G.recalc(g)
    g.hero.hp=g.hero.max
    g.explore.goal=null
    g.explore.path=[]
    g.phase='walk'
    let offers=0
    for(let k=0;k<10000;k++){
      const v=memory(g).outpost
      const q=decision(g)
      if(q==='offer'&&g.site==='village'){
        if(g.parley==='vote'){
          assert.equal(offers,3)
          G.decide(g,true,'trade')
          g=reload(g)
          assert.equal(g.roads[v.id].path,'trade')
          continue
        }
        assert.equal(v.stage,offers++)
        assert(gap(g.hero,v.points[0])<.8)
        G.decide(g,true)
        g=reload(g)
      }else if(q==='stop'&&g.marketVillage!=null){
        assert.equal(v.stage,3)
        assert(gap(g.hero,v.points[1])<.6)
        assert(v.water)
        assert.equal(g.shop[1].discount,30)
        g.gold=10000
        assert(G.buy(g,1))
        g=reload(g)
        G.leave(g)
        assert.equal(memory(g).outpost.goods[1],null)
        break
      }else if(q==='offer')G.decide(g,false)
      else if(q==='door')G.door(g,false)
      else if(q==='stop')G.leave(g)
      else if(q)G.continueReview(g)
      else G.playStep(g,.025)
      assert(g.phase!=='dead'&&q!=='regroup',site.name+' fell back at '+v?.stage)
      if(k%500===499&&process.env.TRACE)console.log(k,g.phase,g.area,g.site,g.explore.goal?.kind,g.explore.goal?.label,g.hero.x,g.hero.z,v?.tour,v?.stage,v?.returning,g.log[0].msg)
    }
    assert.equal(offers,3,site.name+' '+JSON.stringify(memory(g).outpost)?.slice(0,410))
    assert.equal(memory(g).outpost.goods[1],null)
    console.log('PASS',site.name,'three jobs, hand-ins, saved shop sale')
  }
 }
}
console.log('PASS 30 settlement plans')

