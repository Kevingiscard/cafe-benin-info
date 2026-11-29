// Cloudflare Pages Function : relaie /api/stats vers l'API existante (EdgeOne) pour que les compteurs,
// votes, signalements et avis continuent d'utiliser un seul stock de données. Aucune donnée n'est conservée ici.
const UPSTREAM = 'https://cafe-benin-info.edgeone.dev/api/stats';

export async function onRequest({ request }) {
  if (!['GET', 'POST'].includes(request.method)) return new Response('Method Not Allowed', { status: 405 });
  const url = new URL(request.url);
  const headers = new Headers();
  const type = request.headers.get('content-type');
  if (type) headers.set('content-type', type);
  const ip = request.headers.get('cf-connecting-ip');
  if (ip) headers.set('x-forwarded-for', ip);
  try {
    const upstream = await fetch(UPSTREAM + url.search, {
      method: request.method,
      headers,
      body: request.method === 'POST' ? await request.text() : undefined
    });
    return new Response(await upstream.text(), {
      status: upstream.status,
      headers: { 'Content-Type': 'application/json; charset=UTF-8', 'Cache-Control': 'no-store' }
    });
  } catch {
    return new Response(JSON.stringify({ error: 'indisponible' }), { status: 502, headers: { 'Content-Type': 'application/json; charset=UTF-8', 'Cache-Control': 'no-store' } });
  }
}
