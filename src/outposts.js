import {section,route,base,offset} from './road.js'
import {stonesFor} from './carving-sites.js'
import {gap,clear} from './atlas.js'

// Shop, townsfolk and three consecutive jobs. Each job returns to its sender.
// The messenger at the first house runs between the other two residents.
export const villages=[
 ['Reedhaven','Nori','Pike','The Reed Basket','venom','slime',
  ['Mail in the reeds','The last ferry never docked. I found a torn mailbag under our mill. Check the washing line for letters the current carried here.','Search the washing line','Three letters bear the same green wax. Someone opened them before the wreck.'],
  ['The missing seal','The wax came from our post office. Bog crawlers dragged the seal into the reeds. Drive them out and bring it back.','Recover the post seal','The seal was ground flat to stamp false boarding passes. One pass names a boatman who died last winter.'],
  ['The dead boatman','Someone has been collecting passengers under a dead man’s name. Stop the impostor at the landing before he loads another boat.','The False Ferryman','The stolen letters are back in the post. The boatman’s ledger lists every child who boarded the ferry.']],
 ['Copper Nest','Della','Brass','Della’s Foundry','fire','imp',
  ['A bell without a tongue','The mine crew missed the ferry warning. Our bell swung, but no sound came out. Check the scrap cart for the missing clapper.','Inspect the scrap cart','You found a brass copy packed with ash. The real clapper was hauled away on a kiln cart.'],
  ['A trail of hot nails','Follow the hot nails the cart dropped. Ash imps have taken over the cart track. Bring me its axle stamp.','Clear the kiln track','The axle bears the Gilded King’s crest. The shipment went to his debt collector.'],
  ['Collecting the debt','The collector is melting our bell parts into coins. Break his guard and bring the clapper back to the mine.','The Brass Collector','The mine bell rings again. The next rescue boat will hear us.']],
 ['The Last Roost','Olet','Flick','High Lantern','storm','wisp',
  ['A light facing inland','The ferry pilots mistook a hilltop lamp for the beacon. Check the lens behind our eastern house.','Examine the false lens','A piece of mirror glass points the beam away from the water.'],
  ['Broken signal','Wisps stole the shutter pins. Recover them before the beacon goes dark again.','Retrieve the shutter pins','The pins fit. We can signal again, but a second lamp keeps answering from the ridge.'],
  ['A second beacon','Find the keeper of the false light and put out his lamp. The next ferry is already on the river.','The Mirror Keeper','A straight line of lamps now leads the ferry home. The watch has a new signal for trouble.']],
 ['Moth Quay','Venn','Mallow','Moth & Spool','void','bone',
  ['Thread in the throat','My daughter lost her voice last night. A thread of silver runs from her pillow to the drying frames. See where it ends.','Check the drying frames','A spool at the frame whispers in a child’s voice. It is emptying into the marsh.'],
  ['The singing nets','Bone fishers are casting nets of silver thread. Break the nets before they trap the rest of the village.','Cut down the bone fishers','The voices have been tied into one knot. The knot belongs to the net maker.'],
  ['The knot keeper','The net maker is carrying the voices to the Queen of Silence. Stop him and bring the knot back intact.','The Net Maker','The children can speak again. Their families are teaching them the old ferry songs.']],
 ['Cinder Town','Kesh','Rook','Salt & Tongs','bleed','stone',
  ['Footprints in salt','Three kiln hands vanished after the night shift. The salt by the storehouse holds a fresh set of prints. Check who followed them.','Read the salt prints','The prints are too deep for a person. Something made of stone carried three workers toward the flats.'],
  ['Break the chains','Stone guards block the workers’ pen. Break their chains and recover the iron key.','Break the salt guards','The workers escaped. Their voices are still trapped in jars headed for the kiln.'],
  ['A kiln full of names','The foreman seals the jars before firing them. Stop him before those voices are lost for good.','The Salt Foreman','The workers have their voices back. They opened their storehouse to the next rescue crew.']],
 ['Orchid Spire','Isla','Moss','Orchid House','frost','wisp',
  ['An empty music stand','Our choir fled before dawn. Their last sheet of music is still tucked under the garden bench. Bring it back.','Search the choir garden','The score names six safe houses. Someone has crossed out the first five.'],
  ['The last safe house','Silence hounds have picked up the choir’s scent. Clear the garden path so the singers can reach us.','Protect the choir trail','The choir made it through. One singer heard the Queen’s messenger calling the roll.'],
  ['Strike out the choir','The messenger has a list of the singers’ true names. Take it from him before he reaches the Crown.','The Queen’s Registrar','The list is burned. For the first time since the voices were stolen, the singers rehearse outside.']]
]
export const jobOf=v=>villages[v.id][6+v.stage]
export const stepOf=v=>v.returning?0:v.active?3+v.stage:0
export const jobLabel=v=>v.returning?'Report to '+villages[v.id][2]:v.active?jobOf(v)[2]:v.stage===3?'Village restored':jobOf(v)[0]
const plans=new WeakMap()
// Choose a square surrounded by three existing solid footprints. Only accept
// doorsteps with an unobstructed lane to the square. No nav cells change.
export function outposts(m){
 if(plans.has(m.parts))return plans.get(m.parts)
 const seed=m.parts[0].seed, old=stonesFor(m,seed), result=new Map()
 for(let i=0;i<3;i++){
   const id=i+(m.second?3:0)
   const candidates=m.groves.filter(p=>{
     const a=section(p.x,p.z),d=Math.abs(p.z-route(p.x,a))
     return Math.floor(a/3)===i&&p.radius>=1.62&&!old.has(p)&&d>6&&d<43&&
       offset(a,p.x)>10&&offset(a,p.x)<118&&!m.cities.some(c=>Math.abs(c.x-p.x)<24&&Math.abs(c.z-p.z)<46)
   })
   let best=-Infinity, winner
   for(const p of candidates)for(let side=0;side<6;side++){
     const angle=side*Math.PI/3,x=Math.round(p.x+6.4*Math.cos(angle)),z=Math.round(p.z+6.4*Math.sin(angle)),a=section(x,z)
     const hub={x,z}
     if(!m.free(x,z)||!m.free(x-1,z)||!m.free(x+1,z)||!m.free(x,z-1)||!m.free(x,z+1)||Math.abs(z-base(a))>39)continue
     if(m.parts[a].sites.some(q=>gap(q,hub)<8))continue
     const homes=[]
     for(const q of candidates){
       if(Math.abs(q.x-x)>10||Math.abs(q.z-z)>10||section(q.x,q.z)!==a)continue
       const d=gap(q,hub),r=(q.radius+1.18)/d
       if(d<q.radius+3.9||d>9.7)continue
       const end={x:q.x+(x-q.x)*r,z:q.z+(z-q.z)*r}
       if(!clear(m,hub,end))continue
       homes.push({lot:q,door:end,yaw:Math.atan2(x-q.x,z-q.z)})
     }
     if(homes.length<3)continue
     homes.sort((b,c)=>b.yaw-c.yaw)
     for(let j=0;j<homes.length-2;j++)for(let k=j+1;k<homes.length-1;k++)for(let l=k+1;l<homes.length;l++){
       const chosen=[homes[j],homes[k],homes[l]]
       const spread=Math.min(homes[k].yaw-homes[j].yaw,homes[l].yaw-homes[k].yaw,6.283+homes[j].yaw-homes[l].yaw)
       if(spread<.88)continue
       const score=spread*6+Math.min(...chosen.map(b=>b.lot.radius))*1.3-Math.abs(z-route(x,a))*.13-Math.abs(m.trails[m.index(x,z)]-2)*.25
       if(score<=best)continue
       best=score
       winner={id,name:villages[id][0],area:a,x,z,homes:chosen}
     }
   }
   if(winner){
     const v=winner
     // Keep residents beside the arrival point so the hero never hides a
     // speaker during a conversation. X is screen horizontal in the valley.
     for(const h of v.homes){
       const d=h.door, side=Math.sign(d.x-h.lot.x)||1
       const options=[]
       for(const a of [side,-side])for(const dz of [-.45,0,.7,-1.1])for(const dx of [1.76,1.48,1.2]){
         const p={x:d.x+dx*a,z:d.z+dz}
         if(clear(m,d,p)&&v.homes.every(other=>gap(other.lot,p)>other.lot.radius+.51))options.push(p)
       }
       h.resident=options.find(p=>Math.abs(p.x-d.x)>1.6)||options[0]||d
     }
     v.points=v.homes.map(h=>h.door)
     v.points.push({...v.points[2]})
     const exits=[]
     for(let j=0;j<36;j++){
       const ang=j*2.39996
       const q={x:Math.round(v.x+Math.cos(ang)*16),z:Math.round(v.z+Math.sin(ang)*16)}
       if(section(q.x,q.z)!==v.area||!m.free(q.x,q.z)||m.parts[v.area].sites.some(s=>gap(s,q)<6))continue
       if(m.cities.some(c=>Math.abs(c.x-q.x)<19&&Math.abs(c.z-q.z)<34))continue
       if(!exits.length||gap(exits[0],q)>17)exits.push(q)
       if(exits.length===2)break
     }
     v.points.push(exits[0]||v.points[2],exits[1]||v.points[1])
     result.set(v,v)
   }
 }
 plans.set(m.parts,result)
 return result
}
export const districtVillage=(m,a)=>[...outposts(m).values()].find(v=>v.area===a)
export function front(g){
 if(g.town||g.deep||g.trip||g.outing||g.contract)return 0
 const phase=((g.seconds||0)+(g.worldSeed||0)%127+g.area*7)%107
 return Math.max(0,Math.min(1,(phase-33)/10,(84-phase)/10))
}

export function discover(g,m,book){ 
 if(book.outpost||g.enemies.length)return
 const v=districtVillage(m,g.area)
 if(!v||((gap(g.hero,v)>10||!clear(m,g.hero,v))&&!v.homes.some(h=>gap(h.door,g.hero)<2.42)))return
 return book.outpost={id:v.id,x:v.x,z:v.z,name:v.name,area:v.area,points:v.points,stage:g.roads?.[v.id]?3:0}
}
