(() => {
  'use strict';
  // Animations décoratives : rien n'est lancé si l'utilisateur demande moins de mouvement.
  const mq = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!mq || mq.matches) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet'; link.href = 'animations.css?v=1';
  document.head.appendChild(link);
  document.documentElement.classList.add('cb-anim');
  const small = window.matchMedia('(max-width: 700px)').matches;
  const rnd = (a, b) => a + Math.random() * (b - a);

  // Apparitions au défilement (contenu déjà visible au chargement : affiché sans attendre)
  const sel = 'main section > .container > *, main .band h2, main .band p.lead, main [class*="card"], main .pm-pillars > *, main figure, main h2, footer .footer-grid > *';
  const targets = [...document.querySelectorAll(sel)].filter(e => !e.closest('.hero') && !e.closest('#cookie-banner') && !e.closest('.cb-extra') && !e.closest('details:not([open])') && !e.closest('[hidden]'));
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(entries => entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('cb-in'); io.unobserve(en.target); } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }) : null;
  targets.forEach((el, i) => {
    el.classList.add('cb-reveal');
    if (i % 5 === 0 && el.tagName !== 'H2') el.classList.add('cb-left');
    el.style.setProperty('--cb-d', ((i % 4) * 90) + 'ms');
    if (io) io.observe(el); else el.classList.add('cb-in');
  });
  // Filet de sécurité : tout est visible après 3 s même si l'observateur échoue.
  setTimeout(() => document.querySelectorAll('.cb-reveal:not(.cb-in)').forEach(e => { const r = e.getBoundingClientRect(); if (r.top < innerHeight * 1.2) e.classList.add('cb-in'); }), 3000);

  // Vapeur et grains dans le hero (page d'accueil)
  const hero = document.querySelector('.hero');
  if (hero) {
    if (getComputedStyle(hero).position === 'static') hero.style.position = 'relative';
    const fx = document.createElement('div'); fx.className = 'cb-fx'; fx.setAttribute('aria-hidden', 'true');
    const steams = small ? 3 : 6, beans = small ? 6 : 14;
    for (let i = 0; i < steams; i++) { const s = document.createElement('i'); s.className = 'cb-steam'; s.style.left = (8 + i * (84 / steams) + rnd(-4, 4)) + '%'; s.style.setProperty('--cb-sx', rnd(-40, 40) + 'px'); s.style.animationDelay = (-rnd(0, 9)) + 's'; s.style.animationDuration = rnd(8, 12) + 's'; fx.appendChild(s); }
    for (let i = 0; i < beans; i++) { const b = document.createElement('i'); b.className = 'cb-bean'; b.style.left = rnd(2, 96) + '%'; b.style.setProperty('--cb-s', rnd(11, 24) + 'px'); b.style.setProperty('--cb-x', rnd(-80, 80) + 'px'); b.style.setProperty('--cb-r', rnd(-420, 420) + 'deg'); b.style.setProperty('--cb-t', rnd(13, 24) + 's'); b.style.setProperty('--cb-w', (-rnd(0, 20)) + 's'); fx.appendChild(b); }
    hero.appendChild(fx);
    // Pause quand l'onglet est caché ou le hero hors écran (économie de batterie)
    const pause = p => fx.style.setProperty('display', p ? 'none' : '');
    document.addEventListener('visibilitychange', () => pause(document.hidden));
    if (io) new IntersectionObserver(es => pause(!es[0].isIntersecting)).observe(hero);
    // Léger parallaxe de l'image du hero (ordinateur seulement)
    const img = hero.querySelector('.hero-img');
    if (img && !small && window.matchMedia('(hover: hover)').matches) {
      let raf = 0;
      hero.addEventListener('pointermove', e => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; const r = hero.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; img.style.translate = (x * -14) + 'px ' + (y * -10) + 'px'; }); });
    }
  }

  // Chiffres clés qui montent (valeur finale lue par les lecteurs d'écran)
  document.querySelectorAll('.hero-meta strong').forEach(n => {
    const end = parseInt(n.textContent, 10); if (!end || end > 100000) return;
    n.setAttribute('aria-label', String(end));
    let t0 = 0; const dur = 1400;
    const step = t => { if (!t0) t0 = t; const k = Math.min(1, (t - t0) / dur); n.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); else n.textContent = end; };
    setTimeout(() => requestAnimationFrame(step), 500);
  });
  const cta = document.querySelector('.hero .btn.primary'); if (cta) cta.classList.add('cb-pulse');
})();
