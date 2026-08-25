/* MAIE product page — gallery, size selection, add to bag, pairs. */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const nok = MAIE.nok;

  const id = new URLSearchParams(location.search).get('id') || 'solveig';
  const p = MAIE.byId(id) || MAIE.products[0];
  document.title = `${p.name} — MAIE`;

  const RATINGS = { solveig: [4.9, 214], astrid: [4.8, 342], nora: [4.9, 187], ingrid: [4.7, 156], liv: [4.8, 129], maja: [4.6, 98], sigrid: [4.7, 173], elin: [4.9, 88] };
  const [stars, reviews] = RATINGS[p.id] || [4.8, 120];

  const root = $('[data-pdp]');
  root.innerHTML = `
    <div class="pdp__gallery">
      <div class="pdp__thumbs" role="tablist" aria-label="Product media">
        ${p.gallery.map((g, i) => `
          <button role="tab" aria-selected="${i === 0}" class="${i === 0 ? 'is-on' : ''}" data-thumb="${i}">
            <img src="${g}" alt="View ${i + 1} of ${p.name}" loading="lazy">
          </button>`).join('')}
      </div>
      <div class="pdp__main"><img src="${p.gallery[0]}" alt="${p.name} in ${p.color.toLowerCase()}" data-main-img fetchpriority="high"></div>
    </div>
    <div class="pdp__info">
      <nav class="crumbs" aria-label="Breadcrumb">
        <a href="index.html">Home</a><span>/</span><a href="shop.html">Shop</a><span>/</span><span aria-current="page">${p.short}</span>
      </nav>
      ${p.badge ? `<span class="card__flag${p.hot ? ' card__flag--hot' : ''} pdp__flag">${p.badge}</span>` : ''}
      <h1 class="display pdp__title">${p.name}</h1>
      <p class="pdp__price">${nok(p.price)}</p>
      <div class="pdp__rating">
        <span class="stars" aria-hidden="true">★★★★★</span>
        <span>${stars} · ${reviews} reviews</span>
      </div>
      <p class="pdp__desc">${p.desc}</p>

      <div class="opt-label">
        <strong>Size${p.sizes.length === 1 ? '' : ` — ${p.color}`}</strong>
        ${p.sizes.length > 1 ? '<button data-open-size-guide>Size guide</button>' : ''}
      </div>
      <div class="sizes" data-sizes>
        ${p.sizes.map((s) => `<button data-size="${s}" aria-pressed="false">${s}</button>`).join('')}
      </div>
      <p class="size-error" data-size-error>Choose a size first — then it’s yours.</p>

      <div class="pdp__actions">
        <button class="btn btn--accent" data-add>Add to bag — ${nok(p.price)}</button>
        <button class="wish-btn" data-pdp-wish aria-label="Save ${p.name}">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 20.2 4.7 12.9a4.9 4.9 0 0 1 0-7 4.9 4.9 0 0 1 7 0l.3.4.3-.4a4.9 4.9 0 0 1 7 0 4.9 4.9 0 0 1 0 7Z"/></svg>
        </button>
      </div>

      <div class="pdp__perks">
        <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m4.5 12.5 5 5 10-11"/></svg>Free shipping over 1 500 kr</span>
        <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m4.5 12.5 5 5 10-11"/></svg>30-day returns</span>
        <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m4.5 12.5 5 5 10-11"/></svg>Ships in 1–2 days</span>
      </div>

      <div class="acc">
        <details open>
          <summary>Details</summary>
          <div class="acc__body"><ul>${p.details.map((d) => `<li>${d}</li>`).join('')}</ul></div>
        </details>
        <details>
          <summary>Size &amp; fit</summary>
          <div class="acc__body"><p>${p.fit}</p></div>
        </details>
        <details>
          <summary>Shipping &amp; returns</summary>
          <div class="acc__body"><p>Free shipping on orders over 1 500 kr — otherwise 79 kr, delivered in 1–3 working days across Norway. 30 days to change your mind, free returns from your door.</p></div>
        </details>
      </div>
    </div>`;

  /* gallery */
  const mainImg = $('[data-main-img]');
  $$('[data-thumb]').forEach((b) => b.addEventListener('click', () => {
    const i = Number(b.dataset.thumb);
    $$('[data-thumb]').forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-selected', x === b); });
    mainImg.classList.remove('is-fading');
    void mainImg.offsetWidth;
    mainImg.src = p.gallery[i];
    mainImg.classList.add('is-fading');
  }));

  /* sizes */
  let size = p.sizes.length === 1 ? p.sizes[0] : null;
  const err = $('[data-size-error]');
  $$('[data-size]').forEach((b) => b.addEventListener('click', () => {
    size = b.dataset.size;
    err.classList.remove('is-on');
    $$('[data-size]').forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); });
  }));
  if (p.sizes.length === 1) $('[data-size]').classList.add('is-on');

  function add() {
    if (!size) {
      err.classList.remove('is-on');
      void err.offsetWidth;
      err.classList.add('is-on');
      $('[data-sizes]').scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    MAIE.addToCart(p.id, size);
  }
  $('[data-add]').addEventListener('click', add);

  /* wishlist */
  const wishBtn = $('[data-pdp-wish]');
  const syncWish = () => wishBtn.classList.toggle('is-on', MAIE.isWished(p.id));
  wishBtn.addEventListener('click', () => { MAIE.toggleWish(p.id); syncWish(); });
  syncWish();

  /* size guide dialog */
  const dlg = $('[data-size-guide]');
  $('[data-open-size-guide]')?.addEventListener('click', () => dlg.showModal());
  $('[data-size-guide-close]').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

  /* sticky mobile CTA */
  const sticky = $('[data-sticky]');
  $('[data-sticky-price]').textContent = nok(p.price);
  $('[data-sticky-add]').addEventListener('click', add);
  const anchor = $('.pdp__actions');
  if ('IntersectionObserver' in window && sticky) {
    new IntersectionObserver(([en]) => {
      sticky.classList.toggle('is-on', !en.isIntersecting && en.boundingClientRect.top < 0);
    }).observe(anchor);
  }

  /* pairs */
  const pairs = $('[data-pairs]');
  pairs.innerHTML = (p.pairs || []).map((pid) => MAIE.cardHTML(MAIE.byId(pid))).join('');
  MAIE.bindCards(pairs);

  /* structured data */
  const ld = document.createElement('script');
  ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Product',
    name: p.name, image: location.origin + '/' + p.img, description: p.desc,
    brand: { '@type': 'Brand', name: 'MAIE' },
    aggregateRating: { '@type': 'AggregateRating', ratingValue: stars, reviewCount: reviews },
    offers: { '@type': 'Offer', priceCurrency: 'NOK', price: p.price, availability: 'https://schema.org/InStock' },
  });
  document.head.appendChild(ld);
})();
