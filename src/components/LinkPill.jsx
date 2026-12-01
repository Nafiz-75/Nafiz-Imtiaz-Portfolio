import Icon, { linkIcon } from './Icon'

export default function LinkPill({ link, cursor = 'Open' }) {
  return (
    <a className={`link-pill link-pill--${link.kind}`} href={link.href} target="_blank" rel="noopener noreferrer" data-cursor={cursor}>
      <Icon name={linkIcon(link.kind)} />
      <span>{link.label}</span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}

export function LinkRow({ links, className = '' }) {
  return (
    <div className={`link-row ${className}`} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
      {links.map((l) => <LinkPill key={l.href} link={l} />)}
    </div>
  )
}
