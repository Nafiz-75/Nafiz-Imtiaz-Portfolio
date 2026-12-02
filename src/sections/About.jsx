import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { gsap, useGSAP, prefersReducedMotion, isFinePointer, BEZIER } from '../lib/motion'
import Logo3D, { hasLogo } from '../components/Logo3D'
import { person, stats, experience, education, publications, certifications, languages, competencies, tools } from '../data/content'
import { RevealBlock } from '../components/Reveal'
import Counter from '../components/Counter'
import VelocityMarquee from '../components/VelocityMarquee'
import Icon from '../components/Icon'
import GradientField from '../components/GradientField'
import './about.css'

const toolNames = tools.flatMap((t) => t.items).map((t) => t.split(':')[0])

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
    // The portrait rises out of the stats line as the section arrives, then drifts slower than the page.
    const fig = root.current.querySelector('.ab__portrait')
    gsap.fromTo(fig.querySelector('img'), { clipPath: 'inset(100% 0 0 0)', yPercent: 12, scale: 1.06 }, {
      clipPath: 'inset(0% 0 0 0)', yPercent: 0, scale: 1, duration: 1.6, ease: 'expo.out',
      scrollTrigger: { trigger: fig, start: 'top 75%', once: true },
    })
    gsap.fromTo(fig.querySelector('.ab__halo'), { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 2, ease: 'expo.out', scrollTrigger: { trigger: fig, start: 'top 75%', once: true } })
    // ---- Parallax: every layer moves at its own depth --------------------------
    const sc = (trigger) => ({ trigger, start: 'top bottom', end: 'bottom top', scrub: true })
    const top = root.current.querySelector('.ab__top')
    gsap.fromTo(root.current.querySelector('.ab__bgword'), { xPercent: 8 }, { xPercent: -22, ease: 'none', scrollTrigger: sc(root.current) })
    gsap.fromTo(fig, { yPercent: 14 }, { yPercent: -14, ease: 'none', scrollTrigger: sc(top) })
    gsap.fromTo(root.current.querySelector('.ab__statement'), { yPercent: 18 }, { yPercent: -10, ease: 'none', scrollTrigger: sc(top) })
    gsap.fromTo(fig.querySelector('.ab__cap'), { y: 60 }, { y: -60, ease: 'none', scrollTrigger: sc(top) })
    gsap.fromTo(root.current.querySelector('.ab__orb--a'), { yPercent: 60 }, { yPercent: -80, ease: 'none', scrollTrigger: sc(root.current) })
    gsap.fromTo(root.current.querySelector('.ab__orb--b'), { yPercent: -40 }, { yPercent: 90, ease: 'none', scrollTrigger: sc(root.current) })
    gsap.fromTo(root.current.querySelector('.ab__side'), { y: 70 }, { y: -30, ease: 'none', scrollTrigger: sc(root.current.querySelector('.ab__grid')) })

    // Pointer depth: the portrait leans toward the cursor, the halo away from it.
    if (!isFinePointer()) return
    const img = fig.querySelector('img'), halo = fig.querySelector('.ab__halo')
    const ix = gsap.quickTo(img, 'x', { duration: 1, ease: 'power3.out' }), iy = gsap.quickTo(img, 'y', { duration: 1, ease: 'power3.out' })
    const hx = gsap.quickTo(halo, 'x', { duration: 1.4, ease: 'power3.out' }), hy = gsap.quickTo(halo, 'y', { duration: 1.4, ease: 'power3.out' })
    const move = (e) => {
      const r = top.getBoundingClientRect()
      const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5
      ix(nx * 22); iy(ny * 14); hx(-nx * 46); hy(-ny * 30)
    }
    const leave = () => { ix(0); iy(0); hx(0); hy(0) }
    top.addEventListener('pointermove', move)
    top.addEventListener('pointerleave', leave)
    return () => { top.removeEventListener('pointermove', move); top.removeEventListener('pointerleave', leave) }
  }, { scope: root })

  return (
    <section ref={root} id="about" className="section ab surface-charcoal" aria-labelledby="ab-title">
      <GradientField variant="b" />
      <div className="ab__depth" aria-hidden="true">
        <span className="ab__bgword">About me · About me</span>
        <span className="ab__orb ab__orb--a" />
        <span className="ab__orb ab__orb--b" />
      </div>
      <div className="wrap">
        <p className="kicker t-label"><span className="accent">04</span> About <span className="kicker__rule" /> {person.location}</p>
        <h2 id="ab-title" className="sr-only">About {person.fullName}</h2>
        <div className="ab__top">
          <p className="ab__statement">
            {person.intro.split(' ').map((w, i) => <span className="ab__w" key={i}>{w} </span>)}
          </p>
          <figure className="ab__portrait">
            <span className="ab__halo" aria-hidden="true" />
            <img src={`${import.meta.env.BASE_URL}img/about-cut-1085.webp`}
              srcSet={`${import.meta.env.BASE_URL}img/about-cut-640.webp 640w, ${import.meta.env.BASE_URL}img/about-cut-1085.webp 1085w`}
              sizes="(min-width: 900px) 34vw, 80vw" width="1085" height="1450" loading="lazy" decoding="async"
              alt={`${person.fullName} in profile, wearing a rust-orange shirt and glasses`} />
            <figcaption className="ab__cap t-label"><span className="accent">●</span> {person.fullName} · {person.role}</figcaption>
          </figure>
        </div>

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
              <ul className="ab__toolkit">{toolNames.filter(hasLogo).map((t, i) => <li key={t} className="tool" style={{ '--i': i }}><Logo3D name={t} size={30} /><span>{t.split(' (')[0]}</span></li>)}</ul>
              <p className="ab__tools">{toolNames.filter((t) => !hasLogo(t)).slice(0, 8).map((t) => <span className="chip" key={t}>{t}</span>)}</p>
            </div>
          </RevealBlock>
        </div>
      </div>
      <VelocityMarquee items={competencies} className="ab__marquee" />
    </section>
  )
}
