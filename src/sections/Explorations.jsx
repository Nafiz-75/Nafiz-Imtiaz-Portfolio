import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion, BEZIER } from '../lib/motion'
import { useMedia, useNear } from '../lib/hooks'
import { scrollToTarget } from '../lib/smooth'
import { getImage } from '../lib/images'
import { projects } from '../data/content'
import { RevealText } from '../components/Reveal'
import { LinkRow } from '../components/LinkPill'
import Icon from '../components/Icon'
import ProjectSheet from './ProjectSheet'
import './explorations.css'

const N = projects.length
const pad = (n) => String(n).padStart(2, '0')

export default function Explorations() {
  const root = useRef(null)
  const canvas = useRef(null)
  const ring = useRef(null)
  const dragEnd = useRef(null)
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(null)
  const [glFailed, setGlFailed] = useState(false)
  const desktop = useMedia('(min-width: 1024px)')
  const [nearRef, near] = useNear('80%')

  // three.js + covers load only when the visitor approaches this chapter.
  useEffect(() => {
    if (!near) return
    let alive = true
    import('../gl/ring').then(({ createRing }) => {
      if (!alive || !canvas.current) return
      const base = getComputedStyle(document.documentElement).getPropertyValue('--bg-sunk').trim()
      const items = projects.map((p) => {
        const im = getImage(p.image)
        return { src: im.url(im.widths.find((w) => w >= 1600) ?? im.w), ratio: im.ratio, base }
      })
      try {
        ring.current = createRing(canvas.current, items, {
          reduced: prefersReducedMotion(),
          onActive: (i) => setActive(i),
          onSelect: (i) => setOpen(i),
        })
        ring.current.onDragEnd = (i) => dragEnd.current?.(i)
      } catch { setGlFailed(true) }
    })
    const onTheme = () => ring.current?.setBase(getComputedStyle(document.documentElement).getPropertyValue('--bg-sunk').trim())
    window.addEventListener('themechange', onTheme)
    return () => { alive = false; window.removeEventListener('themechange', onTheme); ring.current?.dispose(); ring.current = null }
  }, [near])

  // Desktop: pin the chapter; scrolling turns the ring one project per notch.
  useGSAP(() => {
    if (!desktop || prefersReducedMotion()) return
    const st = ScrollTrigger.create({
      trigger: root.current.querySelector('.exp__pin'),
      start: 'top top',
      end: () => `+=${window.innerHeight * 0.55 * (N - 1)}`,
      pin: true,
      snap: { snapTo: 1 / (N - 1), duration: { min: 0.2, max: 0.6 }, delay: 0.08, ease: 'power2.inOut' },
      onUpdate: (self) => ring.current?.setTarget(self.progress * (N - 1)),
    })
    const sync = (i) => scrollToTarget(st.start + (st.end - st.start) * (i / (N - 1)) + 1, { duration: 1 })
    dragEnd.current = sync
    return () => { dragEnd.current = null }
  }, { scope: root, dependencies: [desktop], revertOnUpdate: true })

  const go = (i) => {
    const idx = ((i % N) + N) % N
    const st = ScrollTrigger.getAll().find((s) => s.pin && root.current?.contains(s.trigger))
    if (st) scrollToTarget(st.start + (st.end - st.start) * (idx / (N - 1)) + 1, { duration: 1.1 })
    else { ring.current ? ring.current.goTo(idx) : null; setActive(idx) }
  }

  const p = projects[active]

  return (
    <section ref={root} id="explorations" className="section exp" aria-labelledby="exp-title">
      <div className="wrap">
        <div className="chapter-head">
          <p className="chapter-head__meta t-label"><span className="chapter-head__num">03</span> Independent work</p>
          <div className="exp__head">
            <RevealText as="h2" id="exp-title" className="t-h2">Nine concepts, <span className="t-serif accent">one habit:</span> fewer steps.</RevealText>
            <p className="t-lede">Retail, food, logistics, wellness, travel and sustainability. Scroll or drag to turn the ring, and select a cover to see it full size.</p>
          </div>
        </div>
      </div>

      <div className="exp__pin" ref={nearRef}>
        <div className="wrap exp__grid">
          <div className="exp__stage">
            {!glFailed ? (
              <canvas ref={canvas} className="exp__canvas" data-cursor="Drag" aria-hidden="true" />
            ) : (
              <button className="exp__fallback" onClick={() => setOpen(active)}>
                <img src={getImage(p.image).src} alt={`${p.title} cover`} />
              </button>
            )}
            <div className="exp__controls">
              <button className="exp__arrow" onClick={() => go(active - 1)} aria-label="Previous project"><Icon name="left" size={18} /></button>
              <span className="exp__count t-label" aria-hidden="true"><b>{pad(active + 1)}</b> / {pad(N)}</span>
              <button className="exp__arrow" onClick={() => go(active + 1)} aria-label="Next project"><Icon name="right" size={18} /></button>
              <button className="exp__expand link-pill" onClick={() => setOpen(active)}>
                <Icon name="plus" /> View full cover
              </button>
            </div>
          </div>

          <div className="exp__panel">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={p.id} className="exp__detail" aria-live="polite"
                initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.45, ease: BEZIER.out }}>
                <p className="exp__index t-label">
                  <span className="exp__swatch" style={{ background: p.accent }} aria-hidden="true" />
                  Project {pad(active + 1)} · {p.type}
                </p>
                <h3 className="exp__title">{p.title}</h3>
                <p className="exp__summary">{p.summary}</p>
                <p className="t-body">{p.detail}</p>
                <div className="prod__chips">
                  {p.live && <span className="chip chip--live">Live site</span>}
                  {p.tags.map((t) => <span className="chip" key={t}>{t}</span>)}
                </div>
                <LinkRow links={p.links} />
              </motion.div>
            </AnimatePresence>

            <ol className="exp__list" aria-label="All independent projects">
              {projects.map((x, i) => (
                <li key={x.id}>
                  <button className={`exp__li ${i === active ? 'is-active' : ''}`} onClick={() => go(i)} aria-current={i === active ? 'true' : undefined}>
                    <span className="t-label">{pad(i + 1)}</span>
                    <span>{x.title}</span>
                    {x.live && <span className="exp__live" aria-label="live">●</span>}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      <ProjectSheet project={open != null ? projects[open] : null} onClose={() => setOpen(null)} />
    </section>
  )
}
