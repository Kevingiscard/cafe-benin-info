(() => {
  'use strict';
  // Question sans réponse : envoi volontaire à l’équipe Café Bénin (Web3Forms). Rien n'est envoyé sans clic et sans consentement.
  const KEY = '1fa6463c-a8c8-4430-9c30-4be853ee59b3';
  const ENDPOINT = 'https://api.web3forms.com/submit';
  const log = document.getElementById('bot-log');
  if (!log || !/^[0-9a-f-]{20,}$/i.test(KEY)) return;
  const MISS = 'Ce sujet n’est pas encore couvert';
  const MAX = 500;
  const sent = () => Number(sessionStorage.getItem('cb-ask-count') || 0);
  const mk = (tag, attrs = {}, text) => { const e = document.createElement(tag); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); if (text) e.textContent = text; return e; };

  function offer(bubble) {
    if (bubble.dataset.askOffered) return;
    bubble.dataset.askOffered = '1';
    const users = [...log.querySelectorAll('.chat.user p')];
    const question = (users.length ? users[users.length - 1].textContent : '').trim();
    const wrap = mk('div', { class: 'ask-kevin' });
    const btn = mk('button', { type: 'button', class: 'btn' }, 'Envoyer ma question à l’équipe Café Bénin');
    btn.setAttribute('aria-expanded', 'false');
    wrap.append(mk('p', { class: 'muted small' }, 'Vous pouvez envoyer cette question à l’équipe Café Bénin, qui répondra par e-mail.'), btn);
    bubble.append(wrap);
    // Réponse automatique facultative (IA gratuite, bascule serveur). Aucune donnée personnelle envoyée.
    if (question.length >= 5) {
      const note = mk('p', { class: 'muted small', role: 'status' }, 'Recherche d’une réponse automatique…');
      bubble.insertBefore(note, wrap);
      fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q: question.slice(0, MAX) }) })
        .then(r => (r.ok ? r.json() : null))
        .then(d => {
          if (d && d.answer) { note.textContent = 'Réponse automatique (IA, peut contenir des erreurs, à vérifier) : ' + d.answer; note.className = 'ai-answer'; }
          else note.remove();
        }).catch(() => note.remove());
    }
    btn.addEventListener('click', () => {
      btn.setAttribute('aria-expanded', 'true'); btn.hidden = true;
      const started = Date.now();
      const MIN_FILL_MS = 1200;
      const form = mk('form', { class: 'ask-form', novalidate: '' });
      const q = mk('textarea', { id: 'ask-q', name: 'question', maxlength: String(MAX), rows: '3', required: '' }); q.value = question.slice(0, MAX);
      const e = mk('input', { id: 'ask-e', name: 'email', type: 'email', autocomplete: 'email', required: '' });
      const c = mk('input', { id: 'ask-c', type: 'checkbox', required: '' });
      const trap = mk('input', { type: 'text', name: 'botcheck', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true', class: 'form-honeypot' });
      const status = mk('p', { class: 'small', role: 'status', 'aria-live': 'polite' });
      const go = mk('button', { type: 'submit', class: 'btn primary' }, 'Envoyer à l’équipe Café Bénin');
      const row = (label, id, el) => { const l = mk('label', { for: id }, label); const d = mk('div', { class: 'ask-row' }); d.append(l, el); return d; };
      const cl = mk('label', { for: 'ask-c', class: 'ask-consent' }); cl.append(c, document.createTextNode(' J’accepte que ma question et mon e-mail soient envoyés à l’équipe Café Bénin (via le service Web3Forms) pour recevoir une réponse. Ils servent uniquement à cela et sont supprimés après la réponse. '));
      cl.append(Object.assign(mk('a', { href: 'confidentialite.html#question-cafebot' }, 'En savoir plus')));
      form.append(row('Votre question (500 caractères max.)', 'ask-q', q), row('Votre e-mail (pour la réponse)', 'ask-e', e),
        mk('p', { class: 'muted small' }, 'N’écrivez pas de données de santé ou d’autres informations sensibles.'), cl, trap, go, status);
      wrap.append(form); log.scrollTop = log.scrollHeight; q.focus();
      [q, e, c].forEach(el => { el.addEventListener('focus', () => { trap.value = ''; }); el.addEventListener('input', () => { trap.value = ''; }); });
      form.addEventListener('submit', async ev => {
        ev.preventDefault();
        if (trap.value) { status.textContent = 'Envoi bloqué par la protection anti-spam.'; return; }
        const remain = MIN_FILL_MS - (Date.now() - started);
        if (remain > 0) { go.disabled = true; status.textContent = 'Envoi en cours…'; await new Promise(res => setTimeout(res, remain)); go.disabled = false; }
        if (sent() >= 3) { status.textContent = 'Limite atteinte pour cette session. Revenez plus tard.'; return; }
        const qv = q.value.trim(), ev2 = e.value.trim();
        if (qv.length < 5) { status.textContent = 'Écrivez votre question.'; return; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(ev2)) { status.textContent = 'Indiquez une adresse e-mail valide.'; return; }
        if (!c.checked) { status.textContent = 'Cochez la case de consentement pour envoyer.'; return; }
        go.disabled = true; status.textContent = 'Envoi en cours…';
        try {
          const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: KEY, subject: '[CaféBot] Question sans réponse', from_name: 'CaféBot Café Bénin', message: qv, email: ev2, replyto: ev2, botcheck: '' }) });
          const j = await r.json().catch(() => ({}));
          if (!r.ok || j.success === false) throw new Error('send');
          sessionStorage.setItem('cb-ask-count', String(sent() + 1));
          form.replaceChildren(mk('p', {}, 'Merci. Votre question a été envoyée à l’équipe Café Bénin. Elle vous répondra par e-mail.'));
        } catch (_) { go.disabled = false; status.textContent = 'L’envoi a échoué. Réessayez plus tard ; rien n’a été enregistré.'; }
      });
    });
  }
  new MutationObserver(() => { log.querySelectorAll('.chat.assistant').forEach(b => { if ((b.textContent || '').includes(MISS)) offer(b); }); }).observe(log, { childList: true, subtree: true, characterData: true });
})();
