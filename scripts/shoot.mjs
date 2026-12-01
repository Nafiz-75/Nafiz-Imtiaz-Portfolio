// QA helper: renders the site at several viewports/themes, captures screenshots
// along the scroll and reports console errors. Usage:
//   node scripts/shoot.mjs [url] [outDir] [widths=1440,390] [themes=light,dark]
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const url = process.argv[2] || 'http://localhost:4319/'
const out = process.argv[3] || '.shots'
const widths = (process.argv[4] || '1440,390').split(',').map(Number)
const themes = (process.argv[5] || 'light,dark').split(',')
mkdirSync(out, { recursive: true })

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
for (const w of widths) {
  for (const theme of themes) {
    const h = w < 700 ? 844 : 900
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: w < 700, isMobile: w < 700 })
    await ctx.addInitScript((t) => localStorage.setItem('ni-theme', t), theme)
    const page = await ctx.newPage()
    const errors = []
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`${m.type()}: ${m.text()}`) })
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message))
    await page.goto(url, { waitUntil: 'networkidle' })
    await page.waitForTimeout(4200)
    const total = await page.evaluate(() => document.documentElement.scrollHeight)
    let y = 0, i = 0
    while (y < total && i < 40) {
      await page.evaluate((yy) => window.scrollTo(0, yy), y)
      await page.waitForTimeout(1300)
      await page.screenshot({ path: `${out}/${w}-${theme}-${String(i).padStart(2, '0')}.jpg`, quality: 70 })
      y += h * 0.9; i++
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    console.log(`${w} ${theme}: height=${total} shots=${i} hOverflow=${overflow}`)
    errors.slice(0, 12).forEach((e) => console.log('   ', e))
    await ctx.close()
  }
}
await browser.close()
