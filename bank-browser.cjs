const assert=require('node:assert/strict')
module.exports=async(p,snap)=>{
  const G=await import('./src/game.js')
  const T=await import('./src/town.js')
  const A=await import('./src/atlas.js')
  const {entrance}=await import('./entrance-fixture.mjs')
  const {cargoAt}=await import('./src/wayside.js')
  const {route}=await import('./src/road.js')
  const {towns}=await import('./src/settlements.js')
  await p.addInitScript(()=>{
    if(sessionStorage.bankSample){
      localStorage.clear()
      localStorage.setItem('chillquest.campaign.v3',sessionStorage.bankSample)
    }
  })
  const show=async(g,key)=>{
    g.userPaused=true
    g.sound=false
    await p.evaluate(data=>sessionStorage.bankSample=JSON.stringify(data),g)
    await p.reload()
    await p.locator('#opening:not([open])').first().waitFor({state:'attached',timeout:8000}).catch(()=>{})
    await p.locator('#stage').waitFor({state:'attached'})
    await snap(key)
  }
  for(const seed of [441,442,443]){
    const g=G.fresh('vanguard',seed)
    g.wild=[]
    const cargo=cargoAt(A.memory(g).seed)
    Object.assign(g.hero,{x:cargo.pack,z:route(cargo.pack,0),moving:false})
    await show(g,'wayside-'+cargo.kind)
  }
  for(const t of towns){
    const g=G.fresh('ranger',441)
    g.phase='win'
    G.advance(g)
    G.start(g,t.area)
    const gate=A.site(g,'settlement')
    Object.assign(g.hero,{x:gate.x,z:gate.z})
    assert(T.unlock(g))
    assert(T.requestTown(g,{what:'discovery'}))
    g.hero.z-=6
    await show(g,'bank-'+t.region)
    assert((await p.locator('body').innerText()).includes(T.home(g).name))
    G.start(g,t.area+1)
    g.wild=[]
    entrance(g,'dungeon')
    G.door(g,true)
    for(let n=0;n<600&&g.phase!=='offer';n++)G.step(g,.025)
    assert.equal(g.site,'guide')
    await show(g,'far-guide-'+t.region)
    const card=p.locator('.taleCard')
    await card.waitFor({timeout:10000})
    assert.equal(await card.locator('button').count(),2)
    assert(await card.evaluate(el=>el.scrollWidth<=el.clientWidth+1 && el.getBoundingClientRect().bottom<=innerHeight))
  }
  console.log('PASS three cargo landscapes, three Marches settlements and three guide decisions')
}
