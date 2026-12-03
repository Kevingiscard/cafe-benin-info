(() => {
  'use strict';
  const KEY = 'cb-academie-progress';
  let done = {};
  try { done = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { done = {}; }
  const boxes = Array.from(document.querySelectorAll('input[data-step]'));
  const out = document.getElementById('acad-count');
  const render = () => { if (out) out.textContent = boxes.filter(b => b.checked).length + ' étape(s) lue(s) sur ' + boxes.length; };
  boxes.forEach(b => {
    b.checked = !!done[b.dataset.step];
    b.addEventListener('change', () => {
      done[b.dataset.step] = b.checked;
      try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) { /* stockage indisponible : la progression n'est pas gardée */ }
      render();
    });
  });
  render();
})();
