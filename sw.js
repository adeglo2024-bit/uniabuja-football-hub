/* UFS service worker – shows alerts. It does nothing else: no caching, no offline mode, it never touches page loads. */
const SITE = self.location.origin;

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function (event) {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) { d = { title: 'UFS', body: event.data ? String(event.data.text()).slice(0, 140) : '' }; }
  const title = String(d.title || 'UFS – University Football Statistics').slice(0, 120);
  const options = {
    body: String(d.body || '').slice(0, 200),
    icon: '/favicon-192.png',
    badge: '/favicon-192.png',
    tag: d.tag ? String(d.tag).slice(0, 60) : undefined,
    data: { url: typeof d.url === 'string' ? d.url : '/' }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  let url = SITE + '/';
  try {
    const u = new URL((event.notification.data && event.notification.data.url) || '/', SITE);
    if (u.origin === SITE) url = u.href;            // only ever open pages on this website
  } catch (e) { }
  event.waitUntil((async function () {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of list) {
      if (c.url.indexOf(SITE) === 0 && 'focus' in c) {
        try { if ('navigate' in c) await c.navigate(url); } catch (e) { }
        return c.focus();
      }
    }
    return self.clients.openWindow(url);
  })());
});
