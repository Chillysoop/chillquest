// Offline production list. No keys or player data are used by the game.
import {scene} from './src/voyage.js'
import {neighbors,greeting} from './src/hearth.js'
import {towns,decisions,smithJob} from './src/settlements.js'
import {keepers} from './src/treasures.js'
import {quests} from './src/quests.js'
import {trailStories,marchJobs} from './src/marches.js'
import {tales} from './src/tales.js'
import {createHash} from 'node:crypto'
const cast={
  Narrator:'George',Nell:'Lily',Ada:'Sarah',Queen:'Alice',Pip:'Will',Kit:'Liam',
  Tess:'Matilda',Bram:'Bill',Rue:'Bella',Orsa:'Laura',Vela:'River',Edda:'Alice',Tovin:'Brian',
  Mira:'Bella',Orin:'Daniel',Nella:'Jessica',Ren:'Roger',Asha:'Lily',Corin:'Bill',Elske:'Alice',Tavi:'River',Sen:'Brian',
  Fenn:'Will',Bess:'Matilda',Orris:'Eric',Kes:'Charlie',Palla:'Sarah',Jun:'Chris',Rill:'Laura',Alba:'Bella',Nim:'Daniel',
  Lio:'Liam',Runa:'Laura',Fen:'Jessica',Ferryman:'Bill',Captain:'Callum',Ivo:'Will',Innkeeper:'Roger',
}
const script=new Map()
function record(role,str){
  if(!str || !str.trim())return
  if(!cast[role]) throw Error(role)
  const text=str.trim().replace(/^“|”$/g,'')
  const id=createHash('sha256').update(cast[role]+':'+text).digest('hex').slice(0,14)
  script.set(text,{id,role,voice:cast[role],text})
}
for(let id=0;id<4;id++)for(let flags=0;flags<32;flags++){
  const mock={voyage:{signal:flags&1},quests:[flags&2?'done':'',flags&4?'done':'','','',flags&4?'done':''],
   atlas:{2:{guardian:!!(flags&8)},5:{guardian:!!(flags&8)}},taleEndings:{2:{answer:flags&16?1:0}}}
  const s=scene(mock,id)
  record(['Ada',flags&2?'Pip':'Narrator',flags&4?'Kit':'Queen','Nell'][id],s.line)
  record('Narrator',s.text)
  if(id===3)record('Ada',s.task.split('“')[1])
}
for(const n of neighbors){
  for(const [line,...answers] of n.stories){
    record(n.person,line)
    for(const a of answers)record(n.person,a[1])
  }
  for(let k=0;k<12;k++){
    const g={settlements:{hearthmere:{jobs:k===10?['done','done']:[]}},quests:[k===6?'done':k===7?'declined':''],cycle:k===11?1:0,bag:{length:k===9?80:1},voyage:{seen:k<4?1+k%2:k===8?3:0,signal:k<4?Number(k>=2):null}}
    record(n.person,greeting(g,n,{replies:[k%3]}))
  }
}
record('Narrator','The north ferry vanished three nights ago. This morning a letter floated upstream.')
record('Nell','Ada’s back at the wheel. Would you sit a watch with me tonight?')
record('Nell','Find Mira by the ford. A postrunner’s gone missing.')
for (const q of [...quests,...trailStories]){record(q.npc,q.line);record(q.npc,q.ending)}
for(const t of towns){
  for(const j of [...t.jobs,...marchJobs[t.region],...(t.region===1?[smithJob]:[])]){
    record(t.keeper,j.line);record(t.keeper,j.ending)
  }
  record(t.keeper,decisions[t.id].line)
}
for(const t of Object.values(tales)){
  if(t.guardian)continue // The Marches use silent gestures and written directions.
  record(t.npc,t.line)
  for(const text of [...t.beats,...t.end]){
    for(const part of text.split(/(“[^”]+”)/))
      record(part.startsWith('“')?(t.npc==='Edda'?'Ivo':'Tovin'):'Narrator',part)
  }
}
for(const x of keepers)record('Narrator',x.rumor)
for(const [role,lines] of Object.entries({
 Lio:['That stamp belongs to no guild.','Show me any toll writ you find in Kilnreach.','The watch left us a key.','Both receipts have the same number.','Look at the notches. I can get us inside.'],
 Fen:['Dad cut a notch for each passenger. He made this ticket the day he went missing. One for him and one for me.','That’s my red ribbon. Where did you find this?'],
 Ferryman:['I’ve raised the dock. Please take my ticket back to my daughter, Fen.'],Nell:['I kept the iron piece that rings the bell. Tap it against the post at the old landing. He’ll hear it.'],
 Innkeeper:['The wagoners cross for free again.','That captain robbed every wagon on this road. Get past the guards and take the captain down first.','No more tolls.'],
 Runa:['Parted with it? I could still draw it with my eyes shut.','You’ve changed it since the rescue. I still recognize that mark.','Safe in the chest? Good. I remember every scratch.','I saw it through the smoke at the quarry.','I remember this one. May I hang a copy here?'],
 Captain:['Your packs belong to us.','Still nursing those wounds?','I remember your strikes.']
}))for(const line of lines)record(role,line)
console.log(JSON.stringify([...script.values()]))
