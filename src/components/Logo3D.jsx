import { useRef } from 'react'
import { siBehance, siGithub, siVite } from 'simple-icons'
import RAW from '../data/logos.json'
import './logo3d.css'

// Official full-colour marks (svgl.app). Vite, GitHub and Behance are composed here from
// simple-icons glyphs in their official brand colours.
const LOGOS = {
  ...RAW,
  FigJam: RAW.Figma,
  Vite: {
    vb: '0 0 24 24',
    svg: `<defs><linearGradient id="vi-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#41D1FF"/><stop offset="1" stop-color="#BD34FE"/></linearGradient></defs><path fill="url(#vi-g)" d="${siVite.path}"/>`,
  },
  GitHub: { vb: '0 0 24 24', svg: `<path fill="#ffffff" d="${siGithub.path}"/>` },
  Behance: {
    vb: '0 0 24 24',
    svg: `<rect width="24" height="24" rx="5" fill="#1769FF"/><path fill="#ffffff" transform="translate(4.2 4.2) scale(0.65)" d="${siBehance.path}"/>`,
  },
}
// Main brand colour per mark: drives the extruded sides and the glow.
const BRAND = {
  Figma: '#A259FF', FigJam: '#A259FF', HTML5: '#E34F26', CSS3: '#663399', JavaScript: '#F0DB4F', React: '#58C4DC',
  'Tailwind CSS': '#38BDF8', Python: '#387EB8', Git: '#DE4C36', Motion: '#FFF312', LinkedIn: '#0A66C2',
  Vite: '#8E5CFF', GitHub: '#E6EDF3', Behance: '#1769FF',
}

const keyOf = (name) => (LOGOS[name] ? name : LOGOS[name.split(' (')[0]] ? name.split(' (')[0] : null)
export const hasLogo = (name) => Boolean(keyOf(name))

const DEPTH = 4 // extrusion layers (each one is a GPU layer, so keep this small)

/**
 * A brand mark in its real colours, built as a 3D object: the front face is the official
 * logo, extruded through stacked silhouette layers in a darker shade of the brand colour
 * (preserve-3d). It idles with a slow sway, leans toward the pointer and spins on hover.
 */
export default function Logo3D({ name, size = 28, className = '' }) {
  const ref = useRef(null)
  const k = keyOf(name)
  if (!k) return null
  const { vb, svg } = LOGOS[k]
  const move = (e) => {
    const el = ref.current, r = el.getBoundingClientRect()
    el.style.setProperty('--lx', ((e.clientY - r.top) / r.height - 0.5) * -40 + 'deg')
    el.style.setProperty('--ly', ((e.clientX - r.left) / r.width - 0.5) * 50 + 'deg')
  }
  const leave = () => { ref.current?.style.removeProperty('--lx'); ref.current?.style.removeProperty('--ly') }
  return (
    <span ref={ref} className={`logo3d ${className}`} style={{ '--s': `${size}px`, '--brand': BRAND[k] }} onPointerMove={move} onPointerLeave={leave} aria-hidden="true">
      <span className="logo3d__rig">
        {Array.from({ length: DEPTH }, (_, i) => (
          <svg key={i} viewBox={vb} preserveAspectRatio="xMidYMid meet" className="logo3d__layer" style={{ '--k': DEPTH - 1 - i }}
            dangerouslySetInnerHTML={{ __html: i === DEPTH - 1 ? svg : svg.replace(/<defs>.*?<\/defs>/g, '') }} />
        ))}
      </span>
    </span>
  )
}
