// First-load perf probe.  node scripts/perf.mjs <url> <width> [cpuRate]
// Throttles CPU + network like a mid-range phone, then records long tasks,
// frame gaps and transferred bytes for the first 12 s, and when the intro hands over.
import { chromium } from 'playwright'
const [url = 'http://localhost:4319/', W = '1440', rate = '4'] = process.argv.slice(2)
const w = Number(W), h = w < 700 ? 844 : 900
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] })
const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 700, isMobile: w < 700 })
const page = await ctx.newPage()
const cdp = await ctx.newCDPSession(page)
await cdp.send('Network.enable')
await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8 * 4, uploadThroughput: 750e3 / 8 })
await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(rate) })
let bytes = 0; const big = []
cdp.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength })
cdp.on('Network.responseReceived', (e) => { big.push(e.response.url) })
await page.addInitScript(() => {
  window.__lt = []; window.__gaps = []
  new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]))).observe({ type: 'longtask', buffered: true })
  let last = performance.now()
  const f = (t) => { const d = t - last; if (d > 50) window.__gaps.push([Math.round(t), Math.round(d)]); last = t; requestAnimationFrame(f) }
  requestAnimationFrame(f)
  const mo = new MutationObserver(() => { if (!document.querySelector('.pl') && document.body && !window.__plGone && window.__plSeen) window.__plGone = performance.now(); if (document.querySelector('.pl')) window.__plSeen = 1 })
  document.addEventListener('DOMContentLoaded', () => mo.observe(document.body, { childList: true, subtree: true }))
})
const t0 = Date.now()
await page.goto(url, { waitUntil: 'domcontentloaded' })
await page.waitForTimeout(12000)
const r = await page.evaluate(() => ({ lt: window.__lt, gaps: window.__gaps, plGone: Math.round(window.__plGone || -1), canvases: document.querySelectorAll('canvas').length,
  fcp: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime || -1) }))
const sum = (a) => a.reduce((s, x) => s + x[1], 0)
console.log(`w=${w} cpu=${rate}x  FCP=${r.fcp}ms  loaderGone=${r.plGone}ms  canvases=${r.canvases}  MB=${(bytes / 1e6).toFixed(2)}`)
console.log(`longtasks n=${r.lt.length} total=${sum(r.lt)}ms max=${Math.max(0, ...r.lt.map((x) => x[1]))}ms`)
console.log(`frame gaps>50ms n=${r.gaps.length} total=${sum(r.gaps)}ms  worst:`, r.gaps.sort((a, b) => b[1] - a[1]).slice(0, 8).map((g) => `${g[1]}@${g[0]}`).join(' '))
console.log('requests:', big.filter((u) => /\.(webp|js|png|woff2)/.test(u)).map((u) => u.split('/').pop()).join(' '))
await browser.close()
