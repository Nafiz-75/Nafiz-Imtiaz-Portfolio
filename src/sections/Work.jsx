import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { BEZIER, ScrollTrigger, prefersReducedMotion } from '../lib/motion'
import { useNear } from '../lib/hooks'
import { getImage } from '../lib/images'
import { obaknil } from '../data/content'
import { RevealText, RevealBlock } from '../components/Reveal'
import { LinkRow } from '../components/LinkPill'
import Img from '../components/Img'
import Icon from '../components/Icon'
import ProjectSheet, { originOf } from './ProjectSheet'
import './projects.css'
import './work.css'

const N = obaknil.products.length
const pad = (n) => String(n + 1).padStart(2, '0')
const HOST = { engine: 'obaknil.com', super: 'admin · super', hotelier: 'admin · hotelier' }
const BAR = 54, CW = 1600 // must match the browser chrome drawn in gl/ecosystem.js

const largest = (slug) => { const im = getImage(slug); return im.url(im.widths.find((w) => w >= 1600) ?? im.widths.at(-1)) }
const glItems = obaknil.products.map((p) => {
  if (p.kind === 'phone') {
    const im = getImage(p.image)
    const ph = Math.round(560 / im.ratio) + 32
    return { kind: 'phone', srcs: [largest(p.image2), largest(p.image)], ratio: (560 * 2 + 120) / (ph + 90) }
  }
  const r = getImage(p.image).ratio
  return { kind: 'desktop', srcs: [largest(p.image)], host: HOST[p.id], ratio: CW / (CW / r + BAR) }
})

export default function Work() {
  const canvas = useRef(null)
  const eco = useRef(null)
  const labels = useRef([])
  const [active, setActive] = useState(0)
  const [hover, setHover] = useState(-1)
  const [open, setOpen] = useState(null) // { i, origin }
  const [failed, setFailed] = useState(false)
  const [nearRef, near] = useNear('80%')

  useEffect(() => {
    if (!near) return
    let alive = true
    import('../gl/ecosystem').then(({ createEcosystem }) => {
      if (!alive || !canvas.current) return
      try {
        eco.current = createEcosystem(canvas.current, glItems, {
          labels: labels.current,
          reduced: prefersReducedMotion(),
          onPick: setActive,
          onHover: setHover,
          onSelect: (i, origin) => setOpen({ i, origin }),
        })
        // Scroll-linked entry: the scene tilts upright as the stage scrolls into view.
        const st = ScrollTrigger.create({
          trigger: canvas.current, start: 'top bottom', end: 'top 30%', scrub: true,
          onUpdate: (self) => eco.current?.setEnter(self.progress),
          onRefresh: (self) => eco.current?.setEnter(self.progress),
        })
        eco.current.st = st
      } catch { setFailed(true) }
    })
    return () => { alive = false; eco.current?.st?.kill(); eco.current?.dispose(); eco.current = null }
  }, [near])

  useEffect(() => { eco.current?.focus(active) }, [active])

  const p = obaknil.products[active]
  const go = (i) => setActive(((i % N) + N) % N)

  return (
    <section id="work" className="section ws surface-charcoal" aria-labelledby="ws-title">
      <div className="wrap ws__head">
        <p className="kicker t-label">
          <span className="accent">01</span> Latest work <span className="kicker__rule" />
          <span className="ws__now"><i aria-hidden="true" /> Currently building at {obaknil.company}</span>
        </p>
        <RevealText as="h2" id="ws-title" className="t-h2">The platform I’m building: <span className="t-serif">one booking ecosystem, four products.</span></RevealText>
        <RevealBlock className="ws__lede">
          <p className="t-lede">{obaknil.lede}</p>
          <dl className="ws__facts">
            <div><dt>Products</dt><dd>{N}</dd></div>
            <div><dt>Live</dt><dd>{obaknil.products.filter((x) => x.status === 'Live').length}</dd></div>
            <div><dt>In Figma</dt><dd>{obaknil.products.filter((x) => x.status === 'Figma').length}</dd></div>
          </dl>
          <p className="t-label">{obaknil.kicker}</p>
        </RevealBlock>
      </div>

      <div className="wrap ws__body">
        <div className="ws__side">
          <ol className="ws__list" aria-label="Obaknil products">
            {obaknil.products.map((x, i) => (
              <li key={x.id}>
                <button className={`ws__item ${i === active ? 'is-active' : ''} ${i === hover ? 'is-hover' : ''}`} onClick={() => setActive(i)} aria-pressed={i === active}
                  onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`); e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`) }}>
                  <span className="ws__num">{pad(i)}</span>
                  <span className="ws__name">{x.name}</span>
                  <span className={`chip ${x.status === 'Live' ? 'chip--live' : ''}`}>{x.status}</span>
                  <span className="ws__sum"><span>{x.summary}</span></span>
                </button>
              </li>
            ))}
          </ol>
          <div className="ws__detail" aria-live="polite">
            <span className="ws__beam" aria-hidden="true" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={p.id} initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -8, transition: { duration: 0.2 } }} transition={{ duration: 0.55, ease: BEZIER.out }}>
                <p className="ws__detail-k t-label"><span className="accent">{pad(active)}</span> · {p.tags.join(' · ')}</p>
                <h3 className="t-h3">{p.name}</h3>
                <p className="t-body">{p.detail}</p>
                <LinkRow links={p.links} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div className="ws__stage" ref={nearRef}
          onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1) } if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1) } }}>
          {!failed ? (
            <>
              <canvas ref={canvas} className="ws__canvas" aria-hidden="true" />
              <div className="ws__labels" aria-hidden="true">
                {obaknil.products.map((x, i) => (
                  <span key={x.id} ref={(el) => { labels.current[i] = el }} className={`ws__label ${i === active ? 'is-active' : ''}`}>
                    <b>{pad(i)}</b>{x.name}
                  </span>
                ))}
                <span ref={(el) => { labels.current[N] = el }} className="ws__core-label">Obaknil platform</span>
              </div>
            </>
          ) : (
            <button className="ws__fallback" onClick={(e) => setOpen({ i: active, origin: originOf(e) })}>
              <Img slug={p.image} alt={`${p.name} screen`} fit="contain" sizes="60vw" />
            </button>
          )}
          <div className="ws__controls">
            <button className="pj-s__arrow" onClick={() => go(active - 1)} aria-label="Previous product"><Icon name="left" size={18} /></button>
            <span className="t-label"><b className="accent">{pad(active)}</b> / {pad(N - 1)}</span>
            <button className="pj-s__arrow" onClick={() => go(active + 1)} aria-label="Next product"><Icon name="right" size={18} /></button>
            <button className="link-pill link-pill--case" onClick={(e) => setOpen({ i: active, origin: originOf(e) })}><Icon name="plus" /><span className="roll"><span>View full size</span><span aria-hidden="true">View full size</span></span></button>
          </div>
        </div>
      </div>
      <ProjectSheet project={open ? sheetOf(obaknil.products[open.i]) : null} origin={open?.origin} onClose={() => setOpen(null)} />
    </section>
  )
}

const sheetOf = (x) => ({ image: x.image, title: x.name, type: `${obaknil.company} · ${x.status}`, summary: x.summary, detail: x.detail, links: x.links })
