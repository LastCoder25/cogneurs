// Service worker : le jeu fonctionne hors ligne, et se met à jour tout seul dès qu'il y a du réseau.
const V = 'cogneurs-v1', SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return; // classement en ligne et duels : toujours directement sur le réseau
  // réseau d'abord (version la plus récente), mais au plus 3 s : sur un réseau lent, le cache (déjà là) sert tout de suite
  // et la requête continue en arrière-plan pour mettre le cache à jour
  const net = fetch(r, { cache:'no-cache' }).then(res => { if (res.ok) { const c = res.clone(); caches.open(V).then(ch => ch.put(r, c)); } return res; });
  const cached = () => caches.match(r).then(m => m || caches.match('index.html'));
  e.waitUntil(net.catch(() => {}));
  e.respondWith(Promise.race([net, new Promise(res => setTimeout(() => res(null), 3000))]).then(res => res || cached()).catch(cached));
});
