const assert = require('node:assert/strict')
module.exports = async (p,snap) => {
  const { entrance }=await import('./entrance-fixture.mjs')
  const G=await import('./src/game.js')
  const {seeded}=await import('./src/atlas.js')
  const {tales}=await import('./src/tales.js')
  const key='chillquest.campaign.v3'
  p.setDefaultTimeout(12000)
  await p.addInitScript(k=>{
    if (sessionStorage.scene) {
      localStorage.setItem(k,sessionStorage.scene)
      delete sessionStorage.scene
    }
  },key)
  const load=async g=>{
    await p.evaluate(g=>{sessionStorage.scene=JSON.stringify(g)},g)
    await p.reload()
  }
  const click=a=>p.locator('#status [data-act="'+a+'"]').click()
  const fit=async sel=>assert(await p.locator(sel).first().evaluate(e=>{
    const r=e.getBoundingClientRect()
    return r.left>=0&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1&&e.scrollWidth<=e.clientWidth+2
  }))
  for (const area of [1,2]){
    Math.random=seeded(945+area)
    const g=G.fresh('vanguard',441)
    g.level=17
    g.gear[0].stats.atk+=150
    g.gear[1].stats.def+=240
    G.start(g,area)
    G.recalc(g)
    g.wild=[]
    g.pauses={levels:false,rewards:false}
    entrance(g)
    await load(g)
    await p.locator('#status .entrance .storyName').waitFor()
    await click('enter')
    await p.locator('#status .taleCard').waitFor()
    await fit('#status .taleCard')
    await snap('story-'+area+'-guide')
    if (area===1) {
      await p.setViewportSize({width:390,height:844})
      await fit('#status .taleCard')
      await snap('story-1-phone')
      await p.setViewportSize({width:1440,height:900})
    }
    await click('accept')
    await p.locator('#status .taleCard').waitFor({state:'hidden'})
    G.door(g,true)
    const until=fn=>{for(let i=0;i<16000&&!fn();i++)G.step(g,.025);assert(fn())}
    until(()=>g.phase==='offer')
    G.decide(g,true)
    until(()=>g.deep.taken.den)
    await load(g)
    await p.locator('#status .milestone').waitFor()
    await snap('story-'+area+'-den')
    await p.keyboard.press('m')
    await p.locator('#atlasView').waitFor()
    await snap('story-'+area+'-map')
    await p.keyboard.press('Escape')
    until(()=>g.site==='portal')
    await load(g)
    await p.locator('#status .taleEnd').waitFor()
    assert((await p.locator('#status').innerText()).includes(tales[area].end[1]))
    await fit('#status .exitCard')
    await snap('story-'+area+'-ending')
    await click('gateEntrance')
    await p.keyboard.press('q')
    await p.locator('.journalFold summary').first().waitFor()
    assert((await p.locator('#panel').textContent()).includes(tales[area].end[1]))
    await p.keyboard.press('Escape')
  }
  console.log('PASS both authored entrances, dialogue, choices, maps, vault, portal and journal')
}
