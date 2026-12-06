import { useEffect, useLayoutEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../lib/motion'
import { setStore, getStore, subscribe } from '../lib/store'
import { glIdle } from '../lib/hooks'
import './preloader.css'

const BANDS = ['g700', 'g500', 'g300', 'g100'] // trail behind the 900 base as it lifts

/**
 * Smooth loader: an eased counter and progress line driven by real loading progress
 * (fonts + first-fold imagery). It exits as a palette stack: the forest-900 sheet
 * lifts away and the 700 → 100 bands follow it up, each with a rounded edge.
 */
export default function Preloader() {
  const root = useRef(null)
  const booted = useRef(false)

  // index.html paints a static copy of this loader before any JS arrives; swap it
  // for this one in the same frame so the hand-over is invisible.
  useLayoutEffect(() => {
    const boot = document.getElementById('pl-boot')
    if (boot) { booted.current = true; boot.remove() }
  }, [])

  useEffect(() => {
    const el = root.current
    const q = (s) => el.querySelector(s)
    const num = q('.pl__num'), bar = q('.pl__bar i')
    const reduce = prefersReducedMotion()
    const repeat = sessionStorage.getItem('ni-visited') === '1'
    sessionStorage.setItem('ni-visited', '1')

    if (reduce) {
      document.documentElement.classList.remove('is-loading')
      setStore({ introDone: true })
      gsap.to(el, { autoAlpha: 0, duration: 0.3, onComplete: () => el.remove() })
      return
    }

    // Wait for fonts and for the hero scene to be fully ready (photo uploaded, shader
    // compiled) and the rest of the page to be built, so the reveal never lands on a
    // half-built frame.
    const when = (k) => new Promise((res) => {
      if (getStore()[k]) return res()
      const off = subscribe(() => { if (getStore()[k]) { off(); res() } })
    })
    // Scenes just below the fold also boot under the loader, so none starts mid-intro.
    const settled = when('restReady').then(() => new Promise((r) => setTimeout(r, 150))).then(glIdle)
    const tasks = [document.fonts.ready, when('heroReady'), settled]
    let done = 0
    const target = { v: 0 }
    tasks.forEach((p) => p.then(() => { done++; target.v = done / tasks.length }))

    const minTime = repeat ? 0.7 : 1.4
    const prog = { v: 0 }
    const start = booted.current ? 0 : performance.now()

    if (!booted.current) {
      gsap.from(el.querySelectorAll('.pl__name-c'), { yPercent: 110, duration: 1, stagger: 0.035, ease: 'expo.out', delay: 0.1 })
      gsap.from(el.querySelectorAll('.pl__meta, .pl__bar, .pl__num-wrap'), { opacity: 0, y: 12, duration: 0.9, stagger: 0.06, ease: 'expo.out', delay: 0.25 })
    }

    const pills = el.querySelectorAll('.pl__pill')
    const tick = () => {
      const t = (performance.now() - start) / 1000
      const cap = Math.min(t / minTime, 1)
      // critically damped follow: never jumps, never stalls at the end
      prog.v += (Math.min(target.v, cap) - prog.v) * 0.075
      const p = Math.min(prog.v + 0.002, 1)
      num.textContent = String(Math.round(p * 100)).padStart(3, '0')
      bar.style.transform = `scaleX(${p})`
      pills.forEach((pl, i) => pl.classList.toggle('is-on', p >= (i + 1) / (pills.length + 0.5)))
      if (p >= 0.995 && target.v === 1 && cap === 1) { gsap.ticker.remove(tick); exit() }
    }
    gsap.ticker.add(tick)
    const bail = setTimeout(() => { target.v = 1 }, 5000)

    function exit() {
      clearTimeout(bail)
      const sheets = [q('.pl__sheet--base'), ...el.querySelectorAll('.pl__band')]
      // Let the page paint while the loader copy fades, before the sheets lift.
      document.documentElement.classList.remove('is-loading')
      gsap.timeline({ onComplete: () => el.remove() })
        .to(el.querySelectorAll('.pl__content > *'), { y: -30, opacity: 0, duration: 0.55, stagger: 0.04, ease: 'power3.in' })
        .to(sheets, {
          yPercent: -100, duration: 1.05, stagger: 0.07, ease: 'expo.inOut',
          borderBottomLeftRadius: '50% 18vh', borderBottomRightRadius: '50% 18vh',
        }, 0.35)
        .add(() => setStore({ introDone: true }), 0.95)
    }
    return () => { gsap.ticker.remove(tick); clearTimeout(bail) }
  }, [])

  const name = 'Nafiz Imtiaz'
  return (
    <div ref={root} className="pl" role="status" aria-live="polite" aria-label="Loading Nafiz Imtiaz portfolio">
      {BANDS.map((b, i) => <span key={b} className="pl__band" style={{ background: `var(--${b})`, zIndex: BANDS.length - i }} aria-hidden="true" />)}
      <div className="pl__sheet pl__sheet--base">
        <div className="pl__content">
          <p className="pl__meta pl__meta--tl">Portfolio · 2026</p>
          <p className="pl__meta pl__meta--tr">UI/UX Designer · Dhaka</p>
          <p className="pl__name" aria-hidden="true">
            {[...name].map((c, i) => <span className="pl__name-m" key={i}><span className="pl__name-c">{c === ' ' ? ' ' : c}</span></span>)}
          </p>
          <div className="pl__pills" aria-hidden="true">
            {['g900', 'g700', 'g500', 'g300', 'g100', 'g50'].map((g) => <i key={g} className="pl__pill" style={{ '--c': `var(--${g})` }} />)}
          </div>
          <div className="pl__foot">
            <span className="pl__num-wrap"><span className="pl__num">000</span><small>%</small></span>
            <span className="pl__bar" aria-hidden="true"><i /></span>
          </div>
        </div>
      </div>
    </div>
  )
}
