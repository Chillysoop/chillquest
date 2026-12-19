const fs=require('node:fs'),assert=require('node:assert/strict')
module.exports=async(p,snap)=>{
 const G=await import('./src/game.js')
 const {snapshot}=await import('./src/save-size.js')
 p.setDefaultTimeout(11000)
 const key='chillquest.campaign.v3'
 const watch=p.locator('#questWatch')
 const start=async g=>{
   await p.evaluate(([k,g])=>localStorage.setItem(k,JSON.stringify(g)),[key,{...g,userPaused:true,sound:false,musicLevel:0,voiceLevel:0}])
   await p.reload()
   await p.locator('[data-menu=resume]').first().click()
   await p.locator('#heroName').waitFor()
   await watch.waitFor()
 }
 const g=G.fresh('ranger',71)
 g.settlements.hearthmere.unlocked=true
 g.settlements.hearthmere.seen.localJob=true
 g.settlements.hearthmere.jobs[0]='accepted'
 g.points=2
 g.policy=1
 await start(snapshot(g,1))
 assert.equal(await p.locator('#questRows button').count(),2)
 const report=async()=>p.evaluate(()=>{
   const r=s=>document.querySelector(s)?.getBoundingClientRect()
   const tracker=r('#questWatch')
   const overlaps=['#spend','.profile','#journal','.zone','#boss','#combatTools','#roam','#tour'].filter(s=>{
     const v=r(s)
     return v?.width&&v.height&&v.bottom>tracker.top+1&&v.top<tracker.bottom-1&&v.left<tracker.right-1&&v.right>tracker.left+1
   })
   return [innerWidth,Math.round(tracker.y),Math.round(tracker.height),overlaps,document.querySelector('#questRows').scrollWidth-document.querySelector('#questRows').clientWidth]
 })
 for(const [width,height] of [[1440,900],[820,1024],[375,812],[844,390],[320,700],[1280,720]]){
    await p.setViewportSize({width,height})
    await snap('../tmp/track'+width)
    const layout=await report()
    console.log(layout);assert(layout[2]>50 && !layout[3].length && layout[4]===0)
 }
 const fold=p.locator('.questFold')
 await fold.click()
 assert(await p.locator('#questRows').isHidden())
 await fold.click()
 await p.locator('#questRows button').last().click()
 await p.locator('#panel .pastQuests,#panel .voyageCard').first().waitFor()
 await p.keyboard.press('Escape')
 await p.locator('#logo').click()
 await p.locator('#opening[open]').waitFor()
 const saved=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
 if(saved.hero){assert(!saved.explore.order);assert.equal(saved.policy,1)}
 console.log('PASS disclosure and journal')
 const c=JSON.parse(fs.readFileSync('../tmp/case195.json'))
 await start(c)
 assert((await watch.innerText()).includes('2/4'))
 await snap('../tmp/trackcase')
 const d=JSON.parse(fs.readFileSync('../tmp/defense95.json'))
 await start(d)
 await p.setViewportSize({width:375,height:812})
 await snap('../tmp/trackfight')
 const layout=await report(); console.log('defense',layout);assert(layout[2]>50&&!layout[3].length)
 await p.locator('#pause').click()
 await p.waitForFunction(()=>document.querySelector('#questRows')?.textContent.includes('Secure the lookout')||document.querySelector('#questRows')?.textContent.includes('Return to'))
 console.log('PASS live task transition')
}
