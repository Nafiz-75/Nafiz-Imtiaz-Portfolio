// One stroke icon family (1.6px, round caps) so every glyph shares the same weight.
const P = {
  arrow: <path d="M7 17 17 7M8 7h9v9" />,
  down: <path d="M12 5v14M6 13l6 6 6-6" />,
  right: <path d="M5 12h14M13 6l6 6-6 6" />,
  left: <path d="M19 12H5M11 6l-6 6 6 6" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  copy: <><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a1 1 0 0 1 1-1h9" /></>,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  file: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></>,
  figma: <><path d="M9 3h3v6H9a3 3 0 0 1 0-6zM12 3h3a3 3 0 0 1 0 6h-3zM9 9h3v6H9a3 3 0 0 1 0-6z" /><circle cx="15" cy="12" r="3" /><path d="M9 15h3v3a3 3 0 1 1-3-3z" /></>,
  live: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" /></>,
  case: <><path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />,
  drag: <path d="M8 12h8M5 12l3-3M5 12l3 3M19 12l-3-3M19 12l-3 3" />,
  linkedin: <><rect x="3" y="3" width="18" height="18" rx="3.5" /><path d="M8 10.5V17M8 7.4v.1M12 17v-6.5M12 13.6c0-1.8 1.1-3.1 2.6-3.1S17 11.4 17 13.2V17" /></>,
  github: <><path d="M15 21v-3.5a3.1 3.1 0 0 0-.9-2.4c2.9-.3 5.9-1.4 5.9-6.4a5 5 0 0 0-1.4-3.5 4.6 4.6 0 0 0-.1-3.5s-1.1-.3-3.6 1.4a12.3 12.3 0 0 0-6.6 0C5.8 1.4 4.7 1.7 4.7 1.7a4.6 4.6 0 0 0-.1 3.5A5 5 0 0 0 3.2 8.7c0 5 3 6.1 5.9 6.4a3.1 3.1 0 0 0-.9 2.4V21" /><path d="M9 18.5c-3.5 1-3.5-1.8-5-2.2" /></>,
  behance: <><path d="M3 6.5h5.2a2.6 2.6 0 0 1 0 5.2H3zM3 11.7h6a2.9 2.9 0 0 1 0 5.8H3z" /><path d="M15 7.5h5M14 14h7.5a3.7 3.7 0 1 0-1 2.8" /></>,
}

export default function Icon({ name, size = 16, ...rest }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...rest}>
      {P[name]}
    </svg>
  )
}

export const linkIcon = (kind) => ({ live: 'live', figma: 'figma', case: 'case' }[kind] || 'arrow')

export const socialIcon = (label) => ({ LinkedIn: 'linkedin', Behance: 'behance', GitHub: 'github' }[label])
