const assert = require('node:assert/strict')
module.exports = async (p, snap) => {
  p.setDefaultTimeout(12000)
  const G = await import('./src/game.js')
  const T = await import('./src/town.js')
  const L = await import('./src/loot.js')
  const { district } = await import('./src/streets.js')
  const { seeded } = await import('./src/atlas.js')
  Math.random = seeded(19)
  const key = 'chillquest.campaign.v3'
  const click = (a, id) =>
    p
      .locator(
        'button:not([inert] *)[data-act="' +
          a +
          '"]' +
          (id == null ? '' : '[data-id="' + id + '"]') +
          ':visible',
      )
      .first()
      .click()
  const state = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
  await p.addInitScript((k) => {
    if (sessionStorage.fixture) {
      localStorage.setItem(k, sessionStorage.fixture)
      delete sessionStorage.fixture
    }
  }, key)
  async function set(g) {
    await p.evaluate((data) => (sessionStorage.fixture = JSON.stringify(data)), g)
    await p.reload()
    await p.waitForTimeout(280)
  }
  function march() {
    const g = G.fresh()
    g.level = 15
    g.points = 14
    g.phase = 'win'
    G.advance(g)
    return g
  }
  function town(g, at) {
    const t = g.settlements.hearthmere
    t.unlocked = true
    t.visits++
    g.homeId = 'hearthmere'
    assert(T.requestTown(g))
    Object.assign(g.town, { at, target: null, queue: [], exploring: false, open: at, node: at || 'cross' })
    const node = district(0, g.worldSeed).nodes[at || 'cross']
    Object.assign(g.hero, { x: node.x, z: node.z })
  }
  const { positions, isRing }=await import('./src/equipment.js')
  const { goldValue }=await import('./src/item-values.js')
  const { reviewReward }=await import('./src/decisions.js')
  const { paidItem }=await import('./src/living.js')
  const g=G.fresh('vanguard',19)
  const gear=(s,q,t)=>G.item(g,s,q,t)
  const stash=[gear(2,1,4),gear(5,2,4),gear(9,3,3),gear(10,4,6),gear(3,0,32),gear(1,2,12)]
  g.storage=stash
  g.bag=Array.from({length:18},(_,i)=>gear((i*5)%12,i%5,i+1))
  g.bag[4].locked=true
  g.bag[2].requires='arcanist'
  g.bag[0].rank=4
  g.bag[1].discount=25
  const ids=it=>it.map(i=>i.id)
  const rows=(bank=true)=>p.locator(bank?'.storagePane:last-child .storedRow':'.storagePane:first-child .storedRow')
  const shown=async(bank=true)=>rows(bank).locator('.itemGold').evaluateAll(els=>els.map(el=>Number(el.dataset.gold)))
  const order=async()=>rows().locator('[data-act=withdraw]').evaluateAll(els=>els.map(el=>Number(el.dataset.id)))
  const fits=async()=>assert(await p.locator('#panel .inner').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  town(g,'stash')
  await set(g)
  await click('vaultSort',1)
  assert.deepEqual(await shown(),stash.map(G.sell).sort((a,b)=>b-a))
  await click('vaultSort',1)
  assert.deepEqual(await shown(),stash.map(G.sell).sort((a,b)=>a-b))
  await click('vaultSort',2)
  assert.deepEqual((await order()).map(i=>stash[i].quality),[4,3,2,2,1,0])
  await click('vaultSort',3)
  const type=it=>isRing(it.slot)?'Ring':positions[it.slot]
  assert.deepEqual((await order()).map(i=>type(stash[i])),stash.map(type).sort())
  await click('packSort',1)
  assert.deepEqual(await shown(false),g.bag.map(G.sell).sort((a,b)=>b-a))
  assert.deepEqual(ids((await state()).storage),ids(stash))
  assert.deepEqual(ids((await state()).bag),ids(g.bag))
  await snap('prices-stash')
  await fits()
  await p.setViewportSize({width:390,height:844})
  await rows().first().scrollIntoViewIfNeeded()
  await fits()
  await snap('prices-small')
  await p.setViewportSize({width:1440,height:900})
  await click('vaultSort',0)
  assert.deepEqual(await order(),[0,1,2,3,4,5])
  await click('vaultSort',1)
  await click('stashSlot',3)
  assert.deepEqual(await order(),[3,0])
  await rows().first().locator('[data-act=withdraw]').click()
  assert.equal((await state()).bag[0].id,stash[3].id)
  const first=rows(false).first().locator('[data-act=deposit]')
  const moved=(await state()).bag[Number(await first.getAttribute('data-id'))].id
  await first.click()
  assert.equal((await state()).storage[0].id,moved)
  await click('dismiss')
  await click('bag')
  const pack=p.locator('#panel .gridpack [data-act=select]')
  const amounts=()=>pack.locator('.itemGold').evaluateAll(els=>els.map(el=>Number(el.dataset.gold)))
  const values=await amounts()
  assert.deepEqual(values,[...values].sort((a,b)=>b-a))
  await pack.first().click()
  assert.equal(Number(await p.locator('.packSide .detail .itemGold').first().getAttribute('data-gold')),values[0])
  assert.equal(await p.locator('.itemSocket .itemGold').count(),g.gear.filter(it=>!it.empty).length)
  await snap('prices-bag')
  await p.setViewportSize({width:390,height:844})
  await fits()
  await snap('prices-bag-small')
  await p.setViewportSize({width:1440,height:900})
  const saved=await state()
  assert.equal(saved.packSort,1)
  assert.equal(saved.vaultSort,1)
  const merchant=G.fresh()
  merchant.gold=10000
  town(merchant,'shop')
  merchant.bag=g.bag.slice(0,9)
  merchant.packSort=1
  const stock=T.stock(merchant)
  const quoted={...stock[0],retail:5,discount:20}
  const bought={...quoted}
  paidItem(bought)
  assert(goldValue(quoted).includes('data-gold="'+G.sell(bought)+'"'))
  assert.equal(quoted.discount,20)
  await set(merchant)
  await p.locator('#panel.shop .cards.shop').waitFor()
  await snap('prices-shop')
  const buttons=p.locator('.cards.shop [data-act=buy]')
  for(let i=0;i<await buttons.count();i++){
    const button=buttons.nth(i)
    const it={...stock[Number(await button.getAttribute('data-id'))]}
    const sell=await button.locator('..').locator('.itemGold').first().getAttribute('data-gold')
    paidItem(it)
    assert.equal(Number(sell),G.sell(it))
  }
  await click('bag')
  await pack.first().click()
  const sold=Number(await pack.first().getAttribute('data-id'))
  assert(await p.locator('[data-act=sell]').isDisabled())
  await click('lockGear',sold)
  const before=await state()
  const price=Number(await pack.first().locator('.itemGold').getAttribute('data-gold'))
  await click('sell',sold)
  const after=await state()
  assert.equal(after.gold-before.gold,price)
  assert(!ids(after.bag).includes(before.bag[sold].id))
  const quest=G.fresh()
  const prize=G.item(quest,1,3,14)
  quest.bag.unshift(prize)
  reviewReward(quest,prize,{title:'The Last Red Apple',gold:12})
  await set(quest)
  assert.equal(Number(await p.locator('.payout .gift .itemGold').getAttribute('data-gold')),G.sell(prize))
  console.log('PASS gear value, both sort directions, rings and filters, reset, chest transfers, mobile layouts, shop and reward payout')
}
