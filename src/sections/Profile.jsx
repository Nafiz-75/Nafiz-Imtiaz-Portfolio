import { useEffect, useRef } from 'react'
import { animate, createDrawable, stagger } from 'animejs'
import { gsap, SplitText, useGSAP, prefersReducedMotion } from '../lib/motion'
import { person, experience, competencies, tools, process, education, publications, certifications, volunteering, languages } from '../data/content'
import { RevealText, RevealBlock } from '../components/Reveal'
import Img from '../components/Img'
import './profile.css'

/* Words light up as they cross the reading line (scrubbed, so scrolling back dims them). */
function ScrubParagraph({ text }) {
  const ref = useRef(null)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    const split = SplitText.create(ref.current, { type: 'words', wordsClass: 'sw' })
    gsap.fromTo(split.words, { opacity: 0.16 }, {
      opacity: 1, stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: ref.current, start: 'top 78%', end: 'bottom 45%', scrub: true },
    })
    return () => split.revert()
  }, { scope: ref })
  return <p ref={ref} className="pf__scrub">{text}</p>
}

/* anime.js draws the connector, then pops each step node in sequence. */
function Process() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (prefersReducedMotion()) return
    const path = el.querySelector('.pr__line path')
    const nodes = el.querySelectorAll('.pr__node')
    const [d] = createDrawable(path)
    animate(d, { draw: '0 0', duration: 0 })
    nodes.forEach((n) => { n.style.transform = 'scale(0)' })
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      animate(d, { draw: ['0 0', '0 1'], duration: 1600, ease: 'inOutCubic' })
      animate(nodes, { scale: [0, 1], duration: 700, delay: stagger(380, { start: 200 }), ease: 'outBack(2)' })
    }, { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className="pr">
      <svg className="pr__line" viewBox="0 0 1000 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 10 H1000" /></svg>
      <ol className="pr__steps">
        {process.map((s, i) => (
          <li key={s.step} className="pr__step">
            <span className="pr__node" aria-hidden="true">{i + 1}</span>
            <h4 className="pr__name">{s.step}</h4>
            <p className="t-body">{s.text}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}

export default function Profile() {
  return (
    <section id="profile" className="section pf" aria-labelledby="pf-title">
      <div className="wrap">
        <div className="chapter-head">
          <p className="chapter-head__meta t-label"><span className="chapter-head__num">04</span> Profile</p>
          <RevealText as="h2" id="pf-title" className="t-h2">A designer who speaks <span className="t-serif accent">engineer.</span></RevealText>
        </div>

        <ScrubParagraph text={person.summary} />

        <div className="pf__grid">
          <figure className="pf__portrait">
            <Img slug="portrait" alt="Portrait of MD. Nafiz Imtiaz in a beige sweater and sunglasses." sizes="(min-width: 1024px) 30vw, 90vw" />
            <figcaption className="t-label">{person.fullName} · {person.location}</figcaption>
          </figure>

          <div className="pf__exp">
            <h3 className="pf__h t-label">Experience</h3>
            <ol className="xp">
              {experience.map((x) => (
                <li key={x.role} className="xp__item">
                  <div className="xp__top">
                    <h4 className="xp__role">{x.role}{x.current && <span className="chip chip--live">Current</span>}</h4>
                    <span className="xp__period t-label">{x.period}</span>
                  </div>
                  <p className="xp__org">{x.org}</p>
                  <ul className="xp__points">{x.points.map((p) => <li key={p}>{p}</li>)}</ul>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="pf__block">
          <h3 className="pf__h t-label">How I work</h3>
          <Process />
        </div>

        <div className="pf__skills">
          <div>
            <h3 className="pf__h t-label">Core competencies</h3>
            <RevealBlock as="ul" className="pf__tags" y={14} stagger={0.03}>
              {competencies.map((c) => <li key={c} className="pf__tag">{c}</li>)}
            </RevealBlock>
          </div>
          <div>
            <h3 className="pf__h t-label">Tools & technical</h3>
            <dl className="pf__tools">
              {tools.map((t) => (
                <div key={t.group}><dt>{t.group}</dt><dd>{t.items.join(' · ')}</dd></div>
              ))}
            </dl>
          </div>
        </div>

        <RevealBlock className="pf__colophon">
          <div className="pf__cell">
            <h3 className="pf__h t-label">Education</h3>
            <p className="pf__strong">{education.degree}</p>
            <p>{education.school} · {education.year}</p>
            <p className="pf__muted">Focus: {education.focus}</p>
          </div>
          <div className="pf__cell">
            <h3 className="pf__h t-label">Publications</h3>
            {publications.map((p) => <p key={p.title}><span className="pf__strong">{p.title}</span> <span className="pf__muted">({p.venue})</span></p>)}
          </div>
          <div className="pf__cell">
            <h3 className="pf__h t-label">Certifications</h3>
            {certifications.map((c) => <p key={c.title}><span className="pf__strong">{c.title}</span> <span className="pf__muted">· {c.by}</span></p>)}
          </div>
          <div className="pf__cell">
            <h3 className="pf__h t-label">Volunteering & languages</h3>
            <p className="pf__strong">{volunteering.title}</p>
            <p className="pf__muted">{volunteering.by}. {volunteering.text}</p>
            <p>{languages.join(' · ')}</p>
          </div>
        </RevealBlock>
      </div>
    </section>
  )
}
