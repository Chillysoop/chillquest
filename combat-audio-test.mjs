import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createHash } from 'node:crypto'
import * as G from './src/game.js'
import { forms } from './src/callings.js'
import { schools } from './src/skills.js'
import { weapons } from './src/equipment.js'
import { startForce, startMove, actions } from './src/mobility.js'
import { takeActions, rotation } from './src/combat-audio.js'
import { seeded } from './src/atlas.js'

const keys = [...Object.keys(actions),...Object.keys(weapons)]
for(const archetype of Object.keys(forms)) schools({archetype}).slice(0,5).forEach((_,i)=>keys.push(archetype+'_'+i))
assert.equal(keys.length,37)
const files = keys.flatMap(key=>[0,1,2].map(i=>key+'_'+i+'.mp3'))
assert.deepEqual(files.sort(), fs.readdirSync('assets/combat').filter(f=>f.endsWith('.mp3')).sort())
const hashes = new Set(files.map(f=>createHash('sha256').update(fs.readFileSync('assets/combat/'+f)).digest('hex')))
assert.equal(hashes.size,111)
const take=rotation()
Math.random=()=>{throw Error('Rotation touched the game RNG')}
for (const key of keys) {
  let previous
  for(let i=0;i<200;i++) {
    const trio=new Set()
    for(let j=0;j<3;j++){
      const k=take(key)
      assert.notEqual(k,previous)
      previous=k
      trio.add(k)
    }
    assert.equal(trio.size,3)
  }
}
console.log('PASS 111 different takes, 37 independent rotations, no repeats across bag boundaries')
Math.random=seeded(441)
function fight(kind='vanguard',x=1.35) {
  const g=G.fresh(kind,441)
  const e=g.wild[0]
  Object.assign(e,{hp:5000,max:5000,x,z:0,originX:x,originZ:0,cd:50,speed:0,special:50})
  g.wild=[]
  g.enemies=[e]
  g.phase='fight'
  g.sound=true
  g.level=4
  g.manual=true
  g.stats.crit=0
  return g
}
for(const [kind,allowed] of Object.entries(forms)) {
  for(const weapon of allowed){
    const g=fight(kind)
    g.gear[0].weapon=weapon
    assert.equal(G.castSkill(g,0),'')
    assert.equal(takeActions(g),undefined)
    G.step(g,.025)
    const events=takeActions(g)
    assert.equal(events?.length,1,weapon)
    assert.equal(events[0].key,kind+'_0')
    assert.equal(events[0].weapon,weapon)
    assert(G.castSkill(g,0))
    assert.equal(takeActions(g),undefined)
    assert(!JSON.stringify(g).includes('"key":"'+kind+'_0"'))
  }
  for (let id=1;id<=7;id++){
    const g=fight(kind)
    g.slots=[0,id]
    g.build[id].known=true
    g.hero.hp=g.hero.max*.56
    g.enemies.push({...g.enemies[0],z:.4,id:80004})
    assert.equal(G.castSkill(g,1),'')
    G.step(g,.025)
    const batch=takeActions(g)
    if(id>=5){
      assert.equal(batch.length,1)
      assert(keys.includes(batch[0].key))
      assert(Object.hasOwn(weapons,batch[0].weapon))
      continue
    }
    assert.deepEqual(batch?.map(b=>b.key),[kind+'_'+id])
    assert.equal(batch[0].weapon,null)
  }
}
for(const k of Object.keys(actions)){
  const g=fight('vanguard',2.5)
  const activate=()=>['push','pull'].includes(k)?startForce(g,g.enemies[0],k):startMove(g,{x:3.5,z:0},k)
  assert(activate(),k)
  assert(!activate())
  assert.deepEqual(takeActions(g).map(b=>b.key),[k])
}
const muted=fight()
muted.manual=false
muted.sound=false
G.step(muted,.025)
assert.equal(takeActions(muted),undefined)
const duo=fight()
duo.manual=false
duo.level=1
G.step(duo,.025)
assert.deepEqual(takeActions(duo)?.map(e=>e.key),['vanguard_0'])
console.log('PASS all weapon attacks and class skills, cooldown rejection, area casts, movement, mute and solo automation')

