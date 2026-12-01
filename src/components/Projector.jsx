import { forwardRef } from 'react'

const Reel = ({ cx, cy, r, cls }) => (
  <g className={`pj__reel ${cls}`} style={{ transformOrigin: `${cx}px ${cy}px` }}>
    <circle cx={cx} cy={cy} r={r} className="pj__reel-rim" />
    {[0, 72, 144, 216, 288].map((a) => (
      <path key={a} className="pj__reel-hole"
        transform={`rotate(${a} ${cx} ${cy})`}
        d={`M${cx} ${cy - r * 0.32} L${cx - r * 0.42} ${cy - r * 0.78} A${r * 0.86} ${r * 0.86} 0 0 1 ${cx + r * 0.42} ${cy - r * 0.78} Z`} />
    ))}
    <circle cx={cx} cy={cy} r={r * 0.14} className="pj__hub" />
  </g>
)

/**
 * A hand-drawn film projector. Its lens is the origin of the WebGL beam:
 * the hero reads the `.pj__lens` position and aims the light from there.
 */
const Projector = forwardRef(function Projector({ className = '' }, lensRef) {
  return (
    <div className={`pj ${className}`} aria-hidden="true">
      <svg viewBox="0 0 220 220" className="pj__svg">
        <defs>
          <linearGradient id="pj-body" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#1a120e" />
            <stop offset="0.75" stopColor="#2a1a12" />
            <stop offset="1" stopColor="#6b2b12" />
          </linearGradient>
          <radialGradient id="pj-glass" cx="0.4" cy="0.4" r="0.7">
            <stop offset="0" stopColor="#fff2d6" />
            <stop offset="0.35" stopColor="#ffb15a" />
            <stop offset="1" stopColor="#7a2a0c" />
          </radialGradient>
        </defs>
        <path className="pj__film" d="M54 70 C70 112 120 112 150 70" />
        <Reel cx={54} cy={52} r={40} cls="pj__reel--a" />
        <Reel cx={150} cy={58} r={33} cls="pj__reel--b" />
        <rect x="26" y="118" width="150" height="62" rx="10" fill="url(#pj-body)" />
        <rect x="26" y="118" width="150" height="62" rx="10" className="pj__edge" />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={42 + i * 14} y="132" width="6" height="34" rx="3" className="pj__vent" />)}
        <rect x="176" y="132" width="26" height="34" rx="5" fill="#24170f" />
        <circle cx="204" cy="149" r="13" fill="url(#pj-glass)" className="pj__glass" />
        <rect x="40" y="180" width="10" height="26" fill="#140d0a" />
        <rect x="150" y="180" width="10" height="26" fill="#140d0a" />
      </svg>
      <span ref={lensRef} className="pj__lens" />
    </div>
  )
})

export default Projector
