const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  p.setDefaultTimeout(12000)
  const G = await import('./src/game.js')
  const key = 'chillquest.campaign.v3'
  const btn = (act, id) =>
    p
      .locator(
        'button:not([inert] *)[data-act="' +
          act +
          '"]' +
          (id == null ? '' : '[data-id="' + id + '"]') +
          ':visible',
      )
      .first()
  const click = async (act, id) => btn(act, id).click()
  const state = async () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
  await p.addInitScript(() => {
    if (sessionStorage.fixture) {
      localStorage.setItem('chillquest.campaign.v3', sessionStorage.fixture)
      delete sessionStorage.fixture
    }
  })
  const set = async (g) => {
    await p.evaluate((g) => (sessionStorage.fixture = JSON.stringify(g)), g)
    await p.reload()
    await p.waitForTimeout(320)
  }
  const until = (g, f) => {
    for (let n = 0; n < 20000 && !f(); n++) G.step(g, 0.025)
    assert(f())
  }
  await click('pause')
  await click('home')
  await click('policy', 0)
  await click('dismiss')
  assert.deepEqual((await state()).slots, [0])
  assert.equal(await p.locator('.slot-empty').count(), 3)
  await p.keyboard.press('s')
  await p.keyboard.press('f')
  assert.equal(await p.locator('#panel:visible').count(), 0)
  await click('bag')
  assert.equal(await p.locator('[data-act="sell"],[data-act="salvage"]').count(), 0)
  await click('equip')
  await click('dismiss')
  await click('speed', 3)
  await click('pause')
  await btn('reviewSkills').waitFor({ timeout: 30000 })
  await click('continueReview')
  await btn('accept').waitFor({ timeout: 30000 })
  await snap('offer-browser')
  await click('talents', 1)
  await click('learn', 0)
  let g = await state()
  assert.deepEqual(g.slots, [0, 1])
  await click('unlearn')
  assert.deepEqual((await state()).slots, [0])
  await click('learn', 0)
  await click('dismiss')
  await click('accept')
  await p.waitForTimeout(1300)
  await click('pause')
  g = await state()
  assert(g.trip && g.quests[0] === 'active')
  await p.reload()
  await click('quests')
  assert.match(await p.locator('#panel').innerText(), /Pip/)
  await snap('jobs-browser')
  await click('dismiss')
  await click('home')
  await snap('chart-browser')
  await click('dismiss')
  assert((await state()).userPaused)
  // Fixed quest payouts are collected automatically by new Chill saves.
  // Opt into the reward and counter reviews exercised below.
  await click('settings')
  await click('pausePref',2)
  assert.equal((await state()).pauses.rewards,true)
  await click('pausePref',3)
  await click('pausePref',3)
  assert.equal((await state()).pauses.levels,false)
  await click('dismiss')
  await click('pause')
  await btn('continueReview').waitFor({ timeout: 125000 })
  assert((await state()).review)
  await click('continueReview')
  await btn('shop').waitFor({ timeout: 125000 })
  await snap('shop-stop')
  await click('shop')
  const old = await state()
  assert.equal(old.quests[0], 'done')
  const id = old.shop[0].id
  await click('buy', 0)
  g = await state()
  assert(g.bag.some((it) => it.id === id) && g.gold < old.gold)
  await click('bag')
  await click('sell', 0)
  assert.equal(await p.locator('[data-act=salvage]').count(), 0)
  await click('dismiss')
  await click('home')
  await click('policy', 0)
  await click('dismiss')
  // Keep this merchant-to-forge route free of automatic town outings.
  await click('settings')
  await click('basePref')
  await click('dismiss')
  await click('leave')
  // The generated route can bypass Hearthmere. Resolve each actual decision
  // on the way to the forge instead of assuming two counter visits.
  for(let i=0;i<14;i++){
    const candidates=['continueReview','leave','pass','decline','gateEntrance']
    await p.locator('#status.waiting button:visible,#crossing[open] [data-finish]').first().waitFor({timeout:45000})
    const journey=await state()
    if(journey.town?.trade==='forge'||(journey.phase==='stop'&&journey.site==='forge'))break
    const film=p.locator('#crossing[open] [data-finish]').first()
    if(await film.isVisible()){await film.click();continue}
    const actions=await p.locator('#status.waiting button:visible').evaluateAll(nodes=>nodes.map(el=>el.dataset.act))
    const next=candidates.find(a=>actions.includes(a))
    console.log('Route',journey.phase,journey.site,actions.join(' '))
    assert(next,'Unhandled road choice '+actions.join(' '))
    await click(next)
  }
  await btn('forge').waitFor({timeout:18000})
  await click('forge')
  const before = await state()
  await click('enhance', 0)
  assert.equal((await state()).gear[0].rank, before.gear[0].rank + 1)
  await click('smithTab', 1)
  await click('craftType', 2)
  await click('craft', 2)
  await click('bag')
  assert.equal(await p.locator('[data-act=sell]').count(), 0)
  await click('salvage', 0)
  await click('dismiss')
  if(!before.town)await click('leave')
  console.log(
    'PASS active traversal, save/reload, NPC, escort, equip, refund, roadside trading and crafting',
  )
  g = G.fresh()
  until(g, () => g.phase === 'offer')
  await set(g)
  await click('decline')
  assert.equal((await state()).quests[0], 'declined')
  await click('idle')
  assert((await state()).idle)
  assert.equal((await state()).points, 0)
  await click('settings')
  if(!(await btn('questPref').isVisible())) await p.locator('.idlePrefs summary').click()
  await click('questPref')
  await click('dismiss')
  assert.equal((await state()).idleQuests, false)
  await p.reload()
  await click('pause')
  assert.equal((await state()).idle, true)
  await click('pause')
  // Simulate an elapsed background minute without waiting in real time.
  await p.evaluate(() => {
    const now = Date.now
    let hidden = true
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden })
    document.dispatchEvent(new Event('visibilitychange'))
    Date.now = () => now() + 60000
    hidden = false
    document.dispatchEvent(new Event('visibilitychange'))
    delete document.hidden
    Date.now = now
  })
  const after = await state()
  // Field clocks freeze during a town visit. Both clocks count for Idle catch-up.
  const elapsed = after.seconds + after.townSeconds - g.seconds - g.townSeconds
  assert(elapsed >= 29.95 && elapsed < 36)
  assert(after.explore.roam.visits > g.explore.roam.visits)
  assert(!after.atlas[0].seen.dungeon)
  await click('speed', 2)
  assert(!(await state()).idle)
  g = G.fresh()
  g.points = 5
  g.level = 6
  await set(g)
  await click('talents', 1)
  await click('learn', 0)
  await click('learn', 1)
  await click('learn', 3)
  assert.equal((await state()).build[1].leaf, 0)
  assert(await btn('learn', 4).isDisabled())
  await snap('skill-browser')
  await click('unlearn')
  assert.equal((await state()).points, 5)
  await click('dismiss')
  await p.setViewportSize({ width: 390, height: 844 })
  g = G.fresh()
  until(g, () => g.phase === 'offer')
  await set(g)
  await snap('quest-mobile')
  await click('decline')
  console.log('PASS manual refusal, Idle toggle and preference, skill tree exclusivity, narrow viewport')
}
