import * as G from './src/game.js'
import {tune,suggestedTier} from './src/frontier.js'
import {seeded} from './src/atlas.js'
import assert from 'node:assert/strict'
const g=G.fresh('ranger',441)
g.level=35;G.recalc(g)
const {hp,atk}=g.stats
assert(G.changeDifficulty(g,3))
assert.equal(g.stats.atk,atk+Math.floor(atk*.3))
assert.equal(g.stats.hp,hp+Math.floor(hp*.3))
G.changeDifficulty(g,0)
g.gear[0].stats.crit=145;G.recalc(g)
assert(g.stats.crit===95&&g.stats.ferocity>=50)
g.seconds=2000;g.kills=100;assert(!suggestedTier(g))
g.safeCombat=180;assert(suggestedTier(g))
for(const mask of [1,2,4,3,5,6,7]){
 g.ascension=mask;assert(!G.changeDifficulty(g,1));assert(!suggestedTier(g))
 const e={hp:100,max:100,dmg:100}
 tune(g,e);const count=mask.toString(2).replaceAll('0','').length
 assert.equal(e.max,[100,116,146,189][count]);const prev=e.dmg;tune(g,e);assert.equal(prev,e.dmg)
}
for(const ascension of [0,1,3,7]){
 Math.random=seeded(451)
 const u=G.fresh('ranger',451);u.difficulty=ascension?0:1;u.ascension=ascension
 G.setIdle(u,true);u.cycle=1;u.level=5;G.recalc(u);G.start(u,7)
 for(let i=0;i<22000&&!u.downs;i++)G.playStep(u,.025)
 console.log('Unprepared Idle',ascension,u.downs,u.phase,u.level,u.kills)
}

