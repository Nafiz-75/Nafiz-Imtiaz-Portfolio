// Off-screen sections go idle: their CSS loops (logo sway, gradient text, pulses, CTA
// light) pause via `.is-idle` in base.css, so the browser stops restyling, repainting
// and re-layerizing content nobody can see. Sections on screen are kept in `live`.
export const live = new Set()

const io = typeof IntersectionObserver !== 'undefined'
  ? new IntersectionObserver((es) => es.forEach((e) => {
      e.target.classList.toggle('is-idle', !e.isIntersecting)
      if (e.isIntersecting) live.add(e.target); else live.delete(e.target)
    }), { rootMargin: '-4px 0px' })
  : null

export function watchSections(root = document) {
  if (!io) return () => {}
  const els = [...root.querySelectorAll('main > section')]
  els.forEach((el) => { el.classList.add('is-idle'); io.observe(el) })
  return () => els.forEach((el) => { io.unobserve(el); live.delete(el) })
}
