import { useRef } from 'react'
import { gsap, useGSAP, isFinePointer, prefersReducedMotion } from '../lib/motion'

// Adapted from React Bits <Magnet/>, re-implemented on gsap.quickTo so it shares
// the GSAP ticker with everything else (no extra rAF loops, no React re-renders).
export default function Magnetic({ children, strength = 0.32, padding = 40, className = '' }) {
  const ref = useRef(null)
  useGSAP(() => {
    if (!isFinePointer() || prefersReducedMotion()) return
    const el = ref.current
    const inner = el.firstElementChild
    const xTo = gsap.quickTo(inner, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.45)' })
    const yTo = gsap.quickTo(inner, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.45)' })
    const move = (e) => {
      const r = el.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height / 2)
      const inside = Math.abs(dx) < r.width / 2 + padding && Math.abs(dy) < r.height / 2 + padding
      xTo(inside ? dx * strength : 0)
      yTo(inside ? dy * strength : 0)
    }
    const leave = () => { xTo(0); yTo(0) }
    window.addEventListener('pointermove', move, { passive: true })
    el.addEventListener('pointerleave', leave)
    return () => { window.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave) }
  }, { scope: ref })
  return <span ref={ref} className={`magnetic ${className}`} style={{ display: 'inline-block' }}>{children}</span>
}
