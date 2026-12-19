import {pendingPages,storePage,pages} from './bank-story.js'
import { filmVoice, stopVoice, speaking, pauseVoice } from './voices.js'
import { act, completeScene, scene } from './voyage.js'
import { html } from './tactics.js'

// Story breaks own the screen only between encounters. A replay is read-only.
// Keep the walk to the dock visible after the letter closes.
let playing = null
export const showingScene = () => !!playing
export const holdsTravel = () => !!playing

function present(g,id,save,replay) {
  if (playing) return
  const bank=id>=4
  const s = bank ? (replay ? g.bankScenes?.[id-4] : pages(g)[id-4]) : replay ? g.voyage?.scenes?.[id] : scene(g,id)
  if (!s) return
  const el=document.createElement('dialog')
  el.id='crossing'
  el.setAttribute('aria-labelledby','filmTitle')
  const choice=id===1 && !replay
  const walk=id===0 && !replay
  const duration=walk ? 15 : 16
  const auto=!replay && !choice
  const mote=Array.from({length:18},(_,i)=>'<i style="--x:'+((i*47)%97)+'%;--delay:-'+(i*0.72)+'s"></i>').join('')
  el.innerHTML=`<div class="filmBox">
    <div class="filmArt film${id}" aria-hidden="true">${mote}<div class="beam"></div></div>
    <div class="filmScript">
    <div class="filmKicker">${bank?'The Stolen Voices':'The Last Ferry'} &nbsp; · &nbsp; ${['Prologue','The signal','The Ember Vale','Homecoming','The crossing','The ledger','The kiln','Homecoming'][id]}</div>
    <h2 id="filmTitle">${html(s.heading)}</h2>
    <div class="filmVoice">${html(s.speaker)}</div><p class="filmLine">${html(s.line)}</p>
    <p>${html(s.text)}</p>
    <div class="filmTask">${html(s.task)}</div>
    <div class="filmControls"> ${auto?'<button type="button" class="entryBtn" data-hold>Pause</button>':''}${choice ?
      '<button type="button" class="entryBtn" data-signal="0">Flash the lamps</button><button type="button" class="entryBtn" data-signal="1">Ring the bells</button>' :
      '<button type="button" class="entryBtn" data-finish>'+(replay?'Back to Quests':walk?'Meet Nell':'Continue')+'</button>'}
    </div></div>
    ${auto?'<div class="filmProgress"></div>':''}
  </div>`
  document.body.append(el)
  function finish(value=0) {
    if (playing?.el!==el) return
    stopVoice('film')
    if (!replay) {
      if(bank)storePage(g,id-4)
      else completeScene(g,id,value)
      save()
    }
    el.close()
    el.remove()
    playing=null
  }
  el.addEventListener('cancel',e=>{e.preventDefault(); if(!choice) finish()})
  el.addEventListener('click',e=>{
    const b=e.target.closest('button')
    if(b?.hasAttribute('data-voice')){
      playing.elapsed=0
      filmVoice(s)
      if(auto&&!playing.auto)pauseVoice(true)
      return
    }
    if(b?.hasAttribute('data-hold')){
      playing.auto=!playing.auto
      pauseVoice(!playing.auto)
      b.textContent=playing.auto?'Pause':'Resume'
      return
    }
    if (b) finish(Number(b.dataset.signal||0))
  })
  el.addEventListener('keydown',e=>e.stopPropagation())
  playing={el,finish,auto,duration,elapsed:0}
  el.showModal()
  el.querySelector('.filmVoice').insertAdjacentHTML('beforeend',filmVoice(s))
}
export function replayScene(g,id) { present(g,id,null,true) }
export function updateScene(g,dt,free,save) {
  if (playing) {
    const p=playing
    if (!p.auto || document.hidden) return
    p.elapsed+=dt
    p.el.querySelector('.filmProgress').style.transform='scaleX('+Math.max(0,1-p.elapsed/p.duration)+')'
    if (p.elapsed>=p.duration && !speaking()) p.finish()
    return
  }
  if(g.cycle){
    const queue=pendingPages(g)
    if(!queue.length)return
    // Previously played campaigns and out-of-order discoveries go in the journal directly.
    const past=i=>i===0&&(g.high>0||g.area>0||g.atlas?.[0]?.guardian) ||
       i===1&&(g.bankScenes?.[2]||g.taleEndings?.[14]) || i<3&&g.phase==='win'
    if(g.idle||queue.some(past)){
      for(const i of queue)if(g.idle||past(i))storePage(g,i)
      save()
      return
    }
    if(!free||g.phase!=='win'&&(g.phase!=='walk'||g.town||g.deep||g.contract||g.trip||g.outing||g.explore?.retreat||g.enemies.length||g.hero.motion))return
    present(g,queue[0]+4,save,false)
    return
  }
  if (g.firstLight?.entry) return
  const v=g.voyage
  if (!v || g.cycle || v.seen>=act(g)) return
  if (g.idle) {
    while (v.seen<act(g)) completeScene(g,v.seen+1,0)
    save()
    return
  }
  if (!free) return
  if (v.seen<0 && !['gate','talk'].includes(g.town?.prologue)) { completeScene(g,0);return }
  if(v.seen>=0 && g.phase!=='win' && (g.phase!=='walk'||g.town||g.deep||g.contract||g.trip||g.outing||
    g.explore.retreat||g.enemies.length||g.hero.motion)) return
  present(g,v.seen+1,save,false)
}
