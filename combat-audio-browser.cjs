const assert=require('node:assert/strict')
const fs=require('node:fs')
const {createHash}=require('node:crypto')
const esbuild=require('esbuild')
module.exports=async(p)=>{
  const G=await import('./src/game.js')
  const look={}
  const bytes={}
  for(const file of fs.readdirSync('assets/combat').filter(f=>f.endsWith('.mp3'))){
    const raw=fs.readFileSync('assets/combat/'+file)
    const name=file.slice(0,-4)
    look[createHash('sha256').update(raw).digest('hex')]=name
    bytes['audio_action_'+name]='data:audio/mpeg;base64,'+raw.toString('base64')
  }
  p.setDefaultTimeout(23000)
  const g=G.fresh('vanguard',441)
  const foe=g.wild[0]
  Object.assign(foe,{hp:50000,max:50000,x:1.3,z:0,originX:1.3,originZ:0,speed:0,cd:90,special:90})
  Object.assign(g,{phase:'fight',wild:[],enemies:[foe],sound:true,userPaused:true,musicLevel:0,ambience:false})
  g.gear[0].weapon='blade'
  await p.addInitScript(({g,look})=>{
    localStorage.setItem('chillquest.campaign.v3',JSON.stringify(g))
    const names=new WeakMap()
    const decode=AudioContext.prototype.decodeAudioData
    const start=AudioBufferSourceNode.prototype.start
    window.actionsHeard=[]
    AudioContext.prototype.decodeAudioData=async function(data){
      const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),n=>n.toString(16).padStart(2,'0')).join('')
      const b=await decode.call(this,data)
      if(look[digest]) names.set(b,look[digest])
      return b
    }
    AudioBufferSourceNode.prototype.start=function(...args){
      if(names.has(this.buffer))actionsHeard.push(names.get(this.buffer))
      return start.apply(this,args)
    }
  },{g,look})
  await p.reload()
  await p.locator('#opening [data-menu=resume]').first().click()
  await p.locator('#pause[aria-label=Resume]').click()
  await p.waitForFunction(()=>actionsHeard.filter(n=>n.startsWith('blade_')).length>=6)
  await p.locator('button[data-act=settings]').first().click()
  assert.equal(await p.locator('[data-listen]').count(),0)
  await p.locator('button[data-act=sound]').click()
  await p.keyboard.press('Escape')
  await p.waitForTimeout(200)
  const heard=await p.evaluate(()=>actionsHeard)
  for(const prefix of ['blade_','vanguard_0_']){
    const hits=heard.filter(s=>s.startsWith(prefix))
    assert.equal(new Set(hits.slice(0,3)).size,3)
    assert.equal(new Set(hits.slice(3,6)).size,3)
    assert.notEqual(hits[2],hits[3])
  }
  await p.waitForTimeout(1500)
  assert.deepEqual(await p.evaluate(()=>actionsHeard),heard)
  console.log('PASS simultaneous weapon and class playback, automatic rotation and mute in live combat',heard.slice(0,12))
  // Render the production mixer in isolation to measure the loudest peaks,
  // including a crowded combat frame, with no sound sent to speakers.
  const q=await p.context().browser().newPage()
  try{
    const bundle=esbuild.buildSync({stdin:{contents:"export {fieldSound,prepare,sound} from './src/sound.js';export {queueAction} from './src/combat-audio.js'",resolveDir:process.cwd()},bundle:true,write:false,format:'iife',globalName:'mix'}).outputFiles[0].text
    await q.addScriptTag({content:bundle})
    for(const key of ['loot','rare','crit','cut','heavy','fire','frost','storm'])bytes['audio_'+key]='data:audio/mpeg;base64,'+fs.readFileSync('assets/chill/'+key+'.mp3').toString('base64')
    const result=await q.evaluate(async assets=>{
      window.art=assets
      const sr=32000
      const keys=Object.keys(assets).filter(n=>n.startsWith('audio_action_')&&n.endsWith('_0')).map(n=>n.slice(13,-2))
      const span=1.5
      const ctx=new OfflineAudioContext(1,(keys.length*3+17)*sr*span,sr)
      let loaded=0,old=true,unbalanced=0
      const legacy=[]
      const proxy=new Proxy(ctx,{get(t,k){
        if(k==='currentTime')return t.currentTime
        if(k==='state')return 'running'
        if(k==='decodeAudioData')return async bytes=>{
          const b=await ctx.decodeAudioData(bytes)
          let peak=0
          for(const x of b.getChannelData(0))peak=Math.max(peak,Math.abs(x))
          if(Number.isFinite(peak)&&peak>.001)loaded++
          if(old)legacy.push(+peak.toFixed(3))
          else if(!(peak>.01&&peak<.95))unbalanced++
          return b
        }
        return typeof t[k]==='function'?t[k].bind(t):t[k]
      }})
      const g={sound:true,seconds:0,hero:{x:0,z:0},enemies:[],fx:[]}
      const requests=[]
      const decode=ctx.decodeAudioData.bind(ctx)
      ctx.decodeAudioData=data=>{const r=decode(data);requests.push(r);return r}
      mix.prepare(proxy)
      const flush=async()=>{await Promise.all(requests.splice(0));await new Promise(r=>setTimeout(r,0))}
      await flush()
      old=false
      let rendering, time=0
      async function advance(){
        time+=span
        const paused=ctx.suspend(time)
        if(!rendering)rendering=ctx.startRendering()
        else await ctx.resume()
        await paused
      }
      for(const key of keys) for(let i=0;i<3;i++){
        mix.queueAction(g,key)
        mix.fieldSound(g,proxy)
        await flush()
        await advance()
      }
      for(const k of ['loot','rare','crit','cut','heavy','fire','frost','storm','page','click','pin','shift','ferry']){mix.sound(proxy,k);await advance()}
      for(let i=0;i<4;i++){
        for(const key of ['vanguard_1','arcanist_4','reaver_2','push','blink'])mix.queueAction(g,key)
        g.fx=[{type:'death',major:true,x:0},{type:'drop',rarity:4,x:0},{type:'impact',crit:true,x:0}]
        mix.fieldSound(g,proxy)
        await flush()
        if(i<3){time+=.18;const paused=ctx.suspend(time);await ctx.resume();await paused}
      }
      await ctx.resume()
      const wave=(await rendering).getChannelData(0)
      let peak=0,body=0,all=[]
      for(let i=0;i<wave.length;i++){
        peak=Math.max(peak,Math.abs(wave[i]))
        body+=wave[i]*wave[i]
        if(i%(sr*span)===sr*span-1){all.push(Math.sqrt(body/(sr*span)));body=0}
      }
      const sorted=all.slice(0,111).sort((a,b)=>a-b)
      return {peak,loaded,unbalanced,legacy,median:sorted[55],incidental:all.slice(111,124).map(n=>+n.toFixed(5)),silent:sorted.filter(x=>x<.0002).length,peakRms:Math.max(...all)}
    },bytes)
    console.log('Offline mixer',result)
    assert.equal(result.loaded,119)
    assert.equal(result.unbalanced,0)
    assert.equal(result.legacy.length,8)
    assert.equal(result.silent,0)
    assert(result.incidental.every(rms=>rms>0))
    assert(result.peak<.26&&result.peakRms<.042)
  }finally{await q.close()}
}
