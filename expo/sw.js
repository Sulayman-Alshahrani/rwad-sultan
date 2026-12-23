// يحفظ ملفات الموقع في الجوال عشان يفتح على طول، ويجيب الجديد في الخلفية للفتحة الجاية
const BOX = 'rwad-e35b3a8a', FILES = ['./', 'config.js', 'fb-13.5.1.js', 'app.webmanifest', 'tab.png'];
const grab = u => fetch(u, {cache: 'no-cache'});
self.addEventListener('install', e => e.waitUntil(caches.open(BOX).then(c => Promise.all(FILES.map(async f => { const r = await grab(f); if (!r.ok) throw r.status; await c.put(f, r) }))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('rwad-') && x !== BOX).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url), root = new URL('./', self.location).pathname;
  if (q.method !== 'GET' || u.origin !== self.location.origin || !u.pathname.startsWith(root)) return;
  const name = u.pathname.slice(root.length), key = name === '' || name === 'index.html' ? './' : name;
  if (!FILES.includes(key)) return;
  const old = caches.open(BOX).then(c => c.match(key));
  if (key === 'fb-13.5.1.js') return e.respondWith(old.then(r => r || fetch(q)));
  const fresh = grab(key).then(async r => { if (r.ok) await (await caches.open(BOX)).put(key, r.clone()); return r });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(old.then(r => r || fresh));
});
