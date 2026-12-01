import { useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import { gsap, useGSAP, prefersReducedMotion, isFinePointer } from '../lib/motion'
import { caseStudies } from '../data/content'
import { RevealText, RevealBlock } from '../components/Reveal'
import { LinkRow } from '../components/LinkPill'
import Counter from '../components/Counter'
import Img from '../components/Img'
import './cases.css'

function Meta({ cs }) {
  return (
    <p className="cs__meta t-label">
      <span className="accent">CS—{cs.num}</span>
      <span>{cs.category}</span>
      {cs.status === 'Live' && <span className="chip chip--live">Live prototype</span>}
    </p>
  )
}

function Title({ cs, as = 'h3' }) {
  return (
    <RevealText as={as} id={`cs-${cs.id}`} className="cs__title">
      {cs.title} <span className="t-serif">— {cs.subtitle}</span>
    </RevealText>
  )
}

function Metric({ m }) {
  const dec = m.from && !Number.isInteger(m.from) ? 1 : 0
  return (
    <div className="metric">
      <dt className="metric__label">{m.label}</dt>
      <dd className="metric__value">
        {m.from != null ? (
          <><s className="metric__from" aria-label={`from ${m.from}${m.unit || ''}`}>{m.from}</s><span aria-hidden="true" className="metric__arrow">→</span></>
        ) : null}
        <Counter from={m.from ?? 0} to={m.to} decimals={dec} />
        {m.unit && <small>{m.unit}</small>}
      </dd>
    </div>
  )
}

/* 01 · Cinema — cover opens like a lens as it enters the viewport. */
function Cinema({ cs }) {
  const ref = useRef(null)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.fromTo(ref.current.querySelector('.cs__lens'),
      { clipPath: 'inset(14% 16% 14% 16% round 28px)' },
      { clipPath: 'inset(0% 0% 0% 0% round 14px)', ease: 'none',
        scrollTrigger: { trigger: ref.current.querySelector('.cs__lens'), start: 'top 95%', end: 'top 25%', scrub: 0.6 } })
  }, { scope: ref })
  return (
    <article ref={ref} className="cs cs--cinema" aria-labelledby={`cs-${cs.id}`}>
      <div className="cs__head">
        <Meta cs={cs} />
        <Title cs={cs} />
      </div>
      <div className="cs__lens"><Img slug={cs.image} alt={cs.alt} sizes="(min-width: 1024px) 90vw, 100vw" /></div>
      <div className="cs__body cs__body--cinema">
        <RevealBlock className="cs__copy">
          <p className="cs__summary">{cs.summary}</p>
          <p className="t-body">{cs.highlight}</p>
          <dl className="cs__facts">
            <div><dt className="t-label">Role</dt><dd>{cs.role}</dd></div>
            <div><dt className="t-label">Methods</dt><dd>{cs.methods.join(' · ')}</dd></div>
            <div><dt className="t-label">Built with</dt><dd>{cs.tools.join(' · ')}</dd></div>
          </dl>
          <LinkRow links={cs.links} />
        </RevealBlock>
        <dl className="metrics metrics--grid">{cs.metrics.map((m) => <Metric key={m.label} m={m} />)}</dl>
      </div>
    </article>
  )
}

/* 02 · Split — evidence column beside a wiping cover. */
function Split({ cs }) {
  const ref = useRef(null)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.fromTo(ref.current.querySelector('.cs__wipe'), { clipPath: 'inset(0 100% 0 0)' },
      { clipPath: 'inset(0 0% 0 0)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: ref.current, start: 'top 70%', once: true } })
  }, { scope: ref })
  return (
    <article ref={ref} className="cs cs--split" aria-labelledby={`cs-${cs.id}`}>
      <div className="cs__wipe"><Img slug={cs.image} alt={cs.alt} sizes="(min-width: 1024px) 58vw, 100vw" /></div>
      <div className="cs__side">
        <Meta cs={cs} />
        <Title cs={cs} />
        <p className="cs__summary">{cs.summary}</p>
        <dl className="metrics metrics--stack">{cs.metrics.map((m) => <Metric key={m.label} m={m} />)}</dl>
        <LinkRow links={cs.links} />
      </div>
    </article>
  )
}

/* 03 · Editorial — a pull-quote leads, the cover follows on the right. */
function Editorial({ cs }) {
  const ref = useRef(null)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.fromTo(ref.current.querySelector('.cs__float'), { yPercent: 10 }, {
      yPercent: -6, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true } })
  }, { scope: ref })
  return (
    <article ref={ref} className="cs cs--editorial" aria-labelledby={`cs-${cs.id}`}>
      <div className="cs__side">
        <Meta cs={cs} />
        <Title cs={cs} />
        <RevealText as="p" className="cs__quote t-serif">“{cs.quote}”</RevealText>
        <p className="cs__summary">{cs.summary}</p>
        <p className="t-body">{cs.highlight}</p>
        <ol className="cs__points">{cs.points.map((p, i) => <li key={p}><span className="t-label">0{i + 1}</span>{p}</li>)}</ol>
        <LinkRow links={cs.links} />
      </div>
      <div className="cs__float"><Img slug={cs.image} alt={cs.alt} sizes="(min-width: 1024px) 50vw, 100vw" /></div>
    </article>
  )
}

/* 04 · Tilt — the cover responds to the pointer in 3D (Framer Motion springs). */
function Tilt({ cs }) {
  const mx = useMotionValue(0.5), my = useMotionValue(0.5)
  const sx = useSpring(mx, { stiffness: 140, damping: 18 }), sy = useSpring(my, { stiffness: 140, damping: 18 })
  const rotY = useTransform(sx, [0, 1], [-7, 7])
  const rotX = useTransform(sy, [0, 1], [6, -6])
  const glare = useTransform([sx, sy], ([x, y]) => `radial-gradient(600px circle at ${x * 100}% ${y * 100}%, rgb(255 255 255 / 0.22), transparent 45%)`)
  const enabled = isFinePointer() && !prefersReducedMotion()
  const onMove = (e) => {
    if (!enabled) return
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width); my.set((e.clientY - r.top) / r.height)
  }
  const reset = () => { mx.set(0.5); my.set(0.5) }
  return (
    <article className="cs cs--tilt" aria-labelledby={`cs-${cs.id}`}>
      <div className="cs__head cs__head--center">
        <Meta cs={cs} />
        <Title cs={cs} />
      </div>
      <div className="cs__tiltzone" onPointerMove={onMove} onPointerLeave={reset}>
        <motion.div className="cs__tilt" style={{ rotateX: rotX, rotateY: rotY }}>
          <Img slug={cs.image} alt={cs.alt} sizes="(min-width: 1024px) 70vw, 100vw" />
          {enabled && <motion.span className="cs__glare" style={{ background: glare }} aria-hidden="true" />}
        </motion.div>
      </div>
      <div className="cs__body cs__body--tilt">
        <p className="cs__summary">{cs.summary}</p>
        <div>
          <p className="t-body">{cs.highlight}</p>
          <ul className="cs__ticks">{cs.points.map((p) => <li key={p}>{p}</li>)}</ul>
          <LinkRow links={cs.links} />
        </div>
      </div>
    </article>
  )
}

const LAYOUTS = { cinema: Cinema, split: Split, editorial: Editorial, tilt: Tilt }

export default function CaseStudies() {
  return (
    <section id="case-studies" className="section cases" aria-labelledby="cases-title">
      <div className="wrap">
        <div className="chapter-head">
          <p className="chapter-head__meta t-label"><span className="chapter-head__num">02</span> UX case studies</p>
          <div className="cases__head">
            <RevealText as="h2" id="cases-title" className="t-h2">Research first. <span className="t-serif accent">Then pixels.</span></RevealText>
            <p className="t-lede">Four published case studies. Each one starts with what slowed people down and ends with what changed, with the numbers to back it up.</p>
          </div>
        </div>
        <div className="cases__list">
          {caseStudies.map((cs) => {
            const C = LAYOUTS[cs.layout]
            return <C key={cs.id} cs={cs} />
          })}
        </div>
      </div>
    </section>
  )
}
