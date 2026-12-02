// Liquid Glass support: an SVG displacement filter for refraction (Chromium only, where
// backdrop-filter accepts url()), and a specular highlight that follows the pointer.
const SEL = '.lg, .pj-s__arrow, .ws__label, .sheet__close, .ct__copy, .hdr__links, .hdr__menu, .hero__statement'

export function initGlass() {
  if (typeof document === 'undefined') return
  const chromium = !!navigator.userAgentData?.brands?.some((b) => /Chromium/.test(b.brand))
  if (chromium) {
    const ns = 'http://www.w3.org/2000/svg'
    const svg = document.createElementNS(ns, 'svg')
    svg.setAttribute('aria-hidden', 'true')
    svg.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden')
    svg.innerHTML = `<filter id="lg-refract" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.012 0.018" numOctaves="2" seed="7" result="n"/>
      <feGaussianBlur in="n" stdDeviation="2" result="nb"/>
      <feDisplacementMap in="SourceGraphic" in2="nb" scale="26" xChannelSelector="R" yChannelSelector="G"/>
    </filter>`
    document.body.appendChild(svg)
    document.documentElement.classList.add('lg-refract')
  }
  if (!matchMedia('(pointer: fine)').matches) return
  let el = null
  addEventListener('pointermove', (e) => {
    const t = e.target.closest?.(SEL)
    if (el && el !== t) { el.style.removeProperty('--lgx'); el.style.removeProperty('--lgy') }
    el = t
    if (!t) return
    const r = t.getBoundingClientRect()
    t.style.setProperty('--lgx', `${((e.clientX - r.left) / r.width) * 100}%`)
    t.style.setProperty('--lgy', `${((e.clientY - r.top) / r.height) * 100}%`)
  }, { passive: true })
}
