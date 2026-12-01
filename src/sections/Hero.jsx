import { useEffect, useRef } from 'react'
import { createDrawable, animate } from 'animejs'
import { gsap, SplitText, useGSAP, prefersReducedMotion, EASE } from '../lib/motion'
import { useStore } from '../lib/store'
import { scrollToTarget } from '../lib/smooth'
import { person, stats } from '../data/content'
import Decrypt from '../components/Decrypt'
import Magnetic from '../components/Magnetic'
import CircularText from '../components/CircularText'
import Icon from '../components/Icon'
import './hero.css'

export default function Hero() {
  const root = useRef(null)
  const canvas = useRef(null)
  const field = useRef(null)
  const introDone = useStore((s) => s.introDone)

  // WebGL field is code-split: the hero text paints first, three.js streams in after.
  useEffect(() => {
    let alive = true
    let ff
    import('../gl/flowField').then(({ createFlowField }) => {
      if (!alive) return
      try {
        ff = createFlowField(canvas.current, { reduced: prefersReducedMotion() })
        field.current = ff
        if (prefersReducedMotion()) ff.uniforms.uIntro.value = 1
      } catch { canvas.current?.remove() } // no WebGL → typographic hero still complete
    })
    return () => { alive = false; ff?.dispose() }
  }, [])

  // Intro choreography — runs when the preloader shutters start lifting.
  useGSAP(() => {
    const reduce = prefersReducedMotion()
    const q = gsap.utils.selector(root)
    if (!introDone) {
      if (!reduce) gsap.set(q('[data-intro]'), { autoAlpha: 0 })
      return
    }
    if (reduce) { gsap.set(q('[data-intro]'), { autoAlpha: 1 }); return }

    const split = SplitText.create(q('.hero__line'), { type: 'chars', charsClass: 'hc' })
    gsap.set(q('[data-intro]'), { autoAlpha: 1 })
    gsap.set(q('.hero__strike path'), { opacity: 0 })
    const tl = gsap.timeline({ delay: 0.45 })
    tl.from(split.chars, { yPercent: 118, rotate: 6, duration: 1.25, stagger: 0.022, ease: EASE.out })
      .from(q('.hero__friction'), { yPercent: 118, duration: 1.25, ease: EASE.out }, 0.12)
      .from(q('[data-rise]'), { y: 28, opacity: 0, duration: 1, stagger: 0.06, ease: EASE.out }, 0.55)
      .add(() => {
        const ff = field.current
        if (ff) gsap.to(ff.uniforms.uIntro, { value: 1, duration: 2.6, ease: 'power2.out' })
      }, 0.1)
      .add(() => {
        const path = q('.hero__strike path')[0]
        const [d] = createDrawable(path)
        animate(d, { draw: ['0 0', '0 1'], duration: 900, ease: 'inOutQuart', onBegin: () => gsap.set(path, { opacity: 1 }) })
      }, 1.05)
    return () => split.revert()
  }, { scope: root, dependencies: [introDone] })

  // Scroll: field settles into flow; type drifts apart in depth layers.
  useGSAP(() => {
    if (prefersReducedMotion()) return
    const q = gsap.utils.selector(root)
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: root.current, start: 'top top', end: 'bottom top', scrub: true,
        onUpdate: (st) => field.current?.setOrder(0.06 + st.progress * 1.1),
      },
    })
    tl.to(q('.hero__line--1'), { xPercent: -6, ease: 'none' }, 0)
      .to(q('.hero__line--2'), { xPercent: 4, ease: 'none' }, 0)
      .to(q('.hero__line--3'), { xPercent: -3, ease: 'none' }, 0)
      .to(q('.hero__inner'), { yPercent: 14, opacity: 0.2, ease: 'none' }, 0)
  }, { scope: root })

  return (
    <section ref={root} id="top" className="hero" aria-labelledby="hero-title">
      <canvas ref={canvas} className="hero__field" aria-hidden="true" />
      <div className="wrap hero__inner">
        <header className="hero__id" data-intro>
          <h1 id="hero-title" className="hero__name" data-rise>
            <span className="hero__name-main">{person.name}</span>
            <span className="hero__role">{person.role}</span>
          </h1>
          <p className="hero__where t-label" data-rise>
            Based in Dhaka, Bangladesh<br />Booking · Travel · E-commerce
          </p>
        </header>

        <p className="hero__statement t-display" data-intro aria-label="I design the friction out.">
          <span className="hero__line hero__line--1" aria-hidden="true">I design</span>
          <span className="hero__row" aria-hidden="true">
            <span className="hero__line hero__line--2">the</span>
            <span className="hero__fword">
              <span className="hero__friction t-serif" data-cursor="Smooth it">
                <Decrypt text="friction" play={false} onHover />
              </span>
              <svg className="hero__strike" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true">
                <path d="M4 26 C 60 10, 110 34, 170 20 S 280 8, 330 22 S 380 26, 396 14" />
              </svg>
            </span>
          </span>
          <span className="hero__row hero__row--end" aria-hidden="true">
            <span className="hero__line hero__line--3">out.</span>
          </span>
        </p>

        <div className="hero__foot" data-intro>
          <div className="hero__intro" data-rise>
            <p>{person.intro}</p>
            <div className="hero__ctas">
              <Magnetic>
                <a className="btn" href="#production" onClick={(e) => { e.preventDefault(); scrollToTarget('#production') }}>
                  See the work <span className="btn__icon"><Icon name="down" /></span>
                </a>
              </Magnetic>
              <a className="btn btn--ghost" href={import.meta.env.BASE_URL + person.resume} download>
                Résumé (PDF) <span className="btn__icon"><Icon name="file" /></span>
              </a>
            </div>
          </div>
          <dl className="hero__stats" data-rise>
            {stats.map((s) => (
              <div key={s.label} className="hero__stat">
                <dt className="t-label">{s.label}</dt>
                <dd><span className="hero__stat-v">{s.value}</span>{s.unit && <small>{s.unit}</small>}</dd>
              </div>
            ))}
          </dl>
          <button className="hero__badge" data-rise onClick={() => scrollToTarget('#production')} aria-label="Scroll to selected work">
            <CircularText text="SCROLL · SEE HOW IT FLOWS · " />
            <span className="hero__badge-arrow"><Icon name="down" size={20} /></span>
          </button>
        </div>
      </div>
    </section>
  )
}
