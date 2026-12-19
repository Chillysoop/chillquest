import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
let total=0,unusable=0
globalThis.observeSoloDrop=(g,it)=>{total++;if(it.requires&&it.requires!==g.archetype)unusable++}
registerHooks({load(url,c,next){
 const r=next(url,c)
 if(!url.endsWith('/src/game.js'))return r
 const source=String(r.source).replace('ledger.finds++','ledger.finds++;globalThis.observeSoloDrop(g,it)')
 assert(source.includes('globalThis.observeSoloDrop'))
 return {...r,source}
}})
const G=await import('./src/game.js')
const {seeded}=await import('./src/atlas.js')
const {callings}=await import('./src/callings.js')
const {beginAtHearthmere}=await import('./src/town.js')
const {beginVoyage,completeScene,act}=await import('./src/voyage.js')
const {modes}=await import('./src/participation.js')
for(const seed of [441,71])for(const kind of callings){
 Math.random=seeded(seed)
 const g=G.fresh(kind,seed)
 G.participate(g,'idle',modes.idle.settings);beginAtHearthmere(g);beginVoyage(g,true)
 const start=total,off=unusable
 for(let step=0;step<72000&&g.phase!=='win';step++){
   if(g.voyage.seen<act(g))completeScene(g,g.voyage.seen+1,0)
   G.playStep(g,.025)
 }
 assert(total>start)
 assert(!g.partner)
 console.log(kind,seed,g.phase,Math.round(g.seconds),'seconds',g.kills,'kills',total-start,'found',unusable-off,'off class')
}
console.log('TOTAL',total,'not wearable',unusable)
