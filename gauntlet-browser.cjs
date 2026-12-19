const assert=require('node:assert/strict')
module.exports=async(p,snap)=>{
 const G=await import('./src/game.js')
 const {seeded}=await import('./src/atlas.js')
 const {along,route}=await import('./src/road.js')
 const {beginVoyage}=await import('./src/voyage.js')
 const {learn}=await import('./src/skills.js')
 const {storePage}=await import('./src/bank-story.js')
 Math.random=seeded(30)
 let g=G.fresh('ranger',30)
 beginVoyage(g,false)
 g.level=25
 g.points=24
 for(const i of [1,2,4])learn(g,i,0)
 g.gear[0].stats.atk+=430
 g.gear[1].stats.def+=490
 g.phase='win'
 G.advance(g)
 G.start(g,8)
 storePage(g,0)
 const x=along(8,65)
 Object.assign(g.hero,{x,z:route(x,8)})
 g.trail=x
 g.policy=1
 const captures=[]
 for(let i=0;i<20000&&captures.length<6;i++){
   G.step(g,.025)
   if(g.castle&&g.phase==='stop'){
     captures.push(JSON.stringify({...g,userPaused:true}))
     G.leave(g)
     continue
   }
   if(g.enemies.some(e=>(e.marshal===captures.length+1&&e.wind || e.boss&&captures.length===5))){
     captures.push(JSON.stringify({...g,userPaused:true}))
   }
 }
 assert.equal(captures.length,6)
 await p.addInitScript(()=>{
   if(sessionStorage.battle){
     localStorage.setItem('chillquest.campaign.v3',sessionStorage.battle)
     delete sessionStorage.battle
   }
 })
 for(let i=0;i<captures.length;i++){
   await p.evaluate(s=>sessionStorage.battle=s,captures[i])
   await p.reload()
   if(i===3||i===4){
     const act=i===3?'shop':'forge'
     const btn=p.locator('button[data-act="'+act+'"]:visible').last()
     await btn.waitFor({timeout:8000})
     await snap('counter64-'+i)
     await btn.click()
     await p.waitForTimeout(350)
   }else await p.waitForFunction(n=>document.getElementById('location').textContent.includes('Gauntlet · '+n),i===5?4:i+1,{timeout:9000})
   await snap('gauntlet63-'+i)
   if(i===2){
     await p.locator('#minimap').click()
     await p.waitForSelector('canvas[aria-label="Castle floor plan"]')
     await snap('keep-layout64')
     await p.keyboard.press('Escape')
   }
 }
 console.log('PASS gauntlet combat rendering and in-fight state restoration')
}
