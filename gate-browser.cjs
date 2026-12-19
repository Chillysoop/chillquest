const assert = require('node:assert/strict')
const fs = require('node:fs')
const { execFileSync } = require('node:child_process')
module.exports = async (p, snap) => {
  p.setDefaultTimeout(12000)
  // Exercise an actual withdrawal and then offer a controlled known shrine.
  const sample = 'regroup-71-vanguard.json'
  execFileSync(process.execPath, [require.resolve('./chill-test.mjs'), '71', 'vanguard'], {
    env: { ...process.env, CHILL_GATE_SAVE: '1', CHILL_GATE_AREA: '8', CHILL_ADAPT: '' },
  })
  const saved = JSON.parse(fs.readFileSync(sample, 'utf8'))
  const key = 'chillquest.campaign.v3'
  const state = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
  await p.addInitScript((k) => {
    if (sessionStorage.gate) {
      localStorage.setItem(k, sessionStorage.gate)
      delete sessionStorage.gate
    }
  }, key)
  async function load(data) {
    if (data) await p.evaluate((x) => (sessionStorage.gate = JSON.stringify(x)), data)
    await p.reload()
    await p.evaluate(() => document.fonts.ready)
  }
  const card = p.locator('#status.waiting .fallbackCard')
  const act = (k) => card.locator('[data-act="' + k + '"]').click()
  const fit = async () => {
    await card.waitFor()
    const ok = await card.evaluate((el) =>
      [el, ...el.querySelectorAll('button')].every((n) => {
        const r = n.getBoundingClientRect()
        return (
          r.top >= 0 &&
          r.bottom <= innerHeight + 1 &&
          r.left >= 0 &&
          r.right <= innerWidth + 1 &&
          n.scrollWidth <= n.clientWidth + 2
        )
      }),
    )
    assert(ok, 'Overflow in retreat options')
  }
  const retreat = JSON.parse(fs.readFileSync('withdraw-71-vanguard.json', 'utf8'))
  assert(retreat.explore.retreat.emergency)
  await load(retreat)
  await card.waitFor({ timeout: 24000 })
  const pause = await state()
  assert.equal(pause.explore.regroup.area, 8)
  // Earlier gate defeats are persistent. This escape must not cost a life.
  assert.equal(pause.downs, retreat.downs)
  assert(pause.hero.hp > 0)
  await fit()
  await snap('regroup25')
  await load()
  await card.waitFor()
  assert.equal((await state()).seconds, pause.seconds)
  for (const k of ['tactics', 'bag', 'talents']) {
    await act(k)
    await p.locator('#panel.' + k + ':visible').waitFor()
    await p.keyboard.press('Escape')
    await fit()
    assert.equal((await state()).seconds, pause.seconds)
  }
  const shrine = saved.stops.find((s) => s.kind === 'shrine')
  assert(shrine)
  // The route can miss the shrine. Compare the same withdrawal before and after discovery.
  const { saferWork } = await import('./src/pressure.js')
  delete saved.atlas[8].seen.shrine
  assert.notEqual(saferWork(saved, null, saved.explore.regroup)?.kind, 'shrine')
  saved.atlas[8].seen.shrine = true
  shrine.visited = false
  saved.explore.regroup.detour = saferWork(saved, null, saved.explore.regroup)
  assert.equal(saved.explore.regroup.detour?.kind, 'shrine')
  await load(saved)
  assert.equal(saved.explore.regroup.area, 8)
  assert(saved.explore.regroup.detour)
  for (const [width, height] of [
    [390, 844],
    [320, 640],
    [820, 390],
  ]) {
    await p.setViewportSize({ width, height })
    await p.waitForTimeout(250)
    await snap('regroup25-' + width)
    await fit()
  }
  await p.setViewportSize({ width: 1440, height: 900 })
  await act('saferJob')
  assert.equal((await state()).explore.goal.kind, saved.explore.regroup.detour.kind)
  await load(saved)
  await act('returnTown')
  assert.equal((await state()).town.id, saved.homeId)
  await load(saved)
  await act('continueReview')
  assert(!(await state()).explore.regroup)
  await p.locator('#boss:visible').waitFor({ timeout: 20000 })
  const b = (await state()).enemies.find((e) => e.chillGate === 8)
  assert(b.escaped && b.hp < b.max)
  await snap('return25')
  console.log(
    'PASS actual retreat, safe pause, gear, skills, tactics, save/reload, three viewport sizes, discovered detour, town and wounded guardian',
  )
}
