import * as G from './src/game.js'
import assert from 'node:assert/strict'
import {seeded} from './src/atlas.js'
import {EASY,MEDIUM,HARD,playable,tiers} from './src/difficulty.js'
import {modes,choices} from './src/participation.js'
import {canTier,tune,suggestedTier} from './src/frontier.js'
import {prepare} from './src/pressure.js'
import {formation,guarded} from './src/wayside.js'
import {snapshot} from './src/save-size.js'
import {packCampaign,unpackCampaign} from './src/backup.js'
Math.random=seeded(74)
const restore=g=>G.resumeCampaign(JSON.parse(JSON.stringify(snapshot(g,1))))
assert.deepEqual(playable.map(i=>tiers[i][0]),['Easy','Medium','Hard'])
const base=G.fresh('ranger',441)
base.level=20
G.recalc(base)
const old=restore({...base,difficulty:2})
assert.equal(old.difficulty,HARD)
const oldFoe={hp:970,max:1940,dmg:158,worldTier:2}
tune(old,oldFoe)
assert.equal(oldFoe.max,1940)
assert.equal(oldFoe.hp,970)
assert(Math.abs(oldFoe.dmg-158)<.001)
const scout=[]
for(const mode of ['chill','active','idle']){
 const g=restore(base)
 assert(G.participate(g,mode,modes[mode].settings))
 const policy=choices(g)
 G.start(g,5)
 for(const id of [HARD,MEDIUM,EASY,MEDIUM,HARD]){
   assert(G.changeDifficulty(g,id))
   assert.equal(restore(g).difficulty,id)
   assert.equal(unpackCampaign(packCampaign(g)).difficulty,id)
   assert.deepEqual(choices(g),policy)
   const e=structuredClone(g.wild.find(e=>e.pack===120&&e.boss))
   prepare(g,e)
   const f=structuredClone(e);prepare(g,e);assert.deepEqual(e,f)
   if(id===HARD)scout.push([e.max,e.dmg,e.interval,e.chillGate])
   if(id===EASY)assert(!e.chillGate)
 }
 assert(!G.changeDifficulty(g,2))
 assert(!G.changeDifficulty(g,4))
 assert(!G.changeDifficulty(g,-1))
 for(const blocked of [{enemies:[{}]},{deep:{}},{contract:{}},{trip:{}},{outing:{}}])
   assert(!canTier({...g,...blocked},EASY))
 assert(!suggestedTier({...g,seconds:9999,kills:10,lastHealthLoss:0}))
}
assert(scout.every(x=>x[3]===5 && JSON.stringify(x)===JSON.stringify(scout[0])))
console.log('PASS presets, backups, old tier conversion, encounter restrictions and Hard enemy parity')
base.cycle=1
assert.equal(G.party(base).length,1)
const gear=JSON.stringify(G.party(base).map(u=>[u.gear,u.build,u.points]))
const maxes=G.party(base).map(u=>u.hero.max)
for(const u of G.party(base))u.hero.hp=Math.round(.44*u.hero.max)
for(let i=0;i<20;i++){
 assert(G.changeDifficulty(base,EASY))
 for(const [j,u] of G.party(base).entries())assert(u.hero.max>maxes[j])
 assert(G.changeDifficulty(base,MEDIUM))
}
assert.deepEqual(G.party(base).map(u=>u.hero.max),maxes)
for(const u of G.party(base))assert.equal(u.hero.hp,Math.round(.44*u.hero.max))
assert.equal(JSON.stringify(G.party(base).map(u=>[u.gear,u.build,u.points])),gear)
base.hero.hp=0
assert(G.changeDifficulty(base,EASY))
assert.equal(base.hero.hp,0)
const elite={elite:true}
assert(G.changeDifficulty(base,HARD))
formation(base,elite,[elite])
assert.equal(elite.guardStyle,'mirror')
assert.equal(guarded(base,elite,'fire'),1)
assert(guarded(base,elite,'fire')<1)
assert(guarded(base,elite,'frost')>1)
assert(G.changeDifficulty(base,MEDIUM))
formation(base,elite,[elite]);assert(!elite.guardStyle)
console.log('PASS solo health, no free revival, no spent points, guard counterplay and removal')
