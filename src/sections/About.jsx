import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { gsap, useGSAP, prefersReducedMotion, BEZIER } from '../lib/motion'
import { person, stats, experience, education, publications, certifications, languages, competencies, tools } from '../data/content'
import { RevealBlock } from '../components/Reveal'
import Counter from '../components/Counter'
import VelocityMarquee from '../components/VelocityMarquee'
import Icon from '../components/Icon'
import './about.css'

export default function About() {
  const root = useRef(null)
  const [open, setOpen] = useState(0)

  // The statement brightens word by word as it passes under the reading line.
  useGSAP(() => {
    if (prefersReducedMotion()) return
    const words = root.current.querySelectorAll('.ab__w')
    gsap.fromTo(words, { opacity: 0.14 }, {
      opacity: 1, stagger: 0.05, ease: 'none',
      scrollTrigger: { trigger: root.current.querySelector('.ab__statement'), start: 'top 80%', end: 'bottom 45%', scrub: true },
    })
  }, { scope: root })

  return (
    <section ref={root} id="about" className="section ab surface-charcoal" aria-labelledby="ab-title">
      <div className="wrap">
        <p className="kicker t-label"><span className="accent">04</span> About <span className="kicker__rule" /> {person.location}</p>
        <h2 id="ab-title" className="sr-only">About {person.fullName}</h2>
        <p className="ab__statement">
          {person.intro.split(' ').map((w, i) => <span className="ab__w" key={i}>{w} </span>)}
        </p>

        <RevealBlock as="dl" className="ab__stats">
          {stats.map((s) => (
            <div key={s.label}>
              <dd>{s.value.startsWith('~') ? <>~<Counter to={Number(s.value.slice(1))} /></> : <Counter to={Number(s.value)} />}<small>{s.unit}</small></dd>
              <dt className="t-label">{s.label}</dt>
            </div>
          ))}
        </RevealBlock>

        <div className="ab__grid">
          <div className="ab__exp">
            <h3 className="t-label ab__h">Experience</h3>
            {experience.map((e, i) => (
              <div className={`ab__job ${open === i ? 'is-open' : ''}`} key={e.role}>
                <button className="ab__job-head" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
                  <span className="ab__role">{e.role}{e.current && <span className="chip chip--live">Now</span>}</span>
                  <span className="ab__org">{e.org}</span>
                  <span className="ab__period t-label">{e.period}</span>
                  <span className="ab__plus" aria-hidden="true"><Icon name="plus" size={18} /></span>
                </button>
                <AnimatePresence initial={false}>
                  {open === i && (
                    <motion.ul className="ab__points" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.5, ease: BEZIER.out }}>
                      {e.points.map((p) => <li key={p}>{p}</li>)}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>

          <RevealBlock className="ab__side">
            <div>
              <h3 className="t-label ab__h">Education</h3>
              <p className="ab__big">{education.degree}</p>
              <p className="t-body">{education.school} · {education.year}</p>
            </div>
            <div>
              <h3 className="t-label ab__h">Publications</h3>
              <ul className="ab__ul">{publications.map((p) => <li key={p.title}>{p.title} <span>— {p.venue}</span></li>)}</ul>
            </div>
            <div className="ab__two">
              <div>
                <h3 className="t-label ab__h">Certifications</h3>
                <ul className="ab__ul">{certifications.map((c) => <li key={c.title}>{c.title} <span>— {c.by}</span></li>)}</ul>
              </div>
              <div>
                <h3 className="t-label ab__h">Languages</h3>
                <ul className="ab__ul">{languages.map((l) => <li key={l}>{l}</li>)}</ul>
              </div>
            </div>
            <div>
              <h3 className="t-label ab__h">Tools</h3>
              <p className="ab__tools">{tools.flatMap((t) => t.items).slice(0, 12).map((t) => <span className="chip" key={t}>{t.split(':')[0]}</span>)}</p>
            </div>
          </RevealBlock>
        </div>
      </div>
      <VelocityMarquee items={competencies} className="ab__marquee" />
    </section>
  )
}
