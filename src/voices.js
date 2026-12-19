import {decode} from './sound.js'

// Only game-authored lines from the bundled cast are eligible for playback.
// Never synthesize from save data. One owner at a time, including async decodes.
let audio, gain, index, script, session, level, promptKey='', panelKey=''
export function bindVoice(ctx,g){
  if(!ctx) return
  if(audio!==ctx){
    audio=ctx
    gain=audio.createGain()
    const warmth=audio.createBiquadFilter()
    warmth.type='highshelf'
    warmth.frequency.value=4300
    warmth.gain.value=-2.5
    gain.connect(warmth).connect(audio.destination)
  }
  volume(g)
}
export function volume(g){
  level=g.voiceLevel??2
  if(gain) gain.gain.value=[0,.32,.65,1][level]
  if(!level) stopVoice()
}
export function speaking(){return !!session}
export function stopVoice(owner){
  if(!session || (owner && owner!==session.owner))return
  const source=session.source
  session=null
  if(source){source.onended=null;source.stop()}
}
export function resetVoice(){
  stopVoice()
  panelKey=promptKey=''
}
function resume(s){
  if(s!==session || s.source || !s.buffer || s.hold || document.hidden) return
  const source=s.source=audio.createBufferSource()
  source.buffer=s.buffer
  source.connect(gain)
  s.since=audio.currentTime
  source.onended=()=>{
    if(s!==session || s.source!==source) return
    s.source=s.buffer=null
    s.offset=0
    advance(s)
  }
  source.start(0,Math.min(s.offset,s.buffer.duration))
}
export function pauseVoice(hold){
  const s=session
  if(!s)return
  if(hold!==undefined)s.hold=hold
  if(!s.hold&&!document.hidden)return resume(s)
  if(!s.source)return
  s.offset+=audio.currentTime-s.since
  s.source.onended=null
  s.source.stop()
  s.source=null
}
async function advance(s){
  while(session===s && s.ids.length){
    const buffer=await decode(audio,'voice_'+s.ids.shift())
    if(session!==s)return
    if(buffer){s.buffer=buffer;resume(s);return}
  }
  if(session===s)session=null
}
function play(owner,ids){
  if(!audio||!level||!ids||audio.state==='closed')return
  if(owner!=='film' && session?.owner==='film')return
  stopVoice()
  const s=session={owner,ids:ids.split(','),offset:0}
  advance(s)
}
function match(line){
  if(!line)return ''
  if(!index){
    index=JSON.parse(art.voiceIndex)
    script=Object.keys(index).sort((a,b)=>b.length-a.length)
  }
  const text=line.trim()
  const exact=index[text.replace(/^“|”$/g,'')]
  if(typeof exact==='string')return exact
  // Some subtitles interleave a narrator, two speakers and a quest reward.
  const parts=[]
  for(const phrase of script){
    const pos=text.indexOf(phrase)
    if(pos!==-1&&!parts.some(p=>p.start<=pos&&pos<p.end))
      parts.push({start:pos,end:pos+phrase.length,id:index[phrase]})
  }
  return parts.sort((a,b)=>a.start-b.start).map(p=>p.id).join(',')
}
export function filmVoice(scene){
  const ids=[scene.line,scene.text,scene.task].map(match).filter(Boolean).join(',')
  play('film',ids)
  return button(ids)
}
function button(ids){
  return !level||!ids?'':'<button type="button" class="hear" data-voice="'+ids+'" aria-label="Replay voice" title="Replay voice"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2 9h4l6-5v16l-6-5H2Z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M15 8q4 4 0 8M18 5q7 7 0 14"/></svg></button>'
}
function decorate(el,owner){
  if(!el||!level)return ''
  let first=''
  for(const node of el.querySelectorAll('p,.milestone small,.hearthCaption>span,.history>div,.keeperHint')){
    if(node.closest('button,a,summary')||node.querySelector('[data-voice]'))continue
    const ids=match(node.textContent)
    if(!ids)continue
    first ||= ids
    node.insertAdjacentHTML('beforeend',button(ids))
    const b=node.querySelector('[data-voice]')
    b.onclick=e=>{e.stopPropagation();play(owner,ids)}
  }
  return first
}
export function readPrompt(el,g){
  const ids=decorate(el,'prompt')
  if(promptKey===ids)return // Timers redraw without restarting a line.
  promptKey=ids
  stopVoice('prompt')
  if(g.idle || document.querySelector('#crossing') || (g.town?.prologue==='gate' && g.voyage?.seen<0))return
  // A short toast or a walk away from the dock can end before the line does.
  const transient=el.querySelector('.hearthCaption,.milestone')
  play(transient?'aside':'prompt',ids)
}
export function readAside(text){
  if(!session && text?.includes('“'))play('aside',match(text))
}
export function readPanel(el,g,menu){
  decorate(el,'panel')
  const talk=el?.querySelector('.hearthTalk')
  const greeting=talk?.querySelector(':scope>p [data-voice]')?.dataset.voice
  const details=talk?.querySelector('details')
  if(details)details.ontoggle=()=>{
    if(!details.isConnected)return
    if(details.open)play('panel',details.querySelector('[data-voice]')?.dataset.voice)
    else stopVoice('panel')
  }
  const line=greeting || (menu==='localJob'||menu==='council'?el?.querySelector('[data-voice]')?.dataset.voice:'')
  const key=menu+'/'+(line||'')
  if(key===panelKey)return
  panelKey=key
  stopVoice('panel')
  if(!g?.idle)play('panel',line)
}

