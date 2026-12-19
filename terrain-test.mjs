import assert from 'node:assert/strict'
import * as G from './src/game.js'
import {surface,clear,inspectTrail} from './src/atlas.js'
import {survey,overlooks} from './src/lookouts.js'
import {section} from './src/road.js'
const load=g=>G.resumeCampaign(JSON.parse(JSON.stringify(g)))
const signature=m=>JSON.stringify([m.backroads?.map(x=>x.line),overlooks(m).sites.map(s=>[s.key,s.x,s.z])])
const layouts=new Set()
let tracks=0,known=0,between=0
for(const seed of [441,71,114,9,176,517,17,46,12,681,302,1903])for(let late=0;late<=1;late++){
 const g=G.fresh('ranger',seed)
 if(late){g.phase='win';G.advance(g)}
 const m=surface(g),sites=overlooks(m).sites
 assert.equal(g.terrainEdition,1)
 assert(!Object.values(g.atlas).some(b=>b.lookout))
 assert(m.trace&&m.backroads.length)
 assert.equal(signature(m),signature(surface(load(g))))
 layouts.add(signature(m))
 for(const {line,across} of m.backroads){
    tracks++
    if(across){between++;assert.notEqual(section(line[0].x,line[0].z),section(line.at(-1).x,line.at(-1).z))}
    for(let i=1;i<line.length;i++){
       const a=line[i-1],b=line[i]
       assert(clear(m,a,b)&&clear(m,b,a))
       assert(inspectTrail(m,a)?.exits.some(q=>q.key===inspectTrail(m,b)?.key),'unseen link')
       assert(inspectTrail(m,b)?.exits.some(q=>q.key===inspectTrail(m,a)?.key),'missing return link')
    }
 }
 assert.equal(new Set(sites.filter(Boolean).map(s=>s.key)).size,overlooks(m).index.size)
 for(const s of sites.filter(Boolean)){
    assert(m.free(s.x,s.z)&&s.area===section(s.x,s.z))
    assert(m.groves.includes(s.lot)&&!m.free(s.lot.x,s.lot.z))
    known++
    const b={fog:[]},hero={x:s.x,z:s.z},p={area:s.area,hero,stats:{}}
    assert(!survey({...p,hero:{x:s.x-18,z:s.z}},m,b))
    assert(survey(p,m,b))
    assert(!survey(p,m,b)&&!b.fog.length)
    p.stats[s.element]=1
    assert(survey(p,m,b)&&b.lookout.charted&&b.fog.length)
    const n=b.fog.length
    assert(!survey(p,m,b)&&b.fog.length===n)
    if(s.area===g.area)g.atlas[g.area].lookout=b.lookout
 }
 assert.deepEqual(load(g).atlas[g.area].lookout,g.atlas[g.area].lookout)
 delete g.terrainEdition
 const old=surface(load(g))
 assert(!old.trace&&!old.backroads)
 assert.deepEqual(m.cost,old.cost)
}
assert.equal(layouts.size,24)
assert(known>200&&between>38&&tracks>100)
console.log('PASS deterministic maps across both chapters, walkable return paths, discovery, fog, reload and legacy terrain',layouts.size,tracks,between,known)
