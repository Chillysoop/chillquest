const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const fs=require('node:fs')
;(async()=>{
 const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage()
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const site='http://localhost:41777/'
  let source=process.argv[2]||'../tmp/chillquest-pre-0681/Chillquest.html'
  assert(fs.readFileSync(source,'utf8').includes('0.68.0'))
  await p.route(site,route=>route.fulfill({path:source,contentType:'text/html; charset=utf-8'}))
  const act=(name,value)=>p.locator('#opening [data-menu="'+name+'"]'+(value!=null?'[data-value="'+value+'"]':'')).first().click()
  const load=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('chillquest.campaign.v3')))
  const close=()=>p.locator('#roadmap[open] [data-close]').first().click()
  await p.goto(site);await close()
  assert.equal(await p.locator('#opening .buildTag').first().innerText(),'v0.68.0')
  await act('new');await act('chooseClass','arcanist')
  await act('identity',2);await act('next','accessory');await act('next','hair')
  await p.locator('#heroAlias').fill('Aster')
  await act('confirmLook');await act('begin')
  await p.locator('#crossing [data-finish]').click()
  await p.locator('[data-act=pause]').first().click()
  const before=await load()
  assert.equal(before.heroName,'Aster')
  const {victory}=await import('./src/chronicle.js')
  const guild=JSON.stringify([victory(before)])
  await p.evaluate(({guild,before})=>{
    localStorage.setItem('chillquest.heroes.v1',guild)
    for(const n of [2,3])localStorage.setItem('chillquest.campaign.v3.'+n,JSON.stringify({...before,heroName:'Test'+n,savedAt:1}))
  },{guild,before})
  const policy=f=>fs.readFileSync(f,'utf8').match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1].replace(/sha256-[A-Za-z0-9+=/]+/g,'sha256-HASH')
  assert.equal(policy(source),policy('dist/Chillquest.html'))
  source='dist/Chillquest.html'
  await p.reload();await close()
  assert.equal(await p.locator('#opening .buildTag').first().innerText(),'v0.68.1')
  await act('resume')
  await p.locator('[data-act=pause]').first().click()
  const after=await load()
  for(const key of ['seed','heroName','archetype','appearance','bag','level','build','points','plans','gold','gems','storage','cycle','area','speed']){
    assert.deepEqual(after[key],before[key],key)
  }
  assert.deepEqual(after.gear,before.gear)
  assert.equal(after.bankRule,before.bankRule)
  await p.locator('#logo').click()
  assert(await p.locator('#opening [data-menu=ascend]').isVisible())
  for(const n of [2,3]){
    await act('slots');await act('resume',n)
    assert((await p.locator('#heroName').innerText()).includes('Test'+n))
    await p.locator('#logo').click()
    const saved=await p.evaluate(n=>JSON.parse(localStorage.getItem('chillquest.campaign.v3.'+n)),n)
    assert.deepEqual(saved.gear,before.gear)
    assert.equal(saved.heroName,'Test'+n)
  }
  assert.equal(await p.evaluate(()=>localStorage.getItem('chillquest.heroes.v1')),guild)
  assert.deepEqual(errors,[])
  console.log('PASS CSP directives, 3 separate campaigns and preserved Guild record')
  console.log('PASS original 0.68.0 browser save resumed on 0.68.1 with appearance, gear, bag, progress, plans, currency and stash.')
 }finally{await b.close()}
})()
