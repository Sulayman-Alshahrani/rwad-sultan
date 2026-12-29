// الموقع انتقل. هذا الملف يشيل النسخة المحفوظة في الأجهزة القديمة ويوديها للعنوان الجديد. لا تحذفه.
const NEW = 'https://app.rwadsultan.com/';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('rwad-')) await caches.delete(k);
  await self.clients.claim();
  try { await (await self.registration.pushManager.getSubscription())?.unsubscribe() } catch {}
  const root = new URL('./', self.location).href, open = (await self.clients.matchAll({type: 'window'})).filter(c => c.url.startsWith(root));
  await self.registration.unregister();
  await Promise.all(open.map(c => c.navigate(NEW + new URL(c.url).hash).catch(() => {})));
})()));
