import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { gsap, useGSAP, prefersReducedMotion } from '../lib/motion'
import { useDhakaTime } from '../lib/hooks'
import { scrollToTarget } from '../lib/smooth'
import { person } from '../data/content'
import Magnetic from '../components/Magnetic'
import Icon from '../components/Icon'
import Logo3D from '../components/Logo3D'
import GradientField from '../components/GradientField'
import './contact.css'

export default function Contact() {
  const root = useRef(null)
  const [copied, setCopied] = useState(false)
  const time = useDhakaTime()

  // The closing headline rises line by line, like the hero's.
  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.from(root.current.querySelectorAll('.ct__word'), {
      yPercent: 100, rotate: 4, stagger: 0.08, duration: 1.3, ease: 'expo.out',
      scrollTrigger: { trigger: root.current, start: 'top 70%', once: true },
    })
  }, { scope: root })

  const copy = async () => {
    try { await navigator.clipboard.writeText(person.email); setCopied(true); setTimeout(() => setCopied(false), 2200) } catch { /* clipboard blocked: mailto remains */ }
  }

  return (
    <section ref={root} id="contact" className="section ct" aria-labelledby="ct-title">
      <GradientField variant="c" />
      <div className="wrap">
        <p className="kicker t-label"><span className="accent">05</span> Contact <span className="kicker__rule" /> Open to opportunities</p>
        <h2 id="ct-title" className="ct__title t-display">
          <span className="ct__line"><span className="ct__word">Let’s look</span></span>
          <span className="ct__line"><span className="ct__word"><span className="t-serif accent">closer,</span> together.</span></span>
        </h2>

        <div className="ct__grid">
          <div className="ct__primary">
            <p className="t-lede">Hiring a product or UI/UX designer, or planning a website, mobile app, dashboard or design system? From user research and UX audits to high-fidelity UI, live front-end prototypes and developer-ready handoff, I'd love to hear what you're building.</p>
            <div className="ct__mail-row">
              <Magnetic strength={0.22}>
                <a className="ct__mail" href={`mailto:${person.email}`}>
                  <Icon name="mail" size={22} />{person.email}
                </a>
              </Magnetic>
              <button className="ct__copy" onClick={copy} aria-label="Copy email address">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={copied ? 'y' : 'n'} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} transition={{ duration: 0.2 }}>
                    <Icon name={copied ? 'check' : 'copy'} />{copied ? 'Copied' : 'Copy'}
                  </motion.span>
                </AnimatePresence>
              </button>
              <span className="sr-only" role="status">{copied ? 'Email address copied to clipboard' : ''}</span>
            </div>
          </div>

          <dl className="ct__list">
            <div><dt className="t-label">Phone</dt><dd><a className="u-link" href={person.phoneHref}>{person.phone}</a></dd></div>
            <div><dt className="t-label">Based in</dt><dd>{person.location} · {time} local</dd></div>
            <div><dt className="t-label">Elsewhere</dt>
              <dd className="ct__socials">
                {person.socials.map((s) => (
                  <a key={s.label} className="link-pill link-pill--social" href={s.href} target="_blank" rel="noopener noreferrer"><Logo3D name={s.label} size={22} /><span className="roll"><span>{s.label}</span><span aria-hidden="true">{s.label}</span></span><Icon name="arrow" /><span className="sr-only"> (opens in a new tab)</span></a>
                ))}
              </dd>
            </div>
            <div><dt className="t-label">Résumé</dt>
              <dd><a className="link-pill link-pill--case" href={import.meta.env.BASE_URL + person.resume} download><Icon name="file" /><span className="roll"><span>Download PDF</span><span aria-hidden="true">Download PDF</span></span></a></dd>
            </div>
          </dl>
        </div>
      </div>

      <footer className="ft wrap">
        <p>© 2026 {person.fullName}. Designed and built by hand.</p>
        <button className="ft__top u-link" onClick={() => scrollToTarget(0)}>Back to top ↑</button>
      </footer>
    </section>
  )
}
