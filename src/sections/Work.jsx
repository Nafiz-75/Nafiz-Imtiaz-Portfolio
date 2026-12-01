import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { gsap, useGSAP, prefersReducedMotion, isFinePointer, BEZIER, EASE } from '../lib/motion'
import { getImage } from '../lib/images'
import { obaknil } from '../data/content'
import { RevealText, RevealBlock } from '../components/Reveal'
import { LinkRow } from '../components/LinkPill'
import Img from '../components/Img'
import Icon from '../components/Icon'
import ProjectSheet from './ProjectSheet'
import './projects.css'
import './work.css'

const N = obaknil.products.length
const pad = (n) => String(n + 1).padStart(2, '0')

function Screen({ p }) {
  if (p.kind === 'phone') {
    return (
      <div className="ws__phones">
        {[p.image2, p.image].map((slug, k) => (
          <div className="ws__phone" key={slug}>
            <Img slug={slug} alt={k ? `${p.name}: main screen` : `${p.name}: splash screen`} sizes="18vw" fit="cover" />
          </div>
        ))}
      </div>
    )
  }
  const host = { engine: 'obaknil.com', super: 'admin · super', hotelier: 'admin · hotelier' }[p.id]
  return (
    <div className="ws__window">
      <div className="ws__bar" aria-hidden="true"><i /><i /><i /><span>{host}</span></div>
      <Img slug={p.image} alt={`${p.name} screen`} sizes="(min-width: 1024px) 52vw, 92vw" fit="cover" />
    </div>
  )
}

export default function Work() {
  const root = useRef(null)
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(null)

  // The deck assembles from a flat, isometric pile into a fanned stack as it enters.
  useGSAP(() => {
    if (prefersReducedMotion()) return
    const deck = root.current.querySelector('.ws__deck')
    gsap.fromTo(deck, { rotateX: 52, rotateZ: -24, rotateY: 0, scale: 0.82, yPercent: 10 }, {
      rotateX: 6, rotateZ: 0, rotateY: -16, scale: 1, yPercent: 0, ease: 'none',
      scrollTrigger: { trigger: root.current.querySelector('.ws__stage'), start: 'top 95%', end: 'center 55%', scrub: 0.8 },
    })
    if (!isFinePointer()) return
    const stage = root.current.querySelector('.ws__stage')
    const tilt = root.current.querySelector('.ws__tilt')
    const rx = gsap.quickTo(tilt, 'rotateX', { duration: 0.9, ease: 'power3.out' })
    const ry = gsap.quickTo(tilt, 'rotateY', { duration: 0.9, ease: 'power3.out' })
    const move = (e) => {
      const r = stage.getBoundingClientRect()
      ry(((e.clientX - r.left) / r.width - 0.5) * 12)
      rx(-((e.clientY - r.top) / r.height - 0.5) * 9)
    }
    const leave = () => { rx(0); ry(0) }
    stage.addEventListener('pointermove', move)
    stage.addEventListener('pointerleave', leave)
    return () => { stage.removeEventListener('pointermove', move); stage.removeEventListener('pointerleave', leave) }
  }, { scope: root })

  // Re-deal the stack on click only. The chosen screen lifts out of the pile,
  // arcs over the front and settles; the rest slide one step back.
  const prev = useRef(active)
  useGSAP(() => {
    const cards = root.current.querySelectorAll('.ws__card')
    const reduce = prefersReducedMotion()
    const from = prev.current
    prev.current = active
    cards.forEach((el, i) => {
      const r = (i - active + N) % N
      const rest = {
        x: `${-r * 5}%`, y: `${-r * 7}%`, z: -r * 170, rotateX: 0, rotateY: r ? 4 : 0,
        opacity: r === 0 ? 1 : 0.85 - r * 0.18,
        filter: `brightness(${r === 0 ? 1 : 0.62 - r * 0.08}) saturate(${r === 0 ? 1 : 0.7})`,
      }
      if (reduce || from === active) { gsap.set(el, { ...rest, zIndex: N - r }); return }
      if (i === active) {
        gsap.timeline()
          .to(el, { y: '-38%', x: '6%', z: 140, rotateX: -10, rotateY: -6, opacity: 1, filter: 'brightness(1) saturate(1)', duration: 0.45, ease: 'power2.out' })
          .set(el, { zIndex: N + 1 })
          .to(el, { ...rest, duration: 0.8, ease: 'expo.out' })
          .set(el, { zIndex: N })
      } else {
        gsap.to(el, { ...rest, zIndex: N - r, duration: 0.9, delay: 0.12, ease: EASE.out })
      }
    })
  }, { scope: root, dependencies: [active] })

  const p = obaknil.products[active]

  return (
    <section ref={root} id="work" className="section ws surface-charcoal" aria-labelledby="ws-title">
      <div className="wrap">
        <div className="ws__grid">
          <div className="ws__head">
            <p className="kicker t-label"><span className="accent">01</span> Now shipping <span className="kicker__rule" /> {obaknil.company}</p>
            <RevealText as="h2" id="ws-title" className="t-h2">One booking ecosystem, <span className="t-serif accent">four products.</span></RevealText>
            <RevealBlock className="ws__lede"><p className="t-lede">{obaknil.lede}</p><p className="t-label">{obaknil.kicker}</p></RevealBlock>
          </div>
          <ol className="ws__list" aria-label="Obaknil products">
            {obaknil.products.map((x, i) => (
              <li key={x.id}>
                <button className={`ws__item ${i === active ? 'is-active' : ''}`} onClick={() => setActive(i)} aria-pressed={i === active}>
                  <span className="ws__num t-label">{pad(i)}</span>
                  <span className="ws__name">{x.name}</span>
                  <span className={`chip ${x.status === 'Live' ? 'chip--live' : ''}`}>{x.status}</span>
                </button>
              </li>
            ))}
          </ol>

          <div className="ws__stage">
            <div className="ws__tilt">
              <div className="ws__deck">
                {obaknil.products.map((x, i) => (
                  <button key={x.id} className={`ws__card ws__card--${x.kind}`} onClick={() => (i === active ? setOpen(i) : setActive(i))}
                    tabIndex={i === active ? 0 : -1} data-cursor={i === active ? 'Expand' : 'Bring forward'}
                    aria-label={i === active ? `Open ${x.name} full size` : `Show ${x.name}`}
                    style={{ '--r': x.kind === 'phone' ? 0.98 : getImage(x.image).ratio }}>
                    <Screen p={x} />
                  </button>
                ))}
              </div>
            </div>
            <span className="ws__floor" aria-hidden="true" />
            <div className="ws__controls">
              <button className="pj-s__arrow" onClick={() => setActive((active - 1 + N) % N)} aria-label="Previous product"><Icon name="left" size={18} /></button>
              <span className="t-label"><b className="accent">{pad(active)}</b> / {pad(N - 1)}</span>
              <button className="pj-s__arrow" onClick={() => setActive((active + 1) % N)} aria-label="Next product"><Icon name="right" size={18} /></button>
              <button className="link-pill" onClick={() => setOpen(active)}><Icon name="plus" /><span className="roll"><span>View full size</span><span aria-hidden="true">View full size</span></span></button>
            </div>
          </div>

          <div className="ws__detail" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={p.id} initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -8, transition: { duration: 0.2 } }} transition={{ duration: 0.55, ease: BEZIER.out }}>
                <h3 className="t-h3">{p.name}</h3>
                <p className="t-body">{p.summary} {p.detail}</p>
                <LinkRow links={p.links} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
      <ProjectSheet project={open != null ? sheetOf(obaknil.products[open]) : null} onClose={() => setOpen(null)} />
    </section>
  )
}

const sheetOf = (x) => ({ image: x.image, title: x.name, type: `${obaknil.company} · ${x.status}`, summary: x.summary, detail: x.detail, links: x.links })
