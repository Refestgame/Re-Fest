// Lưu game vào máy để chơi được cả khi mất mạng
const CACHE = 'refest-game-v8';
const FILES = ['./', 'index.html', 'SpaceHabitat.otf', 'manifest.webmanifest',
  'icon-192.png', 'icon-512.png', 'icon-180.png', 'favicon.png',
  'Alexandria.woff2', 'Montserrat-ExtraBold.woff2', 'ecard-bg.jpg',
  'confetti/c1.png', 'confetti/c2.png', 'confetti/c3.png', 'confetti/c4.png',
  'confetti/c5.png', 'confetti/c6.png', 'confetti/c7.png', 'confetti/c8.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Mạng trước, mất mạng thì lấy bản đã lưu
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(m => m || caches.match('index.html')))
  );
});
