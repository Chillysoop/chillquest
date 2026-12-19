import assert from 'node:assert/strict'
import * as G from './src/game.js'
import {seeded} from './src/atlas.js'
import {dress, blank} from './src/equipment.js'
import {stamp, destination, gain} from './src/loot.js'
import {shortlist, changes, changesPlay} from './src/gear-picks.js'
import {openTray, commitTray} from './src/trade.js'
Math.random = seeded(78)
const g = G.fresh('vanguard',441)
Object.assign(g,{level:17,cycle:1,phase:'walk',wild:[],bag:[],overflow:[]})
const make=(i,q=1,t=3)=>G.item(g,i,q,t)
for(const k of [5,6,7])g.gear[k]=dress(make(k),'cinder')
const last=dress(make(8),'cinder')
g.gear[8]=make(8,4,30)
g.gear[8].stats={atk:90,def:50}
g.gear[3]=stamp(make(3,4),'ferry')
assert.deepEqual(changes(g,last,8).filter(v=>v.key).map(row=>[row.key,row.up]),[['set:cinder4',true]])
const same=stamp(make(3,4),'ferry')
assert(!changes(g,same,3).some(v=>v.key==='power:ferry'))
assert(changes(g,make(3),3).some(v=>v.key==='power:ferry'&&!v.up))
g.gear[8]=last
assert(changes(g,make(8),8).some(v=>!v.up&&v.key==='set:cinder4'))
g.gear[8]={...make(8,4,30),stats:{atk:90,def:50}}
const ring=make(2,3,12)
g.gear[2]=Object.assign(make(2),{locked:true,stone:0})
g.gear[10]=blank(10)
ring.stone=1
g.bag=[last,ring, Object.assign(make(1,4,30),{locked:true})]
g.overflow=[Object.assign(make(12,4,20),{requires:'ranger'})]
G.recalc(g)
const snapshot=JSON.stringify(g)
const rows=shortlist(g)
assert.equal(JSON.stringify(g),snapshot)
assert(rows.find(r=>!r.ally&&r.it===last&&!r.best&&r.options[0].key==='set:cinder4'))
assert(rows.some(r=>r.it===ring&&r.slot===10&&r.options.some(v=>v.key==='pair:0')))
assert(!rows.some(r=>r.ally||r.it.requires==='ranger'))
assert(!rows.some(r=>r.it.locked||r.who.gear[r.slot].locked))
g.gear[10]=dress(make(10),'sky')
g.gear[2]=dress(make(2),'sky')
assert(!changes(g,ring,10).some(v=>v.key==='set:sky2'))
g.weaponArt=true
g.gear[0].weapon='blade'
assert(changesPlay(g,{...make(0),weapon:'maul'}))
g.bag=Array.from({length:80},(_,i)=>make(i%15,i%4,1+i%20))
const t=performance.now()
const list=shortlist(g)
const duration=performance.now()-t
for(const who of G.party(g)){
  const picks=list.filter(r=>r.best&&!!r.ally===(who!==g))
  for(const it of g.bag){
    const n=gain(who,it)
    if(n>.001)assert(picks.some(r=>r.slot===destination(who,it)&&r.report.delta>=n-.0001))
  }
}
console.log('PASS solo shortlist, ring choices, set and socket thresholds, unchanged state, techniques, held and locked items', list.length,'rows in',duration.toFixed(1),'ms')
const m=G.fresh('vanguard',71)
Object.assign(m,{phase:'stop',site:'shop',bag:[],overflow:[]})
m.gear[3]={...G.item(m,3,4,25),stats:{atk:200,def:100}}
m.bag=Array.from({length:20},()=>G.item(m,3,1,2))
G.recalc(m)
const tray=openTray(m)
assert(tray.rows.length>1)
const saved=tray.rows[0].kept
m.bag.splice(m.bag.indexOf(saved),1)
const before=JSON.stringify(m)
assert(!commitTray(m,tray))
assert.equal(JSON.stringify(m),before)
console.log('PASS changed spare invalidates sale without consuming any items')

