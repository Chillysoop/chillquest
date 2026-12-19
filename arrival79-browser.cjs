const assert=require('node:assert/strict')
module.exports=async (parent,snap)=>{
 const b=parent.context().browser()
 async function shot(p,id){if(parent.url().startsWith('file:'))await p.screenshot({path:id+'.png'})}
 for(const [mode,kind,width] of [['active','ranger',375],['chill','vanguard',1366],['idle','arcanist',820],['manual','reaver',320],['wild','vanguard',390]]){
  const p=await b.newPage({viewport:{width,height:812}})
  p.setDefaultTimeout(36000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const menu=(a,n)=>p.locator('#opening [data-menu="'+a+'"]'+(n?'[data-value="'+n+'"]':'')).first().click()
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('chillquest.campaign.v3')))
  const hit=(a,i)=>p.locator('button[data-act="'+a+'"]'+(i!=null?'[data-id="'+i+'"]':'')+':visible').first().click()
  try{
   await p.goto(parent.url())
   if(process.env.ONLY83 && mode!==process.env.ONLY83)continue
   await menu('new');await menu('chooseClass',kind);await menu('confirmLook')
   await p.locator('#worldSeed').fill('57')
   await menu('mode',mode==='manual'?'active':mode==='wild'?'chill':mode)
   if(mode==='wild')await p.locator('#hearthStart').click()
   await menu('begin')
   await p.locator('#saveNotice [data-menu=saveOK]').click()
   if(mode==='wild'){
     assert(!(await state()).firstLight)
     assert(!await p.locator('.approachCard').isVisible())
     console.log('PASS optional wilderness opening')
     continue
   }
   const card=p.locator('.approachCard')
   await card.waitFor()
   assert(!await p.locator('#crossing').isVisible())
   assert(!await p.locator('#tour').isVisible())
   const start=await state()
   assert.equal(start.phase,'fight')
   assert.equal(start.voyage.seen,-1)
   assert(!start.homeId && start.firstLight.entry)
   assert.equal(start.manual,mode==='manual'||mode==='active')
   assert.equal(start.idle,mode==='idle')
   const bounds=await card.boundingBox()
   assert(bounds.x>=0&&bounds.x+bounds.width<=width+1&&bounds.y+bounds.height<813)
   assert(await card.evaluate(e=>e.scrollWidth<=e.clientWidth+1))
   await p.waitForTimeout(300)
   await shot(p,'road79-'+mode)
   if(start.manual){
     await p.waitForTimeout(1800)
     await hit('pause')
     const wait=await state()
     assert.equal(wait.hero.hp,start.hero.hp)
     await p.reload();await menu('resume')
     await p.locator('#pause[aria-label=Resume]').waitFor()
     await hit('pause')
     await card.waitFor()
     assert.equal((await state()).enemies[0].id,start.enemies[0].id)
     if(mode==='active')await p.keyboard.press('1')
     else await card.locator('button').click()
     await p.locator('.approachCard strong').filter({hasText:'Target selected'}).waitFor()
   }
   const attack=async()=>{if(start.manual)await p.locator('.approachCard [data-act=cast]').click()}
   if(mode!=='idle'){
     await p.locator('.roadLoot').waitFor()
     await shot(p,'road83-loot-'+mode)
     assert.equal((await state()).kills,1)
     if(mode!=='manual'){
       await hit('bag',0)
       await p.locator('#panel.bag').waitFor()
       await shot(p,'compare83-'+mode)
       assert((await state()).firstLight.compared)
       if(mode==='active'){
         await p.locator('#panel.bag .packSide [data-act=equip]').first().click()
         assert((await state()).gear.some(it=>it.origin==='First find'))
       }
       await p.keyboard.press('Escape')
     }
     await hit('roadNext')
     await attack()
     await card.locator('strong').filter({hasText:'Move clear'}).waitFor()
     if(start.manual){await hit('roadStep');await card.locator('strong').filter({hasText:'Outside the circle'}).waitFor({timeout:4000})}
     await p.locator('body.stanceLesson').waitFor()
     await hit('stance',0)
     await attack()
     await shot(p,'road83-stance-'+mode)
     await p.locator('.levelReview').waitFor()
     assert.equal((await state()).level,2)
     await shot(p,'road83-level-'+mode)
     if(mode!=='manual'){
       await hit('reviewSkills')
       await hit('learn',0)
       assert.equal((await state()).slots.length,2)
       await p.keyboard.press('Escape')
       if(await p.locator('.levelReview [data-act=continueReview]').isVisible())await hit('continueReview')
     }else await hit('continueReview')
     await attack()
     if(mode==='active')await p.keyboard.press('2')
     if(mode==='chill')await p.waitForTimeout(5000)
     await shot(p,'road83-skill-'+mode)
   }
   if(mode==='idle'){
     await p.locator('body.byFerry').waitFor({timeout:80000})
     assert.equal((await state()).kills,4)
     assert(!await p.locator('#crossing[open]').count())
   }else{
     await p.locator('#crossing [data-finish]').waitFor()
     const arrived=await state()
     assert.equal(arrived.kills,4)
     assert.equal(arrived.town.prologue,'gate')
     assert.equal([...arrived.gear,...arrived.bag].filter(it=>it.origin==='First find').length,1)
     assert(!arrived.firstLight.entry)
     await p.locator('#crossing [data-finish]').click()
     await p.locator('.firstLight').waitFor()
     await hit('hearthAnswer',0)
     if(start.manual){
        await p.locator('#tour [data-act=tourExit]').waitFor()
        await hit('tourExit')
        assert((await state()).manual)
     }
     assert.equal((await state()).kills,4)
     assert(!(await p.locator('#tour button.tipLink[data-act=bag]').count()))
   }
   assert.deepEqual(errors,[])
   console.log('PASS',mode,kind,width)
  }catch(e){await shot(p,'failed79-'+mode);console.log('FAIL',mode,errors,await p.locator('#status').innerText());throw e}
  finally{await p.close()}
 }
}
