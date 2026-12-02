import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useStore, setStore } from '../lib/store'
import { scrollToTarget, lockScroll } from '../lib/smooth'
import { sections, person } from '../data/content'
import { BEZIER } from '../lib/motion'
import Img from './Img'
import Icon, { socialIcon } from './Icon'

const PREVIEW = { top: 'portrait', work: 'obaknil-engine', 'case-studies': 'dominos-case', projects: 'walton' }
const SUB = {
  top: 'I look closer.', work: 'Obaknil OTA · 4 products', 'case-studies': "Domino's, e-Passport, Homeward, GoZayaan",
  projects: 'Selected concepts & live prototypes', about: 'Experience, skills, education', contact: 'Email, phone, socials',
}

export default function MenuOverlay() {
  const open = useStore((s) => s.menuOpen)
  const [hover, setHover] = useState('work')
  const panel = useRef(null)

  useEffect(() => {
    lockScroll(open)
    if (!open) return
    const prev = document.activeElement
    const onKey = (e) => {
      if (e.key === 'Escape') setStore({ menuOpen: false })
      if (e.key === 'Tab') { // focus trap
        const f = document.querySelectorAll('.hdr__menu, .menu a, .menu button')
        if (!f?.length) return
        const first = f[0], last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    requestAnimationFrame(() => panel.current?.querySelector('a')?.focus())
    return () => { document.removeEventListener('keydown', onKey); (document.querySelector('.hdr__menu') || prev)?.focus?.() }
  }, [open])

  const go = (id) => {
    setStore({ menuOpen: false })
    setTimeout(() => scrollToTarget(id === 'top' ? 0 : `#${id}`), 380)
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="site-menu"
          ref={panel}
          className="menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          initial={{ clipPath: 'circle(0% at calc(100% - 64px) 36px)' }}
          animate={{ clipPath: 'circle(150% at calc(100% - 64px) 36px)' }}
          exit={{ clipPath: 'circle(0% at calc(100% - 64px) 36px)', transition: { duration: 0.55, ease: BEZIER.inOut } }}
          transition={{ duration: 0.9, ease: BEZIER.inOut }}
        >
          <div className="menu__inner">
            <nav className="menu__nav" aria-label="Primary">
              <ol>
                {sections.map((s, i) => (
                  <motion.li key={s.id}
                    initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -30, opacity: 0, transition: { duration: 0.2 } }}
                    transition={{ delay: 0.25 + i * 0.05, duration: 0.9, ease: BEZIER.out }}>
                    <a href={`#${s.id}`} className="menu__link" onClick={(e) => { e.preventDefault(); go(s.id) }}
                      onPointerEnter={() => setHover(s.id)} onFocus={() => setHover(s.id)}>
                      <span className="menu__num t-label">{s.num}</span>
                      <span className="menu__word">{s.label}</span>
                      <span className="menu__sub">{SUB[s.id]}</span>
                    </a>
                  </motion.li>
                ))}
              </ol>
            </nav>

            <motion.aside className="menu__side" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} transition={{ delay: 0.45, duration: 0.6 }}>
              <div className="menu__preview" aria-hidden="true">
                <AnimatePresence mode="popLayout">
                  {PREVIEW[hover] ? (
                    <motion.div key={hover} initial={{ opacity: 0, scale: 1.04, filter: 'blur(6px)' }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                      exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: BEZIER.out }}>
                      <Img slug={PREVIEW[hover]} alt="" sizes="30vw" />
                    </motion.div>
                  ) : (
                    <motion.p key={hover} className="menu__preview-text t-h3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      {hover === 'contact' ? person.email : 'I look closer.'}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
              <div className="menu__contact">
                <p className="t-label">Get in touch</p>
                <a className="menu__mail u-link" href={`mailto:${person.email}`}>{person.email}</a>
                <a className="u-link" href={person.phoneHref}>{person.phone}</a>
                <ul className="menu__socials">
                  {person.socials.map((s) => (
                    <li key={s.label}><a className="link-pill link-pill--social" href={s.href} target="_blank" rel="noopener noreferrer"><Icon name={socialIcon(s.label)} size={18} /><span className="roll"><span>{s.label}</span><span aria-hidden="true">{s.label}</span></span><Icon name="arrow" /></a></li>
                  ))}
                  <li><a className="link-pill link-pill--case" href={import.meta.env.BASE_URL + person.resume} download><Icon name="file" /><span className="roll"><span>Résumé</span><span aria-hidden="true">Résumé</span></span></a></li>
                </ul>
              </div>
            </motion.aside>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
