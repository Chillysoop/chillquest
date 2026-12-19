import assert from 'node:assert/strict'
import * as G from './src/game.js'
import {fight} from './active68.mjs'
import {modes} from './src/participation.js'
import {startAway,advanceAway} from './src/away.js'
import {HARD,EASY,MEDIUM,ended} from './src/difficulty.js'
import {readSlot,writeSlot,erase,newest,catalog} from './src/library.js'
import {register,victory,guild,hardcoreUnlocked} from './src/chronicle.js'
import {packCampaign} from './src/backup.js'
import {requestTown} from './src/town.js'
import {seeded} from './src/atlas.js'
export function lethal(mode='active',hc=true){
 const g=fight()
 G.participate(g,mode,modes[mode].settings)
 Object.assign(g,{difficulty:HARD,hardcore:hc,kit:0,threshold:0,runId:'test',sound:false,musicLevel:0,voiceLevel:0})
 for(const e of g.wild)Object.assign(e,{dmg:5000,cd:0,interval:.4,range:9,speed:5})
 return g
}
if(process.argv[1]?.endsWith('hardcore75.mjs')){
 Math.random=seeded(75)
 const data=new Map()
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
 const win=(id,difficulty=HARD)=>Object.assign(G.fresh('vanguard',441),{difficulty,runId:id,cycle:1,phase:'win'})
 for(const d of [EASY,MEDIUM]){
   const g=win('lower'+d,d)
   assert(register(g))
   assert(!hardcoreUnlocked())
 }
 const mixed=win('mixed')
 mixed.phase='walk'
 assert(G.changeDifficulty(mixed,MEDIUM))
 assert(G.changeDifficulty(mixed,HARD))
 mixed.phase='win'
 assert(register(mixed))
 assert(!hardcoreUnlocked())
 const post=win('post',MEDIUM)
 post.postgame=victory(post)
 post.phase='walk'
 assert(G.changeDifficulty(post,HARD))
 assert(register(G.resumeCampaign(JSON.parse(JSON.stringify(post)))))
 assert(!hardcoreUnlocked())
 const hard=win('real')
 hard.cycle=0
 assert(!register(hard))
 assert(!hardcoreUnlocked())
 hard.cycle=1
 assert(register(hard))
 assert(hardcoreUnlocked())
 assert(writeSlot(1,hard,true))
 erase(1)
 assert(hardcoreUnlocked())
 const old=victory(hard);delete old.hardClear
 data.set('chillquest.heroes.v1',JSON.stringify([old]))
 assert(!hardcoreUnlocked())
 assert(register(hard))
 assert(hardcoreUnlocked())
 assert.equal(guild().length,1)
 console.log('PASS full campaign only, uninterrupted Hard, legacy record, postgame restriction and persistence')
 const run=g=>{for(let i=0;i<160 && g.phase!=='dead';i++)G.playStep(g,.025);assert.equal(g.phase,'dead')}
 for(const mode of Object.keys(modes)){
  const g=lethal(mode)
  assert(writeSlot(1,g,true))
  assert(readSlot(1).data.hardcore)
  assert(!G.changeDifficulty(g,EASY))
  assert(!packCampaign(g))
  run(g)
  assert(ended(g))
  assert.equal(g.downs,1)
  assert(!G.adventuring(g))
  assert(writeSlot(1,g))
  assert(!newest(catalog()))
  const r=readSlot(1).data
  assert(ended(r))
  assert(!G.retry(r))
  assert(!requestTown(r))
  assert(!G.participate(r,'idle',modes.idle.settings))
  assert(!G.playStep(r,.025))
  G.step(r,10)
  assert(ended(r))
  assert(!startAway(r,100000))
  erase(1)
  const normal=lethal(mode,false)
  run(normal);G.retry(normal);assert.notEqual(normal.phase,'dead')
 }
 console.log('PASS lethal combat, save/reload, retrial and menu isolation in all play styles, ordinary Hard retry')
 const away=lethal('idle')
 assert(startAway(away,1800000))
 assert(!advanceAway(away,G.playStep))
 assert(ended(away)&&!away.awayReview)
 const party=lethal()
 party.cycle=1
 assert.equal(G.party(party).length,1)
 run(party)
 assert(ended(party))
 const won=win('winner')
 won.hardcore=true
 assert(register(won))
 const late=lethal()
 late.postgame=victory(won)
 late.runId=won.runId
 run(late)
 assert(register(late))
 assert(guild().find(x=>x.id==='winner').hardcore)
 console.log('PASS catch-up terminates, solo defeat, postgame victory retained')
 const quota=lethal()
 assert(writeSlot(1,quota,true))
 const cap=data.values().toArray().at(-1).length
 localStorage.setItem=(k,v)=>{if(v.length>cap)throw Error('quota');data.set(k,v)}
 run(quota)
 quota.extra='x'.repeat(cap)
 assert(writeSlot(1,quota))
 assert(ended(readSlot(1).data))
 console.log('PASS a full save store cannot leave a playable checkpoint after defeat')
}
