// Service worker: deixa o app abrir sem internet.
// Os seus dados NÃO passam por aqui: ficam no banco (IndexedDB) do próprio celular.
const VERSAO = 'financas-v11';
const ARQUIVOS = ['./', 'index.html', 'manifest.webmanifest', 'icones/icone-192.png', 'icones/icone-512.png', 'icones/apple-touch-icon.png'];
// leitor de recibos (OCR): baixado da internet na primeira vez e guardado para usar sem conexão
const EXTERNOS = ['cdn.jsdelivr.net', 'tessdata.projectnaptha.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Página: tenta a versão nova na internet e, sem conexão, usa a guardada. Demais arquivos: guardados primeiro.
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || (url.origin !== location.origin && !EXTERNOS.includes(url.hostname))) return;
  const guardar = r => { if (r.ok) { const cp = r.clone(); caches.open(VERSAO).then(c => c.put(req, cp)); } return r; };
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(guardar).catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
  } else {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(guardar)));
  }
});
