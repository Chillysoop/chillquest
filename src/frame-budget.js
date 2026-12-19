// Wall clock only. Never feed frame statistics back to the simulation.
export function frameBudget(){
  let setting,previous,compact=false,slow=0,quick=0,hold=0
  const samples=[]
  let recent=[]
  const touches=[]
  function reset(){previous=undefined; samples.length=0;slow=quick=0}
  function sample(now,playing,mode,width){
    if(setting!==mode){
      reset()
      setting=mode
      compact=false
      hold=0
    }
    if(!playing) {previous=undefined;return}
    const elapsed=now-previous
    previous=now
    if(!(elapsed>0&&elapsed<1000))return
    samples.push(elapsed)
    if(samples.length<36)return
    recent=samples.splice(0).sort((a,b)=>a-b)
    if(mode||width<740||now<hold)return
    const median=recent[18],tail=recent[32]
    slow=median>29||tail>49?slow+1:0
    quick=median<18.5&&tail<23?quick+1:0
    if(compact?quick>=8:slow>=2){
      compact=!compact
      hold=now+(compact?15000:4500)
      slow=quick=0
    }
  }
  function input(ms){
    if(ms>=0&&ms<1000){
      touches.push(ms)
      if(touches.length>32)touches.shift()
    }
  }
  function info(){
    const t=touches.slice().sort((a,b)=>a-b)
    return {median:Math.round(recent[18]||0),p90:Math.round(recent[32]||0),
      tap:Math.round(t[Math.floor(t.length/2)]??0),inputs:t.length}
  }
  return {sample,input,info,get compact(){return compact}}
}
export const budget=frameBudget()
export function performanceNote(){
  const data=window.inkStats
  if(!data)return ''
  const {median,p90,tap,inputs}=budget.info()
  return '<details class="guideTopic" data-fold="graphicsReadout"><summary>Device performance</summary><p class="footnote">'+
    data.pixels+' · '+data.profile+' · '+data.calls+' draw calls<br>'+
    (median?'Last 36 frames · '+median+' ms median · '+p90+' ms at the 90th percentile':'Play for 36 frames to measure frame times.')+
    '<br>'+(inputs?'Touch release to command · '+tap+' ms median over '+inputs+' taps':'Tap the world to measure command delay.')+
    '</p><p class="footnote">Auto reduces 3D detail during sustained slowdowns. Attack warnings and controls stay at the same resolution.</p></details>'
}
