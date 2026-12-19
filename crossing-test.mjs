import assert from 'node:assert/strict'
import {formsOfEcho,masks,bonds,noteEncounter} from './src/crossing.js'
import {bosses} from './src/bosses.js'
import {castIndex} from './src/cast-index.js'
import {riverBook,marginNotes} from './src/river-book.js'
import {people} from './src/folk.js'
import {quests} from './src/quests.js'
import {trailStories} from './src/marches.js'
import {towns} from './src/settlements.js'
import {fresh,step} from './src/game.js'
import {tales} from './src/tales.js'
const g=fresh('ranger',104)
const book=g=>riverBook(g,()=> '')
const known=book(g)
assert(!known.includes('Queen of Silence'))
assert(!known.includes('Sprout slime'))
for(const spirit of Object.keys(bonds)){
  assert(book({...g,archetype:spirit}).includes(bonds[spirit][0]+' · '))
}
assert.deepEqual(Object.keys(bosses).sort(),Object.keys(masks).sort())
for(const person of [...quests,...trailStories,...Object.values(tales)]){
  assert(people[person.npc],person.npc)
  if(person.type==='rescue')assert(people[person.target],person.target)
}
for(const town of towns)for(const who of [...town.owners,town.keeper])assert(people[who],who)
for(const name of [...Object.keys(people),...Object.keys(formsOfEcho),...Object.keys(masks).map(n=>'chief-'+n)])assert(castIndex.ids.includes(name),name)
assert.equal(castIndex.ids.length,new Set(castIndex.ids).size)
const enemy=g.wild[0]
Object.assign(enemy,{x:g.hero.x+.8,z:g.hero.z,originX:g.hero.x+.8,originZ:g.hero.z})
g.wild=[enemy]
for(let i=0;i<150&&!g.riverBook;i++)step(g,.025)
assert(g.riverBook?.[enemy.kind])
g.enemies=[]
assert(book(JSON.parse(JSON.stringify(g))).includes(formsOfEcho[enemy.kind][0]))
const saved=JSON.stringify(g.riverBook)
noteEncounter(g,{kind:'stone',bossKey:'root'})
assert.equal(JSON.stringify(g.riverBook),saved)
for(const kind of Object.keys(formsOfEcho))noteEncounter(g,{kind})
assert.equal(Object.keys(g.riverBook).length,6)
assert(book(g).includes('The broken tokens · 6'))
g.quests[0]='done'
assert(marginNotes(g).some(([id])=>id==='Pip'))
g.voyage={signal:1,seen:1}
assert(book(g).includes('Three bells.'))
assert(!book(g).includes('Queen of Silence'))
g.voyage={signal:0,seen:2}
assert(book(g).includes('Three flashes.'))
assert(book(g).includes('Queen of Silence'))
g.taleEndings={1:{answer:0}}
assert(!book(g).includes('A little air'))
g.taleEndings[1].answer=1
assert(book(g).includes('A little air'))
console.log('PASS campaign encounters, save, story choices, four bonds, cast and 22 boss histories')

