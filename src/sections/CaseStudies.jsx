import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion, BEZIER } from '../lib/motion'
import { useMedia, useNear } from '../lib/hooks'
import { scrollToTarget } from '../lib/smooth'
import { getImage } from '../lib/images'
import { caseStudies } from '../data/content'
import { LinkRow } from '../components/LinkPill'
import { RevealText } from '../components/Reveal'
import Counter from '../components/Counter'
import Img from '../components/Img'
import './cases.css'

const N = caseStudies.length
const pad = (n) => String(n).padStart(2, '0')
const dec = (v) => (Number.isInteger(v) ? 0 : 1)

function Facts({ c }) {
  if (c.metrics) {
    return (
      <dl className="cs__metrics">
        {c.metrics.slice(0, 3).map((m) => (
          <div key={m.label}>
            <dt className="t-label">{m.label}</dt>
            <dd>
              {m.from != null && <><s>{m.from}{m.unit}</s><span className="cs__arrow" aria-label="reduced to">→</span></>}
              <Counter from={m.from ?? 0} to={m.to} decimals={dec(m.to)} />{m.unit}
            </dd>
          </div>
        ))}
      </dl>
    )
  }
  return <ul className="cs__points">{c.points?.map((p) => <li key={p}>{p}</li>)}</ul>
}

function Panel({ c, i }) {
  const words = c.title.split(' ')
  return (
    <motion.div className="cs__panel" initial="hide" animate="show" exit="out"
      variants={{ show: { transition: { staggerChildren: 0.06 } }, out: { opacity: 0, x: -24, filter: 'blur(6px)', transition: { duration: 0.3 } } }}>
      <motion.p className="t-label cs__cat" variants={fade}>{c.category}</motion.p>
      <h3 className="cs__title">
        {words.map((w, k) => (
          <span key={k}><span className="cs__mask"><motion.span variants={rise}>{w}</motion.span></span>{' '}</span>
        ))}
      </h3>
      <motion.p className="cs__sub t-serif" variants={fade}>{c.subtitle}</motion.p>
      <motion.p className="t-body" variants={fade}>{c.highlight}</motion.p>
      <motion.div variants={fade}><Facts c={c} /></motion.div>
      <motion.div variants={fade}><LinkRow links={c.links} /></motion.div>
      <span className="sr-only">Case study {i + 1} of {N}</span>
    </motion.div>
  )
}
const fade = { hide: { opacity: 0, y: 16, filter: 'blur(6px)' }, show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.7, ease: BEZIER.out } } }
const rise = { hide: { yPercent: 110, rotate: 4 }, show: { yPercent: 0, rotate: 0, transition: { duration: 0.9, ease: BEZIER.out } } }

export default function CaseStudies() {
  const root = useRef(null)
  const canvas = useRef(null)
  const gl = useRef(null)
  const st = useRef(null)
  const [active, setActive] = useState(0)
  const [failed, setFailed] = useState(false)
  const desktop = useMedia('(min-width: 1024px)') && !prefersReducedMotion()
  const [nearRef, near] = useNear('100%')

  useEffect(() => {
    if (!near || !desktop) return
    let alive = true
    import('../gl/tunnel').then(({ createTunnel }) => {
      if (!alive || !canvas.current) return
      try {
        gl.current = createTunnel(canvas.current, caseStudies.map((c) => {
          const im = getImage(c.image)
          return { src: im.src, ratio: im.ratio }
        }))
        if (st.current) gl.current.setProgress(st.current.progress * (N - 1))
      } catch { setFailed(true) }
    })
    return () => { alive = false; gl.current?.dispose(); gl.current = null }
  }, [near, desktop])

  useGSAP(() => {
    if (!desktop) return
    st.current = ScrollTrigger.create({
      trigger: root.current.querySelector('.cs__pin'),
      start: 'top top',
      end: () => `+=${window.innerHeight * 0.85 * (N - 1)}`,
      pin: true,
      snap: { snapTo: 1 / (N - 1), duration: { min: 0.25, max: 0.7 }, delay: 0.06, ease: 'power2.inOut' },
      onUpdate: (self) => {
        const v = self.progress * (N - 1)
        gl.current?.setProgress(v)
        setActive(Math.round(v))
        root.current.style.setProperty('--cs-p', self.progress)
      },
    })
    return () => { st.current = null }
  }, { scope: root, dependencies: [desktop], revertOnUpdate: true })

  // Mobile/tablet: each case tilts up out of the page as it arrives.
  useGSAP(() => {
    if (desktop || prefersReducedMotion()) return
    gsap.utils.toArray('.csm__card', root.current).forEach((el) => {
      gsap.from(el, { rotateX: 24, y: 80, opacity: 0, transformPerspective: 900, duration: 1.2, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true } })
    })
  }, { scope: root, dependencies: [desktop], revertOnUpdate: true })

  const go = (i) => {
    const s = st.current
    if (s) scrollToTarget(s.start + (s.end - s.start) * (i / (N - 1)) + 1, { duration: 1.2 })
  }

  return (
    <section ref={root} id="case-studies" className="cs" aria-labelledby="cs-title">
      {desktop && !failed ? (
        <div className="cs__pin" ref={nearRef}>
          <canvas ref={canvas} className="cs__canvas" aria-hidden="true" data-cursor="Scroll" />
          <div className="cs__overlay wrap">
            <div className="cs__head">
              <p className="kicker t-label"><span className="accent">02</span> Case studies <span className="kicker__rule" /> Behance</p>
              <h2 id="cs-title" className="cs__h2">Four problems, <span className="t-serif accent">looked at closely.</span></h2>
            </div>
            <div className="cs__body" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <Panel key={caseStudies[active].id} c={caseStudies[active]} i={active} />
              </AnimatePresence>
            </div>
            <ol className="cs__index" aria-label="Case studies">
              {caseStudies.map((c, i) => (
                <li key={c.id}>
                  <button onClick={() => go(i)} className={i === active ? 'is-active' : ''} aria-current={i === active ? 'true' : undefined}>
                    <span className="t-label">{pad(i + 1)}</span><span className="cs__index-name">{c.title}</span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="cs__progress" aria-hidden="true"><i /></div>
          </div>
        </div>
      ) : (
        <div className="wrap csm">
          <p className="kicker t-label"><span className="accent">02</span> Case studies <span className="kicker__rule" /> Behance</p>
          <RevealText as="h2" id="cs-title" className="t-h2">Four problems, <span className="t-serif accent">looked at closely.</span></RevealText>
          <div className="csm__list">
            {caseStudies.map((c, i) => (
              <article className="csm__card" key={c.id}>
                <Img slug={c.image} alt={c.alt} sizes="92vw" fit="contain" className="csm__img" />
                <p className="t-label">{pad(i + 1)} · {c.category}</p>
                <h3 className="t-h3">{c.title}</h3>
                <p className="cs__sub t-serif">{c.subtitle}</p>
                <p className="t-body">{c.highlight}</p>
                <Facts c={c} />
                <LinkRow links={c.links} />
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
