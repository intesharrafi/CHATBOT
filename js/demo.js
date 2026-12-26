{
  const db = window.PortalMockDB;
  const bot = window.PortalChatbot;
  const { esc, fmtTaka, fmtDate } = bot.helpers;
  const $ = (id) => document.getElementById(id);
  const AVATARS = {};

  
  const heroMovies = ['m03', 'm02', 'm19'].map((id) => db.movies.find((m) => m.id === id));
  $('hero-posters').innerHTML = heroMovies.map((m) =>
    `<div class="poster-big" style="--a:${esc(m.colors[0])};--b:${esc(m.colors[1])}"><strong>${esc(m.title)}</strong><span>${esc(m.genres.join(' · '))}</span></div>`).join('');
  const lumen = db.concerts.find((c) => c.id === 'c10');
  $('stub-artist').textContent = lumen.artist;
  $('stub-meta').textContent = `${fmtDate(lumen.date)} · ${lumen.venue}`;

  
  $('posters').innerHTML = db.movies.filter((m) => m.availability === 'cinema').slice(0, 10).map((m) => `
    <article class="poster-card">
      <div class="art" style="--a:${esc(m.colors[0])};--b:${esc(m.colors[1])}"><span class="rate">★ ${esc(m.rating.toFixed(1))}</span><strong>${esc(m.title)}</strong></div>
      <div><h3>${esc(m.title)}</h3><p>${esc(m.genres.join(', '))} · ${esc(m.language)}</p></div>
    </article>`).join('');

 
  const stockClass = (c) => {
    const left = Object.values(c.tiers).reduce((n, t) => n + t.left, 0);
    const total = Object.values(c.tiers).reduce((n, t) => n + t.total, 0);
    const r = left / total;
    return r < 0.12 ? ['few', 'Almost gone'] : r < 0.35 ? ['fast', 'Selling fast'] : ['ok', 'On sale'];
  };
  $('gigs').innerHTML = [...db.concerts].sort((a, b) => new Date(a.date) - new Date(b.date)).slice(0, 6).map((c) => {
    const d = new Date(c.date);
    const [k, label] = stockClass(c);
    return `<li class="gig">
      <div class="gig-date" style="--a:${esc(c.colors[0])};--b:${esc(c.colors[1])}"><strong>${d.getDate()}</strong><span>${esc(d.toLocaleDateString('en-GB', { month: 'short' }))}</span></div>
      <div><h3>${esc(c.artist)}</h3><p>${esc(c.tour)} · ${esc(c.venue)}, ${esc(c.city)}</p></div>
      <div class="gig-price"><strong>from ${fmtTaka(c.tiers.basic.price)}</strong><span class="st-${k}">${label}</span></div>
    </li>`;
  }).join('');

  
  $('tiers').innerHTML = db.ticketTiers.map((t) => {
    const prices = db.concerts.map((c) => c.tiers[t.id].price);
    return `<article class="tier ${esc(t.id)}">
      <h3>${esc(t.name)}</h3>
      <p class="price">${fmtTaka(Math.min(...prices))} <small>to ${fmtTaka(Math.max(...prices))}</small></p>
      <p>${esc(t.tagline)}</p>
      <ul>${t.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
      <p class="ref">${esc(t.refund)}</p>
    </article>`;
  }).join('');

  
  const hot = window.claude?.hot;
  const start = (saved) => {
    bot.init({
      api: window.PortalAPI,
      state: saved && saved.sessions ? saved : null,
      title: 'Marquee assistants',
      subtitle: 'Movies and concert tickets',
    });
    document.querySelectorAll('[data-avatar]').forEach((el) => {
      const c = bot.character(el.dataset.avatar);
      if (c) el.innerHTML = c.avatar;
    });
    document.querySelectorAll('[data-open-bot]').forEach((b) => b.addEventListener('click', () => bot.open(b.dataset.openBot)));
  };
  hot?.snapshot?.(() => bot.getState());
  if (hot?.ready) hot.ready(start); else start(hot?.data ?? null);
}
