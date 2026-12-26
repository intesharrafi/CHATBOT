import Icon from '../Icon.jsx';
import { fmtDate, fmtTaka, fmtTime } from '../text.js';
import ActionButton from './ActionButton.jsx';
import { ENCORE_TEXT, cityName, tierText } from './encore.text.js';
import { nameOf } from './options.js';

// Cards use the language their message was sent in.
const textFor = (lang) => ENCORE_TEXT[lang] || ENCORE_TEXT.en;

const Status = ({ status, names }) => <span className={`pcb-pill s-${status.key}`}>{names[status.key] || status.label}</span>;

function TierRow({ concert, tier: t, picked, qty, lang }) {
  const x = textFor(lang);
  const short = t.left < qty;
  const soldPct = t.total ? Math.round(((t.total - t.left) / t.total) * 100) : 100;
  return (
    <li className={`pcb-tier${picked ? ' is-pick' : ''}${t.left === 0 ? ' is-out' : ''}`}>
      <div className="pcb-tier-n">
        <strong>{tierText(t, lang).name}{picked && <> <em>{x.yourPick}</em></>}</strong>
        <span>{fmtTaka(t.price, lang)}{qty > 1 && <> · <b>{fmtTaka(t.price * qty, lang)}</b> {x.forQty(qty)}</>}</span>
      </div>
      <div className="pcb-tier-s">
        <Status status={t.status} names={x.tierStatus} />
        <span className="pcb-bar" title={x.sold(soldPct)}><i style={{ width: `${soldPct}%` }} /></span>
        <small>{x.left(t.left, t.total)}</small>
      </div>
      <ActionButton action="reserve" arg={`${concert.id}|${t.id}|${qty}`} solid={picked} disabled={short}>
        {t.left === 0 ? x.soldOut : short ? x.only(t.left) : x.reserve}
      </ActionButton>
    </li>
  );
}

export function ConcertList({ message: { items, tier, qty, lang = 'en' } }) {
  return (
    <div className="pcb-list">
      {items.map((c) => {
        // The ticket type the user picked comes first.
        const tiers = [...c.tiers.filter((t) => t.id === tier), ...c.tiers.filter((t) => t.id !== tier)];
        return (
          <article key={c.id} className="pcb-cc">
            <header className="pcb-cc-ban" style={{ '--a': c.colors[0], '--b': c.colors[1] }}>
              <Status status={c.status} names={textFor(lang).status} />
              <h4>{c.artist}</h4>
              <p>{c.tour} · {c.genres.map((g) => nameOf(g, lang)).join(', ')}</p>
            </header>
            <div className="pcb-cc-body">
              <p className="pcb-line"><Icon name="calendar" />{fmtDate(c.date, lang)}, {fmtTime(c.date, lang)}</p>
              <p className="pcb-line"><Icon name="pin" />{c.venue}, {cityName(c.city, lang)}</p>
              <ul className="pcb-tiers">
                {tiers.map((t) => <TierRow key={t.id} concert={c} tier={t} picked={t.id === tier} qty={qty} lang={lang} />)}
              </ul>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function TicketTiers({ message: { tiers, lang = 'en' } }) {
  return (
    <div className="pcb-tiercmp">
      {tiers.map((tier) => tierText(tier, lang)).map((t) => (
        <section key={t.id} className={`pcb-tc t-${t.id}`}>
          <header><strong>{t.name}</strong><span>{fmtTaka(t.priceFrom, lang)}{t.priceTo !== t.priceFrom && ` – ${fmtTaka(t.priceTo, lang)}`}</span></header>
          <p className="pcb-tc-tag">{t.tagline}</p>
          <ul>{t.features.map((f) => <li key={f}><Icon name="check" /><span>{f}</span></li>)}</ul>
          <p className="pcb-tc-ref"><Icon name="info" /><span>{t.refund}</span></p>
        </section>
      ))}
    </div>
  );
}

export function TicketHold({ message: { hold: h, lang = 'en' } }) {
  const x = textFor(lang);
  return (
    <div className="pcb-card-plain pcb-hold">
      <div className="pcb-hold-top"><Icon name="check" /><div><h4>{x.onHold}</h4><p className="pcb-meta">{x.heldUntil(fmtTime(h.expiresAt, lang))}</p></div></div>
      <dl>
        <dt>{x.ref}</dt><dd>{h.ref}</dd>
        <dt>{x.concert}</dt><dd>{h.artist}</dd>
        <dt>{x.when}</dt><dd>{fmtDate(h.date, lang)}, {fmtTime(h.date, lang)}</dd>
        <dt>{x.where}</dt><dd>{h.venue}, {cityName(h.city, lang)}</dd>
        <dt>{x.ticketsRow}</dt><dd>{x.holdLine(h.qty, tierText({ id: h.tier, name: h.tierName }, lang).name, fmtTaka(h.unit, lang))}</dd>
        <dt>{x.total}</dt><dd className="pcb-total">{fmtTaka(h.total, lang)}</dd>
      </dl>
      <p className="pcb-note"><Icon name="info" /><span>{x.demo}</span></p>
    </div>
  );
}
