import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { prefersReducedMotion, BEZIER } from '../lib/motion'
import { useGlGate } from '../lib/hooks'
import { getImage } from '../lib/images'
import { caseStudies } from '../data/content'
import { LinkRow } from '../components/LinkPill'
import { RevealText } from '../components/Reveal'
import Counter from '../components/Counter'
import Img from '../components/Img'
import Icon from '../components/Icon'
import GradientField from '../components/GradientField'
import './projects.css'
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
            {m.from != null && (
              <span className="bar3d" aria-hidden="true" style={{ '--a': 1, '--b': Math.max(m.to / m.from, 0.06) }}>
                <i className="bar3d__p bar3d__p--before"><b /></i>
                <i className="bar3d__p bar3d__p--after"><b /></i>
                <small>−{Math.round((1 - m.to / m.from) * 100)}%</small>
              </span>
            )}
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
  const canvas = useRef(null)
  const dice = useRef(null)
  const [active, setActive] = useState(0)
  const [failed, setFailed] = useState(false)
  const [nearRef, near, glDone] = useGlGate('150%')

  useEffect(() => {
    if (!near) return
    let alive = true
    import('../gl/dice').then(({ createDice }) => {
      if (!alive || !canvas.current) return
      try {
        dice.current = createDice(canvas.current, caseStudies.map((c) => {
          const im = getImage(c.image)
          return { src: im.src, ratio: im.ratio }
        }), { onActive: setActive, reduced: prefersReducedMotion() })
      } catch { setFailed(true) }
      glDone()
    }, () => { setFailed(true); glDone() })
    return () => { alive = false; dice.current?.dispose(); dice.current = null }
  }, [near])

  const go = (i) => (dice.current ? dice.current.goTo(i) : setActive(i))
  const step = (d) => (dice.current ? (d > 0 ? dice.current.next() : dice.current.prev()) : setActive((a) => (a + d + N) % N))
  const c = caseStudies[active]

  return (
    <section id="case-studies" className="section cs" aria-labelledby="cs-title">
      <GradientField variant="a" />
      <div className="wrap cs__grid">
        <div className="cs__head">
          <p className="kicker t-label"><span className="accent">02</span> Case studies <span className="kicker__rule" /> Behance</p>
          <RevealText as="h2" id="cs-title" className="t-h2">Five problems, <span className="t-serif accent">looked at closely.</span></RevealText>
        </div>

        <div className="cs__body" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <Panel key={c.id} c={c} i={active} />
          </AnimatePresence>
        </div>

        <div className="cs__stage" ref={nearRef}>
          {!failed ? (
            <canvas ref={canvas} className="cs__canvas" data-cursor="Roll" aria-hidden="true" />
          ) : (
            <Img slug={c.image} alt={c.alt} sizes="50vw" fit="contain" className="csm__img" />
          )}
          <div className="cs__controls">
            <button className="pj-s__arrow" onClick={() => step(-1)} aria-label="Previous case study"><Icon name="left" size={18} /></button>
            <span className="t-label cs__count"><b className="accent">{pad(active + 1)}</b> / {pad(N)}</span>
            <button className="pj-s__arrow" onClick={() => step(1)} aria-label="Next case study"><Icon name="right" size={18} /></button>
            <span className="t-label cs__hint"><Icon name="drag" size={16} /> Drag to spin · arrows to shatter</span>
          </div>
        </div>

        <ol className="cs__index" aria-label="Case studies">
          {caseStudies.map((x, i) => (
            <li key={x.id}>
              <button onClick={() => go(i)} className={i === active ? 'is-active' : ''} aria-current={i === active ? 'true' : undefined}>
                <span className="t-label">{pad(i + 1)}</span><span className="cs__index-name">{x.title}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
