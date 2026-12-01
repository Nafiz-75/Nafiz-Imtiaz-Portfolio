import { useEffect, useRef } from 'react'
import { gsap, prefersReducedMotion, EASE } from '../lib/motion'
import { getImage } from '../lib/images'
import { setStore } from '../lib/store'
import './preloader.css'

const CRITICAL = ['obaknil-engine', 'dominos-case']

/**
 * Opening sequence. Progress is real (fonts + first-fold imagery), with a short
 * floor so the choreography reads. Repeat visits in a session get a 0.5s cut.
 * The name set here hands off to the hero headline via the same baseline.
 */
export default function Preloader() {
  const root = useRef(null)

  useEffect(() => {
    const el = root.current
    const counter = el.querySelector('.pl__count')
    const bar = el.querySelector('.pl__bar i')
    const reduce = prefersReducedMotion()
    const repeat = sessionStorage.getItem('ni-visited') === '1'
    sessionStorage.setItem('ni-visited', '1')

    const finish = () => { setStore({ introDone: true }); el.remove() }
    if (reduce) {
      gsap.to(el, { autoAlpha: 0, duration: 0.3, onComplete: finish })
      return
    }

    // Real progress sources.
    const tasks = [document.fonts.ready, ...CRITICAL.map((s) => new Promise((res) => {
      const im = new Image(); im.onload = im.onerror = res; im.src = getImage(s).url(1024)
    }))]
    let done = 0
    const progress = { v: 0 }
    const target = { v: 0 }
    tasks.forEach((p) => p.then(() => { done++; target.v = done / tasks.length }))

    const minTime = repeat ? 0.35 : 1.5
    const tl = gsap.timeline()
    tl.from('.pl__char', { yPercent: 115, duration: 1, stagger: 0.035, ease: EASE.out })
      .from('.pl__meta > *', { opacity: 0, y: 10, duration: 0.6, stagger: 0.08 }, 0.25)

    const start = performance.now()
    const tick = () => {
      const t = (performance.now() - start) / 1000
      const cap = Math.min(t / minTime, 1)
      progress.v += (Math.min(target.v, cap) - progress.v) * 0.12
      const p = Math.min(progress.v + 0.002, 1)
      counter.textContent = String(Math.round(p * 100)).padStart(3, '0')
      bar.style.transform = `scaleX(${p})`
      if (p >= 0.995 && target.v === 1 && cap === 1) { gsap.ticker.remove(tick); exit() }
    }
    gsap.ticker.add(tick)
    // Never hold the visitor hostage: hard stop at 4s.
    const bail = setTimeout(() => { target.v = 1 }, 4000)

    function exit() {
      clearTimeout(bail)
      setStore({ introDone: true })
      gsap.timeline({ onComplete: () => el.remove() })
        .to('.pl__char', { yPercent: -115, duration: 0.7, stagger: 0.02, ease: EASE.in })
        .to('.pl__meta, .pl__bar', { opacity: 0, duration: 0.3 }, 0)
        .to('.pl__shutter', { yPercent: -101, duration: 1.05, stagger: 0.06, ease: EASE.inOut }, 0.35)
    }
    return () => { gsap.ticker.remove(tick); clearTimeout(bail); tl.kill() }
  }, [])

  const word = (w) => w.split('').map((c, i) => <span className="pl__char" key={i}>{c}</span>)

  return (
    <div ref={root} className="pl" role="status" aria-live="polite" aria-label="Loading Nafiz Imtiaz portfolio">
      <div className="pl__shutters" aria-hidden="true">
        {Array.from({ length: 5 }, (_, i) => <span className="pl__shutter" key={i} />)}
      </div>
      <div className="pl__stage">
        <div className="pl__meta t-label"><span>Portfolio — 2026</span><span>UI/UX Designer · Dhaka</span></div>
        <div className="pl__name" aria-hidden="true">
          <span className="pl__word">{word('Nafiz')}</span>
          <span className="pl__word pl__word--serif">{word('Imtiaz')}</span>
        </div>
        <div className="pl__foot">
          <span className="pl__bar"><i /></span>
          <span className="pl__count t-label">000</span>
        </div>
      </div>
    </div>
  )
}
