// Petit serveur de voix pour Petit Savant (Cloudflare Workers, gratuit pour un usage familial).
// Il garde votre clé secrète côté serveur : la clé ne se trouve JAMAIS dans l'application.
// Fournisseur d'exemple : Azure Speech (voix neuronales françaises très naturelles, palier gratuit mensuel).
// ⚠️ Exemple non testé ici : vérifiez les noms de région/voix dans votre compte Azure.
//
// Variables à créer dans Cloudflare (Settings > Variables, en "Secret") :
//   AZURE_KEY      = votre clé Azure Speech
//   AZURE_REGION   = par ex. westeurope
//   ALLOWED_ORIGIN = l'adresse de votre application, par ex. https://monnom.github.io
const VOICES = { fr: ['fr-FR', 'fr-FR-DeniseNeural'], en: ['en-US', 'en-US-JennyNeural'] };

export default {
  async fetch(req, env, ctx) {
    const cors = { 'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*' };
    if (req.method === 'OPTIONS') return new Response(null, { headers: { ...cors, 'Access-Control-Allow-Methods': 'GET' } });
    const u = new URL(req.url);
    const lang = u.searchParams.get('lang') === 'en' ? 'en' : 'fr';
    const text = (u.searchParams.get('text') || '').trim();
    if (!text || text.length > 700) return new Response('bad request', { status: 400, headers: cors });
    const origin = req.headers.get('Origin');
    if (env.ALLOWED_ORIGIN && origin && origin !== env.ALLOWED_ORIGIN) return new Response('forbidden', { status: 403 });

    const cache = caches.default;                       // une même phrase n'est facturée qu'une fois
    const hit = await cache.match(req.url);
    if (hit) return new Response(hit.body, { headers: { ...Object.fromEntries(hit.headers), ...cors } });

    const [loc, name] = VOICES[lang];
    const esc = s => s.replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]));
    const ssml = `<speak version="1.0" xml:lang="${loc}"><voice name="${name}"><prosody rate="-12%">${esc(text)}</prosody></voice></speak>`;
    const r = await fetch(`https://${env.AZURE_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': env.AZURE_KEY,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
        'User-Agent': 'petit-savant'
      },
      body: ssml
    });
    if (!r.ok) return new Response('tts error', { status: 502, headers: cors });
    const buf = await r.arrayBuffer();
    const res = new Response(buf, { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'public, max-age=31536000', ...cors } });
    ctx.waitUntil(cache.put(req.url, res.clone()));
    return res;
  }
};
