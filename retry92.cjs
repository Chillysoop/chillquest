const assert=require('node:assert/strict')
module.exports=async(p,snap)=>{
 p.setDefaultTimeout(18000)
 const l=s=>p.locator(s).first()
 await p.evaluate(()=>{
  const real=Storage.prototype.setItem
  window.writes=[];window.fail=true
  Storage.prototype.setItem=function(k,v){
   if(k.startsWith('chillquest.campaign.v3')){
     writes.push(performance.now())
     if(window.fail)throw new DOMException('Quota full','QuotaExceededError')
   }
   return real.call(this,k,v)
  }
 })
 await l('#pause').click()
 await l('#saveWarning').waitFor()
 await p.evaluate(()=>{for(let i=0;i<150;i++)document.querySelector('#pause').click()})
 const grab=p.waitForEvent('download')
 await l('#saveWarning button').click()
 const file=await grab
 const body=require('fs').readFileSync(await file.path(),'utf8')
 const {unpackCampaign}=await import('./src/backup.js')
 assert(unpackCampaign(body))
 for(const [width,height] of [[375,812],[1440,900]]){
  await p.setViewportSize({width,height})
  await snap('../tmp/retry92-'+width)
  if(width===375){
   for(const expanded of [false,true]){
    assert(await p.evaluate(()=>document.querySelector('.playback').getBoundingClientRect().bottom<=document.querySelector('.zone').getBoundingClientRect().top))
    assert.equal(await l('#phoneTools').getAttribute('aria-expanded'),String(expanded))
    await l('#phoneTools').click()
   }
  }
  assert(await p.evaluate(()=>document.querySelector('header').getBoundingClientRect().top>=document.querySelector('#saveWarning').getBoundingClientRect().bottom))
 }
 await p.waitForFunction(()=>writes.length>=2)
 const times=await p.evaluate(()=>{window.fail=false;return writes})
 assert.equal(times.length,2)
 assert(times[1]-times[0]>=9999)
 assert(await l('#saveWarning').isVisible())
 await l('#saveWarning').waitFor({state:'hidden'})
 const all=await p.evaluate(()=>writes)
 assert.equal(all.length,3)
 assert(all[2]-all[1]>=9999)
 console.log('PASS quota limit, persistent warning, restorable backup, recovery, intervals',all.slice(1).map((n,i)=>Math.round(n-all[i])))
}
