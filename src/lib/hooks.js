import { useEffect, useRef, useState } from 'react'
import { useStore } from './store'

export function useMedia(query) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setMatch(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return match
}

// Fires once when the element comes within `margin` of the viewport.
export function useNear(margin = '60%') {
  const ref = useRef(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || near) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: margin })
    io.observe(el)
    return () => io.disconnect()
  }, [margin, near])
  return [ref, near]
}

// WebGL scenes are expensive to start (three.js parse, shader compile, texture upload).
// They start one at a time, each in an idle slot, and the next waits until the previous
// one has finished building, so a scene booting can't stall scrolling or another scene.
// Scenes near the fold queue up while the loader still covers the page, and the loader
// waits for the queue to drain (glIdle), so nothing boots during the hero intro.
const glQueue = []
let glBusy = false
const idleWaiters = new Set()
const idle = (fn) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 1200 }) : setTimeout(fn, 120))
function pumpGl() {
  if (glBusy) return
  if (!glQueue.length) { idleWaiters.forEach((f) => f()); idleWaiters.clear(); return }
  glBusy = true
  idle(() => {
    let finished = false
    const next = () => { if (finished) return; finished = true; setTimeout(() => { glBusy = false; pumpGl() }, 200) }
    glQueue.shift()(next)
    setTimeout(next, 3000) // never let one stuck scene block the rest
  })
}
export const glIdle = () => new Promise((res) => { if (!glBusy && !glQueue.length) res(); else idleWaiters.add(res) })

// [ref, go, done]: `go` turns true once the element is within `margin` of the viewport,
// the page is built, and this scene's turn has come. Call `done()` once the scene has
// been created (or failed) to let the next one start.
export function useGlGate(margin = '60%') {
  const [ref, near] = useNear(margin)
  const restReady = useStore((s) => s.restReady)
  const [go, setGo] = useState(false)
  const doneRef = useRef(() => {})
  useEffect(() => {
    if (!near || !restReady || go) return
    let alive = true
    glQueue.push((next) => { doneRef.current = next; if (alive) setGo(true); else next() })
    pumpGl()
    return () => { alive = false }
  }, [near, restReady, go])
  const done = useRef(() => doneRef.current()).current
  return [ref, go, done]
}

export function useDhakaTime() {
  const fmt = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date())
  const [t, setT] = useState(fmt)
  useEffect(() => { const id = setInterval(() => setT(fmt()), 15000); return () => clearInterval(id) }, [])
  return t
}
