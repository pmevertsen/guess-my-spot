// Gratis AI voor Guess My Spot: controleert de Firebase-login en de daglimieten en stuurt de vraag naar Workers AI.
const PROJECT = 'guess-my-spot';
const SITES = ['https://guess-my-spot.web.app', 'https://guess-my-spot.firebaseapp.com', 'http://localhost:8000'];
const MODEL = '@cf/openai/gpt-oss-120b';
const MAX_VRAGEN = 10; // per persoon per dag; een stad kost er meestal twee
const MAX_EENHEDEN = 9000; // voor iedereen samen; gratis is 10.000 per dag
const RESERVE = 900; // geschatte bovengrens van een vraag, vooraf geboekt en daarna verrekend
const MAX_TEKENS = 24000;
const BEGIN = ['Kies plekken voor een stadsspel over ', 'Schrijf kenmerken voor een raadspel. '];
const SLEUTELS = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

const b64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const json64 = s => JSON.parse(new TextDecoder().decode(b64(s)));

export async function wie(token, haal = fetch, nu = Date.now() / 1000) {
  const [h, p, s] = token.split('.');
  if (!s) return null;
  const kop = json64(h), d = json64(p);
  if (kop.alg !== 'RS256' || d.aud !== PROJECT || d.iss !== 'https://securetoken.google.com/' + PROJECT) return null;
  if (!d.sub || !(d.exp > nu) || !(d.iat <= nu + 60) || d.firebase?.sign_in_provider !== 'google.com') return null;
  const r = await haal(SLEUTELS, { cf: { cacheTtl: 3600, cacheEverything: true } });
  const jwk = (await r.json()).keys.find(k => k.kid === kop.kid);
  if (!jwk) return null;
  const alg = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
  const key = await crypto.subtle.importKey('jwk', jwk, alg, false, ['verify']);
  return await crypto.subtle.verify(alg, key, b64(s), new TextEncoder().encode(h + '.' + p)) ? d.sub : null;
}

export default {
  async fetch(req, env) {
    const site = req.headers.get('origin');
    const kop = { 'content-type': 'application/json', vary: 'Origin' };
    if (SITES.includes(site)) Object.assign(kop, { 'access-control-allow-origin': site, 'access-control-allow-headers': 'authorization,content-type', 'access-control-max-age': '86400' });
    const zeg = (status, o) => new Response(JSON.stringify(o), { status, headers: kop });
    const fout = (status, message) => zeg(status, { error: { message } });
    if (!SITES.includes(site)) return fout(403, 'Deze website mag de gratis AI niet gebruiken.');
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: kop });
    if (req.method !== 'POST') return fout(405, 'Alleen POST.');

    let uid = null;
    try { uid = await wie((req.headers.get('authorization') || '').replace(/^Bearer /, '')); } catch {}
    if (!uid) return fout(401, 'Log opnieuw in.');

    let tekst;
    try { tekst = (await req.json()).tekst; } catch {}
    if (typeof tekst !== 'string' || tekst.length > MAX_TEKENS || !BEGIN.some(b => tekst.startsWith(b))) return fout(400, 'Deze vraag hoort niet bij het spel.');

    // eerst boeken, dan vragen: zo kunnen gelijktijdige vragen de limiet niet passeren
    const dag = new Date().toISOString().slice(0, 10), db = env.DB;
    const tel = (w, n, e) => db.prepare('INSERT INTO gebruik (dag, wie, vragen, eenheden) VALUES (?1, ?2, ?3, ?4) ON CONFLICT (dag, wie) DO UPDATE SET vragen = vragen + ?3, eenheden = eenheden + ?4 RETURNING vragen, eenheden').bind(dag, w, n, e);
    const [[ik], [allen]] = (await db.batch([tel(uid, 1, 0), tel('*', 1, RESERVE)])).map(r => r.results);
    const terug = (eigen, e) => db.batch([tel(uid, eigen, 0), tel('*', 0, e)]);
    if (ik.vragen > MAX_VRAGEN) { await terug(-1, -RESERVE); return fout(429, 'Je hebt de gratis AI vandaag genoeg gebruikt. Morgen kan het weer.'); }
    if (allen.eenheden > MAX_EENHEDEN) { await terug(-1, -RESERVE); return fout(429, 'De gratis AI is voor vandaag op. Morgen kan het weer.'); }

    try {
      const a = await env.AI.run(MODEL, { messages: [{ role: 'user', content: tekst }], max_tokens: 8000, reasoning_effort: 'low' });
      const u = a.usage || {}, e = Math.ceil(u.neurons || ((u.prompt_tokens || 0) * 31818 + (u.completion_tokens || 0) * 68182) / 1e6) || RESERVE;
      await db.batch([tel('*', 0, e - RESERVE), db.prepare('DELETE FROM gebruik WHERE dag < ?1').bind(new Date(Date.now() - 1728e5).toISOString().slice(0, 10))]);
      return zeg(200, { tekst: a.choices?.[0]?.message?.content || a.response || '', eenheden: e });
    } catch (e) {
      console.error(e);
      await terug(-1, -RESERVE);
      return fout(503, 'De gratis AI antwoordt nu niet. Probeer het later.');
    }
  }
};
