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
})();
