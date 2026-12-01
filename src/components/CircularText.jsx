// Adapted from React Bits <CircularText/>: SVG textPath (crisp at any DPR) spun by CSS,
// speeding up on hover. Decorative ring; the wrapping control carries the label.
export default function CircularText({ text, size = 132, className = '' }) {
  const r = size / 2 - 12
  const id = `ct-${text.length}-${size}`
  return (
    <svg className={`ctext ${className}`} width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      <defs>
        <path id={id} d={`M ${size / 2},${size / 2} m -${r},0 a ${r},${r} 0 1,1 ${r * 2},0 a ${r},${r} 0 1,1 -${r * 2},0`} />
      </defs>
      <text>
        <textPath href={`#${id}`} textLength={2 * Math.PI * r - 2} lengthAdjust="spacing">{text}</textPath>
      </text>
    </svg>
  )
}
