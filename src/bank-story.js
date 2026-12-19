// Follow evidence in the campaign. Crossing a district boundary by itself proves nothing.
export function pages(g){
 const saved=i=>g.taleEndings?.[i]?.answer
 const done=i=>g.quests?.[i]==='done'
 const signal=g.voyage?.signal===1?'Three strokes of the ferry bell':'Three flashes of Ada’s lantern'
 const clue=done(2)?'Lark copied the numbers from the floodwall.':done(1)?'Bess found numbers inside the orchard bell.':done(0)?'Fenn’s moths carried a strip of the ledger.':'The shipping ledger lists nine villages.'
 return [
 {heading:'The child on the jetty',speaker:'Reedhaven',line:signal+' bring a boy running down the jetty.',
 text:'He mouths the word “Mum”. A blue bottle in the hold answers in his voice. Someone has packed a whole village into this boat.',
 task:(g.firstJourney?.pip?'Pip slips you a delivery slip. ':'A label hangs from the bottle. ')+'Follow the shipment to Mosswork Citadel.'},
 {heading:'The labels on the bottles',speaker:'Mosswork Citadel',line:clue,
 text:(saved(11)===1?'The index you saved matches each number to a family. ':saved(11)===0?'The families’ names burned with the index. The crate numbers survived. ':'Each bottle carries the number of the house it came from. ')+'Every shipment crossed the Salt Sea to the same furnace.',
 task:'Follow the cargo to the Kiln of Echoes.'},
 {heading:'The kiln door',speaker:'Saltbridge',line:done(5)?'Jun has his son’s laugh back. The other jars are still sealed.':'A glassworker holds a bottle to his ear. He hears a child laugh.',
 text:(saved(14)===1?'The labels you sorted show which jars went up the mountain. ':saved(14)===0?'A shipping mark survives on a shard of blue glass. ':'The Queen’s seal is pressed into the glass. ')+'The kiln makes nine copies of every voice. The originals go to the Crown.',
 task:'Find Nim beneath the summit, or go straight to the Queen.'},
 {heading:'His own voice',speaker:'Reedhaven',line:'The boy on the jetty shouts “Mum!”',
 text:'This time his mother hears him from the far end of the dock. Empty bottles float past the ferry. Above them, a flock of white birds heads upriver.',
 task:saved(17)===1?'In Glassfall, nine singers hang their bell above the road.':'The last boat carries the families home.'}
 ]
}
export function pendingPages(g){
 if(g.cycle!==1)return []
 const active=[true,!!(g.atlas?.[2]?.guardian||g.taleEndings?.[11]||[0,1,2].some(i=>g.quests?.[i]==='done')),
 !!(g.atlas?.[5]?.guardian||g.taleEndings?.[14]||g.quests?.[5]==='done'),g.phase==='win']
 return [0,1,2,3].filter(i=>active[i]&&!g.bankScenes?.[i])
}
export function storePage(g,i){
 if(!pendingPages(g).includes(i))return false
 ;(g.bankScenes??={})[i]=pages(g)[i]
 return true
}
export function bankArchive(g,btn,esc){
 const seen=Object.entries(g.bankScenes||{})
 if(!seen.length)return ''
 return '<details class="voyageArchive"><summary>The Stolen Voices · Chapter II</summary><div>'+seen.map(([i,s])=>btn('replayScene',esc(s.heading),4+Number(i),'mini')).join('')+'</div></details>'
}

