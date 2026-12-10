// Cache offline do app. Mude VERSAO a cada publicação para o iPhone baixar a versão nova.
const VERSAO = 'rotina2027-v3';
const ARQUIVOS = ['./', './index.html', './manifest.webmanifest', './icons/apple-touch-icon.png', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-512-maskable.png'];

self.addEventListener('install', e => {
  // cache: 'reload' ignora o cache HTTP (o GitHub Pages manda max-age=600), para não guardar a versão velha.
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Rede primeiro para a página (pega versão nova quando há internet), cache para o resto.
// Se a rede passar de ESPERA ms, abre a cópia salva; a resposta tardia ainda atualiza o cache.
const ESPERA = 3000;
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    const salva = () => caches.match('./index.html');
    const rede = fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(async r => {
      if (r.ok) { const c = r.clone(); await caches.open(VERSAO).then(ca => ca.put('./index.html', c)).catch(() => {}); }
      return r;
    });
    e.waitUntil(rede.catch(() => {}));
    e.respondWith(Promise.race([
      rede.catch(async err => { const hit = await salva(); if (hit) return hit; throw err; }),
      new Promise(ok => setTimeout(ok, ESPERA)).then(async () => (await salva()) || rede)
    ]));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(VERSAO).then(ca => ca.put(req, c)); }
    return r;
  })));
});
