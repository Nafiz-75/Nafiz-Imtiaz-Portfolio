import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../lib/motion'
import { getLenis } from '../lib/smooth'

/**
 * Adapted from React Bits <ScrollVelocity/>: a seamless ticker whose speed and
 * direction follow Lenis scroll velocity. Pure transform, one GSAP ticker callback.
 */
export default function VelocityMarquee({ items, base = 40, className = '' }) {
  const ref = useRef(null)
  useGSAP(() => {
    const track = ref.current.querySelector('.vm__track')
    if (prefersReducedMotion()) return
    let x = 0, dir = 1, visible = false
    const half = () => track.scrollWidth / 2
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(ref.current)
    const tick = (_, dt) => {
      if (!visible) return
      const v = getLenis()?.velocity ?? 0
      if (Math.abs(v) > 0.5) dir = Math.sign(v)
      x -= (base + Math.min(Math.abs(v) * 14, 900)) * dir * (dt / 1000)
      const w = half()
      if (x <= -w) x += w
      if (x > 0) x -= w
      track.style.transform = `translate3d(${x}px,0,0)`
    }
    gsap.ticker.add(tick)
    return () => { gsap.ticker.remove(tick); io.disconnect() }
  }, { scope: ref })
  const row = items.map((t, i) => (
    <span className="vm__item" key={i}>{t}<span className="vm__sep" aria-hidden="true">✳</span></span>
  ))
  return (
    <div ref={ref} className={`vm ${className}`} aria-label={items.join(', ')} role="img">
      <div className="vm__track" aria-hidden="true">{row}{row}</div>
    </div>
  )
}
