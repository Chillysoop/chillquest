const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  const G = await import('./src/game.js'),
    S = await import('./src/skills.js'),
    A = await import('./src/atlas.js')
  Math.random = A.seeded(1217)
  p.setDefaultTimeout(15000)
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('chillquest.campaign.v3')))
  const btn = async (act, id) =>
    p.evaluate(
      ({ act, id }) => {
        const b = Array.from(document.querySelectorAll('button[data-act="' + act + '"]')).find(
          (b) => !b.closest('[inert]') && b.offsetWidth && (id == null || Number(b.dataset.id) === id),
        )
        if (!b) throw Error('Missing ' + act + ' ' + id)
        b.click()
      },
      { act, id },
    )
  const fit = async () =>
    assert(
      await p.evaluate(() => {
        const i = document.querySelector('#panel .inner')
        return i.scrollWidth - i.clientWidth <= 2
      }),
      'horizontal overflow ' + JSON.stringify(p.viewportSize()),
    )
  await p.addInitScript(() => {
    if (!sessionStorage.vista) return
    localStorage.setItem('chillquest.campaign.v3', sessionStorage.vista)
    delete sessionStorage.vista
    const queue = []
    let time = 0
    window.requestAnimationFrame = (fn) => queue.push(fn)
    window.frame = (ms) => {
      time = time ? time + ms : performance.now()
      for (const fn of queue.splice(0)) fn(time)
    }
    window.sounds = 0
    window.tones=[]
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      window.sounds++
      window.tones.push([this.loop,this.buffer?.duration])
      return start.apply(this, args)
    }
  })
  const load = async (g) => {
    await p.evaluate((g) => (sessionStorage.vista = JSON.stringify(g)), g)
    await p.reload()
    await p.evaluate(() => document.fonts.ready)
    await p.evaluate(() => window.frame(0))
  }
  const frame = (dt) => p.evaluate((dt) => window.frame(dt), dt)

  const {placePin}=await import('./src/scout.js')
  const {ford,road}=await import('./src/road.js')
  const {front}=await import('./src/outposts.js')
  await p.setViewportSize({width:1000,height:700})
  const errors=[]
  p.on('console',m=>{if(/shader error|VALIDATE_STATUS|GL_INVALID|THREE.WebGLProgram/i.test(m.text()))errors.push(m.text())})
  for(const reduced of [false,true]){
    const g=G.fresh('ranger',441)
    const dx=ford(77,0),z=road(dx,0)
    Object.assign(g,{sound:true,ambience:true,steady:reduced,detail:reduced?1:2,userPaused:true,
      seconds:157-g.worldSeed%127,phase:'walk',wild:[],enemies:[],musicLevel:1})
    assert(front(g)>.95)
    Object.assign(g.hero,{x:dx-4.3,z,facing:Math.PI/2})
    assert(placePin(g,{x:dx+6,z}))
    await load(g)
    await p.keyboard.press('Space')
    await frame(30)
    for(let i=0;i<22;i++){
      await frame(94)
      if(i===11)await snap(reduced?'still61':'storm61')
    }
    const data=await p.evaluate(()=>({tones:window.tones,stats:window.inkStats}))
    const beds=data.tones.filter(([loop,d])=>loop&&d===7)
    console.log('steady',reduced,JSON.stringify(data.stats),JSON.stringify(data.tones.slice(0,14)))
    assert.equal(errors.length,0)
    assert(beds.length>=3)
    assert(data.tones.some(([loop,d])=>!loop&&Math.abs(d-.18)<.002),'No bridge contact')
    assert(data.stats.calls>0 && data.stats.calls<190)
    await btn('pause')
    const saved=await state()
    assert(saved.hero.x>dx-2)
    const sounds=await p.evaluate(()=>window.sounds)
    for(let i=0;i<4;i++)await frame(85)
    assert.equal(await p.evaluate(()=>window.sounds),sounds)
  }
  console.log('PASS moving camera, terrain contact, rain, stereo water, pause, two graphics modes')
}
