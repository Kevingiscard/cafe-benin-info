// Génère preuves.html et le tableau de bord de benin.html depuis data/claims.json.
import fs from 'node:fs';
const d = JSON.parse(fs.readFileSync('data/claims.json', 'utf8'));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const LEVELS = [['institutionnelle', 'Institutionnelle'], ['officielle-historique', 'Officielle historique'], ['estimée', 'Estimée'], ['à confirmer', 'À confirmer']];
const lab = k => (LEVELS.find(l => l[0] === k) || [0, k])[1];
const count = k => d.claims.filter(c => c.level === k).length;
const BASE = 'https://cafe-benin.pages.dev/';

function docLine(doc) {
  const x = d.documents[doc];
  const hash = x.sha256 ? `empreinte SHA-256 relevée le ${x.hashed} : <code>${x.sha256.slice(0, 16)}…</code>` : 'empreinte : non disponible';
  const arch = x.archive ? `<a href="${esc(x.archive)}" rel="noopener">copie archivée</a>` : 'copie archivée : non disponible';
  return `<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.label)}</a> · ${hash} · ${arch}`;
}
const claimCards = d.claims.map(c => `<article class="info-card" id="c-${c.id}"><h3>${esc(c.value)} <small>${esc(c.unit)}</small></h3><p>${esc(c.text)}</p><p class="muted"><strong>Périmètre :</strong> ${esc(c.scope)}<br><strong>Niveau de preuve :</strong> ${esc(lab(c.level))}<br><strong>Source :</strong> ${docLine(c.doc)}, ${esc(c.where)}${c.confirmation ? `<br><strong>Confirmation :</strong> ${esc(c.confirmation)}` : ''}<br><strong>Citer :</strong> <a href="preuves.html#c-${c.id}">${BASE}preuves.html#c-${c.id}</a></p></article>`).join('\n');
const dis = d.disagreements.map(x => `<article class="info-card" id="d-${x.id}"><h3>${esc(x.title)}</h3><p><strong>Source A :</strong> ${esc(x.a)}</p><p><strong>Source B :</strong> ${esc(x.b)}</p><p class="muted"><strong>Lecture :</strong> ${esc(x.reading)}</p><p class="muted">Affirmations liées : ${x.claims.map(i => `<a href="#c-${i}">${i}</a>`).join(', ')}</p></article>`).join('\n');
const counters = LEVELS.map(l => `<article class="info-card"><h3>${count(l[0])}</h3><p>${l[1]}</p></article>`).join('');

let t = fs.readFileSync('a-propos.html', 'utf8');
const main = `<main id="main" class="page-shell"><div class="container">
<nav class="breadcrumbs" aria-label="Fil d’Ariane"><a href="index.html">Accueil</a><span aria-hidden="true">›</span><span>Registre des preuves</span></nav>
<div class="page-intro"><div><span class="eyebrow">Dossier Bénin · transparence</span><h1>Registre<br><em>des preuves.</em></h1></div><p>Chaque affirmation chiffrée du Dossier Bénin, avec sa valeur, son périmètre, son niveau de preuve et sa source. ${d.claims.length} affirmations, relevé du 29 novembre 2026. Les valeurs ne changent jamais sans relecture humaine. Là où une information manque, c’est écrit « non disponible ».</p></div>
<section class="page-section"><h2>Répartition par niveau de preuve</h2><div class="page-grid">${counters}</div></section>
<section class="page-section"><h2>Affirmations</h2><div class="page-grid">
${claimCards}
</div></section>
<section class="page-section"><h2>Désaccords documentés</h2><p class="muted">Quand deux sources ne disent pas la même chose, le désaccord est montré tel quel.</p><div class="page-grid">
${dis}
</div></section>
<section class="page-section"><p class="muted">Données brutes : <a href="data/claims.json">data/claims.json</a>. Retour au <a href="benin.html">Dossier Bénin</a>.</p></section>
</div><div class="container cb-revision"><p>Révision éditoriale : <time datetime="${d.updated}">${d.updated}</time>.</p></div></main>`;
t = t.replace(/<main id="main"[\s\S]*<\/main>/, main);
t = t.replace(/<title>[^<]*<\/title>/, '<title>Registre des preuves | Café Bénin</title>')
  .replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="Registre des affirmations chiffrées du Dossier Bénin : valeur, périmètre, niveau de preuve, source et désaccords documentés.">')
  .replace(/og:title" content="[^"]*"/, 'og:title" content="Registre des preuves | Café Bénin"')
  .replace(/og:description" content="[^"]*"/, 'og:description" content="Chaque chiffre du Dossier Bénin avec sa source et son niveau de preuve."')
  .replace(/twitter:title" content="[^"]*"/, 'twitter:title" content="Registre des preuves | Café Bénin"')
  .replace(/twitter:description" content="[^"]*"/, 'twitter:description" content="Affirmations chiffrées, sources et désaccords documentés."')
  .replace(/a-propos\.html/g, 'preuves.html')
  .replace(/(cafe-benin\.pages\.dev\/)a-propos/g, '$1preuves')
  .replace('"AboutPage", "name": "À propos du projet Café Bénin"', '"WebPage", "name": "Registre des preuves"');
fs.writeFileSync('preuves.html', t);

// Tableau de bord dans benin.html
let b = fs.readFileSync('benin.html', 'utf8');
const dash = `<!--dash-start--><section class="page-section" id="tableau-preuves"><h2>Tableau de bord des preuves</h2><ul class="cb-dash" style="display:flex;flex-wrap:wrap;gap:.6rem 1.4rem;list-style:none;padding:0;margin:.5rem 0">${LEVELS.map(l => `<li><strong style="font-size:1.4em">${count(l[0])}</strong> ${l[1]}</li>`).join('')}</ul><p class="muted">${d.claims.length} affirmations chiffrées, ${d.disagreements.length} désaccords documentés. <a href="preuves.html">Voir le registre des preuves</a>.</p></section><!--dash-end-->`;
if (b.includes('<!--dash-start-->')) b = b.replace(/<!--dash-start-->[\s\S]*<!--dash-end-->/, dash);
else b = b.replace(/(<section[^>]*>(?:(?!<section)[\s\S])*?Document de travail lié)/, dash + '$1');
fs.writeFileSync('benin.html', b);
// sitemap
let s = fs.readFileSync('sitemap.xml', 'utf8');
if (!s.includes('/preuves<')) { s = s.replace('</urlset>', `<url><loc>${BASE}preuves</loc><lastmod>${d.updated}</lastmod></url>\n</urlset>`); fs.writeFileSync('sitemap.xml', s); }
console.log('ok', d.claims.length, 'claims');
