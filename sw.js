// Lets the installed game open without a connection. vite.config.ts fills in the two constants at build time.
const VERSION = 'cd28233461a2';
const FILES = ["assets/barlow-semi-condensed-latin-400-normal-DlzeKIMS.woff2","assets/barlow-semi-condensed-latin-600-normal-BkLiAYu4.woff2","assets/barlow-semi-condensed-latin-700-normal-BpqDG8I9.woff2","assets/index-BDMF8yLx.js","assets/index-DD5Bqcli.css","assets/tilt-neon-latin-400-normal-DUo0bAXn.woff2","icon-180.png","icon-192.png","icon-512.png","icon.svg","./","manifest.webmanifest"];
// Other games share this web address, so only ever touch caches with this prefix.
const PREFIX = 'neon-burst-';
const NAME = PREFIX + VERSION;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(NAME)
    .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== NAME).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

/** The page itself: the newest version if it arrives quickly, otherwise the saved one. */
async function page(url) {
  const saved = await (await caches.open(NAME)).match('./', { ignoreVary: true });
  const fresh = fetch(url, { cache: 'no-cache' }).then((r) => (r.ok || !saved ? r : saved));
  if (!saved) return fresh;
  return Promise.race([fresh.catch(() => saved), new Promise((done) => setTimeout(() => done(saved), 3000))]);
}
self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  if (request.mode === 'navigate') e.respondWith(page(request.url));
  else e.respondWith(caches.open(NAME).then((c) => c.match(request, { ignoreVary: true })).then((r) => r || fetch(request)));
});
