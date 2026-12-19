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
  let source=process.argv[2]||'../tmp/chillquest-pre-063/Chillquest.html'
  assert(fs.readFileSync(source,'utf8').includes('0.62.5'))
  await p.route(site,route=>route.fulfill({path:source,contentType:'text/html; charset=utf-8'}))
  const act=(name,value)=>p.locator('#opening [data-menu="'+name+'"]'+(value!=null?'[data-value="'+value+'"]':'')).first().click()
  const load=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('chillquest.campaign.v3')))
  const close=()=>p.locator('#roadmap[open] [data-close]').first().click()
  await p.goto(site);await close()
  assert.equal(await p.locator('#opening .buildTag').first().innerText(),'v0.62.5')
  await act('new');await act('chooseClass','arcanist')
  await act('identity',2);await act('next','accessory');await act('next','hair')
  await p.locator('#heroAlias').fill('Aster')
  await act('confirmLook');await act('begin')
  await p.locator('#crossing [data-finish]').click()
  await p.locator('[data-act=pause]').first().click()
  const before=await load()
  assert.equal(before.heroName,'Aster')
  source='dist/Chillquest.html'
  await p.reload();await close()
  assert.equal(await p.locator('#opening .buildTag').first().innerText(),'v0.63.0')
  await act('resume')
  await p.locator('[data-act=pause]').first().click()
  const after=await load()
  for(const key of ['seed','heroName','archetype','appearance','gear','bag','level','build','points','plans','gold','gems','storage','cycle','area','speed']){
    assert.deepEqual(after[key],before[key],key)
  }
  assert.equal(after.bankRule||0,0);assert.deepEqual(errors,[])
  console.log('PASS original 0.62.5 browser save resumed on 0.63.0 with appearance, gear, bag, progress, plans, currency and stash. New storage off.')
 }finally{await b.close()}
})()
