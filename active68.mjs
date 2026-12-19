import * as G from './src/game.js'
import * as T from './src/town.js'
import {modes} from './src/participation.js'
import {beginVoyage} from './src/voyage.js'
import {decision} from './src/decisions.js'
export function start(seed=441,home=true,mode='active'){
 const g=G.fresh('vanguard',seed)
 G.participate(g,mode,modes[mode].settings)
 if(home)T.beginAtHearthmere(g)
 beginVoyage(g,home)
 g.voyage.seen=0
 return g
}
import assert from 'node:assert/strict'
import {learn} from './src/skills.js'
import {seeded} from './src/atlas.js'
import {order} from './src/scout.js'
export function desk(seed=441) {
 const g=start(seed)
 for(let i=0;i<600 && !decision(g);i++)G.playStep(g,.025)
 assert.equal(decision(g),'hearth')
 // A later, ordinary interaction at the same counter.
 g.firstLight.departed=true;delete g.town.prologue
 g.activeTourSeen=true
 return g
}
export function fight(kind='vanguard'){
 const g=G.fresh(kind,441)
 G.participate(g,'active',modes.active.settings)
 g.activeTourSeen=true
 g.points=5;for(const i of [1,2,3])assert(learn(g,i,0))
 const make=(id,x,z)=>({...g.wild[0],id:++g.seq,pack:id,x:g.hero.x+x,z:g.hero.z+z,hp:5000,max:5000,speed:0,dmg:0,special:999,cd:999,boss:true})
 g.wild=[make(80,1.65,0),make(81,0,1.6)]
 return g
}
if(process.argv[1]?.endsWith('active68.mjs')){
 Math.random=seeded(680)
 const tick=(g,n)=>{for(let i=0;i<n;i++)G.playStep(g,.025)}
 for(const redirect of ['none','model','ground']){
  const g=start()
  tick(g,80)
  if(redirect==='model')T.walkTown(g,'localJob')
  if(redirect==='ground'){T.orderStreet(g,T.place(g,'localJob'));T.walkTown(g,'localJob')}
  tick(g,580)
  assert.equal(decision(g),'hearth',redirect)
  assert(!g.town?.open)
 }
 console.log('PASS default, model and manual detour show the opening decision')
 let g=desk()
 const pos=[g.hero.x,g.hero.z]
 assert(G.acceptJob(g,0));assert(!G.acceptJob(g,0))
 assert.equal(T.local(g).jobs[0],'accepted')
 g=G.resumeCampaign(JSON.parse(JSON.stringify(g)))
 tick(g,900)
 assert.deepEqual(pos,[g.hero.x,g.hero.z]);assert(!g.outing && g.town.depart==null)
 assert(G.startJob(g,0))
 for(let i=0;i<1000&&!g.outing;i++)G.playStep(g,.025)
 assert.equal(g.outing.index,0)
 console.log('PASS acceptance, reload, staying in town and explicit departure')
 for(const kind of ['vanguard','reaver','ranger','arcanist']){
  const g=fight(kind),[a,b]=g.wild
  tick(g,25);assert(g.swings>0 && G.target(g)===b)
  G.selectTarget(g,b.id);tick(g,160)
  assert(g.swings>=2,kind)
  assert(b.hp<b.max && b.hp<a.hp && G.target(g)===b,kind) // Cleave may also damage the other foe.
  assert(g.cds.slice(1).every(n=>n===0))
  const before=a.hp;G.selectTarget(g,a.id);tick(g,65);assert(a.hp<before)
  a.hp=0;tick(g,30)
  const hits=g.swings
  tick(g,130)
  assert(g.swings>hits);assert(G.target(g)===b)
  assert(g.manual && !g.hero.motion)
  console.log('PASS',kind,'repeat, target switch, skill isolation and retarget')
 }
 const distant=fight(),e=distant.wild[0]
 e.x=distant.hero.x+7
 const origin=distant.hero.x
 G.selectTarget(distant,e.id);tick(distant,60)
 assert.equal(distant.swings,0)
 assert.equal(distant.hero.x,origin)
 assert(order(distant,{x:origin-3,z:distant.hero.z}))
 tick(distant,60)
 assert(distant.hero.x<origin)
 console.log('PASS out-of-range selection never chases or overrides movement')
}