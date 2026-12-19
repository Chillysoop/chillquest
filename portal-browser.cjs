const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
module.exports = async (p, snap) => {
  p.setDefaultTimeout(15000)
  execFileSync(process.execPath, ['portal-test.mjs'], { env: { ...process.env, PORTAL_SCENES: '1' } })
  const key = 'chillquest.campaign.v3'
  const state = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
  const button = (act) => p.locator('[data-act="' + act + '"]:visible').first()
  const click = (act) => button(act).click()
  await p.addInitScript((k) => {
    if (!sessionStorage.portalFixture) return
    localStorage.clear()
    localStorage.setItem(k, sessionStorage.portalFixture)
    delete sessionStorage.portalFixture
  }, key)
  const load = async (name) => {
    const g = JSON.parse(fs.readFileSync('portal-' + name + '.json', 'utf8'))
    g.userPaused = name === 'battle'
    await p.evaluate((g) => (sessionStorage.portalFixture = JSON.stringify(g)), g)
    await p.reload()
    await p.evaluate(() => document.fonts.ready)
  }
  const fit = async () => {
    const dims = await p.locator('#status .exitCard').evaluate((el) => {
      const b = el.getBoundingClientRect()
      return [el.scrollWidth - el.clientWidth, b.left, b.top, innerWidth - b.right, innerHeight - b.bottom]
    })
    assert(dims[0] <= 2 && dims.slice(1).every((n) => n >= -1), JSON.stringify(dims))
  }
  await load('battle')
  assert.match(await p.locator('#boss').innerText(), /Boss/)
  await snap('boss32')
  await load('open')
  await button('askPortal').waitFor()
  await p.waitForTimeout(1750)
  await snap('portal32')
  // Click inside the visible arch in this fixed 1440×900 combat scene.
  const view = p.viewportSize()
  if (view.width === 1440 && view.height === 900) await p.mouse.click(650, 201)
  else await click('askPortal')
  await fit()
  await click('keepExploring')
  assert((await state()).deep.portal && !(await state()).deep.taken.vault)
  await click('askPortal')
  await click('gateEntrance')
  assert(!(await state()).deep && !(await state()).town)
  await load('choice')
  await button('gateTown').waitFor()
  await fit()
  await snap('destination32')
  const prev = await state()
  await p.reload()
  await button('gateTown').waitFor()
  assert.equal((await state()).seconds, prev.seconds)
  await click('gateTown')
  await p.waitForSelector('body.inTown')
  const town = await state()
  assert.equal(town.town.id, 'hearthmere')
  assert(!town.deep)
  assert.deepEqual(town.bag, prev.bag)
  await p.setViewportSize({ width: 390, height: 844 })
  await load('locked')
  assert(await button('gateTown').isDisabled())
  await fit()
  await load('choice')
  await button('gateTown').waitFor()
  await fit()
  await snap('destinationPhone32')
  await click('gateEntrance')
  const paid = await state()
  assert(!paid.deep && !paid.town && paid.atlas[0].claimed.dungeon)
  console.log(
    'PASS visible boss and rift, leaving early, keep exploring, locked town, reward, saved choice, both destinations, desktop and phone',
  )
}
