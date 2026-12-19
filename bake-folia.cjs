// Synchronized, looping arrangements of the public-domain La Follia theme.
// Arcangelo Corelli, Op.5 No.12, Adagio, Rome, Gasparo Pietra Santa, 1700.
// Reduce the violin and continuo to the recurring ground and upper line,
// vary doubling, articulation, register, continuo figuration and percussion.
// Run node bake-folia.cjs with ffmpeg on PATH (or set FFMPEG).
const {execFileSync}=require('node:child_process')
const fs=require('node:fs')
const sr=24000,beat=2/3,beats=96,frames=sr*beat*beats,tau=2*Math.PI
const ground={
 d:[38,45,53,57,62,65,74], a:[33,45,52,57,61,64,73],
 c:[36,43,52,55,60,64,76],f:[41,48,53,57,60,65,77],
}
const bars='dadcfcda'+'dadcfcd'+'d'
const mem=new Map()
function instrument(kind,key,len){
 const id=[kind,key,len].join('/')
 if(mem.has(id))return mem.get(id)
 const pitch=440*2**((key-69)/12), hold=len*beat
 const pluck=kind==='lute',hit=kind==='skin',soft=kind==='felt'||kind==='nylon'||kind==='harp',brass=kind==='horn',short=kind==='bow'
 const attack=hit?.005:pluck?.009:short?.038:brass?.16:soft?(kind==='felt'?.036:.018):.43
 const tail=hit?.36:pluck?.83:short?.25:soft?1.35:.72
 const wave=new Float32Array(Math.ceil((hold+tail)*sr))
 let seed=893+key,wind=0,last=0
 const p=tau*pitch
 for(let i=0;i<wave.length;i++){
  const x=i/sr, env=Math.min(1,x/attack)*Math.min(1,Math.max(0,(hold+tail-x)/tail))**2
  const noise=((seed=Math.imul(1664525,seed)+1013904223|0)/2147483648)
  wind+=.14*(noise-wind)
  const v=p*x+(pluck?.001:.035)*Math.sin(30*x)*Math.min(1,x*2)
  let sample
  if(hit)sample=Math.exp(-6*x)*(Math.sin(p*x+5.7*(1-Math.exp(-31*x)))+.4*Math.sin(v*1.527)+wind*2.1*Math.exp(-18*x))
  else if(pluck)sample=Math.exp(-2.4*x)*(Math.sin(v)+.48*Math.sin(2.003*v)*Math.exp(-x*2)+.22*Math.sin(3.006*v)*Math.exp(-x*3)+.17*Math.sin(4.012*v)*Math.exp(-x*6)+wind*.37*Math.exp(-x*62))
  else if(soft){
   const rate=kind==='felt'?.92:kind==='nylon'?1.9:1.35
   const u=p*x
   sample=Math.exp(-rate*x)*(.71*Math.sin(u)+.29*Math.sin(u*1.0016)
    +(kind==='felt'?.19:.34)*Math.sin(u*2.001)*Math.exp(-x*2)
    +(kind==='harp'?.23:.095)*Math.sin(u*3.004)*Math.exp(-x*4))
  }
  else {
   let rich=0
   const k=short?.00083:.00143
   for(let n=1;n<=(brass?8:5);n++)rich+=(Math.sin(n*v)+Math.sin(n*v*(1+k)+n*.77))*(n===1?.57:(brass?.65:.39)/n)
   sample=(rich+.12*wind)*(short?Math.exp(-3*x):.91+.09*Math.sin(4*x))
  }
  last+=.67*(sample-last)
  wave[i]=last*env
 }
 mem.set(id,wave);return wave
}
fs.mkdirSync('assets/folia',{recursive:true})
const arrangements=['road','brook','dusk','inn','vault','battle','guardian','harbor','remains','summit','tide','pursuit']
for(const layer of arrangements){
 if(process.argv.length>2&&!process.argv.slice(2).includes(layer))continue
 const mix=new Float32Array(frames)
 const boss=layer==='guardian',fight=layer==='battle'||boss,underground=layer==='vault'
 function add(at,kind,n,d,amount){
   const index=Math.floor((at*beat*sr)+.5),data=instrument(kind,n,d)
   for(let i=0;i<data.length;i++)mix[(index+i)%frames]+=data[i]*amount
 }
 for(let bar=0;bar<32;bar++){
   const k=bar%16
   function play(notes,at,len){
     const [bass,low,third,fifth,upper,top,lead]=notes
     const second=bar>=16
     // Same Corelli ground, repeats, upper voice, tuning and beat as the road.
     // Only the orchestration changes across the far bank.
     // Two more voicings of the same 1700 Adagio, with the same
     // repeat and cadence. No flute or high-register lead.
     if(layer==='tide'||layer==='pursuit'){
       const chase=layer==='pursuit'
       add(at,chase?'bow':'felt',bass,len,.21)
       add(at+.025,chase?'strings':'nylon',lead-12,len*.92,chase?.092:.205)
       add(at+.08,'felt',third,len*.86,.094)
       if(chase){
         for(let i=0;i<len*2;i++) add(at+i*.5,'bow',[low,fifth,third,upper,fifth,third][i],.33,i%2?.066:.119)
         add(at,'skin',bass,.34,.132)
         if(second&&len>2)add(at+2,'skin',low,.29,.074)
       }else{
         add(at+.17,'strings',fifth,len*.81,.034)
         add(at+len*.46,'felt',second?upper:low,len*.57,.094)
         if(second)add(at+len*.74,'harp',fifth,len*.31,.056)
       }
       return
     }
     if(['harbor','remains','summit'].includes(layer)){
       const shore=layer==='harbor', crypt=layer==='remains'
       add(at,shore?'nylon':'strings',bass,len,.15)
       add(at+.035,shore?'harp':crypt?'felt':'nylon',lead-12,len*.94,crypt?.14:.23)
       add(at+.07,shore?'strings':'felt',third,len*.89,shore?.048:.084)
       if(!shore)add(at+.08,'strings',fifth,len*.81,crypt?.057:.076)
       if(second||shore)add(at+len*.49,crypt?'nylon':'harp',second?fifth:low,len*.48,.068)
       if(!crypt&&!shore)add(at,'bow',low,len*.61,.15)
       return
     }
     if(!fight&&!underground){
       const water=layer==='brook', evening=layer==='dusk', town=layer==='inn'
       const keys=water?'harp':town?'felt':'nylon'
       add(at,evening?'strings':'felt',bass,len,evening?.108:.174)
       add(at+.035,evening?'felt':keys,lead-12,len*.94,evening?.22:.26)
       if(evening){
         add(at+.13,'strings',third,len*.87,.055)
         if(second)add(at+.32,'nylon',fifth,len*.8,.07)
       }else if(town){
         add(at+.09,'felt',third,len*.87,.093)
         add(at+.13,'felt',fifth,len*.83,.062)
         if(len>2)add(at+1.5,'nylon',second?top:low,1.15,.085)
       }else if(water){
         const roll=second?[third,low,fifth,top]:[low,third,fifth,upper]
         roll.forEach((note,i)=>add(at+i*len/4,'harp',note,len*.67,i===3?.064:.102))
       }else{
         add(at,'strings',low,len*.85,.038)
         add(at+.61,'nylon',third,len*.69,.107)
         if(len>2)add(at+1.55,'nylon',second?top:fifth,1.47,.085)
       }
       return
     }
     add(at,'strings',bass,len,underground?.26:.165)
     add(at+.04,'strings',fifth,len*.84,underground?.076:.052)
     if(underground){
       add(at,'lute',low,len*.6,.09)
       add(at+.53,'lute',third,len*.58,.042)
       if(second) add(at+1.01,'lute',upper,len*.6,.052)
       if(second||bar%4===0)add(at+.045,'strings',lead-12,len*.81,.09)
       if(k%2===0)add(at+.025,'skin',bass,.45,.096)
     } else {
       add(at,boss?'horn':'strings',lead-12,len*.78,boss?.147:.115)
       add(at+.036,'strings',lead,len*.77,boss?.08:.07)
       const divisions=boss||second?4:2
       for(let n=0;n<len*divisions;n++){
         const chord=[low,third,fifth,upper,top,upper,fifth,third]
         add(at+n/divisions,'bow',chord[n%8],.38/divisions,(n%2?.064:.102)*(boss?1.1:1))
       }
       for(let n=0;n<len;n++){
         add(at+n,'bow',bass,.27,n?.091:.172)
         if(n===0||boss||n===2)add(at+n,'skin',n===0?38:45,.27,n===0?.202:boss?.14:.093)
         if(boss&&n===1&&len>2)add(at+1.5,'skin',45,.16,.079)
       }
     }
   }
   play(ground[bars[k]],bar*3,k===14?1.5:3)
   if(k===14)play(ground.a,bar*3+1.5,1.5)
 }
 const out=new Float32Array(frames)
 let energy=0
 for(let i=0;i<frames;i++){
   let s=mix[i]
   for(let n=1;n<=11;n++)s+=mix[(i+frames-1653*n-72*n*n)%frames]*(underground?.21:.119)*(.86**n)
   out[i]=s
   energy+=s*s
 }
 const amp=(fight||underground?.145:.091)/Math.sqrt(energy/frames)
 for(let i=0;i<frames;i++)out[i]=Math.tanh(out[i]*amp)
 execFileSync(process.env.FFMPEG||'ffmpeg',['-loglevel','error','-y','-f','f32le','-ar',String(sr),'-ac','1','-i','pipe:0','-b:a','64k','-metadata','title=La Follia - '+layer,'-metadata','artist=Corelli - Chillquest adaptation','assets/folia/'+layer+'.mp3'],{input:Buffer.from(out.buffer)})
 console.log('Rendered',layer,frames/sr,'seconds')
}
