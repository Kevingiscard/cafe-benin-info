(() => {
  'use strict';
  const groups = [...document.querySelectorAll('.nav-links .nav-group')];
  if (!groups.length) return;
  groups.forEach(g => g.addEventListener('toggle', () => { if (g.open) groups.forEach(o => { if (o !== g) o.open = false; }); }));
  document.addEventListener('click', e => { groups.forEach(g => { if (g.open && !g.contains(e.target)) g.open = false; }); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const g = groups.find(x => x.open);
    if (g) { g.open = false; g.querySelector('summary')?.focus(); }
  });
  groups.forEach(g => g.addEventListener('focusout', e => { if (g.open && !g.contains(e.relatedTarget)) g.open = false; }));

  // Liens vers les pages-hubs (Tout voir) et libellé de la 5e porte
  const HUBS = { 'Apprendre': 'apprendre.html', 'Bénin et Afrique': 'benin-afrique.html', 'Données': 'donnees.html', 'Pratiquer': 'pratiquer.html', 'Projet': 'projet.html' };
  document.querySelectorAll('.nav-group, .mobile-group').forEach(g => {
    const sum = g.querySelector('summary'); const panel = g.querySelector('.nav-group-panel, .mobile-group-panel');
    if (!sum || !panel) return;
    const key = sum.textContent.trim(); const href = HUBS[key];
    if (!href || panel.querySelector('[data-hub]')) return;
    const mobile = g.classList.contains('mobile-group');
    const a = document.createElement('a'); a.href = href; a.dataset.hub = '1'; a.dataset.ico = '1';
    if (mobile) a.className = 'mobile-link';
    if (location.pathname.replace(/^\//, '').replace(/\.html$/, '') === href.replace('.html', '')) a.setAttribute('aria-current', 'page');
    a.textContent = 'Tout voir : ' + (key === 'Projet' ? 'Méthode et projet' : key); a.style.fontWeight = '700';
    panel.insertBefore(a, panel.firstChild);
    if (key === 'Projet') {
      sum.textContent = 'Méthode et projet';
      const p = document.createElement('a'); p.href = 'plan-du-site.html'; p.dataset.ico = '1'; if (mobile) p.className = 'mobile-link'; p.textContent = 'Plan du site'; panel.appendChild(p);
    }
  });
})();
