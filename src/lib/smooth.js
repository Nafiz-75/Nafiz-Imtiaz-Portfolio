import Lenis from 'lenis'
import { gsap, ScrollTrigger, prefersReducedMotion } from './motion'

let lenis = null

// Lenis drives the scroll; GSAP's ticker drives Lenis so ScrollTrigger and
// every scrubbed timeline sample the same frame — no double rAF, no drift.
export function initSmoothScroll() {
  if (lenis || prefersReducedMotion()) return null
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, touchMultiplier: 1.4, syncTouch: false })
  lenis.on('scroll', ScrollTrigger.update)
  const raf = (time) => lenis.raf(time * 1000)
  gsap.ticker.add(raf)
  gsap.ticker.lagSmoothing(0)
  return lenis
}

export const getLenis = () => lenis

export function scrollToTarget(target, opts = {}) {
  const el = typeof target === 'string' ? document.querySelector(target) : target
  if (!el && typeof target !== 'number') return
  if (lenis) {
    lenis.scrollTo(el ?? target, { offset: 0, duration: 1.4, easing: (t) => 1 - Math.pow(1 - t, 4), ...opts })
  } else {
    const y = typeof target === 'number' ? target : el.getBoundingClientRect().top + window.scrollY + (opts.offset || 0)
    window.scrollTo({ top: y, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }
}

export function lockScroll(locked) {
  if (lenis) locked ? lenis.stop() : lenis.start()
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}
