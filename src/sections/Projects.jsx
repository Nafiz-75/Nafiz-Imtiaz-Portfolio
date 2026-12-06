import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { BEZIER, prefersReducedMotion } from '../lib/motion'
import { useGlGate } from '../lib/hooks'
import { getImage } from '../lib/images'
import { projects } from '../data/content'
import { RevealText, RevealBlock } from '../components/Reveal'
import Icon from '../components/Icon'
import Img from '../components/Img'
import ProjectSheet, { originOf } from './ProjectSheet'
import './projects.css'
import GradientField from '../components/GradientField'

const N = projects.length
const pad = (n) => String(n).padStart(2, '0')

export default function Projects() {
  const canvas = useRef(null)
  const arc = useRef(null)
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(null) // { i, origin }
  const lastPt = useRef(null)
  const [failed, setFailed] = useState(false)
  const [nearRef, near, glDone] = useGlGate('150%')

  useEffect(() => {
    if (!near) return
    let alive = true
    import('../gl/arc').then(({ createArc }) => {
      if (!alive || !canvas.current) return
      try {
        arc.current = createArc(canvas.current, projects.map((p) => {
          const im = getImage(p.image)
          return { src: im.url(im.widths.find((w) => w >= 1024) ?? im.widths.at(-1)), ratio: im.ratio }
        }), {
          reduced: prefersReducedMotion(),
          onActive: setActive,
          autoplay: 2.6,
          onSelect: (i) => setOpen({ i, origin: lastPt.current }),
        })
      } catch { setFailed(true) }
      glDone()
    }, () => { setFailed(true); glDone() })
    return () => { alive = false; arc.current?.dispose(); arc.current = null }
  }, [near])

  const p = projects[active]
  const go = (i) => { arc.current ? arc.current.goTo(i) : setActive(i) }
  const step = (d) => { arc.current ? arc.current.step(d) : setActive((a) => (a + d + N) % N) }

  return (
    <section id="projects" className="section pj-s" aria-labelledby="pj-title">
      <GradientField variant="a" />
      <div className="wrap pj-s__head">
        <p className="kicker t-label"><span className="accent">03</span> Independent projects <span className="kicker__rule" /> Selected work</p>
        <RevealText as="h2" id="pj-title" className="t-h2">Selected concepts, <span className="t-serif accent">one habit:</span> fewer steps.</RevealText>
        <RevealBlock><p className="t-lede">A selection from a wider body of work across retail, food, logistics, wellness, travel and sustainability, with several built and live as React prototypes. The strip plays on its own; hover to pause, drag or swipe to take over, and click the centre cover to open it.</p></RevealBlock>
      </div>

      <div className="pj-s__stage" ref={nearRef} onPointerDownCapture={(e) => { lastPt.current = { x: e.clientX, y: e.clientY } }}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); step(1) } if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1) } }}>
        {!failed ? (
          <canvas ref={canvas} className="pj-s__canvas" data-cursor="Drag" aria-hidden="true" />
        ) : (
          <button className="pj-s__fallback" onClick={(e) => setOpen({ i: active, origin: originOf(e) })}>
            <Img slug={p.image} alt={`${p.title} cover`} fit="contain" sizes="80vw" />
          </button>
        )}
      </div>

      <div className="wrap pj-s__bar">
        <div className="pj-s__info" aria-live="polite">
          <span className="pj-s__count t-label"><b>{pad(active + 1)}</b> / {pad(N)}</span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={p.id} className="pj-s__meta"
              initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -12, filter: 'blur(4px)', transition: { duration: 0.18 } }} transition={{ duration: 0.5, ease: BEZIER.out }}>
              <h3 className="pj-s__title">{p.title}{p.live && <span className="chip chip--live">Live</span>}</h3>
              <p className="pj-s__type">{p.type}<span> — {p.summary}</span></p>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="pj-s__actions">
          <button className="pj-s__arrow" onClick={() => step(-1)} aria-label="Previous project"><Icon name="left" size={18} /></button>
          <button className="pj-s__arrow" onClick={() => step(1)} aria-label="Next project"><Icon name="right" size={18} /></button>
          <button className="link-pill link-pill--case" onClick={(e) => setOpen({ i: active, origin: originOf(e) })}><Icon name="plus" /><span className="roll"><span>View project</span><span aria-hidden="true">View project</span></span></button>
        </div>
      </div>

      <div className="wrap">
        <ol className="pj-s__list" aria-label="Selected independent projects">
          {projects.map((x, i) => (
            <li key={x.id}>
              <button className={i === active ? 'is-active' : ''} onClick={() => go(i)} aria-current={i === active ? 'true' : undefined}>
                {x.title}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <ProjectSheet project={open ? projects[open.i] : null} origin={open?.origin} onClose={() => setOpen(null)} />
    </section>
  )
}

