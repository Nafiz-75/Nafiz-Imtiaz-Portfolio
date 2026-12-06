// Scroll smoothness on a first visit: wheel through the whole page right after the intro.
// node scripts/scroll-perf.mjs <width> [cpuRate] [url]
import { chromium } from 'playwright'
const [W = '1440', rate = '4', url = 'http://localhost:4319/'] = process.argv.slice(2)
const w = +W
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] })
const page = await (await browser.newContext({ viewport: { width: w, height: w < 700 ? 844 : 900 } })).newPage()
const cdp = await page.context().newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: +rate })
await page.addInitScript(() => { window.__gaps = []; let last = 0; const f = (t) => { if (window.__rec && last && t - last > 50) window.__gaps.push(Math.round(t - last)); last = t; requestAnimationFrame(f) }; requestAnimationFrame(f) })
await page.goto(url, { waitUntil: 'domcontentloaded' })
await page.waitForFunction(() => !document.querySelector('.pl'), null, { timeout: 30000 })
await page.waitForTimeout(2500)
await page.mouse.move(w / 2, 400)
await page.evaluate(() => { window.__rec = true })
const t0 = Date.now()
for (let i = 0; i < 400; i++) {
  await page.mouse.wheel(0, 120); await page.waitForTimeout(60)
  if (await page.evaluate(() => innerHeight + scrollY >= document.documentElement.scrollHeight - 5)) break
}
const dur = Date.now() - t0
const g = await page.evaluate(() => window.__gaps)
console.log(`w=${w} cpu=${rate}x scroll ${dur}ms  gaps>50ms n=${g.length} total=${g.reduce((a, b) => a + b, 0)}ms worst=${g.sort((a, b) => b - a).slice(0, 6).join(',')}`)
await browser.close()
