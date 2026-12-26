/* Πρώτα δίκτυο (για νέες εκδόσεις), αλλιώς το αποθηκευμένο αντίγραφο */
const C = 'glosses360-v3', A = ['./', 'index.html', 'style.css', 'app.js', 'data/core.js', 'data/romance.js', 'data/nordic.js', 'data/other.js', 'data/adv-core.js', 'data/adv-es.js', 'data/adv-it.js', 'data/adv-pt.js', 'data/adv-fr.js', 'data/adv-sv.js', 'data/adv-no.js', 'data/adv-da.js', 'data/adv-is.js', 'data/adv-fi.js', 'data/adv-gsw.js', 'data/adv-ru.js', 'data/adv-zh.js', 'data/adv-ja.js', 'data/mid.js', 'data/mid2.js', 'data/en.js', 'data/en-base.js', 'data/de.js', 'data/id.js', 'data/swahili.js', 'data/ar.js', 'data/hi.js', 'data/bn.js', 'manifest.webmanifest', 'icon.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(A)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('glosses360') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
