const fs=require('fs'), assert=require('node:assert/strict')
module.exports=async(p,snap)=>{
  p.setDefaultTimeout(15000)
  const fixture=async name=>{
    const data=JSON.parse(fs.readFileSync('../tmp/'+name+'95.json','utf8'))
    data.userPaused=name!=='offer'
    await p.evaluate(g=>localStorage.setItem('chillquest.campaign.v3',JSON.stringify(g)),data)
    await p.reload()
    await p.locator('[data-menu=resume]').first().click()
    await p.locator('#heroName').waitFor()
    return data
  }
  const fit=async s=>assert(await p.locator(s).first().evaluate(e=>{
    const r=e.getBoundingClientRect()
    return r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1
  }),s)
  await p.setViewportSize({width:375,height:812})
  await fixture('offer')
  const btn='#status [data-act=accept]'
  await p.locator(btn).waitFor()
  await snap('../tmp/offerPhone95')
  await fit(btn)
  assert.match(await p.locator('#status').innerText(),/Defense/)
  await p.locator(btn).click()
  await p.waitForFunction(()=>document.querySelector('#trailText')?.innerText.includes('signal'))
  await fixture('defense')
  await snap('../tmp/defPhone95')
  await p.setViewportSize({width:1366,height:820})
  await snap('../tmp/defDesktop95')
  for(const i of [0,1,2]){
    const {contract:c}=await fixture('case'+i)
    await p.locator('[data-act=quests]:visible').first().click()
    const card=p.locator('.activePosting').first()
    await card.waitFor()
    const body=await card.innerText()
    assert(body.includes(c.name))
    assert.equal(body.includes(c.steps[2][1]),i===2)
    if(i>0)assert(body.includes(c.clue))
    if(i===1){
      await snap('../tmp/journalDesk95')
      await p.setViewportSize({width:375,height:812})
      await card.scrollIntoViewIfNeeded()
      await snap('../tmp/journalPhone95')
      assert(await card.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
      await p.setViewportSize({width:1366,height:820})
    }
    console.log('PASS mystery journal',i,'target visibility and clue')
  }
  const sample=JSON.parse(fs.readFileSync('../tmp/sample94ranger-end.json','utf8'))
  const G=await import('./src/game.js')
  const {snapshot}=await import('./src/save-size.js')
  const g=G.resumeCampaign(sample)
  G.setIdle(g,false)
  assert(G.continueAdventure(g))
  // Record the historical status and vary the saved current quest state.
  g.idleMissed=[0,1,2]
  g.journey.worlds.valley.quests.splice(0,3,'unseen','active','done')
  await p.evaluate(g=>localStorage.setItem('chillquest.campaign.v3',JSON.stringify(g)),{...snapshot(g,2),userPaused:true})
  await p.reload()
  await p.locator('[data-menu=resume]').first().click()
  await p.locator('[data-act=quests]:visible').first().click()
  const journal=await p.locator('.pastQuests').first().textContent()
  assert.match(journal,/Chapter I · District 1 · Skipped/)
  assert.doesNotMatch(journal,/Chapter I · District [23] · Skipped/)
  console.log('PASS completed and active return quests supersede old skips')
  console.log('PASS quest offer, accept, HUD, phone and desktop')
}
