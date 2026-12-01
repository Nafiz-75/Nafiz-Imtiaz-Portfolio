import { useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../lib/motion'
import { useMedia } from '../lib/hooks'
import { scrollToTarget } from '../lib/smooth'
import { obaknil } from '../data/content'
import { RevealText } from '../components/Reveal'
import { LinkRow } from '../components/LinkPill'
import Img from '../components/Img'
import { SuperAdminMock, HotelierMock } from './Mocks'
import './production.css'

function Browser({ children, url }) {
  return (
    <div className="device device--browser">
      <div className="device__bar" aria-hidden="true"><i /><i /><i /><span>{url}</span></div>
      <div className="device__screen">{children}</div>
    </div>
  )
}
function Phone({ slug, alt }) {
  return (
    <div className="device device--phone">
      <Img slug={slug} alt={alt} sizes="(min-width: 1024px) 16vw, 40vw" fit="cover" />
    </div>
  )
}

const VISUAL = {
  engine: (
    <Browser url="obaknil.com">
      <Img slug="obaknil-engine" alt="Obaknil Booking Engine homepage: hotel search bar over a beach hero image, with category chips and featured stays." sizes="(min-width: 1024px) 62vw, 100vw" />
    </Browser>
  ),
  mobile: (
    <div className="phones">
      <Phone slug="obaknil-splash" alt="Obaknil mobile app splash screen with the logo on a sky gradient." />
      <Phone slug="obaknil-app" alt="Obaknil mobile app home: hotel search with check-in, check-out and guests, then browse by category." />
    </div>
  ),
  super: <Browser url="admin.obaknil · Super Admin"><SuperAdminMock /></Browser>,
  hotelier: <Browser url="partner.obaknil · Hotelier"><HotelierMock /></Browser>,
}

export default function Production() {
  const root = useRef(null)
  const [step, setStep] = useState(0)
  const desktop = useMedia('(min-width: 1024px)')
  const products = obaknil.products

  // Desktop: one pinned stage; scroll moves focus from product to product.
  useGSAP(() => {
    if (!desktop || prefersReducedMotion()) return
    const q = gsap.utils.selector(root)
    const layers = q('.stage__layer')
    const n = layers.length
    // Resting pose for every layer that isn't in focus: pushed back and aside.
    gsap.set(layers.slice(1), { yPercent: 18, opacity: 0, scale: 0.92 })
    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut', duration: 1 },
      scrollTrigger: {
        trigger: q('.prod__pin')[0],
        start: 'top top',
        end: () => `+=${window.innerHeight * (n - 0.4)}`,
        pin: true,
        scrub: 0.8,
        snap: { snapTo: 1 / (n - 1), duration: { min: 0.25, max: 0.7 }, ease: 'power2.inOut', delay: 0.05 },
        onUpdate: (st) => setStep(Math.round(st.progress * (n - 1))),
      },
    })
    for (let i = 1; i < n; i++) {
      tl.to(layers[i - 1], { yPercent: -10, scale: 0.86, opacity: 0, filter: 'blur(4px)' }, i - 1)
        .to(layers[i], { yPercent: 0, scale: 1, opacity: 1 }, i - 1)
    }
    return () => gsap.set(layers, { clearProps: 'all' })
  }, { scope: root, dependencies: [desktop], revertOnUpdate: true })

  const jump = (i) => {
    const st = ScrollTrigger.getAll().find((s) => s.pin && root.current?.contains(s.trigger))
    if (!st) return document.getElementById(`prod-${products[i].id}`)?.scrollIntoView({ behavior: 'smooth' })
    scrollToTarget(st.start + (st.end - st.start) * (i / (products.length - 1)) + 2)
  }

  const p = products[step]
  return (
    <section ref={root} id="production" className="section prod" aria-labelledby="prod-title">
      <div className="wrap">
        <div className="chapter-head">
          <p className="chapter-head__meta t-label"><span className="chapter-head__num">01</span> In production · {obaknil.kicker}</p>
          <div className="prod__head">
            <RevealText as="h2" id="prod-title" className="t-h2">
              {obaknil.company}: <span className="t-serif accent">{obaknil.title}</span>
            </RevealText>
            <p className="t-lede">{obaknil.lede}</p>
          </div>
        </div>
      </div>

      {desktop ? (
        <div className="prod__pin">
          <div className="wrap prod__grid">
            <div className="prod__info" aria-live="polite">
              <ol className="prod__tabs" aria-label="Obaknil products">
                {products.map((x, i) => (
                  <li key={x.id}>
                    <button className={`prod__tab ${i === step ? 'is-active' : ''}`} onClick={() => jump(i)} aria-current={i === step ? 'step' : undefined}>
                      <span className="t-label">0{i + 1}</span> {x.name}
                    </button>
                  </li>
                ))}
              </ol>
              <div className="prod__detail" key={p.id}>
                <div className="prod__chips">
                  <span className={`chip ${p.status === 'Live' ? 'chip--live' : ''}`}>{p.status === 'Live' ? 'Live product' : 'Figma file'}</span>
                  {p.tags.map((t) => <span className="chip" key={t}>{t}</span>)}
                </div>
                <h3 className="t-h3">{p.name}</h3>
                <p className="prod__summary">{p.summary}</p>
                <p className="t-body">{p.detail}</p>
                <LinkRow links={p.links} />
                {(p.id === 'super' || p.id === 'hotelier') && (
                  <p className="prod__note t-label">Illustrative preview · the full design is in Figma</p>
                )}
              </div>
              <div className="prod__progress" aria-hidden="true"><i style={{ transform: `scaleX(${(step + 1) / products.length})` }} /></div>
            </div>
            <div className="stage">
              {products.map((x, i) => (
                <div key={x.id} className={`stage__layer stage__layer--${x.id}`} aria-hidden={i !== step}>{VISUAL[x.id]}</div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="wrap prod__list">
          {products.map((x, i) => (
            <article key={x.id} id={`prod-${x.id}`} className="prod__item">
              <div className={`prod__visual prod__visual--${x.id}`}>{VISUAL[x.id]}</div>
              <div className="prod__chips">
                <span className="t-label">0{i + 1}</span>
                <span className={`chip ${x.status === 'Live' ? 'chip--live' : ''}`}>{x.status === 'Live' ? 'Live product' : 'Figma file'}</span>
              </div>
              <h3 className="t-h3">{x.name}</h3>
              <p className="prod__summary">{x.summary}</p>
              <p className="t-body">{x.detail}</p>
              <LinkRow links={x.links} />
              {(x.id === 'super' || x.id === 'hotelier') && <p className="prod__note t-label">Illustrative preview · the full design is in Figma</p>}
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
