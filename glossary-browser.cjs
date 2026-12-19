// node check.cjs smoke-glossary glossary-browser
const assert = require('node:assert/strict')
module.exports = async (p) => {
  p.setDefaultTimeout(6000)
  const modal = p.locator('#cqGlossary[open]')
  const input = modal.getByRole('searchbox')
  const rows = modal.locator('#cqRows dt')
  const hint = p.locator('#cqDefinition')
  const panel = p.locator('#panel')
  const escape = () => p.keyboard.press('Escape')
  const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('chillquest.campaign.v3')))
  const fits = (locator) =>
    locator.evaluate((el) => {
      const r = el.getBoundingClientRect()
      return (
        r.left >= 0 &&
        r.right <= innerWidth &&
        r.top >= 0 &&
        r.bottom <= innerHeight &&
        el.scrollWidth <= el.clientWidth + 1
      )
    })

  // A field lookup holds gameplay through an autosave interval. Closing the
  // book does not write a manual pause to the campaign.
  await p.locator('button.bookKey').click()
  await modal.waitFor()
  const before = await saved()
  await p.waitForTimeout(2250)
  assert.equal((await saved()).seconds, before.seconds)
  assert.equal(await modal.locator('[aria-pressed=true]').innerText(), 'On screen')
  await input.fill('leech')
  assert.equal(await rows.first().innerText(), 'Life steal')
  await input.fill('crit chance')
  assert.equal(await rows.first().innerText(), 'Crit chance')
  await input.fill('')
  await p.keyboard.type('glossary <img>')
  assert.equal(await input.inputValue(), 'glossary <img>')
  assert.equal(await modal.locator('img').count(), 0)
  assert.equal(await modal.locator('.cqEmpty').count(), 1)
  await modal.locator('[data-topic="All"]').click()
  assert.equal(await input.inputValue(), '')
  assert.ok((await rows.count()) >= 100)
  await escape()
  assert.equal(await modal.count(), 0)
  assert.ok(!(await saved()).userPaused)

  await p.locator('#bank [data-act="settings"]').click()
  assert.equal(await panel.locator('.cqBookButton,[data-act=glossary]').count(), 1)
  await panel.locator('[data-act=glossary]').click()
  await modal.waitFor()
  await escape()
  assert.ok(await panel.isVisible())
  await escape()

  // Hover, tap, keyboard and popovers must leave the equipment untouched.
  await p.keyboard.press('i')
  const stat = panel.locator('.statline .cqWord').filter({ hasText: 'Haste' }).first()
  await stat.hover()
  assert.equal(await hint.locator('strong').innerText(), 'Haste')
  assert.ok(await fits(hint))
  assert.equal(await panel.locator('.statline .cqWord').count(), 6)
  assert.equal(await panel.locator('.rollLine .cqWord').count(), await panel.locator('.rollLine').count())
  assert.equal(
    await panel.locator('.giftLine').count(),
    await panel.locator('.giftLine b:has(.cqWord)').count(),
  )
  await p.mouse.move(5, 5)
  assert.ok(await hint.isHidden())
  await stat.focus()
  assert.ok(await hint.isVisible())
  await p.keyboard.press('Enter')
  await escape()
  assert.ok(await hint.isHidden())
  await stat.click()
  await p.mouse.move(5, 5)
  assert.ok(await hint.isVisible())
  await escape()
  assert.ok(await panel.isVisible())

  await panel.locator('.cqBookButton').click()
  assert.ok((await rows.allInnerTexts()).includes('Haste'))
  await modal.locator('[data-topic="Tactics"]').click()
  assert.ok((await rows.allInnerTexts()).includes('Reaction ready'))
  await modal.locator('.cqClose').click()
  assert.ok(await stat.isVisible())
  await panel.getByRole('button', { name: 'Character sheet' }).click()
  assert.equal(
    await panel.locator('.numberRow:not(:has(.cqWord)),.runeStats > span:not(:has(.cqWord))').count(),
    0,
  )
  await escape()

  await p.keyboard.press('t')
  const passive = panel.locator('.treeNode:disabled .cqWord').first()
  await passive.hover()
  assert.ok(await hint.isVisible())
  assert.equal(await panel.locator('button:enabled .cqWord').count(), 0)
  await p.mouse.move(5, 5)
  await escape()

  // Typing G in a form never opens the book. Editing a preset, opening the
  // glossary, searching and closing it leaves unsaved edits intact.
  await p.keyboard.press('k')
  const title = panel.locator('input[name="title"]')
  await title.fill('')
  await title.pressSequentially('go fishing')
  assert.equal(await modal.count(), 0)
  await title.blur()
  await p.keyboard.press('g')
  await modal.waitFor()
  await input.fill('reaction')
  assert.ok((await rows.allInnerTexts()).includes('Specialized reaction ready'))
  for (const [width, height] of [
    [390, 844],
    [320, 568],
    [667, 375],
    [1440, 900],
  ]) {
    await p.setViewportSize({ width, height })
    assert.ok(await fits(modal), 'book overflow at ' + width)
    assert.ok(await fits(modal.locator('#cqRows')), 'definition overflow at ' + width)
    assert.ok(await fits(modal.locator('.cqClose')), 'dismiss overflow at ' + width)
  }
  await escape()
  assert.equal(await title.inputValue(), 'go fishing')
  await escape()
  assert.ok(await panel.isHidden())

  const touch = await p
    .context()
    .browser()
    .newPage({ hasTouch: true, viewport: { width: 820, height: 1024 } })
  try {
    touch.setDefaultTimeout(6000)
    await touch.addInitScript(
      (campaign) => localStorage.setItem('chillquest.campaign.v3', JSON.stringify(campaign)),
      before,
    )
    await touch.goto(p.url())
    await touch.locator('#roadmap [data-close]').first().tap()
    await touch.keyboard.press('g')
    assert.equal(await touch.locator('#cqGlossary[open]').count(), 0)
    await touch.locator('#opening [data-menu="resume"]').tap()
    await touch.keyboard.press('i')
    const hp = touch.locator('.statline .cqWord').filter({ hasText: 'HP' }).first()
    await hp.tap()
    assert.ok(await touch.locator('#cqDefinition').isVisible())
    assert.equal(await touch.locator('#cqDefinition strong').innerText(), 'Health')
    await hp.tap()
    assert.ok(await touch.locator('#cqDefinition').isHidden())
    await touch.locator('.cqBookButton').tap()
    assert.ok(await touch.locator('#cqGlossary[open]').isVisible())
    assert.ok((await touch.locator('#cqGlossary input:focus').count()) === 0)
    await touch.locator('.cqClose').tap()
    assert.ok(await hp.isVisible())
  } finally {
    await touch.close()
  }
  console.log('Glossary: contextual terms, search, hover, keyboard, touch, pause, editing and layout passed')
}
