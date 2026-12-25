/* Mode hors ligne : chaque fichier du jeu est gardé en cache après la 1re visite.
   Stratégie « réseau d'abord » : en ligne, on a toujours la dernière version ;
   sans réseau (avion, métro), le jeu se lance depuis le cache. */
const CACHE = 'cloche-oublies-v1';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (/\.mp4$/.test(new URL(req.url).pathname)) return;   // vidéos de l'appli : trop lourdes pour le cache, lues par morceaux
  e.respondWith(
    fetch(req).then(rep => {
      if (rep.ok && rep.type === 'basic') { const copie = rep.clone(); caches.open(CACHE).then(c => c.put(req, copie)); }
      return rep;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
  );
});
