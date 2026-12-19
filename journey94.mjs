import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as G from './src/game.js'
import * as T from './src/town.js'
import {currentChapter,progressRows,connections,visiting,itinerary} from './src/campaign.js'
import {register,guild,complete} from './src/chronicle.js'
import {seeded,site} from './src/atlas.js'
import {writeSlot,readSlot,storageKey} from './src/library.js'
import {packCampaign,unpackCampaign} from './src/backup.js'
import {goal,mainStop} from './src/voyage.js'
Math.random=seeded(94)
const store=new Map()
globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}
function round(g){
 assert(writeSlot(1,g))
 const result=readSlot(1).data
 assert(result)
 const copy=unpackCampaign(packCampaign(g))
 assert(copy)
 assert.deepEqual(JSON.parse(JSON.stringify(copy.journey)),JSON.parse(JSON.stringify(result.journey)))
 return result
}
function waypoint(g){
 if(g.idle)G.setIdle(g,false)
 if(!g.town)assert(T.requestTown(g))
 assert(T.walkTown(g,'waypoint'))
 for(let i=0;i<2500 && !g.town.open;i++)T.stepTown(g,.025)
 assert.equal(g.town.at,'waypoint')
 g.town.open=null
 assert(G.canCross(g))
}
const g=G.fresh('ranger',459)
assert(!connections(g).length)
assert.equal(G.crossChapter(g,1),false)
assert.equal(itinerary([{id:'I',chapters:[{number:'I'}]},{id:'II',chapters:[{number:'I'}]}])[1].label,'Act II · Chapter I')
function test(g){
 const orig=JSON.stringify(g.town.returnPoint)
 const old={gold:g.gold,level:g.level,points:g.points,kit:g.kit,gear:JSON.stringify(g.gear),hp:g.hero.hp}
 const town=T.home(g).id, id=g.runId
 const closed=g.journey.worlds.valley
 const prev=closed.ports[closed.home]
 const visitTown=closed.home
 const prior=JSON.stringify(g.atlas)
 assert.equal(progressRows(g).length,2)
 assert.equal(G.crossChapter(g,76),false)
 for(const k of ['contract','deep','outing','trip','castle']){
  const oldValue=g[k];g[k]={}
  assert.equal(G.crossChapter(g,0),false)
  g[k]=oldValue
 }
 assert(G.crossChapter(g,0))
 assert(visiting(g))
 assert(!mainStop(g))
 assert.match(goal(g),/Revisiting/)
 assert.equal(G.gearTier(g,0),1)
 assert(!complete({...g,phase:'win'}))
 assert.equal(G.advance({...g,phase:'win'}),false)
 assert.equal(T.home(g).id,visitTown)
 assert.equal(g.settlements[visitTown].jobs[0],prev.jobs[0])
 g.settlements[visitTown].standing=73
 g.settlements[visitTown].jobs[0]='accepted'
 g.atlas[g.area].claimed.cache1=true
 const area=g.area
 const known=g.atlas[g.area].fog.length
 assert(!g.town.auto)
 g=round(g)
 assert(visiting(g))
 assert(G.crossChapter(g,1))
 assert(!visiting(g))
 assert.equal(g.settlements[visitTown].standing,73)
 assert.deepEqual(JSON.parse(JSON.stringify(g.atlas)),JSON.parse(prior))
 assert.equal(T.home(g).id,town)
 assert.equal(JSON.stringify(g.town.returnPoint),orig)
 assert.equal(g.runId,id)
 assert.deepEqual({gold:g.gold,level:g.level,points:g.points,kit:g.kit,gear:JSON.stringify(g.gear),hp:g.hero.hp},old)
 g=round(g)
 assert(G.crossChapter(g,0))
 assert.equal(g.settlements[visitTown].jobs[0],'accepted')
 assert(g.atlas[area].claimed.cache1)
 assert.equal(g.atlas[area].fog.length,known)
 assert(G.leaveGate(g))
 for(let i=0;i<1800&&g.town;i++)G.step(g,.025)
 assert(!g.town&&g.phase==='walk')
 assert.equal(g.area,T.home(g).area)
 waypoint(g)
 assert(G.crossChapter(g,1))
 assert.equal(JSON.stringify(g.town.returnPoint),orig)
 return round(g)
}
Object.assign(g.settlements.hearthmere,{unlocked:true,visits:1})
g.settlements.hearthmere.favors={trail0:0,job0:0}
g.homeId='hearthmere';g.phase='win';g.quests[0]='done'
g.runId='test';g.settlements.hearthmere.jobs=['done','accepted']
g.atlas[0].claimed.cache2=true
G.advance(g)
assert.equal(g.cycle,1)
assert(!complete(g))
Object.assign(g.settlements.hearthmere,{unlocked:true,visits:1})
g.homeId='hearthmere'
waypoint(g)
const back=test(g)
assert(back.journey.worlds.valley.atlas[0].claimed.cache2)
assert(!back.postgame)
assert(G.crossChapter(back,0))
G.setIdle(back,true)
for(let i=0;i<4000 && visiting(back);i++)assert(G.playStep(back,.025))
assert(!visiting(back)&&back.idle)
console.log('PASS Idle automatic return from a town')
console.log('PASS chapter transition, travel guards, preserved map, shared hero, local quests, gate, portal, backup and return')
for(const kind of ['ranger','vanguard','arcanist','reaver']){
 const file='../tmp/sample94'+kind+'-end.json'
 if(!fs.existsSync(file))continue
 let run=G.resumeCampaign(JSON.parse(fs.readFileSync(file)))
 run.runId=kind
 assert(complete(run))
 assert(G.continueAdventure(run))
 const win=JSON.stringify(run.postgame)
 waypoint(run)
 run=test(run)
 assert.equal(JSON.stringify(run.postgame),win)
 assert(register(run))
 assert.equal(guild().filter(r=>r.id===kind).length,1)
 console.log(kind,'PASS postgame roundtrip',store.get(storageKey(1)).length*2)
}
