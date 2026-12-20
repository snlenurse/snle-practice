// يخلي الموقع قابل للتثبيت كتطبيق. ما يخزّن شي، يجيب كل شي من النت عشان التحديثات توصل على طول.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
