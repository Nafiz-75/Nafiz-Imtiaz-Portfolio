import { useEffect, useRef } from 'react'
import { animate } from 'animejs'
import { prefersReducedMotion } from '../lib/motion'

// anime.js drives the number; the final value is in the DOM from the start (SSR/no-JS safe).
export default function Counter({ from = 0, to, decimals = 0, duration = 1800, className = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (prefersReducedMotion()) return
    const state = { v: from }
    el.textContent = from.toFixed(decimals)
    let anim
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      anim = animate(state, {
        v: to,
        duration,
        ease: 'outExpo',
        onUpdate: () => { el.textContent = state.v.toFixed(decimals) },
      })
    }, { threshold: 0.6 })
    io.observe(el)
    return () => { io.disconnect(); anim?.pause() }
  }, [from, to, decimals, duration])
  return <span ref={ref} className={className}>{to.toFixed(decimals)}</span>
}
