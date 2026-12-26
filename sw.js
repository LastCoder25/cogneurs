// Service worker : le jeu fonctionne hors ligne, et se met à jour tout seul dès qu'il y a du réseau.
const V = 'cogneurs-v1.1013', SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png',
  'css/jeu.css', 'css/polices.css', 'css/xp-classe.css', 'js/10-donnees.js', 'js/11-sorts-forge.js', 'js/12-races.js', 'js/20-cogneurs-equipement.js', 'js/21-butin.js', 'js/30-simulation.js', 'js/31-melee.js', 'js/40-rendu.js', 'js/41-rendu-races.js', 'js/42-hud.js', 'js/43-mise-en-scene.js', 'js/50-jeu.js', 'js/51-version-ecrans.js', 'js/52-sons-cc0.js', 'js/60-tournois.js', 'js/61-donjons.js', 'js/70-progression.js', 'js/71-jetons-reincarnation.js', 'js/80-en-ligne.js', 'js/81-traversee.js', 'js/82-traversee-duo.js', 'js/83-xp-classe.js', 'js/84-duel-manuel.js', 'js/86-version-simple.js', 'js/85-traversee-equipe.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return; // classement en ligne et duels : toujours directement sur le réseau
  // réseau d'abord (version la plus récente), mais au plus 3 s : sur un réseau lent, le cache (déjà là) sert tout de suite
  // et la requête continue en arrière-plan pour mettre le cache à jour
  const net = fetch(r, { cache:'no-cache' }).then(res => { if (res.ok) { const c = res.clone(); caches.open(V).then(ch => ch.put(r, c)); } return res; });
  const cached = () => caches.match(r, { ignoreSearch:true }).then(m => m || caches.match('index.html'));
  e.waitUntil(net.catch(() => {}));
  e.respondWith(Promise.race([net, new Promise(res => setTimeout(() => res(null), 3000))]).then(res => res || cached()).catch(cached));
});
