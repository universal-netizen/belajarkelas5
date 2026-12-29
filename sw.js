// Naikkan VERSI setiap kali ada file yang diubah, supaya HP siswa mengambil yang baru.
const VERSI = 'misi-v1';
const BERKAS = [
  './', 'index.html', 'style.css', 'app.js', 'config.js', 'rekap.js', 'pwa.js',
  'manifest.webmanifest', 'icons/mascot.png', 'icons/icon-192.png',
  '75e0dc0639d382a3c5984fa82c92f2dc.jpg'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSI).then(c => c.addAll(BERKAS.map(u => new Request(u, { cache: 'reload' })))));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('misi-') && k !== VERSI && k !== 'misi-font').map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('message', e => { if (e.data === 'pakai-versi-baru') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin === location.origin) {
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request)));
  } else if (/^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.open('misi-font').then(c => c.match(e.request).then(hit => hit ||
      fetch(e.request).then(res => { c.put(e.request, res.clone()); return res; }))));
  }
});
