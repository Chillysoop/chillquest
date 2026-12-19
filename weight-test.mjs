import assert from 'node:assert/strict'
import * as G from './src/game.js'
import { seeded, gap } from './src/atlas.js'
import { callings } from './src/callings.js'
import { saveSet, restoreSet, ordinary } from './src/loadouts.js'
import { actions, startMove, advanceMotion, displaceHero, startForce } from './src/mobility.js'
import { fightingWeight, impulseDistance, itemWeight, naturalWeight, actionDetails } from './src/weight.js'
import { pitTarget } from './src/terrain.js'
import { packCampaign, unpackCampaign } from './src/backup.js'
import { equipmentKey } from './src/pressure.js'

Math.random=seeded(441)
const reload=g=>unpackCampaign(packCampaign(g))
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' differs from '+b)
function forge(g){
  g.phase='stop'
  g.site='forge'
  g.hero.x=g.trail
}
for (const kind of callings) {
  const g=G.fresh(kind,441)
  const profile=()=>fightingWeight(g.gear)
  assert.equal(profile().label,'Medium')
  assert.equal(profile().load,6)
  const [main,chest,ring,boots]=g.gear
  assert.deepEqual([main,chest,ring,boots].map(itemWeight),[2,2,0,2])
  const base=equipmentKey(g)
  for (let slot of [0,1,3]) {
    const seen = new Set()
    for(let i=0;i<64;i++){
      const it=G.item(g,slot,2)
      const n=itemWeight(it)
      seen.add(n)
      G.strengthen(it)
      assert.equal(itemWeight(it),n)
    }
    assert.deepEqual([...seen].sort(),[1,2,3])
  }
  assert(!G.fitArmor(g,1,3))
  forge(g)
  for(const slot of [0,2,4,11,-1]) assert(!G.fitArmor(g,slot,1))
  for(const fit of [-1,0,2,4,NaN,Infinity]) assert(!G.fitArmor(g,1,fit))
  boots.locked=true
  assert(!G.fitArmor(g,3,1))
  delete boots.locked
  const stash=JSON.stringify([g.gold,g.gems,g.stats,chest.stats,boots.stats,g.bag,g.ore])
  assert(G.fitArmor(g,1,3))
  assert.equal(profile().label,'Heavy')
  assert.notEqual(equipmentKey(g),base)
  assert.equal(itemWeight(reload(g).gear[1]),3)
  assert(G.fitArmor(g,1,2))
  assert.equal(equipmentKey(g),base)
  assert(!('fittedWeight' in chest))
  assert(G.fitArmor(g,3,1))
  assert.equal(profile().label,'Light')
  assert.equal(JSON.stringify([g.gold,g.gems,g.stats,chest.stats,boots.stats,g.bag,g.ore]),stash)
  assert(G.fitArmor(g,3,2))
  assert.equal(profile().load,6)
  const spare=G.item(g,3,1)
  const rolled=naturalWeight(spare)
  g.gear[3]=spare
  assert(G.fitArmor(g,3,rolled===1?3:1))
  assert(!ordinary(spare))
  assert(G.fitArmor(g,3,rolled))
  assert(!('fittedWeight' in spare))
}
console.log('PASS all four classes, generated drops, forge, locks, no stat or gold change, natural fit and backup')

function encounter(fit=2) {
  const g=G.fresh('vanguard',441)
  g.level=4
  g.points=3
  G.setManual(g,true)
  g.gear[1].fittedWeight=fit
  g.phase='fight'
  g.enemies=[{...g.wild[0],kind:'bone',size:1,x:2,z:0,cd:99,special:99,speed:0}]
  g.wild=[]
  Object.assign(g.hero,{x:0,z:0})
  return g
}
const measurements=[]
for (let fit=1;fit<=3;fit++) {
  let g=encounter(fit)
  const profile=fightingWeight(g.gear)
  const foe=g.enemies[0]
  const h=g.hero
  assert(startForce(g,foe,'push'))
  const travel=gap(foe.motion,foe)
  near(travel,3.6*profile.push)
  assert(displaceHero(g,foe,{move:'push'}))
  const recoil=gap(h,h.motion)
  near(recoil,3.55*profile.knock)
  assert(!displaceHero(g,foe,{move:'push'}))
  const pull=impulseDistance(g,h,foe,true,5.8)
  assert(pull <= gap(foe,h)-1.3)
  if(fit===3) near(pull,0.7*0.65)
  const cd=[]
  for(const key of ['dash','blink']){
    g=encounter(fit)
    g.enemies[0].z=0.33
    assert(startMove(g,{x:6,z:0},key))
    const full=g.hero.stepCD
    cd.push(full)
    near(full,actionDetails(profile,key,actions[key]).cd)
    near(g.hero.motion.x,actions[key].range)
    advanceMotion(g,g.hero,0.025)
    g=reload(g)
    // Swapping gear while a skill is in flight can't shorten its cooldown
    // or change whether this hit displaces a target.
    g.gear[1].fittedWeight=fit===3?1:3
    advanceMotion(g,g.hero,0.3)
    near(g.hero.stepCD,full-0.325)
    near(g.hero.x,actions[key].range)
    if(key==='dash'&&fit===3){
      assert(g.enemies[0].motion.carry)
      advanceMotion(g,g.enemies[0],0.2)
      assert(g.enemies[0].z>0.9)
    }else assert(!g.enemies[0].motion)
  }
  measurements.push({label:profile.label,push:travel,received:recoil,dash:cd[0],blink:cd[1]})
}
for (const flag of ['wind','elite','braced','boss','rooted','chillGate']){
  const g=encounter(3)
  g.enemies[0][flag]=flag==='wind'?{t:1}:1
  assert(startMove(g,{x:5,z:0},'dash'))
  advanceMotion(g,g.hero,0.32)
  assert(!g.enemies[0].motion)
  assert(g.enemies[0][flag])
}
for(let i=1;i<3;i++){
  const a=measurements[i-1],b=measurements[i]
  assert(a.push<b.push&&a.received>b.received&&a.dash<b.dash&&a.blink<b.blink)
}
console.table(measurements)
{
  const g=encounter(3)
  const [e]=g.enemies
  g.deep={surfaces:[{t:1,x:6.68,z:0,r:0.25}]}
  assert.equal(pitTarget(g,g.enemies,false),e)
  g.gear[1].fittedWeight=1
  assert(!pitTarget(g,g.enemies,false))
  g.deep.surfaces[0].x=5.06
  assert.equal(pitTarget(g,g.enemies,false),e)
  assert(!pitTarget(g,g.enemies,false,(_,u,end)=>({...end,x:4.1})))
}
{
  const g=encounter(1)
  g.enemies=[]
  g.phase='walk'
  g.bag.unshift({...G.item(g,1,1),fittedWeight:3})
  assert(saveSet(g,0))
  assert(G.equipFromPack(g,0))
  assert.equal(fightingWeight(g.gear).label,'Heavy')
  assert(saveSet(g,1))
  restoreSet(g,0)
  assert.equal(fightingWeight(g.gear).label,'Light')
  restoreSet(g,1)
  assert.equal(fightingWeight(g.gear).label,'Heavy')
}
{
  let g=encounter(1)
  g.enemies=[]
  g.phase='win'
  G.advance(g)
  assert(G.recruit(g,'arcanist'))
  for(const [i,actor] of G.party(g).entries()){
    Object.assign(actor.hero,{x:0,z:0,braced:0})
    actor.gear[0].weapon=i?'focus':'blade'
    actor.gear[1].fittedWeight=i?3:1
    actor.gear[3].fittedWeight=2
    const caster={x:-2,z:0}
    assert(displaceHero(actor,caster,{from:caster}))
    near(gap(actor.hero,actor.hero.motion),2.35*(i?0.65:1.25))
  }
  assert(G.swapLead(g))
  g=reload(g)
  for (const actor of G.party(g)) advanceMotion(actor,actor.hero,0.4)
  near(g.hero.x,2.35*0.65)
  near(g.partner.hero.x,2.35*1.25)
}
console.log('PASS armor changes at takeoff, dash immunities, terrain prediction, loadout swaps, two independent heroes and mid-shove reload')

