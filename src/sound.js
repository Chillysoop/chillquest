import {outdoors} from './air.js'
import {foley} from './foley.js'
import { rotation, takeActions } from './combat-audio.js'
import { impactStyle } from './impact.js'
// Short aperiodic foley. Filtered noise, clacks and separate impact
// transients share a bounded mixer. No sounds consume gameplay RNG.
const samples = {
  click: [0.052, 0.12, 0.66],
  pin: [0.14, 0.24, 0.18],
  page: [0.32, 0.15, 0.42],
  ferry: [0.82, 0.34, 0.16],
  shift: [0.52, 0.24, 0.095],
  cut: [0.23, 0.36, 0.17],
  chop: [0.29, 0.43, 0.082],
  crush: [0.34, 0.51, 0.054],
  reap: [0.36, 0.39, 0.25],
  thrust: [0.14, 0.32, 0.49],
  bow: [0.23, 0.26, 0.62],
  cast: [0.3, 0.23, 0.36],
  fire: [0.52, 0.38, 0.063],
  storm: [0.34, 0.24, 0.88],
  frost: [0.29, 0.18, 0.78],
  venom: [0.32, 0.22, 0.16],
  void: [0.47, 0.31, 0.059],
  hit: [0.126, 0.41, 0.17],
  crit: [0.22, 0.48, 0.27],
  block: [0.15, 0.32, 0.47],
  hurt: [0.22, 0.46, 0.069],
  smash: [0.41, 0.32, 0.38],
  loot: [0.28, 0.17, 0.83],
  rare: [0.45, 0.22, 0.59],
  fall: [0.46, 0.4, 0.076],
  heavy: [0.63, 0.53, 0.048],
  plank:[.18,.33,.086], brush:[.28,.19,.25], stoneStep:[.136,.26,.31],
  reeds:[.68,.23,.19],surf:[1.35,.36,.086],drip:[.36,.29,.19],
  splash:[.31,.33,.17],anvil:[.21,.38,.43],steam:[.74,.21,.19],crumble:[.5,.32,.088],
}
export function noise(which, rate) {
  const [length, gain, band] = samples[which]
  const data = new Float32Array(Math.ceil(rate * length))
  let seed = 327 + which.charCodeAt(0) * 139 + which.length,
    low = 0,
    mid = 0
  const sweep = ['cut', 'thrust', 'chop', 'crush', 'reap', 'cast', 'void'].includes(which)
  const bits = ['smash', 'loot', 'rare', 'storm', 'fire', 'frost'].includes(which)
  for (let i = 0; i < data.length; i++) {
    const t = i / data.length
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const r = seed / 2147483648 - 1
    low += 0.034 * (r - low)
    mid += band * (sweep ? 0.4 + Math.sin(Math.PI * t) * 0.65 : 1) * (r - mid)
    let env = Math.min(1, t * 95) * (1 - t) ** 2
    if (sweep) env = Math.sin(Math.PI * t) ** 1.65
    if (bits) {
      const q = (t * 6.25 + t * t * 4) % 1
      env = (0.13 + (1 - q) ** 4) * (1 - t)
    }
    let body = mid
    if (['hit', 'crit', 'fall', 'hurt', 'heavy', 'crush', 'chop', 'fire'].includes(which)) body += low * 2.3
    if (['loot', 'rare', 'storm', 'frost', 'bow', 'block'].includes(which)) body -= low * 1.4
    if (which === 'bow') env *= 0.1 + 0.9 * Math.exp(-t * 12) + 0.65 * Math.exp(-Math.abs(t - 0.35) * 9)
    if (which === 'heavy') env += 0.36 * Math.exp(-Math.abs(t - 0.29) * 12)
    if (which === 'page')
      env =
        (Math.sin(Math.PI * t) ** 2 + 0.7 * Math.exp(-Math.abs(t - 0.18) * 32)) *
        (0.6 + 0.4 * Math.cos(t * 17))
    if (which === 'pin') env *= 1 + 2 * Math.exp(-Math.abs(t - 0.3) * 38)
    if (which === 'shift' || which === 'ferry') {
      body = mid - low + low * 2 * (1 - t)
      env = Math.sin(Math.PI * t) ** 2 * (0.66 + 0.2 * Math.sin(t * 25) + 0.11 * Math.sin(t * 73))
      if (which === 'ferry')
        env *= 0.35 + Math.exp(-Math.abs(t - 0.33) * 18) + Math.exp(-Math.abs(t - 0.66) * 23)
    }
    if(which==='brush'||which==='steam')env=Math.sin(Math.PI*t)**1.7*(.7+.23*Math.sin(i*.0037))
    if(which==='reeds'||which==='surf'){
      const wash=which==='surf'
      body=wash?low+mid*.52:mid-low*.97
      env=Math.sin(t*Math.PI)**1.8*(.61+.24*Math.sin(t*(wash?11:43))+.15*Math.cos(t*72))
    }
    if(which==='drip'){
      body=low*.78+mid
      env*=.16+Math.exp(-Math.abs(t-.085)*53)+.41*Math.exp(-Math.abs(t-.33)*41)
    }
    if(which==='splash')env=Math.sin(Math.PI*t)**1.28*(.62+.28*Math.sin(t*33+t*t*24))
    if(which==='plank'||which==='stoneStep')body=(mid+low*2.25)*(1+Math.exp(-Math.abs(t-.29)*28))
    if(which==='anvil')body=mid*(.42+1.65*Math.exp(-t*28))+low*.9
    if(which==='crumble')env*=(.33+Math.abs(Math.sin(t*25+t*t*18)))
    data[i] = Math.tanh(body * gain * env)
  }
  return data
}
export function cue(f) {
  if(f.vapor)return 'steam'
  if(f.ignition)return f.ignition
  if (f.type === 'text' && f.moored) return 'ferry'
  if (f.type === 'death') return f.major ? 'heavy' : f.kind==='stone'?'crumble':'fall'
  if (f.type === 'swing') return f.style || 'cut'
  if (f.type === 'arrow') return 'bow'
  if (f.type === 'bolt') return f.weapon ? 'cast' : 'storm'
  if (f.type === 'drop') return f.rarity >= 3 || f.infused || f.jackpot ? 'rare' : 'loot'
  if (f.type === 'splinters') return 'smash'
  if (f.type === 'impact' && f.contact) return 'block'
  if (f.type === 'impact')
    return f.crit ? 'crit' : f.element && samples[f.element] ? f.element : f.direct ? 'hit' : null
  if (f.type === 'burst' && f.element === 'fire') return 'fire'
  if (f.type === 'text' && ['hurt', 'block'].includes(f.kind)) return f.kind
}
const heard = new WeakSet(),
  cache = new Map(),
  last = new Map()
let bus
const incidental = new Map()
// UI, loot, impacts and actions share a soft top end. Catch peaks after
// combining the layers, so simultaneous casts don't add up to a big jump.
function outputBus(audio) {
  if (bus) return bus
  bus = audio.createBiquadFilter()
  bus.type = 'highshelf'
  bus.frequency.value = 2150
  bus.gain.value = -6.5
  const soft = audio.createBiquadFilter()
  soft.type = 'lowpass'
  soft.frequency.value = 6800
  soft.Q.value = -3
  const compressor = audio.createDynamicsCompressor()
  compressor.threshold.value = -23
  compressor.knee.value = 14
  compressor.ratio.value = 4
  compressor.attack.value = .003
  compressor.release.value = .24
  const trim = audio.createGain()
  trim.gain.value = .29
  bus.connect(soft).connect(compressor).connect(trim).connect(audio.destination)
  return bus
}
function playClip(audio, buffer, x, gain, rate, at, ended) {
  const src = audio.createBufferSource()
  src.buffer = buffer
  src.playbackRate.value = rate
  const channel = audio.createGain()
  channel.gain.setValueAtTime(0,at)
  channel.gain.linearRampToValueAtTime(gain,at+.009)
  channel.connect(outputBus(audio))
  const pan = x && audio.createStereoPanner ? audio.createStereoPanner() : null
  if (pan) {
    pan.pan.value = Math.max(-0.4, Math.min(0.4, x / 14))
    src.connect(pan).connect(channel)
  } else src.connect(channel)
  src.onended = () => {
    src.disconnect()
    pan?.disconnect()
    channel.disconnect()
    ended(src)
  }
  src.start(at)
  return () => {
    const t = audio.currentTime
    channel.gain.cancelScheduledValues(t)
    channel.gain.setTargetAtTime(0,t,.006)
    src.stop(t+.025)
  }
}

export function sound(audio, which, x = 0, level = 1) {
  if (!audio || audio.state !== 'running' || !samples[which] || incidental.size >= 7) return
  const now = audio.currentTime
  if (now - (last.get(which) ?? -1) < (which === 'click' ? .065 : .145)) return
  last.set(which, now)
  const sample = recorded.get(which)
  if (!sample && !cache.has(which)) {
    const data = noise(which, audio.sampleRate)
    const buffer = audio.createBuffer(1, data.length, audio.sampleRate)
    buffer.copyToChannel(data, 0)
    cache.set(which, buffer)
  }
  const ticket={}
  const volume=level * (sample ? levels[which] : .74) / Math.sqrt(1+.36*incidental.size)
  const stop=playClip(audio, sample || cache.get(which), x, volume,
    .96 + .036 * Math.sin(14.27 * now), now, () => incidental.delete(ticket))
  incidental.set(ticket,stop)
}

// Keep the priority pool separate so loot and splash damage cannot steal a cast.
// Effects decode once on demand. Preload only the current heroes' equipment.
const takes = new Map(), live = new Map()
const combatTake = rotation()
let generation = 0
function bufferFor(audio,id) {
  if (!takes.has(id)) takes.set(id,decode(audio,'action_'+id))
  return takes.get(id)
}
export function warmSounds(audio,g) {
  if (!g.sound || !audio) return
  for (const unit of [g]) {
    if (!unit) continue
    const kind = unit.archetype || 'vanguard'
    const keys = [unit.gear[0]?.weapon, ...unit.slots.map(i=>kind+'_'+i)]
    for (const key of keys) if (key) {
      for(let i=0;i<3;i++) bufferFor(audio,key+'_'+i)
    }
  }
}
export function silenceActions(g) {
  takeActions(g)
  generation++
  for (const stop of incidental.values()) stop()
  incidental.clear()
  for (const stop of live.values()) stop()
  live.clear()
}
function playTake(audio,g,key,x,level,delay=0) {
  const take = combatTake(key)
  const at = audio.currentTime + delay
  const epoch = generation
  bufferFor(audio,key+'_'+take).then(buffer=>{
    if (!g.sound || epoch!==generation || document.hidden || audio.state!=='running') return
    if (audio.currentTime-at>.19) return
    if (!buffer) {
      sound(audio, fallback(key), x, level)
      return
    }
    if(live.size>=11){
      const oldest=live.keys().next().value
      live.get(oldest)()
      live.delete(oldest)
    }
    const ticket={}
    const stop=playClip(audio,buffer,x,level,1,Math.max(audio.currentTime,at),()=>live.delete(ticket))
    live.set(ticket,stop)
  })
}
function fallback(key) {
  const style = impactStyle(key)
  if (style==='draw') return 'bow'
  return ['cast','fire','storm','ferry','frost'][key.split('_')[1]] || style
}
export function fieldSound(g, audio, dialogue=false) {
  const batch=takeActions(g)
  const audible=g.sound && !document.hidden && audio?.state==='running'
  const duck=dialogue ? .34 : 1
  foley(g,audible&&g.ambience!==false&&!dialogue?(id,x,n)=>sound(audio,id,x,n):null)
  if(audible && batch) {
    // Several auto skills can fire on a single tick. Separate their attacks,
    // with the quieter class layer just behind each basic weapon stroke.
    const spacing=Math.min(.062,.19/batch.length)
    const mix=duck/Math.sqrt(1+.6*(batch.length-1)+.17*live.size)
    batch.forEach(({key,weapon,x},i)=>{
      const pan=x-g.hero.x
      const gain=mix
      const when=i*spacing
      if(weapon)playTake(audio,g,weapon,pan,gain*.53,when)
      playTake(audio,g,key,pan,gain*(weapon ? .25 : .63),when+(weapon ? .022 : 0))
    })
  }
  for(const f of g.fx) {
    if(heard.has(f))continue
    heard.add(f)
    if(!audible)continue
    const id=cue(f)
    if(!id)continue
    // Don't double a hero's launch or play the same spell for every target.
    if(batch && (f.type==='swing'||((f.type==='arrow'||f.type==='bolt')&&f.weapon)))continue
    if(batch && !f.evil && ((id==='fire'&&batch.some(v=>v.key.endsWith('_1'))) ||
       (id==='storm'&&batch.some(v=>v.key.endsWith('_2')))))continue
    const accent=batch && ['hit','fire','storm','frost','venom','void','bow'].includes(id)
    sound(audio,id,f.x-g.hero.x,duck*(accent ? .26 : 1))
  }
}

// The ElevenLabs recordings are local to the standalone file. Only decoded
// buffers and gain nodes live in the mixer. Saves contain user preferences.
const recorded = new Map()
const levels = {
  loot: 0.19,
  rare: 0.22,
  crit: 0.44,
  cut: 0.14,
  heavy: 0.24,
  fire: 0.16,
  frost: 0.25,
  storm: 0.23,
}
let prepared = false
export function prepare(audio) {
  if (prepared) return
  prepared = true
  for (const k of Object.keys(levels))
    decode(audio, k).then((buffer) => {
      if (buffer) recorded.set(k, buffer)
    })
}
export async function decode(audio, id) {
  try {
    const asset=art['audio_'+id]
    if(/^\/clips\/[a-f0-9]{20}\.mp3$/.test(asset)){
      const r=await fetch(asset,{mode:'same-origin',credentials:'same-origin'})
      if(!r.ok)return null
      return await audio.decodeAudioData(await r.arrayBuffer())
    }
    const data = atob(asset.split(',')[1])
    return await audio.decodeAudioData(Uint8Array.from(data, (c) => c.charCodeAt(0)).buffer)
  } catch {
    return null
  }
}

// A continuous non-tonal bed for each place. Use an independent noise stream
// so a muted run and a run with sound have identical combat and loot rolls.
export function landscape(kind, rate) {
  const town = kind === 'hearth',
    cave = kind === 'cavern'
  const out = new Float32Array(rate * 7)
  const rain=kind==='rain', river=kind==='river'
  let seed = river?411:rain?523:171,
    slow = 0,
    body = 0,
    fine = 0,
    burst = 0
  const next = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  for (let i = 0; i < out.length; i++) {
    const n = next() * 2 - 1
    slow += (n - slow) * 0.005
    body += (n - body) * (town ? 0.105 : cave ? 0.016 : 0.042)
    fine += (n - fine) * 0.31
    if (town && next() < 4 / rate) burst = 0.1 + next() * 0.37
    burst *= 0.998
    const t = i / out.length
    const wind = 0.7 + 0.21 * Math.sin(t * 2 * Math.PI) + 0.08 * Math.sin(t * 6 * Math.PI)
    const edge = Math.min(1, t * 66, (1 - t) * 66)
    if(river){
      const lap=.44+.44*Math.sin(t*4*Math.PI+.6*Math.cos(t*6*Math.PI))
      out[i]=(slow*1.36+body*.54+(fine-body)*.089*lap)*(.68+.22*lap)*edge
      continue
    }
    if(rain){
      if(next()<69/rate)burst=.07+.48*next()
      burst*=.989
      out[i]=((fine-body)*(.093+burst)+body*.23)*edge
      continue
    }
    out[i] = ((body - slow) * wind + (fine - body) * burst + (cave ? slow * 1.7 : 0)) * edge
  }
  return out
}
const tracks = {},
  beds = {}
let lastMix = '',
  afterDanger = 0,
  afterBattle = 0,
  battleSince,
  scoreStart, sounding,
  previous,
  prevPlace
const place = (g) => (g.town ? 'hearth' : g.deep ? 'cavern' : 'wind')
// All twelve arrangements of Corelli's Folia share this clock and loop boundary.
// The first visit to each setting decodes that part. Keep the old part audible
// while decoding and join the new one at the same beat.
const ready = new Set()
const loops=new Map()
export const activeMusic=()=>Array.from(loops.keys())
// A silent loop still consumes a full decoded audio buffer. Keep the most
// recent two transitions warm, and never dispose a channel mid-crossfade.
function trimLoops(now){
  for(const [id,loop] of loops){
    if(id===sounding||now-loop.used<3.2||(loops.size<=3&&now-loop.used<45))continue
    loop.src.stop?.()
    loop.src.disconnect?.()
    tracks[id].disconnect?.()
    delete tracks[id]
    ready.delete(id)
    loops.delete(id)
  }
}
function playLoop(audio, gain, buffer, layer) {
  if (!buffer) return
  const src = audio.createBufferSource()
  src.buffer = buffer
  src.loop = true
  src.connect(gain)
  if (!layer) return src.start()
  const start = audio.currentTime + .035
  scoreStart ??= start
  src.loopEnd = Math.min(64, buffer.duration)
  src.start(start, (start-scoreStart) % 64)
  loops.set(layer,{src,used:audio.currentTime})
  ready.add(layer)
  lastMix = ''
}
function channel(audio,track) {
  const gain = audio.createGain()
  gain.gain.value = 0
  if(track && audio.createBiquadFilter) {
    // The danger recordings run about four dB hotter than the road.
    const tone=audio.createBiquadFilter()
    tone.type='highshelf'
    tone.frequency.value=2300
    tone.gain.value=['road','brook','dusk','inn','harbor','tide'].includes(track)?-5:-3
    const trim=audio.createGain()
    trim.gain.value=['vault','battle','guardian'].includes(track) ? .69 : 1
    gain.connect(tone).connect(trim).connect(audio.destination)
  } else gain.connect(audio.destination)
  return gain
}
// Do not restart an existing ramp when a different channel changes.
const destinations=new WeakMap()
function fade(node, t, value, seconds) {
  const last=destinations.get(node)
  if(last?.value===value && (last.until<=t+seconds || last.speed===seconds))return
  destinations.set(node,{value,until:t+seconds,speed:seconds})
  const v = node.gain
  const now = v.value
  v.cancelScheduledValues(t)
  v.setValueAtTime(now, t)
  // A shallow power curve avoids the volume dip halfway through a transition.
  if(seconds>1&&now!==value){
    for(let i=1;i<=8;i++){
      const u=i/8
      const ease=u*u*(3-2*u)
      const curve=value>now?Math.sin(ease*1.36)/Math.sin(1.36):1-Math.sin((1-ease)*1.36)/Math.sin(1.36)
      v.linearRampToValueAtTime(i===8?value:now+(value-now)*curve,t+seconds*u)
    }
  }else v.linearRampToValueAtTime(value,t+seconds)
}
// Keep environmental gains independent of the music fade. All beds have
// fixed-size buffers and remain silent when ambient audio is disabled.
const layers=new Map()
function texture(audio,id,level,pan,t,instant){
  let entry=layers.get(id)
  if(!entry && !level)return
  if(!entry){
    const gain=audio.createGain()
    gain.gain.value=0
    const stereo=audio.createStereoPanner?.()
    if(stereo)gain.connect(stereo).connect(audio.destination)
    else gain.connect(audio.destination)
    const rate=Math.min(24000,audio.sampleRate)
    const samples=landscape(id,rate)
    const buffer=audio.createBuffer(1,samples.length,rate)
    buffer.copyToChannel(samples,0)
    playLoop(audio,gain,buffer)
    layers.set(id,entry={gain,stereo})
  }
  fade(entry.gain,t,level,instant ? .06 : .43)
  if(entry.stereo)entry.stereo.pan.setTargetAtTime(pan,t,.23)
}
let nextUpdate=0,priorMix,failedAt=-Infinity
function nearSound(audio,g,t,level){
  const emphasis=g.enemies.length?level*.61:level
  if(t<nextUpdate&&priorMix===emphasis)return
  nextUpdate=t+.13
  priorMix=emphasis
  const air=level?outdoors(g):null
  const tide=air?air.shore**1.45:0
  texture(audio,'river',emphasis*1.3*tide,air?Math.tanh(air.dx*.32)*.48:0,t,!level)
  texture(audio,'rain',emphasis*.87*(air?.rain||0),0,t,!level)
  if(beds.wind&&level)fade(beds.wind,t,air?emphasis*(.84+.21*air.gust+.24*air.weather):level,.4)
}
export function music(audio, g, muted = false, duck = false) {
  if (!audio) return
  const quiet = muted || document.hidden
  const t = audio.currentTime
  trimLoops(t)
  const where = place(g)
  const volume = quiet ? 0 : [0, 0.105, 0.21, 0.36][g.musicLevel || 0] || 0
  const bed = !quiet && g.sound && g.ambience !== false && audio.state === 'running'
  if (previous !== g) {
    previous = g
    nextUpdate=0
    battleSince = null
    prevPlace = where
    afterBattle = afterDanger = 0
  }
  if (where !== prevPlace) {
    if (bed) sound(audio, 'shift',0,duck ? .2 : .56)
    nextUpdate=0
    prevPlace = where
    battleSince = null
    afterBattle = afterDanger = 0
  }
  if (!g.enemies.length && g.phase !== 'fight') battleSince = null
  if (g.phase === 'dead' || g.phase === 'win') afterBattle = afterDanger = 0
  else {
    const major=g.enemies.some(e=>e.boss||e.bossKey||e.namedLeader)
    // A boss replaces the whole previous fight tail. Only surviving
    // ordinary enemies can start a fresh battle transition.
    if(major){
      afterDanger=t+2.6
      afterBattle=0
      battleSince=null
    }
    // Leave the exploration phrase alone for a one-hit encounter. A second
    // pack during the tail of a fight keeps the same arrangement playing.
    if (!major && g.enemies.length) {
      battleSince ??= t
      if (afterBattle > t || t-battleSince > .85) afterBattle = t + 3.1
    }
  }
  const verse = Math.floor(Math.max(0,t-(scoreStart??t))/64)%3
  const track = afterDanger > t ? (g.cycle?'summit':'guardian') : afterBattle > t ? (g.cycle?'pursuit':'battle')
    : g.deep || (g.castle&&!g.town) ? (g.cycle?'remains':'vault') : g.town ? (g.cycle?'harbor':'inn') : (g.cycle?['brook','tide','dusk']:['road','brook','dusk'])[verse]
  const level = volume * (duck ? 0.38 : 1) * (g.town ? 0.68 : 1)
  const ambience = !bed
    ? 0
    : (g.town ? 0.038 : g.deep ? 0.059 : 0.039) * (duck ? 0.36 : g.enemies.length ? 0.28 : 1)
  const key = track + '/' + where + '/' + level + '/' + ambience
  nearSound(audio,g,t,where==='wind'?ambience:0)
  if (lastMix === key && (!level || tracks[track] || t-failedAt<12)) return
  lastMix = key
  if (level && !tracks[track]) {
    const gain = (tracks[track] = channel(audio,track))
    decode(audio, track).then((buffer) => {
      if(buffer)return playLoop(audio,gain,buffer,track)
      // Don't retry on every frame after a network failure. A change of
      // setting or scene will get another chance, without stopping play.
      if(tracks[track]===gain){delete tracks[track];failedAt=audio.currentTime}
      gain.disconnect?.()
    })
  }
  if (ambience && !beds[where]) {
    const gain = (beds[where] = channel(audio))
    const data = landscape(where, audio.sampleRate)
    const buffer = audio.createBuffer(1, data.length, audio.sampleRate)
    buffer.copyToChannel(data, 0)
    playLoop(audio, gain, buffer)
  }
  if (ready.has(track) && level && track!==sounding) {
    if(loops.has(sounding))loops.get(sounding).used=t
    sounding=track
    loops.get(track).used=t
  }
  if(!level && sounding){
    loops.get(sounding).used=t
    sounding=null
  }
  for (const [id, node] of Object.entries(tracks))
    fade(node, t, id === (sounding || track) ? level : 0, !level ? 0.065 : duck ? 0.22 : ['guardian','summit'].includes(track) ? 1.2 : 2.1)
  for (const [id, node] of Object.entries(beds))
    if(id!=='wind'||where!=='wind'||!g.hero||!ambience)fade(node,t,id===where?ambience:0,ambience ? .75 : .06)
    else if(!destinations.has(node))fade(node,t,ambience,.75)
}
