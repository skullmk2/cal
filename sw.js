/* 앱 알림: 푸시가 오면 알림을 띄우고, 누르면 앱을 열어 그 화면으로 보내요 */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let j = {};
  try { j = e.data ? e.data.json() : {}; } catch (x) { j = {}; }
  const d = j.data || {}, n = j.notification || {};
  const title = d.title || n.title || '새 소식';
  const body = d.body || n.body || '';
  e.waitUntil(self.registration.showNotification(title, { body, data: { go: d.go || '' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const go = (e.notification.data || {}).go || '';
  const url = new URL(go ? './?go=' + encodeURIComponent(go) : './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    if (list.length) {
      const c = list[0];
      c.postMessage({ type: 'go', go });
      return c.focus();
    }
    return self.clients.openWindow(url);
  }));
});
