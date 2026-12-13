/* Oykotan admin: offline-capable app shell */
const CACHE = 'oykotan-admin-v1';
const FILES = ['admin.html','styles.css','mobile.css','script.js','i18n.js','logo.png','oykotan-text.png','icon-192.png','icon-512.png',
  'fonts/noto-sans-bengali-bengali-400-normal.woff2','fonts/noto-sans-bengali-bengali-500-normal.woff2','fonts/noto-sans-bengali-bengali-600-normal.woff2','fonts/noto-sans-bengali-bengali-700-normal.woff2',
  'fonts/inter-latin-400-normal.woff2','fonts/inter-latin-500-normal.woff2','fonts/inter-latin-600-normal.woff2','fonts/inter-latin-700-normal.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).pathname.startsWith('/api/')) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request).then(m => m || caches.match('admin.html'))));
});
