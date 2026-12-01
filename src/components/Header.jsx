import { useEffect, useRef, useState } from 'react'
import { useStore, setStore } from '../lib/store'
import { scrollToTarget, getLenis } from '../lib/smooth'
import { person } from '../data/content'
import ThemeToggle from './ThemeToggle'
import Icon from './Icon'
import './nav.css'

const LINKS = [
  { id: 'work', label: 'Work', match: ['work', 'case-studies', 'projects'] },
  { id: 'about', label: 'About', match: ['about', 'contact'] },
]

const Roll = ({ children }) => (
  <span className="hdr__roll"><span>{children}</span><span aria-hidden="true">{children}</span></span>
)

export default function Header() {
  const active = useStore((s) => s.active)
  const menuOpen = useStore((s) => s.menuOpen)
  const [hidden, setHidden] = useState(false)
  const [solid, setSolid] = useState(false)
  const [onHero, setOnHero] = useState(true)
  const lastY = useRef(0)

  useEffect(() => {
    const on = () => {
      const y = window.scrollY
      const heroH = document.getElementById('top')?.offsetHeight ?? window.innerHeight
      setSolid(y > 40)
      setOnHero(y < heroH - 60)
      setHidden(y > heroH * 0.9 && y > lastY.current + 2)
      if (y < lastY.current - 2 || y < 40) setHidden(false)
      lastY.current = y
    }
    on()
    const l = getLenis()
    l ? l.on('scroll', on) : window.addEventListener('scroll', on, { passive: true })
    return () => { l ? l.off('scroll', on) : window.removeEventListener('scroll', on) }
  }, [])

  return (
    <header className={`hdr ${onHero && !menuOpen ? 'stage-dark' : ''} ${menuOpen ? 'is-over-menu' : ''} ${solid ? 'is-solid' : ''} ${hidden && !menuOpen ? 'is-hidden' : ''}`}>
      <div className="hdr__inner wrap">
        <a href="#top" className="hdr__brand" onClick={(e) => { e.preventDefault(); scrollToTarget(0) }} aria-label={`${person.name}, back to top`}>
          <b><span>{person.name}</span><span aria-hidden="true">{person.name}</span></b>
        </a>

        <div className="hdr__right">
          <nav className="hdr__links" aria-label="Primary">
            {LINKS.map((l) => (
              <a key={l.id} href={`#${l.id}`} className={`hdr__link ${l.match.includes(active) ? 'is-active' : ''}`}
                onClick={(e) => { e.preventDefault(); scrollToTarget(`#${l.id}`) }}>
                <Roll>{l.label}</Roll>
              </a>
            ))}
            <a className="hdr__link" href={import.meta.env.BASE_URL + person.resume} target="_blank" rel="noopener noreferrer">
              <Roll>Résumé</Roll><Icon name="arrow" size={16} /><span className="sr-only"> (PDF, opens in a new tab)</span>
            </a>
          </nav>
          <ThemeToggle />
          <button className={`hdr__menu ${menuOpen ? 'is-open' : ''}`} onClick={() => setStore({ menuOpen: !menuOpen })}
            aria-expanded={menuOpen} aria-controls="site-menu">
            <span>{menuOpen ? 'Close' : 'Menu'}</span>
            <span className="hdr__burger" aria-hidden="true"><i /><i /></span>
          </button>
        </div>
      </div>
    </header>
  )
}
