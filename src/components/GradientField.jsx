import { useEffect, useRef } from 'react'
import { live } from '../lib/offscreen'
import './gradient.css'

/**
 * Interactive palette gradient: four soft fields of forest 500/300/700/100 drift slowly
 * and lean toward the pointer at different depths (parallax), with a light spotlight
 * that follows the cursor inside the section. Pure CSS gradients moved with
 * transforms: no canvas, no filters, so it costs almost nothing and it stops when off screen.
 */
const fields = new Set()
let raf = 0, tx = 0, ty = 0, cx = 0, cy = 0, px = -9999, py = -9999
const tick = () => {
  cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06
  // Set the pointer vars on on-screen sections only: on :root they would restyle the
  // whole document every frame.
  const mx = cx.toFixed(4), my = cy.toFixed(4)
  live.forEach((el) => { el.style.setProperty('--pmx', mx); el.style.setProperty('--pmy', my) })
  fields.forEach((el) => {
    if (!el.__on) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--sx', `${px - r.left}px`); el.style.setProperty('--sy', `${py - r.top}px`)
  })
  raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.0005 ? requestAnimationFrame(tick) : 0
}
const onMove = (e) => {
  tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1
  px = e.clientX; py = e.clientY
  if (!raf) raf = requestAnimationFrame(tick)
}
if (typeof window !== 'undefined' && matchMedia('(pointer: fine)').matches) window.addEventListener('pointermove', onMove, { passive: true })

const io = typeof IntersectionObserver !== 'undefined'
  ? new IntersectionObserver((es) => es.forEach((e) => { e.target.__on = e.isIntersecting; e.target.classList.toggle('is-on', e.isIntersecting) }))
  : null

export default function GradientField({ variant = 'a', className = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    fields.add(el); io?.observe(el)
    return () => { fields.delete(el); io?.unobserve(el) }
  }, [])
  return (
    <div ref={ref} className={`gfield gfield--${variant} ${className}`} aria-hidden="true">
      <i className="gfield__b gfield__b--1" />
      <i className="gfield__b gfield__b--2" />
      <i className="gfield__b gfield__b--3" />
      <i className="gfield__b gfield__b--4" />
      <i className="gfield__spot" />
    </div>
  )
}
