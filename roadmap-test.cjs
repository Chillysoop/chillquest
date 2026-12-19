const { chromium } = require('playwright-core')
const path = require('path'),
  { pathToFileURL } = require('url'),
  assert = require('node:assert/strict')
;(async () => {
  const b = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  })
  try {
    const p = await b.newPage(),
      errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    await p.goto(pathToFileURL(path.resolve(process.argv[2] || 'dist/Chillquest-roadmap.html')).href)
    await p.evaluate(() => document.fonts.ready)
    const widthCheck = async () => {
      const overflow = await p.evaluate(() => Math.max(0, document.body.scrollWidth - innerWidth))
      assert.equal(overflow, 0, p.url() + ' overflow at ' + p.viewportSize().width)
    }
    for (const [width, height] of [
      [1366, 945],
      [390, 844],
      [320, 640],
      [820, 900],
    ]) {
      await p.setViewportSize({ width, height })
      const guide=p.url().includes('field-guide')
      const {features,notes,next,version}=require('./src/read-roadmap.cjs')()
      const plan=guide?66:features.length
      if(!guide) {
        const body=await p.locator('main').innerText()
        assert(body.includes('v'+version))
        for(const entry of [...notes,next])assert(body.includes(entry.body))
      }
      const pages=[['plan',plan]]
      if(guide)pages.push(['hunt',4],['review',5],['live',12],['items',28],['testing',3])
      for(const [name,n] of pages){
        await p.locator(name === 'hunt' ? '.jump' : 'nav a[href="#' + name + '"]').click()
        await p.waitForSelector('#' + name + ':visible')
        await p.waitForFunction(() => window.scrollY === 0)
        assert.equal(await p.locator('section:visible article').count(), n)
        assert.equal(await p.locator('section:visible').count(), 1)
        assert.equal(await p.locator('nav a[aria-current=page]').getAttribute('href'), '#' + name)
        await widthCheck()
        if (name === 'plan') {
          const all = new Set()
          const buttons=p.locator('.filters button')
          assert.equal(await buttons.count(),6)
          for(const i of [1,2,3,4,5,0]){
            const button=buttons.nth(i)
            await button.click()
            const shown=p.locator('#plan article:visible')
            assert.equal(await shown.count(),Number(await button.locator('span').innerText()))
            assert(await shown.count()>0)
            if(i) for(const title of await shown.locator('h3').allTextContents()){
              assert(!all.has(title))
              all.add(title)
            }
            else assert.equal(await shown.count(),plan)
            await widthCheck()
          }
          assert.equal(all.size,plan)
        }
        if (name === 'hunt') {
          for (const key of [0, 1])
            for (const foe of [0, 1]) {
              for (const [factor, which] of [
                ['class', key],
                ['foe', foe],
              ])
                await p.locator('[data-pick="' + factor + '"][data-option="' + which + '"]').click()
              const shown = p.locator('.variant:visible')
              assert.equal(await shown.count(), 1)
              assert.equal(await shown.getAttribute('data-class'), String(key))
              assert.equal(await shown.getAttribute('data-foe'), String(foe))
              assert((await shown.innerText()).includes(key ? 'Starfall' : 'Ember Nova'))
              assert.deepEqual(
                await shown.locator('.count').allTextContents(),
                foe ? ['Hit', 'Escaped'] : ['1 in range', '3 in range'],
              )
              assert.equal(await shown.locator('svg').count(), 2)
              await widthCheck()
              if (process.env.ROADMAP_CAPTURE && width >= 390 && !key && !foe)
                await p.screenshot({ path: 'bell' + width + '.png' })
            }
        }
        if (process.env.ROADMAP_CAPTURE && name === 'plan')
          await p.screenshot({ path: 'depth' + width + '.png' })
      }
      console.log('PASS', width, 'sections, category coverage and layout')
    }
    assert.deepEqual(errors, [])
    assert(await p.evaluate(() => [...document.images].every((el) => el.naturalWidth > 0)))
  } finally {
    await b.close()
  }
})()
