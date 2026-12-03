// Réponse automatique IA gratuite avec bascule : Cloudflare Workers AI -> Groq -> Z.ai -> repli (aucune réponse).
// Clés éventuelles en secrets du projet Pages : GROQ_API_KEY, ZAI_API_KEY. Jamais dans le code.
const SYSTEM = "Tu es l'assistant du site Café Bénin (portail documentaire sur le café, surtout au Bénin et en Afrique de l'Ouest). Réponds en français, en 4 phrases maximum, de façon simple. Ne donne aucun prix, aucune quantité précise, aucune zone ni aucun chiffre que tu ne connais pas avec certitude. Si tu n'es pas sûr, dis-le et invite à envoyer la question à l'équipe. Ne donne aucun conseil médical. Ne demande aucune donnée personnelle.";
const CF_MODELS = ['@cf/meta/llama-3.1-8b-instruct', '@cf/meta/llama-3.2-3b-instruct'];
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const clean = t => String(t || '').replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[e-mail]').replace(/\+?\d[\d\s().-]{7,}\d/g, '[numéro]').replace(/https?:\/\/\S+/g, '[lien]').slice(0, 500).trim();
async function viaCF(env, q) {
  if (!env.AI) throw new Error('no-ai');
  let last;
  for (const m of CF_MODELS) {
    try {
      const r = await env.AI.run(m, { messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: q }], max_tokens: 300 });
      const t = (r && (r.response || r.result)) || '';
      if (t.trim()) return { answer: t.trim(), provider: 'cloudflare' };
    } catch (e) { last = e; }
  }
  throw last || new Error('empty');
}
async function viaOpenAI(url, key, model, q, provider) {
  if (!key) throw new Error('no-key');
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key }, body: JSON.stringify({ model, messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: q }], max_tokens: 300, temperature: 0.3 }) });
  if (!r.ok) throw new Error(provider + ':' + r.status);
  const d = await r.json();
  const t = d && d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content;
  if (!t || !t.trim()) throw new Error('empty');
  return { answer: t.trim(), provider };
}
export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('Origin');
  if (origin && new URL(origin).host !== new URL(request.url).host) return json({ error: 'origin' }, 403);
  let body; try { body = await request.json(); } catch (_) { return json({ error: 'bad' }, 400); }
  const q = clean(body && body.q);
  if (q.length < 5) return json({ error: 'short' }, 400);
  const chain = [
    () => viaCF(env, q),
    () => viaOpenAI('https://api.groq.com/openai/v1/chat/completions', env.GROQ_API_KEY, 'openai/gpt-oss-20b', q, 'groq'),
    () => viaOpenAI('https://api.z.ai/api/paas/v4/chat/completions', env.ZAI_API_KEY, 'glm-4.7-flash', q, 'zai'),
  ];
  for (const f of chain) { try { return json(await f()); } catch (_) {} }
  return json({ answer: null, fallback: true });
}
export const onRequest = ({ request }) => request.method === 'POST' ? undefined : json({ error: 'method' }, 405);
