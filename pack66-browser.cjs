const assert = require('node:assert/strict')
module.exports = async(p,snap)=>{
 p.setDefaultTimeout(18000)
 const [G,T,{district},{seeded},E]=await Promise.all([import('./src/game.js'),import('./src/town.js'),import('./src/streets.js'),import('./src/atlas.js'),import('./src/equipment.js')])
 const key='chillquest.campaign.v3'
 Math.random=seeded(660)
 const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
 await p.addInitScript(k=>{if(sessionStorage.pack){localStorage.setItem(k,sessionStorage.pack);delete sessionStorage.pack}},key)
 const set=async g=>{await p.evaluate(g=>sessionStorage.pack=JSON.stringify(g),g);await p.reload();await p.waitForTimeout(350)}
 const btn=(a,id)=>p.locator('button:not([inert] *)[data-act="'+a+'"]'+(id==null?'':'[data-id="'+id+'"]')+':visible').first()
 const act=(...args)=>btn(...args).click()
 const menu=(a,id)=>p.locator('#opening button[data-menu="'+a+'"]'+(id==null?'':'[data-value="'+id+'"]')).first().click()
 const fit=async()=>{await p.waitForTimeout(220);assert(await p.locator('#panel .inner').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'panel overflow')}
 const g=G.fresh('ranger',441);g.level=10;g.wild=[];g.bag=Array.from({length:80},(_,i)=>G.item(g,i%12,1,3))
 for(let i=0;i<3;i++)g.bag[40+i]=E.dress(G.item(g,12+i,4,4),['sky','cinder','tide'][i])
 const ids=g.bag.slice(40,43).map(it=>it.id)
 await set(g);await act('pause');await p.keyboard.press('i');await fit()
 assert.equal(await p.locator('.outfit [data-act=wear]').count(),15)
 assert.equal(await p.locator('.gridpack button').count(),40)
 await act('packPage',1)
 await snap('pack66')
 for(let i=0;i<3;i++){
   await act('select',40);await act('equip',40)
   assert.equal((await state()).gear[12+i].id,ids[i])
 }
 assert.equal(await p.locator('.outfit img').evaluateAll(a=>a.filter(i=>!i.naturalWidth).length),0)
 await act('packSort',1)
 const shown=[]
 for (const i of [0,1]){
   await act('packPage',i)
   shown.push(...await p.locator('.gridpack .itemGold').evaluateAll(els=>els.map(e=>Number(e.dataset.gold))))
 }
 assert.equal(shown.length,77);assert.deepEqual(shown,[...shown].sort((a,b)=>b-a))
 for(const width of [390,320]){
  await p.setViewportSize({width,height:850});await fit()
  await btn('packPage',1).scrollIntoViewIfNeeded();await snap('pack66mobile'+width)
 }
 await p.setViewportSize({width:1280,height:900})
 await act('appearance',0);await menu('turn',0)
 await p.waitForTimeout(500)
 const canvas=p.locator('#opening .avatarStage canvas')
 await canvas.screenshot({path:'worn66.png'})
 for(let n=0;n<4;n++)await menu('turn',1)
 await menu('walk');await p.waitForTimeout(450)
 await canvas.screenshot({path:'cloak66.png'})
 await menu('back')
 const t=G.fresh('vanguard',19);t.wild=[];t.settlements.hearthmere.unlocked=true;t.homeId='hearthmere'
 assert(T.requestTown(t))
 Object.assign(t.town,{at:'stash',target:null,queue:[],exploring:false,open:'stash',node:'stash'})
 const node=district(0,t.worldSeed).nodes.stash
 Object.assign(t.hero,{x:node.x,z:node.z})
 t.storage=[G.item(t,2,3,2)]
 t.bag=Array.from({length:8},(_,i)=>({...G.item(t,12+i%3,2,7),requires:'ranger',locked:i===0}))
 await set(t);await act('depositSpares')
 assert.equal((await state()).bag.length,1)
 assert.equal((await state()).storage.length,8)
 assert.equal(await p.locator('.storagePane:last-child .storedRow').count(),7)
 await snap('stash66')
 await act('withdraw',0);await act('lastDeposit')
 assert.equal(await p.locator('.storagePane:last-child .storedRow').count(),6)
 await p.setViewportSize({width:320,height:800});await fit();await snap('stash66mobile')
 console.log('PASS pack pages, sorting, equipment, model rotation, batch storage, last deposit and phone layout')
}
