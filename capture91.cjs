const {chromium}=require('playwright-core')
const path=require('path'),{pathToFileURL}=require('url'),{spawn}=require('child_process')
const {once}=require('events')
;(async()=>{
const G=await import('./src/game.js'),{seeded}=await import('./src/atlas.js')
const {learn}=await import('./src/skills.js')
const S=await import('./src/scout.js')
Math.random=seeded(608)
const a=G.fresh()
a.level=3
a.points=2
learn(a,0,1)
learn(a,0,4)
G.recalc(a)
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
try{
const p=await browser.newPage({viewport:{width:1280,height:800}})
p.on('pageerror',e=>console.log(e))
await p.addInitScript(g=>{
 localStorage.setItem('chillquest.campaign.v2',sessionStorage.next||JSON.stringify(g))
 const queue=[]
 window.requestAnimationFrame=cb=>queue.push(cb)
 let t=0
 window.advanceFrame=()=>{
  t=t?t+1000/24:performance.now()
  for(const fn of queue.splice(0))fn(t)
  return [document.querySelector('#location').innerText,document.querySelector('#trailText').innerText,document.querySelector('#boss').innerText].join(' ')
 }
},a)
await p.goto(pathToFileURL(path.resolve('dist/Chillquest.html')).href,{waitUntil:'load'})
await p.evaluate(()=>document.fonts.ready)
const client=await p.context().newCDPSession(p)
const fs=require('fs')
let last='',exiting=0
const click=async(x,z,button='right')=>{
await p.evaluate(([x,z,button])=>{
 const land=document.querySelector('#land'),r=land.getBoundingClientRect()
 land.dispatchEvent(new MouseEvent(button==='right'?'contextmenu':'click',{button:button==='right'?2:0,detail:1,bubbles:true,clientX:r.left+x*r.width,clientY:r.top+z*r.height}))
},[x,z,button])
}
await p.evaluate(()=>{
 const original=CanvasRenderingContext2D.prototype.fillText
 window.amounts=[]
 CanvasRenderingContext2D.prototype.fillText=function(...args){
  if(this.canvas.id==='float' && this.textBaseline==='middle' && args[2]===0)window.amounts.push(this.fillStyle+':'+args[0])
  return original.apply(this,args)
 }
})
for(let j=0;j<194;j++){
 const hits=await p.evaluate(()=>{window.amounts=[];advanceFrame();return window.amounts.join(' ')})
 if(last!==hits){console.log(j,hits);last=hits}
 const {data}=await client.send("Page.captureScreenshot",{format:"jpeg",quality:93})
 fs.writeFileSync('frames91/'+String(j).padStart(3,'0')+'.jpg',Buffer.from(data,'base64'))
}
}finally{await browser.close()}
})()
