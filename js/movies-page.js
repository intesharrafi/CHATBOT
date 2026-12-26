// The movie library page: loads the movies from the movie server and shows them.
(async function () {
  'use strict';
  const bot = window.PortalChatbot;
  const { esc, icon } = bot.helpers;
  const $ = (id) => document.getElementById(id);
  const form = $('filters');
  const dialog = $('detail');

  bot.init({ api: window.PortalAPI, title: 'Marquee assistants', subtitle: 'Movies and concert tickets' });
  $('ask').addEventListener('click', () => bot.open('movies'));

  /* 1. Get the movies from the server. */
  let movies;
  try {
    const res = await fetch('/api/movies');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    movies = await res.json();
  } catch (e) {
    form.hidden = true;
    $('status').textContent = 'The movie server isn’t running. In the project folder, run “npm start”, then open http://localhost:3000/movies.html';
    return;
  }
  if (!movies.length) {
    form.hidden = true;
    $('status').textContent = 'There are no movies on the server yet.';
    return;
  }

  /* 2. Small builders for the HTML. */
  const size = (b) => (b >= 1e9 ? (b / 1e9).toFixed(1) + ' GB' : b >= 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB');
  const colors = (m) => `--a:${esc(m.colors[0])};--b:${esc(m.colors[1])}`;
  const meta = (m) => `★ ${esc(m.rating.toFixed(1))} · ${esc(m.year)} · ${Math.floor(m.runtime / 60)}h ${m.runtime % 60}m · ${esc(m.language)}`;
  const downloadLink = (m) =>
    `<a class="act" href="${esc(m.downloadUrl)}" download="${esc(m.filename)}">${icon('download')}Download <small>${size(m.size)}</small></a>`;
  const card = (m) => `<li><button type="button" class="tile" data-movie="${esc(m.id)}" style="${colors(m)}">
    <span class="rate">★ ${esc(m.rating.toFixed(1))}</span><strong>${esc(m.title)}</strong><span>${esc(m.genres.join(' · '))}</span></button></li>`;
  const row = (title, list) => `<section class="row"><h2>${esc(title)}</h2><ul class="strip">${list.map(card).join('')}</ul></section>`;
  const byRating = (a, b) => b.rating - a.rating;
  const unique = (list) => [...new Set(list)].sort();

  /* 3. Fill the page. */
  const genres = unique(movies.flatMap((m) => m.genres));
  const addOptions = (name, values) => values.forEach((v) => form.elements[name].add(new Option(v, v)));
  addOptions('genre', genres);
  addOptions('language', unique(movies.map((m) => m.language)));

  const top = [...movies].sort(byRating)[0];
  $('feature').style.cssText = `--a:${top.colors[0]};--b:${top.colors[1]}`;
  $('feature').innerHTML = `<div class="wrap">
    <h2>${esc(top.title)}</h2><p class="facts">${meta(top)}</p><p>${esc(top.synopsis)}</p>
    <p class="acts"><button type="button" class="act solid" data-movie="${esc(top.id)}" data-play>${icon('play')}Play</button>${downloadLink(top)}</p>
  </div>`;

  function show() {
    const q = form.elements.q.value.trim().toLowerCase();
    const genre = form.elements.genre.value;
    const language = form.elements.language.value;
    const rating = Number(form.elements.rating.value);
    const filtering = !!(q || genre || language || rating);
    $('feature').hidden = filtering;
    if (!filtering) {
      $('status').textContent = '';
      $('rows').innerHTML = row('Top rated', [...movies].sort(byRating).slice(0, 10))
        + genres.map((g) => row(g, movies.filter((m) => m.genres.includes(g)))).join('');
      return;
    }
    const hits = movies.filter((m) =>
      (!q || [m.title, m.synopsis, m.language, ...m.genres].some((s) => s.toLowerCase().includes(q)))
      && (!genre || m.genres.includes(genre)) && (!language || m.language === language) && m.rating >= rating).sort(byRating);
    $('status').textContent = hits.length ? `${hits.length} ${hits.length === 1 ? 'movie' : 'movies'} found` : 'No movies match. Try removing a filter.';
    $('rows').innerHTML = `<ul class="grid">${hits.map(card).join('')}</ul>`;
  }
  form.addEventListener('input', show);
  form.addEventListener('submit', (e) => e.preventDefault());
  show();

  /* 4. The window that opens when a movie is chosen. */
  function openMovie(id, play) {
    const m = movies.find((x) => x.id === id);
    if (!m) return;
    dialog.innerHTML = `
      <video controls preload="metadata" src="${esc(m.streamUrl)}" style="${colors(m)}"></video>
      <button type="button" class="close" aria-label="Close">${icon('x')}</button>
      <div class="detail-body">
        <h2 id="detail-title">${esc(m.title)}</h2>
        <p class="facts">${meta(m)}</p><p>${esc(m.synopsis)}</p><p class="facts">${esc(m.genres.join(' · '))}</p>
        <p class="acts">${downloadLink(m)}</p>
      </div>`;
    dialog.showModal();
    if (play) dialog.querySelector('video').play().catch(() => {});
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-movie]');
    if (t) openMovie(t.dataset.movie, 'play' in t.dataset);
  });
  dialog.addEventListener('click', (e) => { if (e.target === dialog || e.target.closest('.close')) dialog.close(); });
  dialog.addEventListener('close', () => { dialog.innerHTML = ''; }); // also stops the video
})();
