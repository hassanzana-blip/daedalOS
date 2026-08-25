/* MAIE shop grid — mood filter + sort, URL-synced. */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  const grid = $('[data-grid]');
  const countEl = $('[data-count]');
  const sortEl = $('[data-sort]');
  const chips = $$('[data-mood]');
  const titleEl = $('[data-shop-title]');
  const blurbEl = $('[data-shop-blurb]');

  const NEW_ORDER = ['solveig', 'maja', 'elin', 'ingrid', 'liv', 'nora', 'astrid', 'sigrid'];

  let mood = new URLSearchParams(location.search).get('mood') || 'all';
  if (!['all', 'city', 'dinner', 'weekend', 'occasion'].includes(mood)) mood = 'all';
  let sort = 'featured';

  function apply() {
    let list = MAIE.products.slice();
    if (mood !== 'all') list = list.filter((p) => p.moods.includes(mood));
    if (sort === 'asc') list.sort((a, b) => a.price - b.price);
    if (sort === 'desc') list.sort((a, b) => b.price - a.price);
    if (sort === 'new') list.sort((a, b) => NEW_ORDER.indexOf(a.id) - NEW_ORDER.indexOf(b.id));

    grid.style.opacity = '0';
    setTimeout(() => {
      grid.innerHTML = list.length
        ? list.map(MAIE.cardHTML).join('')
        : `<p style="grid-column:1/-1;color:var(--muted);padding:3rem 0">No pieces match. Try clearing the filter.</p>`;
      MAIE.bindCards(grid);
      grid.style.transition = 'opacity 360ms ease';
      grid.style.opacity = '1';
    }, 120);

    countEl.textContent = `${list.length} ${list.length === 1 ? 'piece' : 'pieces'}`;
    chips.forEach((c) => c.classList.toggle('is-on', c.dataset.mood === mood));

    const m = MAIE.moods.find((x) => x.id === mood);
    if (m) {
      titleEl.innerHTML = `<em>${m.name}</em>`;
      blurbEl.textContent = m.blurb;
    } else {
      titleEl.innerHTML = 'The <em>drop</em>';
      blurbEl.textContent = 'Every piece from the current drop. New styles land every week — bestsellers rarely come back.';
    }
    const url = new URL(location);
    if (mood === 'all') url.searchParams.delete('mood'); else url.searchParams.set('mood', mood);
    history.replaceState(null, '', url);
  }

  chips.forEach((c) => c.addEventListener('click', () => { mood = c.dataset.mood; apply(); }));
  sortEl.addEventListener('change', () => { sort = sortEl.value; apply(); });
  apply();
})();
