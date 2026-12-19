import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as G from './src/game.js'
import {victory} from './src/chronicle.js'
import {seeded} from './src/atlas.js'
import {learn} from './src/skills.js'
import {packCampaign,unpackCampaign} from './src/backup.js'
import {snapshot} from './src/save-size.js'
import {readSlot,writeSlot,storageKey} from './src/library.js'
import {stamp} from './src/loot.js'
import {fight} from './active68.mjs'
Math.random=seeded(86)
const data=new Map()
globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}
assert.equal(G.recruit,undefined)
assert.equal(G.swapLead,undefined)
const json=v=>JSON.parse(JSON.stringify(v))
for(let i=0;i<3;i++){
 let original,backup
 if(process.argv.includes('--old')){
   original=JSON.parse(fs.readFileSync('../tmp/old86-'+i+'.json'))
   backup=fs.readFileSync('../tmp/backup86-'+i+'.json','utf8')
 }else{
   const g=G.fresh(['vanguard','reaver','ranger'][i],524+i)
   g.level=10;g.points=9;learn(g,7,0);g.phase='win';G.advance(g)
   const v=G.fresh('arcanist',56)
   for(const it of v.gear)if(!it.empty)it.id=++g.seq
   v.gear[0].locked=true
   g.partner={hero:v.hero,heroName:v.heroName,gear:v.gear,archetype:v.archetype,build:v.build,plans:v.plans,slots:v.slots}
   g.squad={active:1};g.link={foe:44};g.linkReady=7;g.replyWait=5
   original=json(snapshot(g,123))
   backup=packCampaign(g)
 }
 const previous=original.partner.gear.filter(it=>!it.empty)
 const guild=JSON.stringify([{heroes:[{heroName:original.heroName},{heroName:original.partner.heroName}]}])
 data.set('chillquest.heroes.v1',guild)
 data.set(storageKey(i+1),JSON.stringify(original))
 const g=readSlot(i+1).data
 const validate=s=>{
   assert(s)
   for(const prop of ['partner','squad','link','linkReady','replyWait'])assert(!(prop in s))
   for(const key of ['heroName','archetype','level','xp','area','cycle','seed','appearance','gear','plans','build','slots','gold','bag','overflow','quests','tactic','hero'])assert.deepEqual(s[key],original[key],key)
   assert.deepEqual(s.storage,[...previous,...original.storage])
   assert.equal(G.party(s).length,1)
   assert.equal(victory(s).heroes.length,1)
 }
 validate(g);validate(unpackCampaign(backup))
 assert(writeSlot(i+1,g));validate(readSlot(i+1).data)
 assert.equal(data.get('chillquest.heroes.v1'),guild)
 assert.equal(G.equipFromPack(g,0,true),false)
 assert.deepEqual(G.vaultPicks(g,true),[])
 for(let j=0;j<30;j++)G.step(g,.025)
 console.log('PASS slot',i+1,'leader',g.archetype,'stored',previous.length,'gear, backup, reload, campaign and Guild')
}
const heal=ring=>{
 const g=fight()
 g.gear[2]=G.item(g,2,1)
 if(ring)stamp(g.gear[2],'shepherd')
 G.step(g,.025);g.hero.hp=3
 const before=g.hero.hp
 assert.equal(G.castSkill(g,3),'');G.step(g,.025)
 return g.hero.hp-before
}
const plain=heal(false),boost=heal(true)
assert(plain>0&&boost>plain&&Math.abs(boost-plain*1.2)<=1)
console.log('PASS solo recovery',plain,boost)
