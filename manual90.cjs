const assert=require('node:assert/strict')
module.exports=async(p,snap)=>{
 const G=await import('./src/game.js'),{fight}=await import('./active68.mjs')
 const l=s=>p.locator(s)
 p.setDefaultTimeout(8000)
 const g=fight();g.level=4;g.userPaused=false;g.sound=false;g.musicLevel=0;g.voiceLevel=0
 G.recalc(g)
 await p.addInitScript(()=>{if(sessionStorage.manual){localStorage.setItem('chillquest.campaign.v3',sessionStorage.manual);delete sessionStorage.manual}})
 await p.setViewportSize({width:375,height:812})
 await p.evaluate(g=>sessionStorage.manual=JSON.stringify(g),g)
 await p.reload();await l('#targetCue').waitFor();await l('#sidestep').waitFor()
 await snap('../tmp/combat90')
 await l('#sidestep').click()
 await p.waitForFunction(()=>document.querySelector('#sidestep').disabled)
 console.log('PASS manual target and phone dodge')
}
