import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { gsap, SplitText, useGSAP, prefersReducedMotion, BEZIER, EASE } from '../lib/motion'
import { useStore, setStore, getStore } from '../lib/store'
import { scrollToTarget } from '../lib/smooth'
import { getImage } from '../lib/images'
import { hero, person } from '../data/content'
import Decrypt from '../components/Decrypt'
import Magnetic from '../components/Magnetic'
import Icon from '../components/Icon'
import Projector from '../components/Projector'
import './hero.css'

const CYCLE = 5200

export default function Hero() {
  const root = useRef(null)
  const canvas = useRef(null)
  const lensRef = useRef(null)
  const stage = useRef(null)
  const introDone = useStore((s) => s.introDone)
  const [idx, setIdx] = useState(0)
  const [paused, setPaused] = useState(false)
  const [glFailed, setGlFailed] = useState(false)
  const im = getImage('portrait')
  const cut = `${import.meta.env.BASE_URL}img/portrait-cut-862.webp`

  // ---- WebGL projection room -------------------------------------------------
  useEffect(() => {
    let alive = true
    import('../gl/stage').then(({ createStage }) => {
      if (!alive || !canvas.current) return
      try {
        stage.current = createStage(canvas.current, {
          src: cut, ratio: im.ratio, reduced: prefersReducedMotion(),
          getLayout: (W, H) => {
            const mobile = W < 760
            const portraitH = mobile ? H * 0.6 : Math.min(H * 0.93, W * 0.62 / im.ratio)
            const portraitX = W * 0.5
            const lr = lensRef.current?.getBoundingClientRect()
            const cr = canvas.current.getBoundingClientRect()
            const lens = lr && lr.width ? { x: lr.left - cr.left + lr.width / 2, y: lr.top - cr.top + lr.height / 2 } : { x: -10, y: H * 0.72 }
            const pw = portraitH * im.ratio
            return { portraitH, portraitX, portraitBottom: 0, lens, aim: { x: portraitX - pw * 0.12, y: H - portraitH * 0.62 } }
          },
        })
        if (prefersReducedMotion()) stage.current.uniforms.uIntro.value = 1
        stage.current.ready.then(() => setStore({ heroReady: true }))
        // Very slow device: the loader timed out before the scene existed. Start it now.
        if (getStore().introDone) {
          stage.current.start()
          gsap.to(stage.current.uniforms.uIntro, { value: 1, duration: 1.6, ease: 'power2.inOut' })
        }
      } catch { setGlFailed(true); setStore({ heroReady: true }) }
    }, () => { setGlFailed(true); setStore({ heroReady: true }) })
    return () => { alive = false; stage.current?.dispose(); stage.current = null }
  }, [])

  // ---- Opening choreography (after the preloader hands over) --------------------
  useGSAP(() => {
    if (!introDone) return
    stage.current?.start()
    const q = gsap.utils.selector(root)
    if (prefersReducedMotion()) { gsap.set(q('.hero__reveal'), { autoAlpha: 1 }); return }
    const split = SplitText.create(q('.hero__title')[0], { type: 'chars', charsClass: 'hero__char' })
    const tl = gsap.timeline({ defaults: { ease: EASE.out } })
    tl.set(q('.hero__reveal'), { autoAlpha: 1 })
      .to({}, { duration: 2.6, ease: 'power2.inOut', onUpdate() { if (stage.current) stage.current.uniforms.uIntro.value = this.progress() } }, 0)
      .from(split.chars, { yPercent: 120, rotate: 8, opacity: 0, duration: 1.3, stagger: 0.045 }, 0.55)
      .from(q('.hero__role'), { opacity: 0, letterSpacing: '0.6em', duration: 1.4 }, 0.9)
      .from(q('.hero__cta'), { opacity: 0, y: 24, scale: 0.9, duration: 1 }, 1.2)
      .from(q('.hero__nav, .hero__projector'), { opacity: 0, duration: 1.2, stagger: 0.1 }, 0.3)
      .from(q('.tl__line i'), { scaleX: 0, duration: 1.4, stagger: 0.12, ease: EASE.inOut }, 1.1)
      .from(q('.tl__item'), { opacity: 0, y: 14, duration: 0.8, stagger: 0.1 }, 1.2)
      .from(q('.hero__statement'), { opacity: 0, x: 30, duration: 1.1 }, 1.4)
    return () => split.revert()
  }, { scope: root, dependencies: [introDone] })

  // ---- Scroll-away: the room dims, copy drifts apart ---------------------------
  useGSAP(() => {
    if (prefersReducedMotion()) return
    const q = gsap.utils.selector(root)
    gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true,
      onUpdate: (s) => { if (stage.current) stage.current.uniforms.uScroll.value = s.progress } } })
      .to(q('.hero__left'), { yPercent: -40, opacity: 0, ease: 'none' }, 0)
      .to(q('.hero__statement'), { yPercent: -70, opacity: 0, ease: 'none' }, 0)
      .to(q('.hero__canvas'), { scale: 1.08, yPercent: 8, ease: 'none' }, 0)
  }, { scope: root })

  // ---- Research → Interface → Product -----------------------------------------
  useEffect(() => {
    if (!introDone || paused || prefersReducedMotion()) return
    const id = setTimeout(() => setIdx((i) => (i + 1) % hero.stages.length), CYCLE)
    return () => clearTimeout(id)
  }, [idx, paused, introDone])

  const s = hero.stages[idx]

  return (
    <section ref={root} id="top" className="hero stage-dark" aria-labelledby="hero-title">
      {!glFailed ? (
        <canvas ref={canvas} className="hero__canvas" aria-hidden="true" />
      ) : (
        <img className="hero__fallback" src={cut} alt="" />
      )}
      <span className="sr-only">Portrait of {person.fullName}</span>
      <Projector ref={lensRef} className="hero__projector hero__reveal" />

      <div className="hero__inner wrap">
        <div className="hero__left hero__reveal">
          <h1 id="hero-title" className="hero__title t-display">{hero.headline}</h1>
          <p className="hero__role"><Decrypt text={hero.role} play={introDone} speed={30} /></p>
          <Magnetic strength={0.25}>
            <a className="hero__cta" href="#work" onClick={(e) => { e.preventDefault(); scrollToTarget('#work') }}>
              <span className="roll"><span>Explore my work</span><span aria-hidden="true">Explore my work</span></span>
              <span className="hero__cta-icon" aria-hidden="true"><Icon name="arrow" size={18} /></span>
            </a>
          </Magnetic>
        </div>

        <div className="hero__statement hero__reveal" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p key={s.id} className="hero__say"
              initial="hide" animate="show" exit="out"
              variants={{ show: { transition: { staggerChildren: 0.035 } }, out: { opacity: 0, y: -12, transition: { duration: 0.35 } } }}>
              {[...s.lead.split(' ').map((w) => ({ w, a: true })), ...s.rest.split(' ').map((w) => ({ w }))].map((x, i) => (
                <motion.span key={i} className={x.a ? 'hero__lead' : undefined}
                  variants={{ hide: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: BEZIER.out } } }}>
                  {x.w}{' '}
                </motion.span>
              ))}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      <nav className="hero__nav hero__timeline wrap hero__reveal" aria-label="How I work" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
        {hero.stages.map((st, i) => (
          <div className="tl__seg" key={st.id}>
            <button className={`tl__item ${i === idx ? 'is-active' : ''}`} onClick={() => setIdx(i)} aria-pressed={i === idx}>
              <span className="tl__dot-slot" aria-hidden="true">
                {i === idx && <motion.span layoutId="tl-dot" className="tl__dot" transition={{ type: 'spring', stiffness: 220, damping: 26 }} />}
              </span>
              {st.label}
            </button>
            {i < hero.stages.length - 1 && (
              <span className="tl__line" aria-hidden="true">
                <i />
                {i === idx && !paused && <b key={idx} className="tl__fill" style={{ animationDuration: `${CYCLE}ms` }} />}
                {i < idx && <b className="tl__fill is-done" />}
              </span>
            )}
          </div>
        ))}
      </nav>

      <div className="hero__hint t-label hero__reveal" aria-hidden="true">Move over the portrait</div>
    </section>
  )
}
