const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const { createHash } = require('node:crypto')
module.exports = async (p, snap) => {
  p.setDefaultTimeout(15000)
  const key = 'chillquest.campaign.v3'
  const state = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
  const button = (name) => p.locator('button:not([inert] *)[data-act="' + name + '"]:visible').first()
  const click = (name) => button(name).click()
  const fit = async () => {
    const dims = await p.locator('#panel .inner').evaluate((el) => {
      const r = el.getBoundingClientRect()
      return [el.clientWidth - el.scrollWidth, r.left, r.top, innerWidth - r.right, innerHeight - r.bottom]
    })
    assert(Math.min(...dims) >= -2, JSON.stringify(dims))
  }
  // All arrangements last 64 seconds. Identify the actual bytes decoded
  // by the browser and inspect each source's gain after it starts.
  const tracks = Object.fromEntries(['road', 'vault', 'battle', 'guardian'].map((id) =>
    [createHash('sha256').update(fs.readFileSync('assets/folia/' + id + '.mp3')).digest('hex'), id],
  ))
  await p.addInitScript(({ k, tracks }) => {
    if (sessionStorage.audioTest) {
      localStorage.clear()
      localStorage.setItem(k, sessionStorage.audioTest)
      delete sessionStorage.audioTest
    }
    window.decoded = []
    window.layers = {}
    const names = new WeakMap(), gains = new WeakMap()
    window.seenSheets = {}
    const decode = AudioContext.prototype.decodeAudioData
    AudioContext.prototype.decodeAudioData = async function (...args) {
      const hash = await crypto.subtle.digest('SHA-256', args[0])
      const id = tracks[Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2,'0')).join('')]
      const b = await decode.apply(this, args)
      if (id) names.set(b, id)
      const data = b.getChannelData(0)
      let peak = 0
      for (let i = 0; i < data.length; i += 4) peak = Math.max(peak, Math.abs(data[i]))
      decoded.push([b.duration, peak, id])
      return b
    }
    const connect = AudioBufferSourceNode.prototype.connect
    AudioBufferSourceNode.prototype.connect = function (...args) {
      if (args[0] instanceof GainNode) gains.set(this, args[0].gain)
      return connect.apply(this, args)
    }
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      const id = names.get(this.buffer)
      if (id) layers[id] = {
        loop: this.loop, end: this.loopEnd, when: args[0], offset: args[1], gain: gains.get(this),
      }
      return start.apply(this, args)
    }
    const draw = CanvasRenderingContext2D.prototype.drawImage
    CanvasRenderingContext2D.prototype.drawImage = function (img, ...args) {
      if (img?.naturalWidth === 768 && args[2] === 96) seenSheets[img.naturalHeight] = true
      return draw.call(this, img, ...args)
    }
  }, { k: key, tracks })
  const listen = async (id) => {
    try {
      await p.waitForFunction(id => layers[id]?.gain?.value > 0.001, id, { timeout: 8500 })
    } catch (error) {
      console.log('Missing mix', id, await p.evaluate(() => ({
        decoded, layers: Object.entries(layers).map(([k,v]) => [k,v.loop,v.gain?.value]),
      })))
      throw error
    }
    const layer = await p.evaluate(id => [layers[id].loop, layers[id].end], id)
    assert(layer[0] && Math.abs(layer[1] - 64) < 0.05, 'expected a 64s ' + id + ' loop')
  }
  const load = async (g) => {
    await p.evaluate((g) => {
      sessionStorage.audioTest = JSON.stringify(g)
    }, g)
    await p.reload()
    await p.evaluate(() => document.fonts.ready)
  }
  const start = await state()
  assert(start.sound && start.musicLevel === 1)
  // A fast first patrol can already be in range on slow-rendering devices.
  // Keep distant, passive patrols to verify they do not trigger combat music.
  start.phase = 'walk'
  start.enemies = []
  start.wild = start.wild.filter(e => Math.hypot(e.x - start.hero.x, e.z - start.hero.z) > 24)
  assert(start.wild.some(e => e.boss))
  start.policy = 3
  start.explore.order = { x: start.hero.x, z: start.hero.z }
  start.userPaused = true
  await load(start)
  await click('bag')
  const i = start.bag.findIndex((it) => it.origin === 'Starting pack')
  await p.locator('.gridpack [data-id="' + i + '"]').click()
  const detail = p.locator('#panel .packSide .detail')
  assert.match(await detail.innerText(), /Every 5th basic attack/)
  await fit()
  await snap('signet34')
  assert.equal(await p.locator('#panel.bag [data-act=treasures]').count(), 0)
  // Discovery of the loot hunt also exposes the treasure journal in Inventory.
  const G = await import('./src/game.js')
  start.level = 4
  start.points = 3
  G.recalc(start)
  await load(start)
  await click('bag')
  assert(await p.locator('#panel.bag .huntPair [data-act=treasures]').isVisible())
  await click('treasures')
  const journal = p.locator('.lootJournal')
  assert.equal(await journal.locator('.worldFinds article').count(), 6)
  assert.match(await journal.innerText(), /0 \/ 6 found/)
  const chest = await journal
    .locator('.coffer')
    .evaluate((e) => [
      getComputedStyle(e).animationName,
      getComputedStyle(e).backgroundImage.startsWith('url("data:image/png'),
    ])
  assert.deepEqual(chest, ['openLoot', true])
  await fit()
  await snap('journal34')
  await journal.locator('summary').click()
  const info = await journal.innerText()
  assert.match(info, /Slimes favor/i)
  assert.doesNotMatch(info, /undefined|NaN|odds|[0-9]+% (drop|chance)/i)
  for (const width of [390, 320]) {
    await p.setViewportSize({ width, height: 844 })
    await fit()
    await p.locator('#panel .inner').evaluate((el) => (el.scrollTop = 0))
    if (width === 390) await snap('journalPhone34')
  }
  await journal.locator('[data-act="bag"]').click()
  await fit()
  await button('treasures').click()
  await p.keyboard.press('Escape')
  await p.setViewportSize({ width: 1440, height: 900 })
  await p.locator('#pause[aria-label=Resume]').click()
  await click('settings')
  await listen('road')
  await p.waitForFunction(() => decoded.length >= 9)
  assert(await p.evaluate(() => decoded.every(([d, peak]) => d > 0.05 && peak > 0.005)))
  for (const level of [2, 3, 0]) {
    await click('music')
    assert.equal((await state()).musicLevel, level)
  }
  await click('sound')
  assert.equal((await state()).sound, false)
  await p.reload()
  assert.equal((await state()).musicLevel, 0)
  assert.equal((await state()).sound, false)

  // Leave a single engaged ordinary enemy. Defeating it should crossfade
  // back to travel at the same beat, even while the level card is open.
  const duel = G.fresh('vanguard', 341)
  duel.enemies = [duel.wild[0]]
  duel.wild = []
  duel.phase = 'fight'
  duel.xp = G.need(1) - 1
  duel.musicLevel = 1
  duel.userPaused = true
  Object.assign(duel.enemies[0], {
    x: duel.hero.x + 1.5, z: duel.hero.z, max: 50, hp: 50, cd: 10,
  })
  await load(duel)
  await p.locator('#pause[aria-label=Resume]').click()
  await listen('battle')
  await listen('road')
  await p.waitForFunction(() => layers.battle.gain.value < 0.0001)
  const delta = await p.evaluate(() =>
    (layers.road.when - layers.battle.when) % 64 - (layers.road.offset - layers.battle.offset),
  )
  assert(Math.abs(delta) < 0.001, 'battle and travel drifted out of sync')
  assert(!(await p.evaluate(() => layers.guardian)))

  execFileSync(process.execPath, ['bosses-test.mjs'], { env: { ...process.env, BOSS_SCENES: '1' } })
  const g = JSON.parse(fs.readFileSync('boss-cast.json', 'utf8'))
  g.musicLevel = 1
  g.sound = true
  g.userPaused = false
  assert(g.deep && g.enemies.some(e => e.bossKey))
  const vault = structuredClone(g)
  vault.phase = 'walk'
  vault.manual = true
  vault.policy = 3
  vault.enemies = []
  await load(vault)
  await click('settings')
  await listen('vault')
  assert.deepEqual(await p.evaluate(() => Object.keys(layers)), ['vault'])
  const { x, z } = g.hero
  g.fx = [
    {
      type: 'drop',
      x: x - 1.6,
      z,
      life: 7,
      max: 10,
      title: 'Kilnheart',
      rarity: 4,
      color: '#ffaa44',
      icon: 'ring',
      jackpot: true,
    },
    { type: 'impact', crit: true, x: x + 1.7, z, life: 7, max: 10, height: 1, color: '#ffdd77' },
  ]
  await load(g)
  await click('settings')
  await listen('guardian')
  assert.deepEqual(await p.evaluate(() => Object.keys(layers)), ['guardian'])
  console.log('PASS road, vault, ordinary combat, guardian priority and synchronized return to travel')
  await p.keyboard.press('Escape')
  await p.waitForFunction(() => seenSheets[192] && seenSheets[576])
  await snap('loot34')
  const { worldItem } = await import('./src/drops.js')
  const full = G.fresh('vanguard', 341)
  full.userPaused = true
  while (full.bag.length < 80) full.bag.push(G.item(full, 1))
  for (let i = 0; i < 46; i++) G.stash(full, G.item(full, i % 12, i % 4))
  const mythic = worldItem(full, { world: 1, seed: 133, source: 'elite' }, 2)
  G.stash(full, mythic)
  await load(full)
  await click('bag')
  await click('heldLoot')
  await fit()
  const panel = p.locator('#panel.heldLoot')
  assert.match(await panel.innerText(), /Winter’s Lantern/)
  await snap('held34')
  await click('lockHeld')
  await click('nextHeld')
  const stored = await state()
  assert.equal(stored.overflow[0].id, mythic.id)
  assert(stored.overflow[0].locked)
  assert.equal(stored.bag.length, 80)
  await p.reload()
  await click('bag')
  await click('heldLoot')
  await p.setViewportSize({ width: 320, height: 700 })
  await fit()
  await panel.locator('[data-act="selectHeld"][data-id="' + mythic.id + '"]').click()
  await fit()
  assert.equal(await button('lockHeld').innerText(), 'Unlock')
  const vacancy = await state()
  vacancy.storage.push(vacancy.bag.pop())
  await load(vacancy)
  await click('bag')
  await click('heldLoot')
  await panel.locator('[data-act="selectHeld"][data-id="' + mythic.id + '"]').click()
  await click('nextHeld')
  const picked = await state()
  assert.equal(picked.bag.length, 80)
  assert.equal(picked.bag[0].id, mythic.id)
  assert.equal(picked.overflow.length, 46)
  assert(!picked.overflow.some((it) => it.id === mythic.id))
  console.log('PASS full pack, held loot inspection, lock and priority, reload, mobile and transfer')
  console.log(
    'PASS six world items, responsive journal and signet, chest animation, local audio decode and track selection, mixer settings persist, both effects drawn',
  )
}
