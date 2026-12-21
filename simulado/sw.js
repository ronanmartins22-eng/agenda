// Rede primeiro (para pegar questões novas); sem internet, usa o que já foi aberto
const CACHE = 'simulado-guyton-v1';
const FILES = ['./', 'index.html', 'estilo.css', 'app.js', 'indice.json', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  // só mexe nos caches do simulado: a agenda fica no mesmo endereço
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('simulado-') && x !== CACHE).map(x => caches.delete(x)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(() => caches.open(CACHE).then(c => c.match(e.request)).then(r => r || Response.error())));
});
