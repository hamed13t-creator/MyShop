// Bump VERSION each time you update the app so phones fetch the new files.
const VERSION = 'myshop-v53.1';
// v50: the big files of the Realistic look (real/) are kept apart: they are saved when that look asks for them, and stay from one version to the next.
// Change this name when a file in real/ changes.
const REAL = 'myshop-real-4';
const ASSETS = [
  './', 'index.html', 'style.css',
  'i18n.js', 'db.js', 'sfx.js', 'mascots.js', 'data.js',
  'core.js', 'money.js', 'economy.js', 'views.js', 'nav.js', 'actions.js', 'cpu.js', 'skills.js', 'room.js', 'layout.js', 'stock.js', 'grow.js', 'lounge.js', 'lgdecor.js', 'lgfun.js', 'library.js', 'live.js', 'checkout.js', 'crew.js', 'compare.js', 'care.js', 'tod.js', 'todhelp.js', 'dlv.js', 'workshop.js', 'arrange.js', 'app.js', 'room3d.js', 'people3d.js', 'themes3d.js', 'front.js', 'music.js', 'party.js', 'piano.js', 'guide.js', 'family.js', 'feel.js', 'events.js', 'collect.js', 'front3d.js', 'look3d.js', 'models3d.js', 'toys3d.js', 'items3d.js', 'party3d.js', 'event3d.js', 'scoot3d.js', 'real3d.js', 'realkit.js', 'realkit3.js', 'realmat.js', 'realprops.js', 'kawaii.js', 'kawpets.js', 'walk3d.js', 'join3d.js', 'cityplan.js', 'traffic.js', 'river3d.js', 'river.js', 'city.js', 'kawaii.bin', 'three.module.min.js',
  'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'icon-maskable-512.png', 'apple-touch-icon.png'
];

// Only the install of a new VERSION fills a cache, all files at once from the network.
// If any file fails, the install fails and the old version keeps running: files are never mixed.
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION)
    .then(c => Promise.all(ASSETS.map(a => fetch(new Request(a, { cache: 'reload' })).then(r => {
      if (!r.ok) throw new Error('fetch ' + a);
      return c.put(a, r);
    }))))
    .then(() => self.skipWaiting())
    .catch(err => caches.delete(VERSION).then(() => { throw err; })));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== REAL).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Serve the app files from this version's cache only (never written to after install).
// Anything else goes to the network; offline navigation falls back to the cached index.html.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin === location.origin && u.pathname.includes('/real/')) {
    e.respondWith(caches.open(REAL).then(c => c.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(r => { if (r.status === 200) c.put(e.request, r.clone()).catch(() => {}); return r; }))));
    return;
  }
  e.respondWith(
    caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true }).then(hit => {
      if (hit) return hit;
      return fetch(e.request).catch(() => e.request.mode === 'navigate' ? c.match('index.html') : Response.error());
    }))
  );
});
