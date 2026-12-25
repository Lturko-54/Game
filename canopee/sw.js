// Hard Monkey — garde les fichiers du jeu dans l'appareil : au lancement suivant, presque rien à télécharger, et on peut jouer seul sans réseau.
// Une adresse gardée ne change jamais de contenu : les modules portent ?b=numéro, un fichier modifié reçoit ?h=empreinte (voir outils/preparer.py).
// La page et version.json passent toujours par le réseau d'abord : une nouvelle version arrive donc comme avant.
const NOM = 'hm1', ICI = new URL('./', location).pathname, GARDE = /^(mod|voix|son|lib|ecoute|icones)\/|^fond\.jpg$|^[a-z0-9]+\.js$/;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const nom = u => u.pathname.startsWith(ICI) ? u.pathname.slice(ICI.length) : null, bon = q => q.status === 200 && q.type === 'basic';
/** ce qui peut rester : un fichier de mod/, voix/… ; ou un module, s'il porte son numéro */
const gardable = u => { const n = nom(u); return n !== null && GARDE.test(n) && n !== 'sw.js' && (/\//.test(n) || !n.endsWith('.js') || u.searchParams.has('b')); };
async function garder(r) { const c = await caches.open(NOM), k = await c.match(r, { ignoreVary: true }); if (k) return k; const q = await fetch(r); if (bon(q)) c.put(r, q.clone()).catch(() => { }); return q; }
async function page(r) { const c = await caches.open(NOM); try { const q = await fetch(r); if (bon(q)) c.put(ICI, q.clone()).catch(() => { }); return q; } catch (e) { const k = await c.match(ICI); if (k) return k; throw e; } }
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range')) return;
  if (r.mode === 'navigate' && nom(u) !== null) return e.respondWith(page(r)); if (gardable(u)) e.respondWith(garder(r));
});
/** la page donne ce qu'elle a déjà chargé avant que ce gardien n'existe, et son numéro : on range, puis on jette les anciennes versions */
let occupe = 0; self.addEventListener('message', e => { const m = e.data || {}; if (!m.b || occupe) return; occupe = 1; e.waitUntil((async () => {
  try {
    const c = await caches.open(NOM), l = (m.l || []).map(x => new URL(x, location)).filter(gardable), par = new Map();
    for (const u of l) { if (await c.match(u.href, { ignoreVary: true })) continue; try { const q = await fetch(u.href); if (bon(q)) await c.put(u.href, q); } catch (_) { return; } await new Promise(f => setTimeout(f, 15)); }
    for (const u of l) if (u.searchParams.has('h')) par.set(u.pathname, u.search); for (const r of await c.keys()) { const u = new URL(r.url), b = u.searchParams.get('b'); if (b && b !== m.b || par.has(u.pathname) && par.get(u.pathname) !== u.search) await c.delete(r); }
  } finally { occupe = 0; }
})()); });
