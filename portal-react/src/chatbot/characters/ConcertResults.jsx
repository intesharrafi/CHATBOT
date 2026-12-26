import Icon from '../Icon.jsx';
import { fmtDate, fmtTaka, fmtTime } from '../text.js';
import ActionButton from './ActionButton.jsx';

const Status = ({ status }) => <span className={`pcb-pill s-${status.key}`}>{status.label}</span>;

function TierRow({ concert, tier: t, picked, qty }) {
  const short = t.left < qty;
  const soldPct = t.total ? Math.round(((t.total - t.left) / t.total) * 100) : 100;
  return (
    <li className={`pcb-tier${picked ? ' is-pick' : ''}${t.left === 0 ? ' is-out' : ''}`}>
      <div className="pcb-tier-n">
        <strong>{t.name}{picked && <> <em>your pick</em></>}</strong>
        <span>{fmtTaka(t.price)}{qty > 1 && <> · <b>{fmtTaka(t.price * qty)}</b> for {qty}</>}</span>
      </div>
      <div className="pcb-tier-s">
        <Status status={t.status} />
        <span className="pcb-bar" title={`${soldPct}% sold`}><i style={{ width: `${soldPct}%` }} /></span>
        <small>{t.left} of {t.total} left</small>
      </div>
      <ActionButton action="reserve" arg={`${concert.id}|${t.id}|${qty}`} solid={picked} disabled={short}>
        {t.left === 0 ? 'Sold out' : short ? `Only ${t.left}` : 'Reserve'}
      </ActionButton>
    </li>
  );
}

export function ConcertList({ message: { items, tier, qty } }) {
  return (
    <div className="pcb-list">
      {items.map((c) => {
        // The ticket type the user picked comes first.
        const tiers = [...c.tiers.filter((t) => t.id === tier), ...c.tiers.filter((t) => t.id !== tier)];
        return (
          <article key={c.id} className="pcb-cc">
            <header className="pcb-cc-ban" style={{ '--a': c.colors[0], '--b': c.colors[1] }}>
              <Status status={c.status} />
              <h4>{c.artist}</h4>
              <p>{c.tour} · {c.genres.join(', ')}</p>
            </header>
            <div className="pcb-cc-body">
              <p className="pcb-line"><Icon name="calendar" />{fmtDate(c.date)}, {fmtTime(c.date)}</p>
              <p className="pcb-line"><Icon name="pin" />{c.venue}, {c.city}</p>
              <ul className="pcb-tiers">
                {tiers.map((t) => <TierRow key={t.id} concert={c} tier={t} picked={t.id === tier} qty={qty} />)}
              </ul>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function TicketTiers({ message }) {
  return (
    <div className="pcb-tiercmp">
      {message.tiers.map((t) => (
        <section key={t.id} className={`pcb-tc t-${t.id}`}>
          <header><strong>{t.name}</strong><span>{fmtTaka(t.priceFrom)}{t.priceTo !== t.priceFrom && ` – ${fmtTaka(t.priceTo)}`}</span></header>
          <p className="pcb-tc-tag">{t.tagline}</p>
          <ul>{t.features.map((f) => <li key={f}><Icon name="check" /><span>{f}</span></li>)}</ul>
          <p className="pcb-tc-ref"><Icon name="info" /><span>{t.refund}</span></p>
        </section>
      ))}
    </div>
  );
}

export function TicketHold({ message: { hold: h } }) {
  return (
    <div className="pcb-card-plain pcb-hold">
      <div className="pcb-hold-top"><Icon name="check" /><div><h4>Tickets on hold</h4><p className="pcb-meta">Held for 10 minutes, until {fmtTime(h.expiresAt)}</p></div></div>
      <dl>
        <dt>Booking ref</dt><dd>{h.ref}</dd>
        <dt>Concert</dt><dd>{h.artist}</dd>
        <dt>When</dt><dd>{fmtDate(h.date)}, {fmtTime(h.date)}</dd>
        <dt>Where</dt><dd>{h.venue}, {h.city}</dd>
        <dt>Tickets</dt><dd>{h.qty} × {h.tierName} at {fmtTaka(h.unit)}</dd>
        <dt>Total</dt><dd className="pcb-total">{fmtTaka(h.total)}</dd>
      </dl>
      <p className="pcb-note"><Icon name="info" /><span>Demo only: no payment is taken. The full portal continues to checkout from here.</span></p>
    </div>
  );
}
