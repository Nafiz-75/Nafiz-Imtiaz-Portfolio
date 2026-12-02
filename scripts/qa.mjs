// QA: hero after intro + each chapter, at one viewport/theme.  node scripts/qa.mjs url out width theme
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
const [url = 'http://localhost:4319/', out = '.shots', W = '1440', theme = 'dark'] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const w = Number(W), h = w < 700 ? 844 : 900
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] })
const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 700, isMobile: w < 700 })
await ctx.addInitScript((t) => localStorage.setItem('ni-theme', t), theme)
const page = await ctx.newPage()
const errs = []
page.on('pageerror', (e) => errs.push('pageerror: ' + e.message))
page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()) })
await page.goto(url, { waitUntil: 'networkidle' })
await page.waitForTimeout(2500)
await page.screenshot({ path: `${out}/${w}-${theme}-a-loader.jpg`, quality: 70 })
await page.waitForTimeout(6500)
await page.mouse.move(w * 0.55, h * 0.35)
await page.waitForTimeout(800)
await page.screenshot({ path: `${out}/${w}-${theme}-b-hero.jpg`, quality: 75 })
const stops = await page.evaluate(() => {
  const y = (id) => document.getElementById(id).getBoundingClientRect().top + scrollY
  const cs = y('case-studies')
  return [['work', y('work')], ['work2', y('work') + innerHeight * 0.9], ['cases1', cs + 2], ['cases2', cs + innerHeight * 0.85 + 2], ['cases4', cs + innerHeight * 0.85 * 3 + 2], ['projects', y('projects') + 100], ['about', y('about')], ['about2', y('about') + innerHeight], ['contact', y('contact')], ['end', document.documentElement.scrollHeight]]
})
for (const [name, y] of stops) {
  await page.evaluate((yy) => window.scrollTo(0, yy), y)
  await page.waitForTimeout(2200)
  await page.screenshot({ path: `${out}/${w}-${theme}-c-${name}.jpg`, quality: 75 })
}
const total = await page.evaluate(() => document.documentElement.scrollHeight)
const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
console.log(`${w} ${theme} height=${total} overflow=${over}`)
errs.slice(0, 10).forEach((e) => console.log('  ', e))
await browser.close()
