import { useEffect } from 'react'
import { gsap, ScrollTrigger, prefersReducedMotion } from './lib/motion'
import { initSmoothScroll } from './lib/smooth'
import { setStore } from './lib/store'
import { sections } from './data/content'
import Preloader from './components/Preloader'
import Header from './components/Header'
import MenuOverlay from './components/MenuOverlay'
import Cursor from './components/Cursor'
import Hero from './sections/Hero'
import Work from './sections/Work'
import CaseStudies from './sections/CaseStudies'
import Projects from './sections/Projects'
import About from './sections/About'
import Contact from './sections/Contact'
import './styles/glass.css' // last, so glass surfaces layer over section styles

// Smooth scroll must exist before any ScrollTrigger is created.
initSmoothScroll()

export default function App() {
  // Track the chapter crossing the middle of the viewport for every nav widget.
  useEffect(() => {
    const triggers = sections.map((s) =>
      ScrollTrigger.create({
        trigger: `#${s.id}`,
        start: 'top 50%',
        end: 'bottom 50%',
        onToggle: (self) => self.isActive && setStore({ active: s.id }),
      }),
    )
    // Images and fonts change heights after first layout; re-measure once settled.
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    document.fonts?.ready.then(refresh)
    return () => { triggers.forEach((t) => t.kill()); window.removeEventListener('load', refresh) }
  }, [])

  // 3D chapter entrances: each section's stage swings up out of depth as it scrolls in.
  useEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.ws__stage, .cs__stage, .pj-s__stage, .ab__toolkit, .ct__grid').forEach((el) => {
        gsap.fromTo(el,
          { rotateX: 16, yPercent: 6, z: -120, opacity: 0.25, transformPerspective: 1600, transformOrigin: '50% 100%' },
          { rotateX: 0, yPercent: 0, z: 0, opacity: 1, ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 62%', scrub: 0.6 } })
      })
    })
    return () => ctx.revert()
  }, [])

  // Squash & stretch: a CTA released after a press springs back with a bounce.
  useEffect(() => {
    const SEL = '.squash, .hero__cta, .ct__mail, .link-pill--case'
    const up = (e) => {
      const el = e.target.closest?.(SEL)
      if (!el) return
      el.classList.remove('is-released'); void el.offsetWidth; el.classList.add('is-released')
    }
    const end = (e) => { if (e.animationName === 'squash-release') e.target.classList.remove('is-released') }
    document.addEventListener('pointerup', up)
    document.addEventListener('animationend', end)
    return () => { document.removeEventListener('pointerup', up); document.removeEventListener('animationend', end) }
  }, [])

  return (
    <>
      <a className="skip-link" href="#work">Skip to work</a>
      <Preloader />
      <Header />
      <MenuOverlay />
      <Cursor />
      <main>
        <Hero />
        <Work />
        <CaseStudies />
        <Projects />
        <About />
        <Contact />
      </main>
    </>
  )
}
