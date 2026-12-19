const assert=require('node:assert/strict')
const fs=require('node:fs')
const {chromium}=require('playwright-core')
const {execFileSync}=require('node:child_process')
const tracks=['road','brook','dusk','inn','battle','vault','guardian','harbor','remains','summit','tide','pursuit']
;(async()=>{
  const cast=JSON.parse(execFileSync(process.execPath,['voice-cast.mjs'],{encoding:'utf8'}))
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
  try{
    const p=await browser.newPage()
    const clips=cast.map(s=>'voice/'+s.id).concat(tracks.map(t=>'folia/'+t))
    const results=await p.evaluate(async files=>{
      const ctx=new OfflineAudioContext(1,1,24000)
      const results=[]
      for(const data of files){
        const buf=await ctx.decodeAudioData(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer)
        let sum=0,peak=0
        const wave=buf.getChannelData(0)
        for(let i=0;i<wave.length;i++){
          sum+=wave[i]**2
          peak=Math.max(peak,Math.abs(wave[i]))
        }
        results.push({seconds:buf.duration,peak,rms:Math.sqrt(sum/wave.length)})
      }
      return results
    },clips.map(k=>fs.readFileSync('assets/'+k+'.mp3','base64')))
    for(const [i,{peak,rms,seconds}] of results.entries()){
      assert(peak>.01 && rms>.003 && seconds>.25,clips[i])
      if(i>=cast.length)assert(Math.abs(seconds-64)<.08)
    }
    console.log('PASS decoded',cast.length,'lines,',results.slice(0,cast.length).reduce((total,x)=>total+x.seconds,0).toFixed(0),'seconds. Music RMS',results.slice(cast.length).map(x=>x.rms.toFixed(3)))
  }finally{await browser.close()}
  const {music,activeMusic}=await import('./src/sound.js')
  global.document={hidden:false}
  global.art=Object.fromEntries(tracks.map(t=>['audio_'+t,'data:audio/mpeg;base64,'+Buffer.from(t).toString('base64')]))
  const mix={}
  const audio={currentTime:0,state:'running',createGain:()=>({gain:{value:0,cancelScheduledValues(){},setValueAtTime(){},linearRampToValueAtTime(v){this.value=v}},connect(){}}),
    decodeAudioData:async buf=>({id:Buffer.from(buf).toString(),duration:64}),
    createBufferSource:()=>({connect(g){this.out=g},start(t,offset){assert(Math.abs(offset-((t-.035)%64))<.001);mix[this.buffer.id]=this.out.gain}})}
  const game={sound:false,musicLevel:1,enemies:[]}
  for(const [t,id] of [[0,'road'],[65,'brook'],[129,'dusk'],[193,'road'],[201,'inn'],[210,'vault'],[212,'battle'],[214,'guardian'],[221,'harbor'],[226,'remains'],[231,'summit'],[257,'tide'],[264,'pursuit']]){
    audio.currentTime=t
    game.cycle=Number(t>=221)
    game.town=id==='inn'||id==='harbor'
    game.deep=id==='vault'||id==='remains'
    game.enemies=(id==='battle'||id==='pursuit')?[{}]:['guardian','summit'].includes(id)?[{boss:true}]:[]
    if(id==='battle'||id==='pursuit'){
      music(audio,game)
      assert(!mix[id])
      audio.currentTime+=.9
    }
    music(audio,game)
    await new Promise(resolve=>setImmediate(resolve))
    music(audio,game)
    assert.deepEqual(Object.keys(mix).filter(k=>mix[k].value>0),[id])
  }
  // After the final fade, only the active arrangement should remain.
  audio.currentTime=311
  music(audio,game)
  assert.deepEqual(activeMusic(),['pursuit'])
  console.log('PASS released silent music buffers after transitions')
  const {schools}=await import('./src/skills.js')
  const ids=['vanguard','ranger','reaver','arcanist'].flatMap(archetype=>schools({archetype}).map(s=>s.icon)).concat(['dash','blink','push','pull'])
  const art={...require('./skill-art.cjs'),...(await import('./src/extra-icons.js')).extraIcons}
  for(const id of ids.filter(k=>k.startsWith('ink'))){
    const raw=fs.readFileSync('assets/'+id+'.webp')
    assert.equal((await require('sharp')(raw).metadata()).format,'webp')
    art[id]=raw.toString('base64')
  }
  assert(ids.every(id=>art[id]))
  assert.equal(new Set(ids.map(id=>art[id])).size,36)
  console.log('PASS all twelve transitions on the same clock and 36 unique skill glyphs')
})()
