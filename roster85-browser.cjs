const assert=require('node:assert/strict')
module.exports=async(p,snap)=>{
 p.setDefaultTimeout(9000)
 const G=await import('./src/game.js'),{fight}=await import('./active68.mjs')
 const {emptyBuild,learn,schools}=await import('./src/skills.js')
 const {modes}=await import('./src/participation.js')
 const l=s=>p.locator(s),key=k=>p.keyboard.press(k)
 const click=(a,i)=>l('button:not([inert] *)[data-act="'+a+'"]'+(i!=null?'[data-id="'+i+'"]':'')+':visible').first().click()
 await p.addInitScript(()=>{if(sessionStorage.a85){localStorage.setItem('chillquest.campaign.v3',sessionStorage.a85);delete sessionStorage.a85}})
 const set=async(g,debug=false)=>{
   g.userPaused=!debug;g.sound=false;g.musicLevel=0;g.voiceLevel=0;g.activeTourSeen=true
   await p.evaluate(g=>sessionStorage.a85=JSON.stringify(g),g)
   if(debug)await p.goto(p.url().split('?')[0]+'?debug=1')
   else await p.reload()
   await p.waitForTimeout(800)
 }
 for(const kind of ['vanguard','ranger','reaver','arcanist']){
   const g=G.fresh(kind,441)
   G.participate(g,'chill',modes.chill.settings)
   g.level=10;g.points=9;g.high=2;G.recalc(g)
   await set(g)
   await key('t')
   await l('.skilltabs').waitFor()
   assert.equal(await l('.skilltabs button').count(),8)
   await p.waitForFunction(()=>Array.from(document.querySelectorAll('.skilltabs img.ico')).every(x=>x.naturalWidth>0))
   assert.equal(new Set(await l('.skilltabs img.ico').evaluateAll(xs=>xs.map(x=>x.src))).size,8)
   for(const id of [5,6,7]){
     await click('inspect',id)
     assert.equal(await l('.skillFocus h3').innerText(),schools(g)[id].name)
     await click('learn',0)
   }
   await click('inspect',1)
   assert.match(await l('#panel').innerText(),/Refund another skill/i)
   await click('inspect',7)
   if(kind==='vanguard')await snap('../tmp/desktop85')
   if(kind==='arcanist'){
      await p.setViewportSize({width:375,height:812})
      await snap('../tmp/narrow85')
      assert(await l('.skilltabs').evaluate(e=>e.scrollWidth<=e.clientWidth+1))
      await p.setViewportSize({width:1440,height:900})
   }
   await key('Escape')
   await l('#skillRow .skill7').hover()
   assert.match(await l('#tip').innerText(),/Cooldown/)
   await key('k')
   await l('#strategy').waitFor()
   for(const id of [5,6,7])assert.equal(await l('#strategy select[name=rule'+id+']').count(),1)
   await click('sequence')
   const opts=await l('select[name=move0] option').allTextContents()
   assert.deepEqual(opts.slice(5,8),['Use control','Move away','Move in'])
   assert.deepEqual(opts.slice(8),schools(g).slice(5).map(x=>x.name))
   console.log('PASS',kind,'tabs, learning, full bar, tooltip and tactics')
 }
 const g=fight('arcanist')
 g.build=emptyBuild();g.slots=[0];g.points=6;g.level=7
 for(const i of [5,6,7])learn(g,i,0)
 G.recalc(g);G.step(g,.025)
 const logs=[]
 p.on('console',msg=>{if(msg.text().startsWith('[Chillquest]'))logs.push(msg.text())})
 await set(g,true)
 await key('4')
 await l('#skillRow .skill7[data-charges]').waitFor({timeout:3300})
 await snap('../tmp/charges85')
 await key('2')
 await p.waitForTimeout(500)
 for(const i of [5,7])assert(logs.some(m=>m.includes('event: cast')&&m.includes(schools(g)[i].name)),logs.slice(-5).join('\n'))
 console.log('PASS manual keys and charges')
}
