// يحفظ ملفات الموقع في الجوال عشان يفتح على طول، ويجيب الجديد في الخلفية للفتحة الجاية
const BOX = 'rwad-b2d8d3a3', FILES = ['./', 'config.js', 'fb-13.5.1-push.js', 'app.webmanifest', 'tab.png'];
const grab = u => fetch(u, {cache: 'no-cache'});
self.addEventListener('install', e => e.waitUntil(caches.open(BOX).then(c => Promise.all(FILES.map(async f => { const r = await grab(f); if (!r.ok) throw r.status; await c.put(f, r) }))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('rwad-') && x !== BOX).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url), root = new URL('./', self.location).pathname;
  if (q.method !== 'GET' || u.origin !== self.location.origin || !u.pathname.startsWith(root)) return;
  const name = u.pathname.slice(root.length), key = name === '' || name === 'index.html' ? './' : name;
  if (!FILES.includes(key)) return;
  const old = caches.open(BOX).then(c => c.match(key));
  if (key === 'fb-13.5.1-push.js') return e.respondWith(old.then(r => r || fetch(q)));
  const fresh = grab(key).then(async r => {
    // العنوان انتقل: ما نحفظ الجواب المحوّل لأنه يعطّل الفتح، ونودي الصفحة للعنوان الجديد
    if (r.redirected && new URL(r.url).origin !== self.location.origin) { if (key === './') { const c = await self.clients.get(e.resultingClientId || e.clientId); if (c) await c.navigate(r.url).catch(() => {}) } return r }
    if (r.ok) await (await caches.open(BOX)).put(key, r.clone()); return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(old.then(r => r || fresh));
});
// الإشعار يوصل حتى والموقع مقفل، وضغطته تفتح الصفحة المقصودة
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json().data || {} } catch {}
  e.waitUntil(self.registration.showNotification(d.title || 'روّاد سلطان', {body: d.body || '', icon: 'home-192.png', badge: 'tab.png', tag: d.tag || undefined, dir: 'rtl', lang: 'ar', data: {to: /^[a-z]+$/.test(d.to) ? d.to : ''}}));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const url = new URL('./#' + (e.notification.data?.to || ''), self.location).href;
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(async a => {
    const c = a.find(x => x.url.startsWith(new URL('./', self.location).href));
    if (c) { try { await c.navigate(url) } catch {} return c.focus() }
    return self.clients.openWindow(url);
  }));
});
