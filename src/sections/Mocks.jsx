// Illustrative, code-drawn previews for the two Obaknil dashboards. The real
// designs live in Figma (linked beside each one); these previews stand in for
// screenshots that aren't public, and are labelled as illustrative.

const bars = [42, 58, 51, 66, 72, 61, 80, 76, 88, 70, 92, 84]

function Sidebar({ items, active }) {
  return (
    <aside className="mk__side">
      <span className="mk__logo" />
      {items.map((t, i) => <span key={t} className={`mk__nav ${i === active ? 'is-on' : ''}`}><i />{t}</span>)}
    </aside>
  )
}

export function SuperAdminMock() {
  return (
    <div className="mk mk--super" role="img" aria-label="Illustrative preview of the Super Admin Dashboard: platform KPIs, booking trend chart and hotel approval queue.">
      <Sidebar items={['Overview', 'Hotels', 'Users', 'Pricing', 'Promotions', 'Operations']} active={0} />
      <div className="mk__main">
        <div className="mk__top"><b>Platform overview</b><span className="mk__search" /><span className="mk__avatar" /></div>
        <div className="mk__kpis">
          {[['Bookings', '12,480', '+8.2%'], ['Revenue', '৳ 3.4M', '+5.1%'], ['Hotels', '1,206', '+24'], ['Cancel rate', '3.1%', '−0.4']].map(([k, v, d]) => (
            <div className="mk__kpi" key={k}><span>{k}</span><b>{v}</b><em>{d}</em></div>
          ))}
        </div>
        <div className="mk__row">
          <div className="mk__card mk__chart">
            <span className="mk__h">Bookings · 12 weeks</span>
            <div className="mk__bars">{bars.map((h, i) => <i key={i} style={{ height: `${h}%` }} />)}</div>
          </div>
          <div className="mk__card mk__list">
            <span className="mk__h">Approval queue</span>
            {['Sea Pearl Resort', 'Grand Sylhet', 'Hotel Agrabad', 'Long Beach'].map((n, i) => (
              <div className="mk__li" key={n}><span className="mk__thumb" /><span>{n}</span><span className={`mk__tag t${i % 3}`} /></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function HotelierMock() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const rooms = ['Deluxe King', 'Twin Ocean', 'Family Suite', 'Standard']
  return (
    <div className="mk mk--hotel" role="img" aria-label="Illustrative preview of the Hotelier Admin Dashboard: weekly room availability and rate grid.">
      <Sidebar items={['Today', 'Calendar', 'Rates', 'Bookings', 'Reviews']} active={1} />
      <div className="mk__main">
        <div className="mk__top"><b>Availability & rates</b><span className="mk__seg"><i className="is-on" /><i /><i /></span></div>
        <div className="mk__grid">
          <span />
          {days.map((d) => <span key={d} className="mk__day">{d}</span>)}
          {rooms.map((r, ri) => (
            <div className="mk__gr" key={r} style={{ display: 'contents' }}>
              <span className="mk__room">{r}</span>
              {days.map((d, di) => {
                const sold = (ri * 3 + di * 2) % 7 === 0
                return <span key={d} className={`mk__cell ${sold ? 'is-sold' : ''}`}><b>{sold ? 'Sold' : 4 - ((ri + di) % 4)}</b><em>৳{(52 + ri * 14 + di * 2) * 100}</em></span>
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
