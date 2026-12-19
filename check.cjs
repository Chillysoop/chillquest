const { chromium } = require('playwright-core')
const path = require('path')
const { pathToFileURL } = require('url')
;(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--enable-unsafe-swiftshader', '--disable-background-timer-throttling'],
  })
  const page = await browser.newPage({
    viewport: { width: +process.env.W || 1440, height: +process.env.H || 900 },
  })
  const errors = []
  page.on('pageerror', (e) => {
    errors.push(e)
    console.log('ERROR', e)
  })
  page.on('console', (msg) => {
    if (msg.type() !== 'debug') console.log(msg.type(), msg.text().slice(0, 256))
  })
  const snap = async (n) => {
    await page.waitForTimeout(300)
    await page.screenshot({ path: n + '.png', timeout: 15000 })
  }
  try {
    // Exercise the real dismissal before older fixtures enter a campaign.
    if (process.argv[3] && process.argv[3] !== 'updates-browser')
      await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => {
        document.querySelector('#roadmap[open] [data-close]')?.click()
      }))
    // Existing scene checks target gameplay and set up their own campaign in slot 1.
    // Enter the game through the same title controls on every fixture reload.
    if (process.argv[3] && !['archive94','notice93','updates-browser', 'title-browser', 'welcome', 'chill-browser', 'release-browser', 'creator-browser', 'hearth-browser', 'journey36-browser', 'voyage-browser', 'voice-browser', 'quest-copy-browser', 'combat-audio-browser'].includes(process.argv[3]))
      await page.addInitScript(() => {
        document.addEventListener('DOMContentLoaded', () => {
          const m = (k) => document.querySelector('#opening [data-menu="' + k + '"]')
          if (m('resume')) m('resume').click()
          else {
            m('new').click()
            document.querySelector('#opening [data-menu="chooseClass"][data-value="vanguard"]').click()
            m('confirmLook').click()
            document.querySelector('#hearthStart').click()
            m('begin').click()
            m('saveOK').click()
          }
        })
      })
    await page.goto(pathToFileURL(path.resolve(process.env.CHILLQUEST_FILE || 'dist/Chillquest.html')).href)
    await page.waitForTimeout(500)
    await snap(process.argv[2] || 'screen')
    if (process.argv[3]) await require('./' + process.argv[3] + '.cjs')(page, snap)
    if (errors.length) throw errors[0]
  } finally {
    await browser.close()
  }
})()
