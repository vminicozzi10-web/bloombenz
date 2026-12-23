/* Diario — service worker: apre l'app anche con rete lenta, i dati arrivano sempre freschi da Google */
const CACHE = 'diario-v9';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'favicon-32.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(f => new Request(f, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/api') || u.pathname.includes('/blocco/')) return; // dati, prezzi e impronta: sempre dalla rete
  // la pagina si controlla ogni volta: se su GitHub ce n'è una nuova si vede subito, senza aspettare i 10 minuti di memoria del browser
  const pagina = e.request.mode === 'navigate' || u.pathname.endsWith('/index.html');
  e.respondWith(
    fetch(pagina ? new Request(e.request, { cache: 'no-cache' }) : e.request).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request).then(m => m || caches.match('index.html')))
  );
});
