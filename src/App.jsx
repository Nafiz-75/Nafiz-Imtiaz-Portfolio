import { useEffect } from 'react'
import { ScrollTrigger } from './lib/motion'
import { initSmoothScroll } from './lib/smooth'
import { setStore } from './lib/store'
import { sections, competencies } from './data/content'
import Preloader from './components/Preloader'
import Header from './components/Header'
import IndexRail from './components/IndexRail'
import MenuOverlay from './components/MenuOverlay'
import Cursor from './components/Cursor'
import VelocityMarquee from './components/VelocityMarquee'
import Hero from './sections/Hero'
import Production from './sections/Production'
import CaseStudies from './sections/CaseStudies'
import Explorations from './sections/Explorations'
import Profile from './sections/Profile'
import Contact from './sections/Contact'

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

  return (
    <>
      <a className="skip-link" href="#production">Skip to work</a>
      <Preloader />
      <Header />
      <IndexRail />
      <MenuOverlay />
      <Cursor />
      <main>
        <Hero />
        <Production />
        <CaseStudies />
        <VelocityMarquee items={competencies} className="marquee-band" />
        <Explorations />
        <Profile />
        <Contact />
      </main>
    </>
  )
}
