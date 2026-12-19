// These are voluntary conversations at a real town counter, never modal travel stops.
import {here} from './road.js'
const neighbors=[
 [0,'Pip','The letters washed off my envelopes. How will people know which boat carries the mail?',
  ['Paint a heron on the skiff','Pip paints one long white feather down the bow.','heron'],
  ['Fly my red scarf','Pip ties it high enough to see above the reeds.','flag']],
 [4,'Kit','I can light the alley outside the kiln. Should the night shift see the way to the forge or the market?',
  ['Light the forge','Kit hangs amber lamps where the smiths come off shift.','forge'],
  ['Light the market','Kit lights the market for the first bread delivery.','market']],
 [6,'Sia','I found my lantern under the ice. Who needs it the most?',
  ['Leave it by the bridge','Sia hangs it above the canal for late arrivals.','bridge'],
  ['Leave it at the gate','Sia ties it to a post by the watch.','gate']],
 [2,'Lark','The names on the floodwall are fading. Where can I keep a copy dry?',
  ['Seal a copy at the market','Lark waxes a case and delivers it to the market.','market'],
  ['Keep it at the forge','Lark hides a case in the dry wood stack.','forge']],
 [4,'Tern','I still have half a pot of paint. Which way should I mark for the skiff crews?',
  ['Mark the bridge','Tern paints two blue diamonds by the bridge.','bridge'],
  ['Mark the gate','Tern marks the gate with blue diamonds.','gate']],
 [8,'Elm','I kept a piece of colored glass from the chapel. Where will it catch the morning light?',
  ['Above the gate','Elm hangs it between the watch posts.','gate'],
  ['Beside the bridge','Elm hangs it over the water.','bridge']]
]
export function visitor(g,t){
 if(!t)return null
 const [q,name,question,...options]=neighbors[t.region+(g.cycle?3:0)]
 if(g.quests?.[q]!=='done' && g.marketStories?.[name]==null)return null
 const choice=g.marketStories?.[name]
 return {name,question,options,choice,mark:options[choice]?.[2]}
}
export function talkAtMarket(g,t,i){
 const v=visitor(g,t)
 if(!v||!here(g,'localJob')||g.town?.id!==t.id||v.choice!=null||!Number.isInteger(i)||!v.options[i])return false
 ;(g.marketStories??={})[v.name]=i
 return true
}
export function guestCard(g,t,btn,likeness){
 const v=visitor(g,t)
 if(!v||!here(g,'localJob'))return ''
 const {name,question,choice,options}=v
 return '<section class="detail guestCard">'+likeness(name)+'<h3>'+name+' · Back in '+t.name+'</h3><p>'+
 (choice==null?question:options[choice][1])+'</p>'+(choice==null?'<div class="actions">'+options.map(([title],i)=>btn('visitGuest',title,i,'mini')).join('')+'</div>':'')+'</section>'
}
