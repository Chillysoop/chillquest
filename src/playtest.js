import {tierName} from './difficulty.js'
import {modes,style} from './participation.js'
import {release} from './roadmap.js'

const groups=[
  ['pace','How did the pace feel?',['Too slow','About right','Too fast']],
  ['challenge','How hard were the fights?',['Too easy','About right','Too hard']],
  ['motion','How did movement feel?',['Smooth','Uneven','Uncomfortable']],
  ['enjoyment','Would you keep playing?',['Yes','Maybe','No']]
]
const options=items=>items.map(s=>'<option>'+s+'</option>').join('')
const select=(key,label,items)=>'<label>'+label+'<select name="'+key+'">'+options(items)+'</select></label>'
const ratings=groups.map(([key,label,items])=>'<fieldset><legend>'+label+'</legend><div>'+items.map(v=>
  '<label><input type="radio" name="'+key+'" value="'+v+'"><span>'+v+'</span></label>').join('')+'</div></fieldset>').join('')
const version=release.slice(1)

// Only labelled form values leave the dialog. Never expose the campaign
// object, device identifiers or saved game names to the feedback endpoint.
export function playtest(g){
  if(document.getElementById('playtest'))return
  const online=location.origin==='https://chillquest.chillysoop.chatgpt.site' ||
    (['localhost','127.0.0.1'].includes(location.hostname)&&location.protocol==='http:')
  const el=document.createElement('dialog')
  el.id='playtest'
  el.setAttribute('aria-labelledby','ptTitle')
  document.body.append(el)
  el.innerHTML=`<header><div><small>CHILLQUEST · ${release}</small><h2 id="ptTitle">Playtest feedback</h2></div><button type="button" aria-label="Close feedback" data-exit>×</button></header>
    <div class="ptBody">
    <p>Think about the session you just played. Answer any question, or leave a note.</p>
    <div class="ptSetup">
    ${select('mode','Play style',['Unsure','Idle','Chill','Active'])}
    ${select('difficulty','Difficulty',['Unsure','Easy','Medium','Hard','Hardcore'])}
    ${select('device','Device',['Skip','Computer','Tablet','Phone','Other'])}
    </div>
    <div class="ptStage">${select('stage','Part of the campaign',['Skip','Beginning','Middle','Final stretch','After the ending'])}</div>
    ${ratings}
    <label class="ptNote">What stood out?<textarea maxlength="480" rows="3" name="note" autocapitalize="sentences" placeholder="What kept you playing, slowed you down or made you stop?"></textarea></label>
    <details><summary>Speed and graphics</summary><div class="ptSetup">
    ${select('speed','Game speed',['Unsure','0.5×','1×','2×','3×'])}
    ${select('graphics','Detail',['Unsure','Auto','Low','High'])}
    ${select('camera','Camera',['Unsure','Dynamic','Steady'])}
    </div></details>
    <p class="ptPrivacy">${online?'Send shares these answers, speed and graphics settings with the Chillquest team.':'Copy your answers and share them with the person who invited you.'} Leave out personal details. Your save stays on this device.</p>
    <textarea aria-label="Feedback to copy" rows="5" readonly hidden></textarea>
    </div>
    <footer>${online?'<p class="ptConsent">Sends answers and settings only. No save data.</p>':''}<div role="status"></div><div class="ptActions"><button class="btn" data-copy>Copy feedback</button>${online?'<button class="btn goldbtn" data-send>Send feedback</button>':''}</div></footer>`
  const $=q=>el.querySelector(q)
  if(g){
    $('[name=mode]').value=g.idle?'Idle':modes[style(g)]?.name||'Unsure'
    $('[name=difficulty]').value=tierName(g)
    $('[name=speed]').value=(g.speed||1)+'×'
    $('[name=graphics]').value=['Auto','Low','High'][g.detail||0]
    $('[name=camera]').value=(g.steady??matchMedia('(prefers-reduced-motion: reduce)').matches)?'Steady':'Dynamic'
  }
  const status=$('[role=status]'),fallback=$('[readonly]'),copy=$('[data-copy]')
  const entry=key=>$('[name='+key+']').value
  function answers(){
    const fields={version}
    for(const k of ['mode','difficulty','device','stage','speed','graphics','camera'])fields[k]=entry(k)
    for(const [key] of groups)fields[key]=$('[name='+key+']:checked')?.value||''
    fields.note=entry('note').trim()
    if(!fields.note && !groups.some(([k])=>fields[k])){
      status.textContent='Choose a rating or write a note first.'
      return
    }
    return fields
  }
  let requestId,last
  el.addEventListener('input',()=>{status.textContent='';fallback.hidden=true})
  el.addEventListener('keydown',e=>e.stopPropagation())
  el.addEventListener('click',e=>e.stopPropagation())
  $('[data-exit]').onclick=()=>el.close()
  el.onclose=()=>el.remove()
  copy.onclick=async()=>{
    const f=answers()
    if(!f)return
    const text=['Chillquest v'+f.version,[f.mode,f.difficulty,f.stage==='Skip'?'':f.stage,f.device==='Skip'?'':f.device,f.speed,f.graphics,f.camera].filter(x=>x&&x!=='Unsure').join(' · '),
      ...groups.map(([k,label])=>f[k]?label+' '+f[k]:''),f.note].filter(Boolean).join('\n')
    try{
      await navigator.clipboard.writeText(text)
      status.textContent='Copied. Paste it into a message to your playtest host.'
    }catch{
      fallback.hidden=false
      fallback.value=text
      fallback.focus()
      fallback.select()
      status.textContent='Select the text and copy it to share.'
    }
  }
  const send=$('[data-send]')
  if(send)send.onclick=async()=>{
    const f=answers()
    if(!f||send.disabled)return
    const data=JSON.stringify(f)
    if(last!==data){
      requestId=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
      last=data
    }
    const controls=el.querySelectorAll('input,select,textarea,button:not([data-exit])')
    const lock=state=>controls.forEach(o=>o.disabled=state)
    lock(true)
    status.textContent='Sending…'
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000)
    try{
      const res=await fetch('/api/playtest',{method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'origin',headers:{'Content-Type':'application/json'},signal:controller.signal,body:JSON.stringify({...f,requestId})})
      if(!res.ok||!(await res.json()).received)throw Error()
      $('.ptBody').hidden=true
      $('.ptActions').hidden=true
      $('.ptConsent').hidden=true
      status.textContent='Feedback received. Thanks for playing!'
      $('[data-exit]').focus()
    }catch{
      lock(false)
      status.textContent='Delivery unconfirmed. Retry or copy your feedback to share.'
    }finally{clearTimeout(timer)}
  }
  el.showModal()
}
