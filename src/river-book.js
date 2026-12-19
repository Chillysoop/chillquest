import { castIndex } from './cast-index.js'
import { bonds, formsOfEcho } from './crossing.js'
import { displayName, portrait } from './callings.js'

// The portrait is always decorative. Actual names, titles and lore are text.
export function likeness(id){
  const {cols,rows,ids}=castIndex
  const n=ids.indexOf(id)
  if(n<0)return ''
  const xy=(n%cols)*100/(cols-1)+'% '+Math.floor(n/cols)*100/(rows-1)+'%'
  return '<i aria-hidden="true" class="riverFace" style="--face:'+xy+';--sheet:'+cols*100+'% '+rows*100+'%"></i>'
}
const ledger={
  vanguard:'Mara, dockhand, and Flint, lion',
  arcanist:'Len, lamplighter, and Wick, owl',
  ranger:'Tala, scout, and Sorrel, fox',
  reaver:'Dain, ferryman, and Brine, wolf',
}
const people=[
  ['Tess','shop','The bakery','Tess can tell when a loaf is done from the far end of the market. A fox lent her that nose. Her first batch of rolls every morning goes under the hedge for its kits.'],
  ['Rue','brew','The night shift','Rue sees well enough to gather feverfew by starlight. She leaves one patch alone. An owl hunts the mice that eat its seeds.'],
  ['Bram','forge','The hinge','Bram files down the edge where the two halves meet. His lion has a scar across its muzzle from the day they pulled a child out of a burning house. Bram has the same scar.'],
]
export function marginNotes(g){
  const entries=[]
  const home=g.settlements?.hearthmere
  for(const [name,stop,title,body] of people) if(home?.seen?.[stop]||home?.friends?.[stop]?.replies?.length)entries.push([name,title,body])
  if((g.quests?.[0]==='done'&&!g.cycle)||g.firstJourney?.pip)
    entries.push(['Pip','Two sets of tracks','Pip found a fox swimming in circles below the ford. Each time he called, the hills answered in his voice. He stuffed his scarf in the mouth of a hollow log. The echoes stopped. The fox swam straight to him.'])
  if(g.shore?.answered)entries.push(['ferryman','The second rope','The ferryman tied one bell rope to the dock and dropped the other overboard. People rang from the bank. Anything swimming underneath could ring back. Now I know why Father kept both ropes.'])
  if(g.taleEndings?.[1]?.answer===1)entries.push(['Ivo','A little air','Ivo tapped a tune inside the organ. A hundred pipes played it back perfectly. He knew someone had come to help only when he heard a wrong note.'])
  if(g.settlements?.kilnreach?.smith)entries.push(['Runa','A smith’s test','Runa struck two split tokens on the anvil. Both rang in exactly the same voice. Somewhere upriver, someone has learned to stamp the same answer into brass by the hundred.'])
  if(g.voyage?.signal!=null)entries.push(['Nell','The watch at the gate',g.voyage.signal?'Three bells. I left a long gap after the second. A copy would keep my rhythm. Ada always rushes the last one.':'Three flashes. I covered the lamp with my hand to make the middle one short. When we were girls Ada used to send back the same signal backwards.'])
  if(g.cycle||g.voyage?.seen>=2)
    entries.push(['Nell','What the Queen wants','The Queen of Silence can press a stolen voice into a thousand masks. She needs the passengers alive. Every time they call to shore, the lens catches a fresh voice.'])
  if(g.cycle||g.voyage?.seen===3)
    entries.push(['Ada','The first boat home','Ada counted nine lights on the far bank. Behind each light she saw people signing to one another across the water. Their animal partners could still see them. The bonds held even when their voices were gone.'])
  if(g.cycle&&g.phase==='win')entries.push(['Ada','The return fare','The first sound from the Marches was a little girl laughing. Then all the dogs on both banks began to bark. Ada put the ferry across for free.'])
  return entries
}
function entry(face,title,text){
  return '<article>'+face+'<div><h4>'+title+'</h4><p>'+text+'</p></div></article>'
}
export function riverBook(g,btn){
  const notes=marginNotes(g)
  const known=new Set([...Object.keys(g.riverBook||{}),...(g.enemies||[]).filter(e=>!e.bossKey).map(e=>e.kind)])
  const echoes=Object.entries(formsOfEcho).filter(([id])=>known.has(id))
  const lead=g.archetype
  const order=[lead,...Object.keys(bonds).filter(k=>k!==lead)]
  const group=(id,title,items,open=false)=>'<details data-fold="river-'+id+'" '+(open?'open':'')+'><summary>'+title+'</summary>'+items+'</details>'
  return '<section class="riverLedger"><div class="bookLead">'+likeness('Nell')+
    '<div><div class="eyebrow">From Nell’s ferry ledger</div><h3>The first crossing</h3></div></div>'+
    '<p>My sister Ada and I grew up hearing that the first ferry carried eight passengers in a boat built for four. I thought Father was joking. Then he showed me the names.</p>'+
    '<p>The year the river swallowed the valley, the last four rescuers found four animals stranded in the bell tower. The boat was sinking under their weight. A dockhand rang for help. A lion answered.</p>'+
    '<p>The bell was cast around a fallen star. It could grant a wish if two voices asked for the same thing. Both wanted to save the other. The bell cracked, and the dockhand looked down at her hands. They were covered in golden fur.</p>'+
    '<p>Three more pairs called out. Four figures stepped ashore with hands to work the ropes and the faces of the animals that answered. All eight names are in our ledger.</p>'+
    '<p>Today we mix a shaving of that bell into each brass ferry token. You hold half and call. If an animal spirit answers, the halves join and you share a body. Either of you can let go. Ada and I stayed human.</p>'+
    group('bonds','The four callings', '<p>When the four animals died, their spirits could still hear the bell. Their descendants learned to answer too. Before setting out, a hero and a spirit make a promise to each other. They’ll finish the journey together.</p>'+
      order.map(k=>entry(portrait(k,g),bonds[k][0]+' · '+displayName(k)+(k===lead?' · You':''),'<em>'+ledger[k]+'</em>'+bonds[k][1])).join(''),true)+
    group('creatures','The broken tokens'+(echoes.length?' · '+echoes.length:''),
      '<p>During the next flood, a bell founder tried to rescue a whole village at once. He caught a lion’s roar in a brass mold. Every token he poured roared back. No living spirit had chosen to help. The spell reached for the nearest thing it could find. A pile of wet clay stood up and tried to climb into his boat.</p>'+
      '<p>These creatures are echoes. They copy a shape and repeat one task long after it stops making sense. Look for a jagged red gap where the halves of the token should meet.</p>'+
      (echoes.map(([id,[title,text]])=>entry(likeness(id),title,text)).join('')||'<p>Sketches appear as you meet creatures in battle.</p>'))+
    (notes.length?group('bank','Notes from the river · '+notes.length,notes.map(([who,title,text])=>entry(likeness(who),title+' · '+who,text)).join('')):'')+
    '<div class="actions">'+btn('heroes','Heroes')+btn('quests','Quests')+'</div></section>'
}

