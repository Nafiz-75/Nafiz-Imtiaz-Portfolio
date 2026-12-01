import { useEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../lib/motion'
import { getImage } from '../lib/images'
import { setStore } from '../lib/store'
import './preloader.css'

const CRITICAL = ['portrait', 'obaknil-engine']

/**
 * Opening sequence: a film-leader countdown. Each number's sweep is driven by real
 * loading progress (fonts + first-fold imagery), with a short floor so it reads.
 * It ends with the projector's light flash, which hands over to the hero beam.
 */
export default function Preloader() {
  const root = useRef(null)

  useEffect(() => {
    const el = root.current
    const q = (s) => el.querySelector(s)
    const num = q('.pl__num'), pct = q('.pl__pct'), sweep = q('.pl__sweep')
    const reduce = prefersReducedMotion()
    const repeat = sessionStorage.getItem('ni-visited') === '1'
    sessionStorage.setItem('ni-visited', '1')

    if (reduce) {
      setStore({ introDone: true })
      gsap.to(el, { autoAlpha: 0, duration: 0.3, onComplete: () => el.remove() })
      return
    }

    const tasks = [document.fonts.ready, ...CRITICAL.map((s) => new Promise((res) => {
      const im = new Image(); im.onload = im.onerror = res; const g = getImage(s); im.src = g.url(g.widths.at(-1))
    }))]
    let done = 0
    const target = { v: 0 }
    tasks.forEach((p) => p.then(() => { done++; target.v = done / tasks.length }))

    const minTime = repeat ? 0.9 : 2.7
    const prog = { v: 0 }
    const start = performance.now()
    let shown = 3
    gsap.from(q('.pl__frame'), { scale: 0.85, opacity: 0, duration: 0.9, ease: 'expo.out' })
    gsap.from(el.querySelectorAll('.pl__corner'), { opacity: 0, y: 8, duration: 0.8, stagger: 0.06, delay: 0.2 })

    const tick = () => {
      const t = (performance.now() - start) / 1000
      const cap = Math.min(t / minTime, 1)
      prog.v += (Math.min(target.v, cap) - prog.v) * 0.1
      const p = Math.min(prog.v + 0.002, 1)
      const seg = Math.min(p * 3, 2.999)
      const n = 3 - Math.floor(seg)
      sweep.style.setProperty('--a', `${(seg % 1) * 360}deg`)
      if (n !== shown) {
        shown = n
        num.textContent = n
        gsap.fromTo(num, { scale: 1.25, opacity: 0.2 }, { scale: 1, opacity: 1, duration: 0.45, ease: 'expo.out' })
      }
      pct.textContent = String(Math.round(p * 100)).padStart(3, '0')
      if (p >= 0.995 && target.v === 1 && cap === 1) { gsap.ticker.remove(tick); exit() }
    }
    gsap.ticker.add(tick)
    const bail = setTimeout(() => { target.v = 1 }, 5000)

    function exit() {
      clearTimeout(bail)
      sweep.style.setProperty('--a', '360deg')
      gsap.timeline({ onComplete: () => el.remove() })
        .to(q('.pl__frame'), { scale: 1.6, opacity: 0, duration: 0.7, ease: 'expo.in' })
        .to(el.querySelectorAll('.pl__corner, .pl__strip'), { opacity: 0, duration: 0.4 }, 0)
        .fromTo(q('.pl__flash'), { opacity: 0 }, { opacity: 1, duration: 0.18, ease: 'power2.in' }, 0.55)
        .add(() => setStore({ introDone: true }), 0.7)
        .to(el, { autoAlpha: 0, duration: 0.9, ease: 'power2.out' }, 0.75)
    }
    return () => { gsap.ticker.remove(tick); clearTimeout(bail) }
  }, [])

  return (
    <div ref={root} className="pl" role="status" aria-live="polite" aria-label="Loading Nafiz Imtiaz portfolio">
      <span className="pl__strip pl__strip--l" aria-hidden="true" />
      <span className="pl__strip pl__strip--r" aria-hidden="true" />
      <span className="pl__grain" aria-hidden="true" />
      <span className="pl__scratch" aria-hidden="true" />

      <div className="pl__frame" aria-hidden="true">
        <span className="pl__sweep" />
        <svg viewBox="0 0 200 200" className="pl__rings">
          <circle cx="100" cy="100" r="96" />
          <circle cx="100" cy="100" r="78" />
          <line x1="100" y1="0" x2="100" y2="200" />
          <line x1="0" y1="100" x2="200" y2="100" />
        </svg>
        <span className="pl__num">3</span>
      </div>

      <p className="pl__corner pl__corner--tl">Nafiz Imtiaz</p>
      <p className="pl__corner pl__corner--tr">Reel · 2026</p>
      <p className="pl__corner pl__corner--bl">Loading <span className="pl__pct">000</span>%</p>
      <p className="pl__corner pl__corner--br">UI/UX · Dhaka</p>
      <span className="pl__flash" aria-hidden="true" />
    </div>
  )
}
