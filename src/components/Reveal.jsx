import { useRef } from 'react'
import { gsap, SplitText, ScrollTrigger, useGSAP, prefersReducedMotion, EASE } from '../lib/motion'

/**
 * Line-masked text reveal (GSAP SplitText). Text is real DOM text at all times,
 * so it stays selectable, indexable and readable if JS or motion is off.
 */
export function RevealText({ as: Tag = 'div', children, className = '', delay = 0, stagger = 0.08, start = 'top 85%', ...rest }) {
  const ref = useRef(null)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    const split = SplitText.create(ref.current, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'rv-line',
      autoSplit: true,
      onSplit(self) {
        return gsap.from(self.lines, {
          yPercent: 110,
          duration: 1.2,
          stagger,
          delay,
          ease: EASE.out,
          scrollTrigger: { trigger: ref.current, start, once: true },
        })
      },
    })
    return () => split.revert()
  }, { scope: ref })
  return <Tag ref={ref} className={className} {...rest}>{children}</Tag>
}

/** Fade-and-rise for blocks; children animate in sequence. */
export function RevealBlock({ as: Tag = 'div', children, className = '', y = 32, stagger = 0.07, selector = ':scope > *', start = 'top 85%', ...rest }) {
  const ref = useRef(null)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    const items = ref.current.querySelectorAll(selector)
    gsap.set(items, { y, opacity: 0 })
    ScrollTrigger.batch(items, {
      start,
      once: true,
      onEnter: (batch) => gsap.to(batch, { y: 0, opacity: 1, duration: 1, stagger, ease: EASE.out, overwrite: true }),
    })
  }, { scope: ref })
  return <Tag ref={ref} className={className} {...rest}>{children}</Tag>
}
