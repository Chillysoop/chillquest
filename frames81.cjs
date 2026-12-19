// Run against the previous single-file build and this build on the same browser.
// Wrap the page's own animation loop. Wall times include software WebGL and
// compositor scheduling. The game sees a repeatable sequence of simulation deltas.
const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const {start}=await import('./active68.mjs'),{seeded}=await import('./src/atlas.js'),{order}=await import('./src/scout.js')
 Math.random=seeded(81)
 const travel=start(71,false)
 travel.wild=[]
 assert(order(travel,{x:travel.hero.x+23,z:travel.hero.z}))
 const fight=JSON.parse(fs.readFileSync('crowd64.json'))
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
 try{
 for(const [scene,g] of [['crowd',fight],['road',travel]]){
   const p=await b.newPage({viewport:{width:960,height:600}})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   Object.assign(g,{activeTourSeen:true,detail:1,userPaused:false,sound:false,musicLevel:0,voiceLevel:0,speed:scene==='road'?3:1})
   await p.addInitScript(g=>{
     localStorage.setItem('chillquest.campaign.v3',JSON.stringify(g))
     const raf=requestAnimationFrame.bind(window)
     let sim=0,active=false,prev,seen
     window.results=[]
     let seed=81
     Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
     window.requestAnimationFrame=fn=>raf(t=>{
       const before=performance.now(),stats=window.inkStats
       if(active && t!==seen)sim+=1000/60
       seen=t
       fn(active?sim:t)
       if(window.inkStats&&stats!==window.inkStats){
         window.results.push([prev?before-prev:0,performance.now()-before,inkStats.calls,inkStats.triangles,inkStats.geometries,inkStats.tiles,inkStats.built||0])
         prev=before
         if(!active)sim=t
         active=true
       }
     })
   },g)
   await p.goto(process.argv[2]?.startsWith('http')?process.argv[2]:pathToFileURL(process.argv[2]||'dist/Chillquest.html').href)
   await p.locator('#opening [data-menu=resume]').first().click()
   await p.waitForFunction(()=>results.length>=80,null,{timeout:150000})
   const rows=await p.evaluate(()=>results.slice(8,80))
   const stats=rows[0].map((_,i)=>{
     const v=rows.map(r=>r[i]).sort((a,b)=>a-b)
     return [.5,.9,1].map(q=>+v[Math.ceil(v.length*q)-1].toFixed(2))
   })
   console.log(scene,JSON.stringify({wall:stats[0],submit:stats[1],calls:stats[2],triangles:stats[3],geometries:stats[4],tiles:stats[5],built:stats[6]}))
   if(process.argv[3])await p.screenshot({path:process.argv[3]+scene+'.png'})
   assert.deepEqual(errors,[])
   await p.close()
 }
 }finally{await b.close()}
})()
