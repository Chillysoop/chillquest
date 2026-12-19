const assert = require('node:assert/strict')
const { readFile } = require('node:fs/promises')

module.exports = async (p, snap) => {
  p.setDefaultTimeout(15000)
  const errors = []
  p.on('pageerror', (error) => errors.push(error.message))
  const menu = (action, value) =>
    p.locator(
      '#opening [data-menu="' + action + '"]' + (value == null ? '' : '[data-value="' + value + '"]'),
    )
  const hit = (action, value) => menu(action, value).first().click()
  const records = () =>
    p.evaluate(() =>
      ['', '.2', '.3'].map((suffix) => localStorage.getItem('chillquest.campaign.v3' + suffix)),
    )
  const desktop = () => p.setViewportSize({ width: 1440, height: 900 })
  const phone = (width) => p.setViewportSize({ width, height: width === 320 ? 650 : 844 })
  const mainMenu = p.locator('button[data-act="mainMenu"]:visible').first()
  const name = 'Foxglove trail'
  await desktop()
  await hit('new')
  await phone(390)
  await hit('chooseClass', 'ranger')
  await hit('identity', 2)
  await phone(320)
  await hit('confirmLook')
  await p.locator('#campaignName').fill(name)
  await desktop()
  await hit('begin')
  await p.locator('#saveNotice [data-menu=saveOK]').click()
  await p.locator('#crossing [data-finish]').click()
  await mainMenu.waitFor()
  await snap('release-ranger')
  await mainMenu.click()
  await hit('slots')
  const before = await records()
  assert.deepEqual(before.slice(1), [null, null])
  const hero = JSON.parse(before[0])
  assert.equal(hero.archetype, 'ranger')
  assert.equal(hero.campaignName, name)
  assert(hero.appearance?.looks?.ranger)
  assert.equal(hero.appearance.identity, 2)
  const [download] = await Promise.all([p.waitForEvent('download'), hit('backup', 1)])
  assert.match(download.suggestedFilename(), /\.json$/i)
  const buffer = await readFile(await download.path())
  const backup = JSON.parse(buffer.toString('utf8'))
  assert.deepEqual(backup.state.appearance, hero.appearance)
  const upload = (data) =>
    p.locator('#restoreFile').setInputFiles({
      name: download.suggestedFilename(),
      mimeType: 'application/json',
      buffer: data,
    })

  await phone(320)
  await upload(buffer)
  await menu('restore').waitFor()
  assert.match(await menu('restore').innerText(), /slot 2/i)
  assert((await p.locator('#opening').innerText()).includes(name))
  assert.deepEqual(await records(), before, 'Preview must not write a campaign')
  await snap('release-restore-phone')
  await hit('back')
  await menu('backup', 1).waitFor()
  assert.deepEqual(await records(), before)
  await phone(390)
  await upload(buffer)
  await hit('restore')
  await menu('resume', 2).waitFor()
  const restored = await records()
  assert.equal(restored[0], before[0])
  assert.equal(restored[2], null)
  const copy = JSON.parse(restored[1])
  for (const key of ['campaignName', 'heroName', 'archetype', 'appearance', 'gear', 'plans', 'seconds'])
    assert.deepEqual(copy[key], hero[key], key)

  // A valid JSON envelope with a damaged payload must not reach confirmation.
  backup.state.campaignName = 'Damaged'
  await upload(Buffer.from(JSON.stringify(backup)))
  await p.locator('#opening [role="alert"]').waitFor()
  assert.match(await p.locator('#opening [role="alert"]').innerText(), /could not read/i)
  assert.equal(await menu('restore').count(), 0)
  assert.deepEqual(await records(), restored)
  await desktop()
  await hit('resume', 2)
  await mainMenu.waitFor()
  await mainMenu.click()
  await menu('resume', 2).waitFor()
  const after = await records()
  assert.equal(after[0], before[0])
  assert.deepEqual(JSON.parse(after[1]).appearance, hero.appearance)
  console.log('PASS Ranger intro, menu, backup download, phone preview, cancel, restore, damage and reload')

  // Deny WebGL for one navigation only. The title still needs its 2D canvas.
  await p.addInitScript(() => {
    if (sessionStorage.releaseGraphicsCheck) return
    sessionStorage.releaseGraphicsCheck = 'done'
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' ? null : original.call(this, type, ...args)
    }
  })
  await p.reload()
  await menu('restart').waitFor()
  assert.match(await p.locator('#opening').innerText(), /WebGL 2 is unavailable/i)
  assert.deepEqual(await records(), after)
  await Promise.all([p.waitForEvent('load'), hit('restart')])
  await menu('resume', 2).waitFor()
  assert.deepEqual(await records(), after)
  assert.deepEqual(errors, [])
  console.log('PASS graphics fallback, retry and saved campaigns preserved')
}
