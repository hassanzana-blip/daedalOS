/* MAIE — shared storefront behaviour: header, drawers, cart, wishlist,
   search, reveals, toasts. Vanilla JS, localStorage-backed. */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const nok = MAIE.nok;

  /* ---------------- storage ---------------- */
  const store = {
    get(k, fb) { try { return JSON.parse(localStorage.getItem(k)) ?? fb; } catch { return fb; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
  };
  let cart = store.get('maie.cart.v1', []);       // [{id, size, qty}]
  let wishlist = store.get('maie.wish.v1', []);   // [id]

  /* ---------------- svg helpers ---------------- */
  const ICON = {
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 20.2 4.7 12.9a4.9 4.9 0 0 1 0-7 4.9 4.9 0 0 1 7 0l.3.4.3-.4a4.9 4.9 0 0 1 7 0 4.9 4.9 0 0 1 0 7Z"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m4.5 12.5 5 5 10-11"/></svg>',
  };

  /* ---------------- toasts ---------------- */
  const toastZone = document.createElement('div');
  toastZone.className = 'toast-zone';
  document.body.appendChild(toastZone);
  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = ICON.check + '<span></span>';
    el.lastElementChild.textContent = msg;
    toastZone.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-on')));
    setTimeout(() => {
      el.classList.remove('is-on');
      setTimeout(() => el.remove(), 400);
    }, 2600);
  }

  /* ---------------- header ---------------- */
  const header = $('.header');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }
  const burger = $('[data-burger]');
  const mobileMenu = $('.mobile-menu');
  if (burger && mobileMenu) {
    const setOpen = (open) => {
      mobileMenu.classList.toggle('is-open', open);
      document.documentElement.style.overflow = open ? 'hidden' : '';
    };
    burger.addEventListener('click', () => setOpen(true));
    $('[data-menu-close]', mobileMenu)?.addEventListener('click', () => setOpen(false));
    $$('a', mobileMenu).forEach((a) => a.addEventListener('click', () => setOpen(false)));
  }

  /* ---------------- scrim + drawers ---------------- */
  const scrim = document.createElement('div');
  scrim.className = 'scrim';
  document.body.appendChild(scrim);
  let openDrawer = null;
  function drawerToggle(el, open) {
    if (open && openDrawer && openDrawer !== el) drawerToggle(openDrawer, false);
    el.classList.toggle('is-open', open);
    scrim.classList.toggle('is-on', open);
    document.documentElement.style.overflow = open ? 'hidden' : '';
    openDrawer = open ? el : null;
    if (open) $('[data-drawer-close]', el)?.focus({ preventScroll: true });
  }
  scrim.addEventListener('click', () => openDrawer && drawerToggle(openDrawer, false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (openDrawer) drawerToggle(openDrawer, false);
      searchToggle(false);
    }
  });

  /* ---------------- cart drawer ---------------- */
  const cartDrawer = document.createElement('aside');
  cartDrawer.className = 'drawer';
  cartDrawer.setAttribute('aria-label', 'Shopping bag');
  cartDrawer.innerHTML = `
    <div class="drawer__head">
      <span class="drawer__title">Your bag <small data-cart-count-label></small></span>
      <button class="icon-btn" data-drawer-close aria-label="Close bag">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 6l12 12M18 6 6 18"/></svg>
      </button>
    </div>
    <div class="drawer__body" data-cart-body></div>
    <div class="drawer__foot" data-cart-foot></div>`;
  document.body.appendChild(cartDrawer);

  const wishDrawer = document.createElement('aside');
  wishDrawer.className = 'drawer';
  wishDrawer.setAttribute('aria-label', 'Saved pieces');
  wishDrawer.innerHTML = `
    <div class="drawer__head">
      <span class="drawer__title">Saved <small data-wish-count-label></small></span>
      <button class="icon-btn" data-drawer-close aria-label="Close saved">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 6l12 12M18 6 6 18"/></svg>
      </button>
    </div>
    <div class="drawer__body" data-wish-body></div>
    <div class="drawer__foot" data-wish-foot></div>`;
  document.body.appendChild(wishDrawer);
  $$('[data-drawer-close]').forEach((b) => b.addEventListener('click', () => openDrawer && drawerToggle(openDrawer, false)));

  function cartCount() { return cart.reduce((n, l) => n + l.qty, 0); }
  function cartTotal() { return cart.reduce((n, l) => n + l.qty * (MAIE.byId(l.id)?.price || 0), 0); }

  function renderBadges() {
    const cb = $('[data-cart-badge]');
    const wb = $('[data-wish-badge]');
    if (cb) { cb.textContent = cartCount(); cb.classList.toggle('is-on', cartCount() > 0); }
    if (wb) { wb.textContent = wishlist.length; wb.classList.toggle('is-on', wishlist.length > 0); }
  }

  function renderCart() {
    const body = $('[data-cart-body]');
    const foot = $('[data-cart-foot]');
    const label = $('[data-cart-count-label]');
    if (!body) return;
    label.textContent = cartCount() ? `(${cartCount()})` : '';
    if (!cart.length) {
      body.innerHTML = `
        <div class="drawer__empty">
          <h3 class="display">Your bag is empty</h3>
          <p>Start with the latest MAIE edit — new styles land every week.</p>
          <a class="btn btn--ink" href="shop.html">Shop new in</a>
        </div>`;
      foot.innerHTML = '';
      renderBadges();
      return;
    }
    const total = cartTotal();
    const away = Math.max(0, MAIE.FREE_SHIPPING - total);
    const pct = Math.min(100, (total / MAIE.FREE_SHIPPING) * 100);
    body.innerHTML = `
      <div class="shipbar">
        <p class="shipbar__label">${away > 0
          ? `You’re <strong>${nok(away)}</strong> away from free shipping`
          : `<strong>Free shipping unlocked</strong> — nice choice`}</p>
        <div class="shipbar__track"><div class="shipbar__fill"></div></div>
      </div>
      ${cart.map((l, i) => {
        const p = MAIE.byId(l.id);
        if (!p) return '';
        return `
        <div class="line-item">
          <a href="product.html?id=${p.id}"><img src="${p.img}" alt="${p.name}" loading="lazy"></a>
          <div>
            <p class="line-item__name"><a href="product.html?id=${p.id}">${p.short}</a></p>
            <p class="line-item__meta">${p.color}${l.size && l.size !== 'One size' ? ' · Size ' + l.size : ''}</p>
            <div class="qty" role="group" aria-label="Quantity">
              <button data-qty="${i}:-1" aria-label="Decrease quantity">−</button>
              <output>${l.qty}</output>
              <button data-qty="${i}:1" aria-label="Increase quantity">+</button>
            </div>
          </div>
          <div style="text-align:right">
            <p class="line-item__price">${nok(p.price * l.qty)}</p>
            <button class="line-item__remove" data-remove="${i}">Remove</button>
          </div>
        </div>`;
      }).join('')}`;
    foot.innerHTML = `
      <div class="subtotal"><span>Subtotal</span><span>${nok(total)}</span></div>
      <p class="drawer__note">Shipping and taxes are calculated at checkout.</p>
      <button class="btn btn--accent btn--block" data-checkout>Checkout</button>
      <a class="btn btn--ghost btn--block" href="shop.html">Keep shopping</a>`;
    requestAnimationFrame(() => { const f = $('.shipbar__fill', body); if (f) f.style.width = pct + '%'; });
    $$('[data-qty]', body).forEach((b) => b.addEventListener('click', () => {
      const [i, d] = b.dataset.qty.split(':').map(Number);
      cart[i].qty += d;
      if (cart[i].qty <= 0) cart.splice(i, 1);
      saveCart();
    }));
    $$('[data-remove]', body).forEach((b) => b.addEventListener('click', () => {
      cart.splice(Number(b.dataset.remove), 1);
      saveCart();
    }));
    $('[data-checkout]', foot)?.addEventListener('click', () => {
      toast('Demo storefront — checkout connects to your commerce platform');
    });
    renderBadges();
  }

  function renderWish() {
    const body = $('[data-wish-body]');
    const foot = $('[data-wish-foot]');
    const label = $('[data-wish-count-label]');
    if (!body) return;
    label.textContent = wishlist.length ? `(${wishlist.length})` : '';
    if (!wishlist.length) {
      body.innerHTML = `
        <div class="drawer__empty">
          <h3 class="display">Nothing saved yet</h3>
          <p>Tap the heart on any piece to keep it here for later.</p>
          <a class="btn btn--ink" href="shop.html">Keep shopping</a>
        </div>`;
      foot.innerHTML = '';
      renderBadges();
      return;
    }
    body.innerHTML = wishlist.map((id) => {
      const p = MAIE.byId(id);
      if (!p) return '';
      return `
      <div class="line-item">
        <a href="product.html?id=${p.id}"><img src="${p.img}" alt="${p.name}" loading="lazy"></a>
        <div>
          <p class="line-item__name"><a href="product.html?id=${p.id}">${p.short}</a></p>
          <p class="line-item__meta">${p.color}</p>
          <p class="line-item__price" style="margin-top:.5rem">${nok(p.price)}</p>
        </div>
        <div style="text-align:right;display:flex;flex-direction:column;justify-content:space-between;align-items:flex-end">
          <button class="line-item__remove" data-unwish="${p.id}">Remove</button>
          <a class="text-link" href="product.html?id=${p.id}">View</a>
        </div>
      </div>`;
    }).join('');
    foot.innerHTML = '';
    $$('[data-unwish]', body).forEach((b) => b.addEventListener('click', () => {
      wishlist = wishlist.filter((x) => x !== b.dataset.unwish);
      saveWish();
    }));
    renderBadges();
  }

  function saveCart() { store.set('maie.cart.v1', cart); renderCart(); syncWishHearts(); }
  function saveWish() { store.set('maie.wish.v1', wishlist); renderWish(); syncWishHearts(); }

  /* public API */
  MAIE.addToCart = (id, size, opts = {}) => {
    const line = cart.find((l) => l.id === id && l.size === size);
    if (line) line.qty += 1; else cart.push({ id, size, qty: 1 });
    saveCart();
    const p = MAIE.byId(id);
    if (opts.silent !== true) toast(`${p ? p.short : 'Piece'} — added to bag`);
    if (opts.open !== false) drawerToggle(cartDrawer, true);
  };
  MAIE.toggleWish = (id) => {
    const on = wishlist.includes(id);
    wishlist = on ? wishlist.filter((x) => x !== id) : [...wishlist, id];
    saveWish();
    if (!on) toast(`${MAIE.byId(id)?.short || 'Piece'} — saved`);
    return !on;
  };
  MAIE.isWished = (id) => wishlist.includes(id);
  MAIE.toast = toast;
  MAIE.openCart = () => drawerToggle(cartDrawer, true);

  function syncWishHearts() {
    $$('[data-wish-toggle]').forEach((b) => {
      b.classList.toggle('is-on', wishlist.includes(b.dataset.wishToggle));
    });
  }
  MAIE.syncWishHearts = syncWishHearts;

  $('[data-open-cart]')?.addEventListener('click', () => drawerToggle(cartDrawer, true));
  $('[data-open-wish]')?.addEventListener('click', () => drawerToggle(wishDrawer, true));

  /* ---------------- search overlay ---------------- */
  const searchOverlay = document.createElement('div');
  searchOverlay.className = 'search-overlay';
  searchOverlay.innerHTML = `
    <button class="icon-btn search-overlay__close" data-search-close aria-label="Close search">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" width="22" height="22"><path d="M6 6l12 12M18 6 6 18"/></svg>
    </button>
    <div class="search-overlay__inner">
      <div class="search-box">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>
        <input type="search" placeholder="Search products" aria-label="Search products" data-search-input>
      </div>
      <div class="search-hint">
        <span class="eyebrow eyebrow--ink">Popular right now</span>
        <div class="chips" data-search-chips></div>
      </div>
      <div data-search-results></div>
    </div>`;
  document.body.appendChild(searchOverlay);

  const searchInput = $('[data-search-input]', searchOverlay);
  const resultsEl = $('[data-search-results]', searchOverlay);
  const POPULAR = ['Dresses', 'Blazer', 'New in', 'Bags', 'Occasion'];
  $('[data-search-chips]', searchOverlay).innerHTML =
    POPULAR.map((t) => `<button class="chip">${t}</button>`).join('');
  $$('.chip', searchOverlay).forEach((c) => c.addEventListener('click', () => {
    searchInput.value = c.textContent;
    runSearch(c.textContent);
    searchInput.focus();
  }));

  function searchToggle(open) {
    searchOverlay.classList.toggle('is-open', open);
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) setTimeout(() => searchInput.focus(), 120);
    else { searchInput.value = ''; resultsEl.innerHTML = ''; }
  }
  $('[data-open-search]')?.addEventListener('click', () => searchToggle(true));
  $('[data-search-close]', searchOverlay).addEventListener('click', () => searchToggle(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !openDrawer && !searchOverlay.classList.contains('is-open')
      && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) {
      e.preventDefault();
      searchToggle(true);
    }
  });

  const SYNONYMS = {
    dress: ['solveig', 'elin'], dresses: ['solveig', 'elin'], 'new in': ['solveig', 'maja', 'elin'],
    new: ['solveig', 'maja', 'elin'], bag: ['nora'], bags: ['nora'], shoes: ['sigrid'], heels: ['sigrid'],
    knit: ['ingrid'], jacket: ['maja', 'astrid'], jackets: ['maja', 'astrid'], skirt: ['liv'],
    occasion: ['liv', 'elin', 'sigrid', 'solveig'],
  };
  function runSearch(q) {
    q = q.trim().toLowerCase();
    if (!q) { resultsEl.innerHTML = ''; return; }
    const ids = new Set();
    MAIE.products.forEach((p) => {
      const hay = `${p.name} ${p.color} ${p.moods.join(' ')}`.toLowerCase();
      if (hay.includes(q)) ids.add(p.id);
    });
    (SYNONYMS[q] || []).forEach((id) => ids.add(id));
    Object.keys(SYNONYMS).forEach((k) => { if (k.includes(q) && q.length >= 3) SYNONYMS[k].forEach((id) => ids.add(id)); });
    const hits = [...ids].map(MAIE.byId).filter(Boolean);
    resultsEl.innerHTML = hits.length
      ? `<div class="search-results">${hits.map((p) => `
          <a class="card" href="product.html?id=${p.id}">
            <div class="card__media"><img src="${p.img}" alt="${p.name}" loading="lazy"></div>
            <div class="card__info">
              <p class="card__name">${p.short}<span class="card__meta">${p.color}</span></p>
              <p class="card__price">${nok(p.price)}</p>
            </div>
          </a>`).join('')}</div>`
      : `<p class="search-empty">No results for “${q}”. Check the spelling or try a broader search.</p>`;
  }
  searchInput.addEventListener('input', () => runSearch(searchInput.value));

  /* ---------------- product card factory ---------------- */
  MAIE.cardHTML = (p) => `
    <article class="card" data-card="${p.id}">
      <div class="card__media">
        ${p.badge ? `<span class="card__flag${p.hot ? ' card__flag--hot' : ''}">${p.badge}</span>` : ''}
        <a href="product.html?id=${p.id}" aria-label="${p.name}">
          <img src="${p.img}" alt="${p.name} in ${p.color.toLowerCase()}" loading="lazy">
        </a>
        <button class="card__wish" data-wish-toggle="${p.id}" aria-label="Save ${p.name}">${ICON.heart}</button>
        <button class="card__quick" data-quick="${p.id}">Quick add</button>
        <div class="sizepop" data-sizepop="${p.id}">
          <span class="sizepop__label">Select size</span>
          <div class="sizepop__row">
            ${p.sizes.map((s) => `<button data-quick-size="${p.id}:${s}">${s}</button>`).join('')}
          </div>
        </div>
      </div>
      <div class="card__info">
        <p class="card__name"><a href="product.html?id=${p.id}">${p.short}</a><span class="card__meta">${p.color}</span></p>
        <p class="card__price">${nok(p.price)}</p>
      </div>
    </article>`;

  MAIE.bindCards = (root = document) => {
    $$('[data-wish-toggle]', root).forEach((b) => {
      if (b.dataset.bound) return; b.dataset.bound = '1';
      b.addEventListener('click', () => MAIE.toggleWish(b.dataset.wishToggle));
    });
    $$('[data-quick]', root).forEach((b) => {
      if (b.dataset.bound) return; b.dataset.bound = '1';
      b.addEventListener('click', () => {
        const pop = $(`[data-sizepop="${b.dataset.quick}"]`, root.closest ? document : root);
        const p = MAIE.byId(b.dataset.quick);
        if (p && p.sizes.length === 1) { MAIE.addToCart(p.id, p.sizes[0]); return; }
        $$('.sizepop.is-open').forEach((x) => x !== pop && x.classList.remove('is-open'));
        pop?.classList.toggle('is-open');
      });
    });
    $$('[data-quick-size]', root).forEach((b) => {
      if (b.dataset.bound) return; b.dataset.bound = '1';
      b.addEventListener('click', () => {
        const [id, size] = b.dataset.quickSize.split(':');
        b.closest('.sizepop').classList.remove('is-open');
        MAIE.addToCart(id, size);
      });
    });
    syncWishHearts();
  };
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.sizepop') && !e.target.closest('[data-quick]')) {
      $$('.sizepop.is-open').forEach((x) => x.classList.remove('is-open'));
    }
  });

  /* ---------------- reveals ---------------- */
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        // reveal when entering the viewport — or if already scrolled past
        if (en.isIntersecting || en.boundingClientRect.top < 0) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -60px 0px', threshold: 0.08 });
    $$('.reveal, .reveal-img').forEach((el) => io.observe(el));
    // stagger groups
    $$('[data-stagger]').forEach((group) => {
      [...group.children].forEach((child, i) => {
        child.style.transitionDelay = `${Math.min(i * 70, 420)}ms`;
      });
    });
  } else {
    $$('.reveal, .reveal-img').forEach((el) => el.classList.add('is-in'));
  }

  /* ---------------- newsletter ---------------- */
  $$('[data-newsletter]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const ok = $('.newsletter__ok', form.parentElement);
      ok?.classList.add('is-on');
      form.reset();
      toast('You’re on the list — welcome to the inner circle');
    });
  });

  /* ---------------- drop countdown (next Friday 19:00 local) ---------------- */
  $$('[data-countdown]').forEach((el) => {
    const target = (() => {
      const now = new Date();
      const d = new Date(now);
      d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7 || 7));
      d.setHours(19, 0, 0, 0);
      if (d <= now) d.setDate(d.getDate() + 7);
      return d;
    })();
    const pad = (n) => String(n).padStart(2, '0');
    const tick = () => {
      const ms = target - Date.now();
      if (ms <= 0) { el.textContent = 'LIVE NOW'; return; }
      const dd = Math.floor(ms / 864e5);
      const hh = Math.floor(ms / 36e5) % 24;
      const mm = Math.floor(ms / 6e4) % 60;
      const ss = Math.floor(ms / 1e3) % 60;
      el.textContent = `${dd}d ${pad(hh)}:${pad(mm)}:${pad(ss)}`;
    };
    tick();
    setInterval(tick, 1000);
  });

  /* ---------------- hero video fallback ---------------- */
  $$('[data-hero-video]').forEach((wrap) => {
    const video = $('video', wrap);
    if (!video) { wrap.classList.add('kenburns'); return; }
    let ok = false;
    video.addEventListener('canplay', () => { ok = true; });
    video.addEventListener('error', () => wrap.classList.add('kenburns'), true);
    setTimeout(() => {
      if (!ok && (video.readyState < 2 || video.networkState === 3)) {
        video.remove();
        wrap.classList.add('kenburns');
      }
    }, 1800);
  });

  /* ---------------- rails ---------------- */
  $$('[data-rail]').forEach((rail) => {
    const track = $('.rail__track', rail);
    const prev = $('[data-rail-prev]', rail);
    const next = $('[data-rail-next]', rail);
    if (!track || !prev) return;
    const step = () => track.firstElementChild ? track.firstElementChild.getBoundingClientRect().width + 14 : 300;
    prev.addEventListener('click', () => track.scrollBy({ left: -step() * 2, behavior: 'smooth' }));
    next.addEventListener('click', () => track.scrollBy({ left: step() * 2, behavior: 'smooth' }));
    const sync = () => {
      prev.toggleAttribute('disabled', track.scrollLeft < 10);
      next.toggleAttribute('disabled', track.scrollLeft > track.scrollWidth - track.clientWidth - 10);
    };
    track.addEventListener('scroll', sync, { passive: true });
    sync();
  });

  /* ---------------- boot ---------------- */
  renderCart();
  renderWish();
  renderBadges();
  MAIE.bindCards();
})();
