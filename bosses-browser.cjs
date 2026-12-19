const assert = require('node:assert/strict')
const fs = require('node:fs')
const { execFileSync } = require('node:child_process')
module.exports = async (p, snap) => {
  p.setDefaultTimeout(14000)
  execFileSync(process.execPath, [require.resolve('./bosses-test.mjs')], { env: { ...process.env, BOSS_SCENES: '1' } })
  const key = 'chillquest.campaign.v3'
  const btn = (k) => p.locator('[data-act="' + k + '"]:visible').first()
  const click = (k) => btn(k).click()
  await p.addInitScript((k) => {
    if (!sessionStorage.bossScene) return
    localStorage.clear()
    localStorage.setItem(k, sessionStorage.bossScene)
    delete sessionStorage.bossScene
  }, key)
  const load = async (name) => {
    const g = JSON.parse(fs.readFileSync('boss-' + name + '.json', 'utf8'))
    g.userPaused = name !== 'entrance'
    await p.evaluate((g) => (sessionStorage.bossScene = JSON.stringify(g)), g)
    await p.reload()
    await p.evaluate(() => document.fonts.ready)
    return g
  }
  const fit = async (selector) => {
    const r = await p.locator(selector).evaluate((el) => {
      const b = el.getBoundingClientRect()
      return [el.scrollWidth - el.clientWidth, b.left, b.top, innerWidth - b.right, innerHeight - b.bottom]
    })
    assert(r[0] < 3 && Math.min(...r.slice(1)) >= -1, JSON.stringify(r))
  }
  await load('entrance')
  await btn('enter').waitFor()
  await fit('#status .entrance')
  await snap('entrance33')
  assert.equal(await p.locator('[data-act="bossGuide"]').count(), 0)
  await p.keyboard.press('q')
  await p.waitForSelector('#panel.quests')
  assert.equal(await p.locator('#panel [data-act="bossGuide"]').count(), 0)
  const openHistory = async () => {
    await p.keyboard.press('q')
    await p.locator('#panel.quests [data-act="bossGuide"]').click()
  }
  const saved = await load('cast')
  assert.equal(saved.bossHistory.brass.faced, true)
  assert.equal(saved.bossHistory.brass.kills, 0)
  await openHistory()
  await fit('#panel .inner')
  await snap('bossGuide33')
  const guide = p.locator('.dossier')
  assert.match(await guide.innerText(), /The Brass Castellan/)
  assert.equal(await guide.locator('.bossBeat').count(), 3)
  assert.equal(await guide.locator('article').count(), 3)
  await guide.locator('select').selectOption('2')
  assert.equal(await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).matchups['boss:brass'], key), 2)
  await p.reload()
  await openHistory()
  assert.equal(await guide.locator('select').inputValue(), '2')
  await guide.locator('summary').filter({hasText:'How to dodge'}).click()
  assert.match(await guide.innerText(), /Knockback/)
  await guide.locator('[data-act="editBossPlan"]').click()
  await p.waitForSelector('#panel.tactics')
  await p.keyboard.press('Escape')
  await load('cast')
  const active = saved.enemies.find((e) => e.boss)
  assert((await p.locator('#boss').innerText()).includes(active.wind.type))
  assert.match(await p.locator('#boss').innerText(), /Overheat/)
  assert.equal(await p.locator('#boss .bossTrack i').count(), 2)
  await snap('cast33')
  await p.setViewportSize({ width: 390, height: 844 })
  for (const [width, height] of [
    [390, 844],
    [320, 700],
    [820, 390],
    [620, 750],
  ]) {
    await p.setViewportSize({ width, height })
    await fit('#boss')
    const conflicts = await p.locator('#boss').evaluate((el) => {
      const r = el.getBoundingClientRect()
      return [...document.querySelectorAll('#minimap,#location,#journey')]
        .filter((item) => {
          const b = item.getBoundingClientRect()
          return (
            b.width &&
            Math.min(r.right, b.right) > Math.max(r.left, b.left) &&
            Math.min(r.bottom, b.bottom) > Math.max(r.top, b.top)
          )
        })
        .map((n) => n.id)
    })
    if (width === 390) await snap('castPhone33')
    assert.deepEqual(conflicts, [], width + 'px · ' + conflicts.join(','))
  }
  await p.setViewportSize({ width: 1440, height: 900 })
  await p.keyboard.press('m')
  await p.locator('#panel.map [data-act="bossGuide"]').click()
  assert.equal(await guide.locator('.bossBeat.live strong').innerText(), 'Overheat')
  const prize = await load('prize')
  await p.keyboard.press('q')
  await p.locator('#panel.quests [data-act="bossGuide"]').click()
  assert.match(await guide.innerText(), /1 defeated/)
  const marked = guide.locator('article:has([title="Found"])')
  if (prize.bossHistory.brass.found) assert((await marked.innerText()).includes(prize.deep.bossPrize))
  else assert.equal(await marked.count(), 0)
  assert((await guide.innerText()).includes(prize.deep.bossPrize))
  await p.setViewportSize({ width: 390, height: 844 })
  await load('entrance')
  await fit('#status .entrance')
  assert.equal(await p.locator('#status .entrance [data-act="bossGuide"]').count(), 0)
  await load('prize')
  await openHistory()
  await fit('#panel .inner')
  await snap('bossGuidePhone33')
  await guide.locator('summary').filter({hasText:'How to dodge'}).click()
  await fit('#panel .inner')
  await guide.locator('[data-act="bag"]').click()
  await p.waitForSelector('#panel.bag')
  console.log(
    'PASS discovered guide, attack order, build links, mid-cast reload, map & journal, found trophy, mobile',
  )
}
