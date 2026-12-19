const assert = require('node:assert/strict')
module.exports=async (p,snap)=>{
  p.setDefaultTimeout(17000)
  const key='chillquest.campaign.v3'
  // Even dim halos must let the 3D scene show through.
  for (const fx of ['impact','sparkle','lightning','fire','bubbles']){
    const data=await require('sharp')('assets/chill/'+fx+'light.png').ensureAlpha().raw().toBuffer()
    for(let j=0;j<data.length;j+=4){
      if(data[j+3] && Math.max(data[j],data[j+1],data[j+2])<250)assert.fail('Dark fringe in '+fx)
    }
  }
  const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
  const close=()=>p.keyboard.press('Escape')
  const mode=i=>p.locator('#roam button').nth(i).click()
  const act=k=>p.locator('button:not([inert] *)[data-act="'+k+'"]:visible').first().click()
  await p.setViewportSize({width:1194,height:834})
  await p.locator('#pause').click()

  const sidebar = async(width,height)=>{
    await p.setViewportSize({width,height})
    const report = await p.evaluate(()=>{
      const ui=document.querySelector('.fieldSidebar')
      const rect=ui.getBoundingClientRect()
      const show=['#notice','#cancelPin'].map(sel=>document.querySelector(sel))
      const hidden=show.map(el=>el.hidden)
      const original=show[0].textContent
      show[0].textContent='Pack full · Go sell ›'
      show.forEach(el=>el.hidden=false)
      const rows=[...ui.children].filter(el=>el.offsetWidth&&!el.matches('.sideGap'))
      const matches=rows.map(el=>{
        const r=el.getBoundingClientRect()
        return [el.id||el.className,Math.round(r.left-rect.left), Math.round(r.right-rect.right),Math.max(0,Math.round(r.bottom-rect.bottom)),Math.max(0,el.scrollWidth-el.clientWidth)]
      })
      show.forEach((el,i)=>el.hidden=hidden[i])
      show[0].textContent=original
      return matches
    })
    if(width>=768&&height>=650)assert(await p.locator('#minimap').evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))}),'Map blocked '+width)
    assert(!report.some(values=>values.slice(1).some(n=>Math.abs(n)>1)),[width,height,JSON.stringify(report)].join(' '))
  }
  for(const size of [[1440,900],[768,1024],[1024,768],[834,1194],[390,844],[320,568],[844,390],[1194,834]]) await sidebar(...size)
  await p.locator('#minimap').click()
  await p.locator('#atlasView').waitFor()
  await close()
  for(let i=0;i<4;i++){
    await mode(1)
    assert.deepEqual(await p.locator('#roam button').allTextContents(),['Curious','Prospector','Delver','Cautious'])
    await mode(i)
    const x=await state()
    assert.equal(x.policy,1)
    assert.equal(x.instinct||0,i)
  }
  for (const id of [3,2,0]){
    await mode(id)
    assert.equal((await state()).policy,id)
  }
  await act('heroes')
  const art=await p.locator('.classBanner .classFace').evaluateAll(nodes=>nodes.map(n=>{
    const style=getComputedStyle(n)
    return [style.backgroundImage!=='none',style.backgroundPosition,n.offsetWidth]
  }))
  assert.equal(art.length,4)
  assert(art.every(([shown,pos,w])=>shown&&w>38),JSON.stringify(art))
  await close()
  await act('bag')
  assert.equal(await p.locator('.gridpack>*').count(),40)
  assert.equal(await p.locator('.gridpack .empty').count(),40-(await state()).bag.length)
  assert.equal(await p.locator('.huntBar').count(),0)
  await close()
  await act('quests')
  assert.equal(await p.locator('#panel .bossGuide,#panel [data-act=bossGuide]').count(),0)
  await close()
  await p.addInitScript(k=>{
    const raw=sessionStorage.nextScene
    if(!raw)return
    localStorage.clear()
    localStorage.setItem(k,raw)
    delete sessionStorage.nextScene
  },key)
  const g=await state()
  g.level=5
  g.points=4
  g.userPaused=true
  g.traits=[]
  g.bag.push({...g.bag[0], id:++g.seq,requires:'arcanist',name:'Wisp focus'})
  await p.evaluate(g=>sessionStorage.nextScene=JSON.stringify(g),g)
  await p.reload()
  await p.setViewportSize({width:768,height:1024})
  await p.locator('#spend [data-act=mastery]').waitFor()
  await snap('alerts35')
  for(const [k,view] of [['reviewSkills','talents'],['mastery','mastery'],['traits','traits'],['hunt','hunt'],['bag','bag']]){
    await p.locator('#spend [data-act='+k+']').click()
    await p.locator('#panel.'+view).waitFor()
    if(view==='hunt')assert.match(await p.locator('.huntSteps').innerText(),/20 points/)
    if(view==='bag'){
      assert.equal(await p.locator('.gridpack .classBadge').last().innerText(),'Arcanist')
      assert(await p.locator('.huntBar').evaluate(el=>el.scrollWidth<=el.clientWidth+2))
      await snap('pack35')
    }
    await close()
  }
  assert.equal(await p.locator('#spend [data-act=hunt]').count(),0)
  console.log('PASS four modes, four instincts, portraits, map, 40 inventory cells, class requirements, level-gated hunt and five upgrade links')
}
